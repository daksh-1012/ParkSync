import { app } from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { createServer } from 'node:http';
import { initializeRealtime } from './services/realtimeService.js';

try {
  const database = await connectDatabase();
  if (!database.connected) console.warn(`Database not connected: ${database.reason}`);
  const httpServer = createServer(app);
  initializeRealtime(httpServer);
  httpServer.listen(env.PORT, () => console.log(`ParkSync API listening on port ${env.PORT}`));
} catch (error) {
  console.error('Failed to connect to MongoDB:', error.message);
  process.exitCode = 1;
}

