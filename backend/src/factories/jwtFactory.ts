import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'change_me';

export const JwtFactory = {
  sign(payload: object) {
    return jwt.sign(payload, SECRET, { expiresIn: '7d' });
  },
  verify<T = any>(token: string) {
    return jwt.verify(token, SECRET) as T;
  }
};
