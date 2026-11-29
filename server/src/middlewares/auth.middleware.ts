import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError, type PublicUser } from '../types/domain.types.js';

interface TokenPayload {
  user: PublicUser;
}

export function signUserToken(user: PublicUser): string {
  return jwt.sign({ user }, env.jwtSecret, { expiresIn: '7d' });
}

function verifyRequestToken(req: Request): PublicUser {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError(401, 'No token provided');
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    throw new AppError(401, 'No token provided');
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as TokenPayload;
    if (!decoded?.user?._id) {
      throw new AppError(401, 'Invalid token');
    }
    return decoded.user;
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(401, 'Invalid token');
  }
}

export function userAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  req.user = verifyRequestToken(req);
  next();
}

export function adminAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const authenticatedUser = verifyRequestToken(req);
  if (authenticatedUser.role !== 'admin') {
    throw new AppError(403, 'Not authorized');
  }
  req.user = authenticatedUser;
  next();
}
