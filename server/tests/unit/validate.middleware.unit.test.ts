import type { Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import {
  addCartItemSchema,
  productWriteSchema,
  signupSchema,
  validateBody,
} from '../../src/middlewares/validate.middleware.js';

describe('Server Unit: validate.middleware', () => {
  it('coerces stringified numeric fields on productWriteSchema and calls next()', () => {
    const req = {
      body: {
        name: '  Rangefinder Camera  ',
        description: 'Compact machined digital camera body',
        code: '1001',
        photo: 'https://placehold.co/400x400/png',
        price: '1290.50',
        stock: '8',
        category: 'Cameras',
      },
    } as unknown as Request;

    const status = vi.fn().mockReturnThis();
    const json = vi.fn();
    const res = { status, json } as unknown as Response;
    const next = vi.fn();

    validateBody(productWriteSchema)(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(req.body).toEqual({
      name: 'Rangefinder Camera',
      description: 'Compact machined digital camera body',
      code: 1001,
      photo: 'https://placehold.co/400x400/png',
      price: 1290.5,
      stock: 8,
      category: 'Cameras',
    });
  });

  it('returns 400 JSON with structured issues when payload fails Zod validation', () => {
    const req = {
      body: {
        username: '',
        email: 'invalid-email',
      },
    } as unknown as Request;

    const json = vi.fn();
    const status = vi.fn(() => ({ json }));
    const res = { status } as unknown as Response;
    const next = vi.fn();

    validateBody(signupSchema)(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        error_description: expect.any(String),
        issues: expect.any(Array),
      })
    );
  });

  it('defaults count to 1 in addCartItemSchema when omitted', () => {
    const parsed = addCartItemSchema.parse({
      _id: '33333333-3333-4333-8333-333333333333',
    });
    expect(parsed.count).toBe(1);
  });
});
