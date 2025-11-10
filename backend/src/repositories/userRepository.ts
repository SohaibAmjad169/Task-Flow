import { UserModel, IUser } from '../models/User';

export const UserRepository = {
  create: (payload: Partial<IUser>) => UserModel.create(payload),
  findByEmail: (email: string) => UserModel.findOne({ email }).exec(),
  findById: (id: string) => UserModel.findById(id).exec()
};
