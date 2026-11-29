import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { describe, expect, it, vi } from 'vitest';
import {
  adminAuth,
  signUserToken,
  userAuth,
} from '../../src/middlewares/auth.middleware.js';
import { AppError, type PublicUser } from '../../src/types/domain.types.js';

const mockUser: PublicUser = {
  _id: '11111111-1111-4111-8111-111111111111',
  username: 'member',
  email: 'member@example.com',
  name: 'Member User',
  address: '100 First Ave',
  phone: '+56912345678',
  photo: 'https://placehold.co/100x100/png',
  role: 'user',
};

function makeRequest(authorization?: string): Request {
  return {
    headers: authorization ? { authorization } : {},
  } as unknown as Request;
}

describe('Server Unit: auth.middleware', () => {
  it('attaches req.user and calls next() when userAuth receives a valid Bearer token', () => {
    const token = signUserToken(mockUser);
    const req = makeRequest(`Bearer ${token}`);
    const next = vi.fn();

    userAuth(req, {} as Response, next);

    expect(next).toHaveBeenCalledOnce();
    expect(req.user).toMatchObject({
      _id: mockUser._id,
      username: 'member',
    });
  });

  it('throws 401 AppError on missing or tampered tokens', () => {
    expect(() => userAuth(makeRequest(), {} as Response, vi.fn())).toThrowError(
      AppError
    );

    const wrongSecretToken = jwt.sign({ user: mockUser }, 'wrong-secret');
    expect(() =>
      userAuth(makeRequest(`Bearer ${wrongSecretToken}`), {} as Response, vi.fn())
    ).toThrow('Invalid token');
  });

  it('enforces admin role in adminAuth (403 for user, passes for admin)', () => {
    const memberToken = signUserToken(mockUser);
    expect(() =>
      adminAuth(makeRequest(`Bearer ${memberToken}`), {} as Response, vi.fn())
    ).toThrowError(expect.objectContaining({ statusCode: 403 }));

    const adminToken = signUserToken({ ...mockUser, role: 'admin' });
    const req = makeRequest(`Bearer ${adminToken}`);
    const next = vi.fn();
    adminAuth(req, {} as Response, next);

    expect(next).toHaveBeenCalledOnce();
    expect(req.user?.role).toBe('admin');
  });
});
