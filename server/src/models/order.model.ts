import { getSupabaseClient } from '../config/supabase.js';
import type { ProductRow } from '../types/database.types.js';
import {
  AppError,
  type SerializedCart,
  type SerializedCartItem,
  type SerializedOrder,
} from '../types/domain.types.js';
import {
  formatTimestamp,
  isValidUuid,
  serializeProductRow,
  serializeUserRow,
} from './mappers.js';

export const OrderModel = {
  async createFromCart(cart: SerializedCart): Promise<SerializedOrder> {
    if (cart.products.length === 0) {
      throw new AppError(400, 'Cannot create order from an empty cart');
    }

    const total = cart.products.reduce(
      (sum, entry) => sum + entry._id.price * entry.count,
      0
    );

    const db = getSupabaseClient();
    const { data: orderRow, error: orderError } = await db
      .from('orders')
      .insert({
        user_id: cart.user._id,
        total,
      })
      .select('*')
      .single();

    if (orderError || !orderRow) {
      throw new AppError(
        500,
        `Failed to create order: ${orderError?.message ?? 'unknown error'}`
      );
    }

    const orderItemsPayload = cart.products.map((entry) => ({
      order_id: orderRow.id,
      product_id: entry._id._id,
      product_name: entry._id.name,
      unit_price: entry._id.price,
      count: entry.count,
    }));

    const { error: itemsError } = await db
      .from('order_items')
      .insert(orderItemsPayload);

    if (itemsError) {
      throw new AppError(500, `Failed to record order items: ${itemsError.message}`);
    }

    return {
      _id: orderRow.id,
      timeStamp: formatTimestamp(orderRow.created_at),
      user: cart.user,
      total: Number(orderRow.total),
      products: cart.products,
    };
  },

  async findAllByUserId(userId: string): Promise<SerializedOrder[]> {
    if (!isValidUuid(userId)) return [];

    const db = getSupabaseClient();
    const [userResult, ordersResult] = await Promise.all([
      db.from('users').select('*').eq('id', userId).maybeSingle(),
      db
        .from('orders')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
    ]);

    if (userResult.error) {
      throw new AppError(500, `Failed to load order owner: ${userResult.error.message}`);
    }
    if (ordersResult.error) {
      throw new AppError(500, `Failed to load orders: ${ordersResult.error.message}`);
    }

    const userRow = userResult.data;
    const orderRows = ordersResult.data ?? [];
    if (!userRow || orderRows.length === 0) {
      return [];
    }

    const orderIds = orderRows.map((o) => o.id);
    const { data: orderItemRows, error: itemsError } = await db
      .from('order_items')
      .select('*')
      .in('order_id', orderIds);

    if (itemsError) {
      throw new AppError(500, `Failed to load order items: ${itemsError.message}`);
    }

    const items = orderItemRows ?? [];
    const productIds = [
      ...new Set(
        items
          .map((item) => item.product_id)
          .filter((id): id is string => Boolean(id))
      ),
    ];

    let productsById = new Map<string, ProductRow>();
    if (productIds.length > 0) {
      const { data: productRows, error: productsError } = await db
        .from('products')
        .select('*')
        .in('id', productIds);

      if (productsError) {
        throw new AppError(500, `Failed to load order products: ${productsError.message}`);
      }
      productsById = new Map((productRows ?? []).map((p) => [p.id, p]));
    }

    const itemsByOrderId = new Map<string, SerializedCartItem[]>();
    for (const item of items) {
      const liveProduct = item.product_id
        ? productsById.get(item.product_id)
        : undefined;

      const serializedProduct = liveProduct
        ? serializeProductRow(liveProduct)
        : {
            _id: item.product_id ?? item.id,
            name: item.product_name,
            description: '',
            code: 0,
            photo: '',
            price: Number(item.unit_price),
            stock: 0,
            category: 'Archived',
            timeStamp: '',
          };

      const group = itemsByOrderId.get(item.order_id) ?? [];
      group.push({
        _id: serializedProduct,
        count: item.count,
      });
      itemsByOrderId.set(item.order_id, group);
    }

    const publicUser = serializeUserRow(userRow);

    return orderRows.map((orderRow) => ({
      _id: orderRow.id,
      timeStamp: formatTimestamp(orderRow.created_at),
      user: publicUser,
      total: Number(orderRow.total),
      products: itemsByOrderId.get(orderRow.id) ?? [],
    }));
  },
};

export default OrderModel;
