import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/authService';
import { STATUS } from '../constants/statusCodes';

export const AuthController = {
  register: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password, name } = req.body;
      const result = await AuthService.register(email, password, name);
      res.status(STATUS.CREATED).json({ user: { id: result.user._id, email: result.user.email, name: result.user.name }, token: result.token });
    } catch (err) {
      next(err);
    }
  },

  login: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;
      const result = await AuthService.login(email, password);
      res.status(STATUS.OK).json({ user: { id: result.user._id, email: result.user.email, name: result.user.name }, token: result.token });
    } catch (err) {
      next(err);
    }
  }
};
