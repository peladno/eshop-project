import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import createApp from '../src/app.js';
import { signUserToken } from '../src/middlewares/auth.middleware.js';
import CartModel from '../src/models/cart.model.js';
import MessageModel from '../src/models/message.model.js';
import OrderModel from '../src/models/order.model.js';
import ProductModel from '../src/models/product.model.js';
import UserModel from '../src/models/user.model.js';
import type {
  PublicUser,
  SerializedCart,
  SerializedOrder,
  SerializedProduct,
} from '../src/types/domain.types.js';

const USER_ID = '11111111-1111-4111-8111-111111111111';
const ADMIN_ID = '22222222-2222-4222-8222-222222222222';
const PRODUCT_ID = '33333333-3333-4333-8333-333333333333';
const CART_ID = '44444444-4444-4444-8444-444444444444';
const ORDER_ID = '55555555-5555-4555-8555-555555555555';

const sampleUser: PublicUser = {
  _id: USER_ID,
  username: 'alex',
  email: 'alex@example.com',
  name: 'Alex Mercer',
  address: '101 Industrial Way',
  phone: '+56912345678',
  photo: 'https://placehold.co/200x200/png',
  role: 'user',
};

const sampleAdmin: PublicUser = {
  ...sampleUser,
  _id: ADMIN_ID,
  username: 'admin',
  email: 'admin@example.com',
  role: 'admin',
};

const sampleProduct: SerializedProduct = {
  _id: PRODUCT_ID,
  name: 'Studio Headphones',
  description: 'Neutral reference planar headphones',
  code: 1002,
  photo: 'https://placehold.co/400x400/png',
  price: 340,
  stock: 15,
  category: 'Headphones',
  timeStamp: '11/29/2026, 9:00:00 PM',
};

