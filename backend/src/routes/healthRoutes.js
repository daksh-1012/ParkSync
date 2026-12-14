import { Router } from 'express';
import mongoose from 'mongoose';
import { databaseState } from '../config/db.js';
const router = Router();
router.get('/', (_req, res) => {
  const database = databaseState();
  const connected = database === 'connected';
  res.status(connected ? 200 : 503).json({ success: connected, data: { service: 'parksync-backend', status: connected ? 'ok' : 'degraded', database, timestamp: new Date().toISOString(), mongooseReadyState: mongoose.connection.readyState } });
});
export default router;

