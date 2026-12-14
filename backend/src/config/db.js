import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDatabase() {
  if (!env.MONGODB_URI) return { connected: false, reason: 'MONGODB_URI is not configured' };
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  return { connected: true };
}

export function databaseState() {
  return mongoose.connection.readyState === 1 ? 'connected' : 'not_connected';
}

