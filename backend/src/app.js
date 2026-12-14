import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { env } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import coreRoutes from './routes/coreRoutes.js';
import { notFound, errorHandler } from './middleware/error.js';

export const app = express();
app.set('trust proxy', env.NODE_ENV === 'production' ? 1 : false);
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((value) => value.trim()) }));
app.use(express.json({ limit: '20kb' }));
app.use(rateLimit({ windowMs: env.RATE_LIMIT_WINDOW_MS, limit: env.RATE_LIMIT_MAX, standardHeaders: true, legacyHeaders: false }));
app.get('/', (_req, res) => res.json({ success: true, data: { name: 'ParkSync API', version: 'v1' } }));
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1', coreRoutes);
app.use(notFound);
app.use(errorHandler);

