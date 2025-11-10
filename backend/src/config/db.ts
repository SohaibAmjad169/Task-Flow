import mongoose from 'mongoose';

export async function connectDB(): Promise<void> {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI not defined');
  await mongoose.connect(uri);
  console.log('[db] MongoDB connected');
}
