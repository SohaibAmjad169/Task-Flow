import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';
import { STATUS } from '../constants/statusCodes';

export const errorMiddleware = (err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message, code: err.code || null });
  }
  console.error('[unexpected error]', err);
  return res.status(STATUS.INTERNAL_ERROR).json({ error: 'Internal server error' });
};
