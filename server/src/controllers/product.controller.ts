import type { Request, Response } from 'express';
import ProductModel from '../models/product.model.js';
import type {
  ProductQueryFilters,
  ProductWriteInput,
} from '../types/domain.types.js';

function parseOptionalNumber(raw: unknown): number | undefined {
  if (typeof raw !== 'string' || raw.trim() === '') return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function extractProductFilters(query: Request['query']): ProductQueryFilters {
  const priceRange =
    typeof query.price === 'object' && query.price !== null && !Array.isArray(query.price)
      ? (query.price as Record<string, unknown>)
      : {};

  return {
    keyword: typeof query.keyword === 'string' ? query.keyword.trim() : undefined,
    category:
      typeof query.category === 'string' ? query.category.trim() : undefined,
    minPrice: parseOptionalNumber(priceRange.gte ?? query.minPrice),
    strictMinPrice: parseOptionalNumber(priceRange.gt),
    maxPrice: parseOptionalNumber(priceRange.lte ?? query.maxPrice),
    strictMaxPrice: parseOptionalNumber(priceRange.lt),
  };
}

export const ProductController = {
  async getAll(req: Request, res: Response): Promise<void> {
    const filters = extractProductFilters(req.query);
    const products = await ProductModel.findAll(filters);
    res.status(200).json(products);
  },

  async getById(req: Request<{ id: string }>, res: Response): Promise<void> {
    const product = await ProductModel.findById(req.params.id);
    if (!product) {
      res.status(404).json({
        error_description: `Product ${req.params.id} not found`,
      });
      return;
    }
    res.status(200).json(product);
  },

  async save(req: Request, res: Response): Promise<void> {
    const created = await ProductModel.create(req.body as ProductWriteInput);
    res.status(201).json(created);
  },

  async updateById(req: Request<{ id: string }>, res: Response): Promise<void> {
    const updated = await ProductModel.updateById(
      req.params.id,
      req.body as ProductWriteInput
    );
    if (!updated) {
      res.status(404).json({
        error_description: `Product ${req.params.id} not found`,
      });
      return;
    }
    res.status(200).json(updated);
  },

  async deleteById(req: Request<{ id: string }>, res: Response): Promise<void> {
    const deleted = await ProductModel.deleteById(req.params.id);
    if (!deleted) {
      res.status(404).json({
        error_description: `Product ${req.params.id} not found`,
      });
      return;
    }
    res.status(200).json(deleted);
  },
};

export default ProductController;
