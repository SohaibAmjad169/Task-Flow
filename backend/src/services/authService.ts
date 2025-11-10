import bcrypt from 'bcrypt';
import { UserRepository } from '../repositories/userRepository';
import { JwtFactory } from '../factories/jwtFactory';
import { AppError } from '../errors/AppError';
import { STATUS } from '../constants/statusCodes';

const SALT_ROUNDS = 10;

export const AuthService = {
  register: async (email: string, password: string, name?: string) => {
    const existing = await UserRepository.findByEmail(email);
    if (existing) throw new AppError('Email already registered', STATUS.CONFLICT);
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await UserRepository.create({ email, name, passwordHash } as any);
    const token = JwtFactory.sign({ userId: (user._id as any).toString(), email: user.email });
    return { user, token };
  },

  login: async (email: string, password: string) => {
    const user = await UserRepository.findByEmail(email);
    if (!user) throw new AppError('Invalid credentials', STATUS.UNAUTHORIZED);
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new AppError('Invalid credentials', STATUS.UNAUTHORIZED);
    const token = JwtFactory.sign({ userId: (user._id as any).toString(), email: user.email });
    return { user, token };
  }
};
