import type { NextFunction, Request, Response } from 'express';
import { z, type ZodType } from 'zod';
import { PRODUCT_CATEGORIES } from '../types/domain.types.js';

export const signupSchema = z.object({
  username: z.string().trim().min(1, 'Username is required').max(30),
  email: z.string().trim().email('Valid email is required'),
  name: z.string().trim().min(1, 'Name is required').max(80),
  address: z.string().trim().min(1, 'Address is required').max(160),
  phone: z.string().trim().min(5, 'Phone is required').max(30),
  photo: z.string().trim().url('Photo must be a valid URL'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export const productWriteSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required').max(120),
  description: z.string().trim().min(1, 'Description is required').max(1000),
  code: z.coerce
    .number({ invalid_type_error: 'Code must be numeric' })
    .int('Code must be an integer')
    .positive('Code must be positive'),
  photo: z.string().trim().url('Photo must be a valid URL'),
  price: z.coerce
    .number({ invalid_type_error: 'Price must be numeric' })
    .positive('Price must be greater than 0'),
  stock: z.coerce
    .number({ invalid_type_error: 'Stock must be numeric' })
    .int('Stock must be an integer')
    .positive('Stock must be greater than 0'),
  category: z.enum(PRODUCT_CATEGORIES),
});

export const addCartItemSchema = z.object({
  _id: z.string().trim().min(1, 'Product _id is required'),
  count: z.coerce.number().int().min(1).default(1),
});

export const createMessageSchema = z.object({
  from: z.string().trim().min(1, 'Sender id is required'),
  body: z.string().trim().min(1, 'Message body is required').max(1000),
});

export function validateBody<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      res.status(400).json({
        error_description: firstIssue?.message ?? 'Invalid request payload',
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }

    req.body = parsed.data;
    next();
  };
}
