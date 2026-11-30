import crypto from 'node:crypto';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import createApp from '../../src/app.js';
import * as supabaseConfig from '../../src/config/supabase.js';
import type { Database } from '../../src/types/database.types.js';

type TableName = keyof Database['public']['Tables'];
type RowMap = Record<string, unknown>;

/**
 * Lightweight in-memory relational Supabase PostgREST simulator so E2E tests
 * exercise the complete Express 5 -> Middleware -> Controller -> Model -> DB flow
 * including real bcrypt hashing, JWT signing, relational joins, and order snapshots.
 */
function createInMemorySupabase() {
  const tables: Record<TableName, RowMap[]> = {
    users: [],
    products: [],
    carts: [],
    cart_items: [],
    orders: [],
    order_items: [],
  };

  class QueryBuilder implements PromiseLike<{ data: unknown; error: null }> {
    private mode: 'select' | 'insert' | 'update' | 'delete' = 'select';
    private predicates: Array<(row: RowMap) => boolean> = [];
    private insertRows: RowMap[] = [];
    private updatePatch: RowMap = {};
    private sortField: string | null = null;
    private sortAsc = true;
    private rowLimit: number | null = null;
    private singleMode: 'none' | 'single' | 'maybeSingle' = 'none';

    constructor(private readonly table: TableName) {}

    select(_columns = '*') {
      return this;
    }

    insert(payload: RowMap | RowMap[]) {
      this.mode = 'insert';
      this.insertRows = Array.isArray(payload) ? payload : [payload];
      return this;
    }

    update(patch: RowMap) {
      this.mode = 'update';
      this.updatePatch = patch;
      return this;
    }

    delete() {
      this.mode = 'delete';
      return this;
    }

    eq(col: string, val: unknown) {
      this.predicates.push((row) => row[col] === val);
      return this;
    }

    in(col: string, vals: unknown[]) {
      const set = new Set(vals);
      this.predicates.push((row) => set.has(row[col]));
      return this;
    }

    ilike(col: string, pattern: string) {
      const needle = pattern.replace(/%/g, '').toLowerCase();
      this.predicates.push((row) =>
        String(row[col] ?? '')
          .toLowerCase()
          .includes(needle)
      );
      return this;
    }

    or(expr: string) {
      const clauses = expr.split(',').map((part) => {
        const [col, op, val] = part.split('.');
        return { col, op, val };
      });
      this.predicates.push((row) =>
        clauses.some((c) => c.op === 'eq' && String(row[c.col]) === c.val)
      );
      return this;
    }

    gte(col: string, val: number) {
      this.predicates.push((row) => Number(row[col]) >= val);
      return this;
    }

    gt(col: string, val: number) {
      this.predicates.push((row) => Number(row[col]) > val);
      return this;
    }

    lte(col: string, val: number) {
      this.predicates.push((row) => Number(row[col]) <= val);
      return this;
    }

    lt(col: string, val: number) {
      this.predicates.push((row) => Number(row[col]) < val);
      return this;
    }

    order(col: string, opts?: { ascending?: boolean }) {
      this.sortField = col;
      this.sortAsc = opts?.ascending ?? true;
      return this;
    }

    limit(n: number) {
      this.rowLimit = n;
      return this;
    }

    single() {
      this.singleMode = 'single';
      return this;
    }

    maybeSingle() {
      this.singleMode = 'maybeSingle';
      return this;
    }

    private execute(): { data: unknown; error: null } {
      const store = tables[this.table];
      const matches = (row: RowMap) => this.predicates.every((fn) => fn(row));

      let resultRows: RowMap[] = [];

      if (this.mode === 'insert') {
        const created = this.insertRows.map((raw) => ({
          id: (raw.id as string | undefined) ?? crypto.randomUUID(),
          created_at:
            (raw.created_at as string | undefined) ?? new Date().toISOString(),
          ...(this.table === 'users' ? { role: raw.role ?? 'user' } : {}),
          ...raw,
        }));
        store.push(...created);
        resultRows = created;
      } else if (this.mode === 'update') {
        for (let i = 0; i < store.length; i += 1) {
          if (matches(store[i])) {
            store[i] = { ...store[i], ...this.updatePatch };
            resultRows.push(store[i]);
          }
        }
      } else if (this.mode === 'delete') {
        const kept: RowMap[] = [];
        for (const row of store) {
          if (matches(row)) {
            resultRows.push(row);
          } else {
            kept.push(row);
          }
        }
        tables[this.table] = kept;
      } else {
        resultRows = store.filter(matches);
      }

      if (this.sortField) {
        const key = this.sortField;
        const dir = this.sortAsc ? 1 : -1;
        resultRows = [...resultRows].sort((a, b) =>
          String(a[key]).localeCompare(String(b[key])) * dir
        );
      }

      if (this.rowLimit !== null) {
        resultRows = resultRows.slice(0, this.rowLimit);
      }

      if (this.singleMode === 'single' || this.singleMode === 'maybeSingle') {
        return { data: resultRows[0] ?? null, error: null };
      }

      return { data: resultRows, error: null };
    }

    then<TResult1 = { data: unknown; error: null }, TResult2 = never>(
      onfulfilled?:
        | ((value: { data: unknown; error: null }) => TResult1 | PromiseLike<TResult1>)
        | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
    ): Promise<TResult1 | TResult2> {
      return Promise.resolve(this.execute()).then(onfulfilled, onrejected);
    }
  }

  const client = {
    from: (table: TableName) => new QueryBuilder(table),
  } as unknown as SupabaseClient<Database>;

  return { client, tables };
}

