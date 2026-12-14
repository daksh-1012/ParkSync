import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z.string().min(1).optional(),
  JWT_SECRET: z.string().min(32).optional(),
  JWT_EXPIRES_IN: z.string().default('1d'),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(8).max(15).default(12),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100)
});

const parsed = schema.parse(process.env);
if (parsed.NODE_ENV === 'production' && !parsed.JWT_SECRET) throw new Error('JWT_SECRET must be explicitly configured in production');
if (parsed.NODE_ENV === 'production' && !parsed.MONGODB_URI) throw new Error('MONGODB_URI must be explicitly configured in production');

export const env = { ...parsed, JWT_SECRET: parsed.JWT_SECRET || 'development-only-secret-change-this-value-123456' };

