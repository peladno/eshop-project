import { getSupabaseClient } from '../config/supabase.js';
import type { CartRow, ProductRow, UserRow } from '../types/database.types.js';
import {
  AppError,
  type SerializedCart,
  type SerializedCartItem,
} from '../types/domain.types.js';
import {
  formatTimestamp,
  isValidUuid,
  serializeProductRow,
  serializeUserRow,
} from './mappers.js';

async function hydrateCarts(cartRows: CartRow[]): Promise<SerializedCart[]> {
  if (cartRows.length === 0) return [];

  const db = getSupabaseClient();
  const cartIds = cartRows.map((c) => c.id);
  const userIds = [...new Set(cartRows.map((c) => c.user_id))];

  const [usersResult, itemsResult] = await Promise.all([
    db.from('users').select('*').in('id', userIds),
    db.from('cart_items').select('*').in('cart_id', cartIds),
  ]);

  if (usersResult.error) {
    throw new AppError(500, `Failed to load cart owners: ${usersResult.error.message}`);
  }
  if (itemsResult.error) {
    throw new AppError(500, `Failed to load cart items: ${itemsResult.error.message}`);
  }

  const cartItems = itemsResult.data ?? [];
  const productIds = [...new Set(cartItems.map((item) => item.product_id))];

  let productsById = new Map<string, ProductRow>();
  if (productIds.length > 0) {
    const { data: productRows, error: productsError } = await db
      .from('products')
      .select('*')
      .in('id', productIds);

    if (productsError) {
      throw new AppError(500, `Failed to load cart products: ${productsError.message}`);
    }
    productsById = new Map((productRows ?? []).map((p) => [p.id, p]));
  }

  const usersById = new Map<string, UserRow>(
    (usersResult.data ?? []).map((u) => [u.id, u])
  );

  const itemsByCartId = new Map<string, SerializedCartItem[]>();
  for (const item of cartItems) {
    const productRow = productsById.get(item.product_id);
    if (!productRow) continue;

    const existing = itemsByCartId.get(item.cart_id) ?? [];
    existing.push({
      _id: serializeProductRow(productRow),
      count: item.count,
    });
    itemsByCartId.set(item.cart_id, existing);
  }

  const hydrated: SerializedCart[] = [];
  for (const cartRow of cartRows) {
    const owner = usersById.get(cartRow.user_id);
    if (!owner) continue;

    hydrated.push({
      _id: cartRow.id,
      timeStamp: formatTimestamp(cartRow.created_at),
      user: serializeUserRow(owner),
      products: itemsByCartId.get(cartRow.id) ?? [],
    });
  }

  return hydrated;
}

async function ensureCartRow(userId: string): Promise<CartRow> {
  if (!isValidUuid(userId)) {
    throw new AppError(400, 'Invalid user identifier');
  }

  const db = getSupabaseClient();
  const { data: existing, error: fetchError } = await db
    .from('carts')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (fetchError) {
    throw new AppError(500, `Failed to query cart: ${fetchError.message}`);
  }
  if (existing) {
    return existing;
  }

  const { data: created, error: createError } = await db
    .from('carts')
    .insert({ user_id: userId })
    .select('*')
    .single();

  if (createError || !created) {
    throw new AppError(
      404,
      `Unable to initialize cart for user: ${createError?.message ?? 'user not found'}`
    );
  }

  return created;
}