describe('KOVA Express 5 + Supabase MVC API', () => {
  const app = createApp();
  const userToken = signUserToken(sampleUser);
  const adminToken = signUserToken(sampleAdmin);

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('404 & Auth Middleware Guards', () => {
    it('returns 404 JSON on unknown routes', async () => {
      const res = await request(app).get('/unknown-endpoint');
      expect(res.status).toBe(404);
      expect(res.body.error).toBe(-2);
    });

    it('returns 401 immediately when Authorization header is missing on protected user routes', async () => {
      const res = await request(app).get('/login/success');
      expect(res.status).toBe(401);
      expect(res.body.message).toBe('No token provided');
    });

    it('returns 401 when Authorization header is missing on admin routes (no crash)', async () => {
      const res = await request(app).delete(`/products/${PRODUCT_ID}`);
      expect(res.status).toBe(401);
    });

    it('returns 403 when a non-admin user attempts product mutation', async () => {
      const res = await request(app)
        .post('/products')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'Camera',
          description: 'Rangefinder camera body',
          code: '1001',
          photo: 'https://placehold.co/400x400/png',
          price: '999',
          stock: '5',
          category: 'Cameras',
        });

      expect(res.status).toBe(403);
    });
  });

  describe('User Auth Routes', () => {
    it('creates a new user via POST /signup and returns 409 on duplicates', async () => {
      vi.spyOn(UserModel, 'existsByUsernameOrEmail')
        .mockResolvedValueOnce(false)
        .mockResolvedValueOnce(true);
      vi.spyOn(UserModel, 'create').mockResolvedValue(sampleUser);

      const signupPayload = {
        username: 'alex',
        email: 'alex@example.com',
        name: 'Alex Mercer',
        address: '101 Industrial Way',
        phone: '+56912345678',
        photo: 'https://placehold.co/200x200/png',
        password: 'StrongPassword1!',
      };

      const createdRes = await request(app).post('/signup').send(signupPayload);
      expect(createdRes.status).toBe(200);
      expect(createdRes.body.success).toBe(true);
      expect(createdRes.body.user._id).toBe(USER_ID);
      expect(createdRes.body.user.password_hash).toBeUndefined();

      const conflictRes = await request(app).post('/signup').send(signupPayload);
      expect(conflictRes.status).toBe(409);
    });

    it('signs in via POST /login and hydrates session via GET /login/success', async () => {
      vi.spyOn(UserModel, 'verifyCredentials').mockResolvedValue(sampleUser);
      vi.spyOn(UserModel, 'findById').mockResolvedValue(sampleUser);

      const loginRes = await request(app)
        .post('/login')
        .send({ username: 'alex', password: 'StrongPassword1!' });

      expect(loginRes.status).toBe(200);
      expect(loginRes.body.token).toEqual(expect.any(String));
      expect(loginRes.body.user.username).toBe('alex');

      const sessionRes = await request(app)
        .get('/login/success')
        .set('Authorization', `Bearer ${loginRes.body.token as string}`);

      expect(sessionRes.status).toBe(200);
      expect(sessionRes.body.auth).toBe(true);
      expect(sessionRes.body.user._id).toBe(USER_ID);
    });
  });

  describe('Products CRUD & Filtering', () => {
    it('lists filtered products via GET /products and handles 404 on GET /products/:id', async () => {
      const findAllSpy = vi
        .spyOn(ProductModel, 'findAll')
        .mockResolvedValue([sampleProduct]);
      vi.spyOn(ProductModel, 'findById').mockResolvedValueOnce(null);

      const listRes = await request(app).get(
        '/products?keyword=Studio&category=Headphones'
      );
      expect(listRes.status).toBe(200);
      expect(listRes.body).toHaveLength(1);
      expect(findAllSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          keyword: 'Studio',
          category: 'Headphones',
        })
      );

      const missingRes = await request(app).get('/products/non-existent');
      expect(missingRes.status).toBe(404);
    });

    it('accepts both numeric strings and numbers when creating/updating products as admin', async () => {
      const createSpy = vi
        .spyOn(ProductModel, 'create')
        .mockResolvedValue(sampleProduct);
      vi.spyOn(ProductModel, 'updateById').mockResolvedValue({
        ...sampleProduct,
        price: 360,
      });
      vi.spyOn(ProductModel, 'deleteById').mockResolvedValue(sampleProduct);

      // Client sends stringified numeric values
      const createRes = await request(app)
        .post('/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Studio Headphones',
          description: 'Neutral reference planar headphones',
          code: '1002',
          photo: 'https://placehold.co/400x400/png',
          price: '340',
          stock: '15',
          category: 'Headphones',
        });

      expect(createRes.status).toBe(201);
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          code: 1002,
          price: 340,
          stock: 15,
        })
      );

      // Direct JSON numbers also succeed
      const updateRes = await request(app)
        .put(`/products/${PRODUCT_ID}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Studio Headphones',
          description: 'Neutral reference planar headphones',
          code: 1002,
          photo: 'https://placehold.co/400x400/png',
          price: 360,
          stock: 12,
          category: 'Headphones',
        });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.price).toBe(360);

      const deleteRes = await request(app)
        .delete(`/products/${PRODUCT_ID}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(deleteRes.status).toBe(200);
    });

    it('rejects empty/invalid product payloads with 400', async () => {
      const res = await request(app)
        .post('/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});
      expect(res.status).toBe(400);
    });
  });

  describe('Cart, Orders & Messages', () => {
    const populatedCart: SerializedCart = {
      _id: CART_ID,
      timeStamp: '11/29/2026, 9:05:00 PM',
      user: sampleUser,
      products: [{ _id: sampleProduct, count: 2 }],
    };

    const createdOrder: SerializedOrder = {
      _id: ORDER_ID,
      timeStamp: '11/29/2026, 9:10:00 PM',
      user: sampleUser,
      total: 680,
      products: [{ _id: sampleProduct, count: 2 }],
    };

    it('supports cart add/get/clear and order checkout flow', async () => {
      vi.spyOn(CartModel, 'addProduct').mockResolvedValue(populatedCart);
      vi.spyOn(CartModel, 'getOrCreateByUserId').mockResolvedValue(populatedCart);
      vi.spyOn(CartModel, 'findByUserId').mockResolvedValue(populatedCart);
      vi.spyOn(CartModel, 'clearByUserId').mockResolvedValue({ cleared: true });
      vi.spyOn(OrderModel, 'createFromCart').mockResolvedValue(createdOrder);
      vi.spyOn(OrderModel, 'findAllByUserId').mockResolvedValue([createdOrder]);

      const addRes = await request(app)
        .post(`/cart/${USER_ID}/products`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ ...sampleProduct, count: 2 });
      expect(addRes.status).toBe(200);
      expect(addRes.body.products[0].count).toBe(2);

      const shopRes = await request(app)
        .post(`/orders/${USER_ID}/shop`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(shopRes.status).toBe(200);
      expect(shopRes.body.cart.total).toBe(680);
      expect(shopRes.body.cart.user._id).toBe(USER_ID);

      const ordersRes = await request(app)
        .get(`/orders/${USER_ID}/allOrders`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(ordersRes.status).toBe(200);
      expect(ordersRes.body).toHaveLength(1);
    });

    it('persists and retrieves chat messages via HTTP endpoints', async () => {
      const sampleMsg = {
        _id: '66666666-6666-4666-8666-666666666666',
        from: USER_ID,
        body: 'Hello support!',
        createdAt: new Date().toISOString(),
      };
      vi.spyOn(MessageModel, 'create').mockResolvedValue(sampleMsg);
      vi.spyOn(MessageModel, 'findAll').mockResolvedValue([sampleMsg]);

      const postRes = await request(app)
        .post('/messages/addMessages')
        .send({ from: USER_ID, body: 'Hello support!' });
      expect(postRes.status).toBe(201);

      const getLegacyRes = await request(app).get('/messages/getMesssages');
      expect(getLegacyRes.status).toBe(200);
      expect(getLegacyRes.body).toHaveLength(1);
    });
  });
});
