import type { Request, Response } from 'express';
import MessageModel from '../models/message.model.js';

export const MessageController = {
  async addMessage(req: Request, res: Response): Promise<void> {
    const { from, body } = req.body as { from: string; body: string };
    const created = await MessageModel.create(from, body);
    res.status(201).json(created);
  },

  async getAllMessages(_req: Request, res: Response): Promise<void> {
    const messages = await MessageModel.findAll();
    res.status(200).json(messages);
  },
};

export default MessageController;
