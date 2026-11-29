import type { Request, Response } from 'express';
import CartModel from '../models/cart.model.js';

export const CartController = {
  async getAll(_req: Request, res: Response): Promise<void> {
    const carts = await CartModel.findAll();
    res.status(200).json(carts);
  },

  async saveCart(req: Request<{ id: string }>, res: Response): Promise<void> {
    const saved = await CartModel.createEmptyForUser(req.params.id);
    res.status(200).json(saved);
  },

  async getCartById(req: Request<{ id: string }>, res: Response): Promise<void> {
    const cart = await CartModel.getOrCreateByUserId(req.params.id);
    res.status(200).json(cart);
  },

  async addProductToCart(
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> {
    const { _id: productId, count } = req.body as {
      _id: string;
      count: number;
    };
    const updated = await CartModel.addProduct(req.params.id, productId, count);
    res.status(200).json(updated);
  },

  async deleteProductCart(
    req: Request<{ id: string; id_product: string }>,
    res: Response
  ): Promise<void> {
    const updated = await CartModel.removeProduct(
      req.params.id,
      req.params.id_product
    );
    res.status(200).json(updated);
  },

  async deleteCartById(
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> {
    const result = await CartModel.clearByUserId(req.params.id);
    res.status(200).json(result);
  },
};

export default CartController;
