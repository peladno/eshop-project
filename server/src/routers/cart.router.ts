import { Router } from 'express';
import CartController from '../controllers/cart.controller.js';
import { userAuth } from '../middlewares/auth.middleware.js';
import {
  addCartItemSchema,
  validateBody,
} from '../middlewares/validate.middleware.js';

const cartRouter = Router();

cartRouter.get('/', userAuth, CartController.getAll);
cartRouter.post('/:id', userAuth, CartController.saveCart);
cartRouter.get('/:id/products', userAuth, CartController.getCartById);
cartRouter.post(
  '/:id/products',
  userAuth,
  validateBody(addCartItemSchema),
  CartController.addProductToCart
);
cartRouter.delete('/:id/products', userAuth, CartController.deleteCartById);
cartRouter.delete(
  '/:id/products/:id_product',
  userAuth,
  CartController.deleteProductCart
);

export default cartRouter;
