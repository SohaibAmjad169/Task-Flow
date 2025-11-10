import { Request, Response, NextFunction } from 'express';
import { JwtFactory } from '../factories/jwtFactory';
import { AppError } from '../errors/AppError';
import { STATUS } from '../constants/statusCodes';

export const authMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  try {
    const auth = req.headers.authorization;
    if (!auth) throw new AppError('Authorization header missing', STATUS.UNAUTHORIZED);
    const parts = auth.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') throw new AppError('Malformed authorization header', STATUS.UNAUTHORIZED);
    const token = parts[1];
    const payload = JwtFactory.verify<{ userId: string; email: string }>(token);
    req.user = payload;
    next();
  } catch (err) {
    next(err);
  }
};
