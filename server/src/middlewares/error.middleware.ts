import type { NextFunction, Request, Response } from 'express';
import logger from '../logger/logger.js';
import { AppError } from '../types/domain.types.js';

export function routeNotFound(req: Request, res: Response): void {
  logger.warn(`Route ${req.originalUrl} (${req.method}) not implemented`);
  res.status(404).json({
    error: -2,
    descripcion: `Route ${req.originalUrl}, Method ${req.method} not implemented.`,
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error(err);
    }
    res.status(err.statusCode).json({
      message: err.message,
      error_description: err.message,
    });
    return;
  }

  logger.error(err instanceof Error ? err : String(err));
  res.status(500).json({
    message: 'Internal server error',
    error_description: 'Internal server error',
  });
}