describe('Server E2E: Full User, Admin, Cart & Order Lifecycle', () => {
  const app = createApp();
  let dbState: ReturnType<typeof createInMemorySupabase>;

  beforeEach(() => {
    vi.restoreAllMocks();
    dbState = createInMemorySupabase();
    vi.spyOn(supabaseConfig, 'getSupabaseClient').mockReturnValue(
      dbState.client
    );
  });

  it('executes complete admin inventory management + shopper signup, login, cart & order checkout', async () => {
    // 0. Health check responds 200 to both GET / and HEAD / (Render probes)
    const getRoot = await request(app).get('/');
    expect(getRoot.status).toBe(200);
    expect(getRoot.body.status).toBe('ok');

    const headRoot = await request(app).head('/');
    expect(headRoot.status).toBe(200);

    // 1. Register admin candidate & promote role in DB
    const adminSignup = await request(app).post('/signup').send({
      username: 'storeadmin',
      email: 'admin@kova.store',
      name: 'Store Admin',
      address: '10 Industrial Blvd',
      phone: '+56910000000',
      photo: 'https://placehold.co/200x200/png',
      password: 'AdminPassword1!',
    });
    expect(adminSignup.status).toBe(200);
    dbState.tables.users[0].role = 'admin';

    // 2. Admin signs in and receives real JWT
    const adminLogin = await request(app).post('/login').send({
      username: 'storeadmin',
      password: 'AdminPassword1!',
    });
    expect(adminLogin.status).toBe(200);
    const adminToken = adminLogin.body.token as string;
    expect(adminToken).toBeTruthy();

    // 3. Admin creates 2 products
    const camRes = await request(app)
      .post('/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Field Rangefinder',
        description: 'Compact machined aluminum digital rangefinder',
        code: '1001',
        photo: 'https://placehold.co/600x600/png',
        price: '1200',
        stock: '5',
        category: 'Cameras',
      });
    expect(camRes.status).toBe(201);
    const cameraId = camRes.body._id as string;

    const lampRes = await request(app)
      .post('/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Anodized Task Lamp',
        description: 'Articulated desk luminaire in matte graphite',
        code: '1009',
        photo: 'https://placehold.co/600x600/png',
        price: '200',
        stock: '10',
        category: 'Home',
      });
    expect(lampRes.status).toBe(201);
    const lampId = lampRes.body._id as string;

    // 4. Public catalog search & category filtering
    const filteredList = await request(app).get(
      '/products?keyword=Rangefinder&category=Cameras'
    );
    expect(filteredList.status).toBe(200);
    expect(filteredList.body).toHaveLength(1);
    expect(filteredList.body[0]._id).toBe(cameraId);

    // 5. Admin updates lamp price
    const updatedLamp = await request(app)
      .put(`/products/${lampId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Anodized Task Lamp',
        description: 'Articulated desk luminaire in matte graphite',
        code: '1009',
        photo: 'https://placehold.co/600x600/png',
        price: '180',
        stock: '10',
        category: 'Home',
      });
    expect(updatedLamp.status).toBe(200);
    expect(updatedLamp.body.price).toBe(180);

    // 6. Shopper registers, checks 409 conflict, and logs in
    const shopperPayload = {
      username: 'elena',
      email: 'elena@example.com',
      name: 'Elena Vance',
      address: '42 Harbor Way',
      phone: '+56988887777',
      photo: 'https://placehold.co/200x200/png',
      password: 'ShopperPassword1!',
    };
    const shopperSignup = await request(app).post('/signup').send(shopperPayload);
    expect(shopperSignup.status).toBe(200);
    const shopperId = shopperSignup.body.user._id as string;

    const duplicateRes = await request(app).post('/signup').send(shopperPayload);
    expect(duplicateRes.status).toBe(409);

    const shopperLogin = await request(app).post('/login').send({
      username: 'elena',
      password: 'ShopperPassword1!',
    });
    expect(shopperLogin.status).toBe(200);
    const shopperToken = shopperLogin.body.token as string;

    // Hydrate current user
    const sessionCheck = await request(app)
      .get('/login/success')
      .set('Authorization', `Bearer ${shopperToken}`);
    expect(sessionCheck.status).toBe(200);
    expect(sessionCheck.body.user.username).toBe('elena');

    // 7. Shopper initializes empty cart, adds items (incrementing camera twice), removes lamp
    const initialCart = await request(app)
      .get(`/cart/${shopperId}/products`)
      .set('Authorization', `Bearer ${shopperToken}`);
    expect(initialCart.status).toBe(200);
    expect(initialCart.body.products).toEqual([]);

    await request(app)
      .post(`/cart/${shopperId}/products`)
      .set('Authorization', `Bearer ${shopperToken}`)
      .send({ _id: cameraId, count: 1 });
    const incrementedCart = await request(app)
      .post(`/cart/${shopperId}/products`)
      .set('Authorization', `Bearer ${shopperToken}`)
      .send({ _id: cameraId, count: 1 });
    expect(incrementedCart.body.products[0].count).toBe(2);

    await request(app)
      .post(`/cart/${shopperId}/products`)
      .set('Authorization', `Bearer ${shopperToken}`)
      .send({ _id: lampId, count: 1 });

    const afterRemove = await request(app)
      .delete(`/cart/${shopperId}/products/${lampId}`)
      .set('Authorization', `Bearer ${shopperToken}`);
    expect(afterRemove.status).toBe(200);
    expect(afterRemove.body.products).toHaveLength(1);

    // 8. Shopper places order (2 * $1200 = $2400) & clears cart
    const orderRes = await request(app)
      .post(`/orders/${shopperId}/shop`)
      .set('Authorization', `Bearer ${shopperToken}`);
    expect(orderRes.status).toBe(200);
    expect(orderRes.body.cart.total).toBe(2400);

    const clearRes = await request(app)
      .delete(`/cart/${shopperId}/products`)
      .set('Authorization', `Bearer ${shopperToken}`);
    expect(clearRes.status).toBe(200);

    // 9. Even if admin later deletes the camera from catalog, order history stays intact!
    const delProd = await request(app)
      .delete(`/products/${cameraId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delProd.status).toBe(200);

    const historyRes = await request(app)
      .get(`/orders/${shopperId}/allOrders`)
      .set('Authorization', `Bearer ${shopperToken}`);
    expect(historyRes.status).toBe(200);
    expect(historyRes.body).toHaveLength(1);
    expect(historyRes.body[0].total).toBe(2400);
    expect(historyRes.body[0].products[0]._id.name).toBe('Field Rangefinder');
    expect(historyRes.body[0].products[0].count).toBe(2);
  });
});