export const CartModel = {
  async findAll(): Promise<SerializedCart[]> {
    const { data, error } = await getSupabaseClient()
      .from('carts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new AppError(500, `Failed to list carts: ${error.message}`);
    }
    return hydrateCarts(data ?? []);
  },

  async findByUserId(userId: string): Promise<SerializedCart | null> {
    if (!isValidUuid(userId)) return null;

    const { data, error } = await getSupabaseClient()
      .from('carts')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      throw new AppError(500, `Failed to fetch cart: ${error.message}`);
    }
    if (!data) return null;

    const [hydrated] = await hydrateCarts([data]);
    return hydrated ?? null;
  },

  async createEmptyForUser(userId: string): Promise<SerializedCart> {
    const cartRow = await ensureCartRow(userId);
    const { error } = await getSupabaseClient()
      .from('cart_items')
      .delete()
      .eq('cart_id', cartRow.id);

    if (error) {
      throw new AppError(500, `Failed to reset cart items: ${error.message}`);
    }

    const [hydrated] = await hydrateCarts([cartRow]);
    if (!hydrated) {
      throw new AppError(404, 'Cart owner not found');
    }
    return hydrated;
  },

  async getOrCreateByUserId(userId: string): Promise<SerializedCart> {
    const cartRow = await ensureCartRow(userId);
    const [hydrated] = await hydrateCarts([cartRow]);
    if (!hydrated) {
      throw new AppError(404, 'Cart owner not found');
    }
    return hydrated;
  },

  async addProduct(
    userId: string,
    productId: string,
    count: number
  ): Promise<SerializedCart> {
    if (!isValidUuid(productId)) {
      throw new AppError(400, 'Invalid product identifier');
    }

    const cartRow = await ensureCartRow(userId);
    const db = getSupabaseClient();

    const { data: existingItem, error: itemLookupError } = await db
      .from('cart_items')
      .select('*')
      .eq('cart_id', cartRow.id)
      .eq('product_id', productId)
      .maybeSingle();

    if (itemLookupError) {
      throw new AppError(500, `Failed to check cart item: ${itemLookupError.message}`);
    }

    if (existingItem) {
      const { error: updateError } = await db
        .from('cart_items')
        .update({ count: existingItem.count + count })
        .eq('id', existingItem.id);

      if (updateError) {
        throw new AppError(500, `Failed to increment cart item: ${updateError.message}`);
      }
    } else {
      const { error: insertError } = await db.from('cart_items').insert({
        cart_id: cartRow.id,
        product_id: productId,
        count,
      });

      if (insertError) {
        throw new AppError(400, `Failed to add item to cart: ${insertError.message}`);
      }
    }

    const [hydrated] = await hydrateCarts([cartRow]);
    if (!hydrated) {
      throw new AppError(404, 'Cart owner not found');
    }
    return hydrated;
  },

  async removeProduct(
    userId: string,
    productId: string
  ): Promise<SerializedCart> {
    if (!isValidUuid(userId) || !isValidUuid(productId)) {
      throw new AppError(400, 'Invalid user or product identifier');
    }

    const cartRow = await ensureCartRow(userId);
    const { data: deleted, error } = await getSupabaseClient()
      .from('cart_items')
      .delete()
      .eq('cart_id', cartRow.id)
      .eq('product_id', productId)
      .select('id');

    if (error) {
      throw new AppError(500, `Failed to remove item from cart: ${error.message}`);
    }
    if (!deleted || deleted.length === 0) {
      throw new AppError(404, 'Product not found in cart');
    }

    const [hydrated] = await hydrateCarts([cartRow]);
    if (!hydrated) {
      throw new AppError(404, 'Cart owner not found');
    }
    return hydrated;
  },

  async clearByUserId(userId: string): Promise<{ cleared: boolean }> {
    if (!isValidUuid(userId)) {
      throw new AppError(400, 'Invalid user identifier');
    }

    const db = getSupabaseClient();
    const { data: cartRow, error: findError } = await db
      .from('carts')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle();

    if (findError) {
      throw new AppError(500, `Failed to lookup cart: ${findError.message}`);
    }

    if (cartRow) {
      const { error: clearError } = await db
        .from('cart_items')
        .delete()
        .eq('cart_id', cartRow.id);

      if (clearError) {
        throw new AppError(500, `Failed to clear cart items: ${clearError.message}`);
      }
    }

    return { cleared: true };
  },
};

export default CartModel;
