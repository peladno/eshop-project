import { Router } from 'express';
import MessageController from '../controllers/message.controller.js';
import {
  createMessageSchema,
  validateBody,
} from '../middlewares/validate.middleware.js';

const messageRouter = Router();

messageRouter.post(
  '/addMessages',
  validateBody(createMessageSchema),
  MessageController.addMessage
);
messageRouter.get('/getMessages', MessageController.getAllMessages);
// Backward-compatible alias matching legacy endpoint spelling
messageRouter.get('/getMesssages', MessageController.getAllMessages);

export default messageRouter;
