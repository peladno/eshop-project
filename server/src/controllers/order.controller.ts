import type { Request, Response } from 'express';
import CartModel from '../models/cart.model.js';
import OrderModel from '../models/order.model.js';
import { sendOrderConfirmationEmail } from '../utils/mailer.js';

export const OrderController = {
  async orderProcess(
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> {
    const currentCart = await CartModel.findByUserId(req.params.id);
    if (!currentCart || currentCart.products.length === 0) {
      res.status(404).json({ message: 'Cart not found or empty' });
      return;
    }

    const createdOrder = await OrderModel.createFromCart(currentCart);
    void sendOrderConfirmationEmail(currentCart, createdOrder._id);

    res.status(200).json({
      message: 'Product in process',
      cart: createdOrder,
    });
  },

  async allOrders(req: Request<{ id: string }>, res: Response): Promise<void> {
    const orders = await OrderModel.findAllByUserId(req.params.id);
    res.status(200).json(orders);
  },
};

export default OrderController;
