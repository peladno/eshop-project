import express, { type Express } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import logger from './logger/logger.js';
import userRouter from './routers/user.router.js';
import productsRouter from './routers/products.router.js';
import cartRouter from './routers/cart.router.js';
import orderRouter from './routers/order.router.js';
import messageRouter from './routers/message.router.js';
import { errorHandler, routeNotFound } from './middlewares/error.middleware.js';

export function createApp(): Express {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(
    cors({
      origin: env.webOrigin,
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      credentials: true,
    })
  );
  app.use(cookieParser());

  app.use((req, _res, next) => {
    logger.info(`Route: ${req.path}, Method: ${req.method}`);
    next();
  });

  app.use('/', userRouter);
  app.use('/products', productsRouter);
  app.use('/cart', cartRouter);
  app.use('/orders', orderRouter);
  app.use('/messages', messageRouter);

  app.use(routeNotFound);
  app.use(errorHandler);

  return app;
}

export default createApp;
