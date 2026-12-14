import { z } from 'zod';

const password = z.string().min(8).max(128);
export const registerSchema = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().email().max(254), password, role: z.enum(['driver', 'operator']).default('driver') });
export const loginSchema = z.object({ email: z.string().trim().email().max(254), password });

