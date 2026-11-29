import { Router } from 'express';
import ProductController from '../controllers/product.controller.js';
import { adminAuth } from '../middlewares/auth.middleware.js';
import {
  productWriteSchema,
  validateBody,
} from '../middlewares/validate.middleware.js';

const productsRouter = Router();

productsRouter.get('/', ProductController.getAll);
productsRouter.get('/:id', ProductController.getById);
productsRouter.post(
  '/',
  adminAuth,
  validateBody(productWriteSchema),
  ProductController.save
);
productsRouter.put(
  '/:id',
  adminAuth,
  validateBody(productWriteSchema),
  ProductController.updateById
);
productsRouter.delete('/:id', adminAuth, ProductController.deleteById);

export default productsRouter;
