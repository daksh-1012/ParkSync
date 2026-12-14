import { Router } from 'express';
import mongoose from 'mongoose';
import { databaseState } from '../config/db.js';
const router = Router();
router.get('/', (_req, res) => res.json({ success: true, data: { service: 'parksync-backend', status: 'ok', database: databaseState(), timestamp: new Date().toISOString(), mongooseReadyState: mongoose.connection.readyState } }));
export default router;

