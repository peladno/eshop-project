import { getSupabaseClient } from '../config/supabase.js';
import {
  AppError,
  type ProductQueryFilters,
  type ProductWriteInput,
  type SerializedProduct,
} from '../types/domain.types.js';
import { isValidUuid, serializeProductRow } from './mappers.js';

export const ProductModel = {
  async findAll(filters: ProductQueryFilters = {}): Promise<SerializedProduct[]> {
    let query = getSupabaseClient()
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (filters.keyword) {
      query = query.ilike('name', `%${filters.keyword}%`);
    }
    if (filters.category) {
      query = query.eq('category', filters.category);
    }
    if (filters.minPrice !== undefined) {
      query = query.gte('price', filters.minPrice);
    }
    if (filters.strictMinPrice !== undefined) {
      query = query.gt('price', filters.strictMinPrice);
    }
    if (filters.maxPrice !== undefined) {
      query = query.lte('price', filters.maxPrice);
    }
    if (filters.strictMaxPrice !== undefined) {
      query = query.lt('price', filters.strictMaxPrice);
    }

    const { data, error } = await query;
    if (error) {
      throw new AppError(500, `Failed to fetch products: ${error.message}`);
    }

    return (data ?? []).map(serializeProductRow);
  },

  async findById(productId: string): Promise<SerializedProduct | null> {
    if (!isValidUuid(productId)) return null;

    const { data, error } = await getSupabaseClient()
      .from('products')
      .select('*')
      .eq('id', productId)
      .maybeSingle();

    if (error) {
      throw new AppError(500, `Failed to load product: ${error.message}`);
    }

    return data ? serializeProductRow(data) : null;
  },

  async create(input: ProductWriteInput): Promise<SerializedProduct> {
    const { data, error } = await getSupabaseClient()
      .from('products')
      .insert({
        name: input.name,
        description: input.description,
        code: input.code,
        photo: input.photo,
        price: input.price,
        stock: input.stock,
        category: input.category,
      })
      .select('*')
      .single();

    if (error || !data) {
      throw new AppError(
        500,
        `Failed to create product: ${error?.message ?? 'unknown error'}`
      );
    }

    return serializeProductRow(data);
  },

  async updateById(
    productId: string,
    input: ProductWriteInput
  ): Promise<SerializedProduct | null> {
    if (!isValidUuid(productId)) return null;

    const { data, error } = await getSupabaseClient()
      .from('products')
      .update({
        name: input.name,
        description: input.description,
        code: input.code,
        photo: input.photo,
        price: input.price,
        stock: input.stock,
        category: input.category,
      })
      .eq('id', productId)
      .select('*')
      .maybeSingle();

    if (error) {
      throw new AppError(500, `Failed to update product: ${error.message}`);
    }

    return data ? serializeProductRow(data) : null;
  },

  async deleteById(productId: string): Promise<SerializedProduct | null> {
    if (!isValidUuid(productId)) return null;

    const { data, error } = await getSupabaseClient()
      .from('products')
      .delete()
      .eq('id', productId)
      .select('*')
      .maybeSingle();

    if (error) {
      throw new AppError(500, `Failed to delete product: ${error.message}`);
    }

    return data ? serializeProductRow(data) : null;
  },
};

export default ProductModel;
