import { Router } from 'express';
import OrderController from '../controllers/order.controller.js';
import { userAuth } from '../middlewares/auth.middleware.js';

const orderRouter = Router();

orderRouter.post('/:id/shop', userAuth, OrderController.orderProcess);
orderRouter.get('/:id/allOrders', userAuth, OrderController.allOrders);

export default orderRouter;
