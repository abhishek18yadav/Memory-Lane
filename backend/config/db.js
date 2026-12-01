/**
 * MongoDB connection via Mongoose.
 * In development, if MONGODB_URI is missing, an in-memory MongoDB is started
 * (mongodb-memory-server) so the app can run without any setup. Data is lost on restart.
 */
import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
  let uri = env.mongoUri;

  if (!uri) {
    if (env.isProduction) throw new Error('MONGODB_URI must be set in production');
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('memorylane');
    console.warn('[db] MONGODB_URI not set - using a temporary in-memory MongoDB.');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log(`[db] MongoDB connected (${mongoose.connection.name})`);
}
