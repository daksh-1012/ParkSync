import bcrypt from 'bcrypt';
import { env } from '../config/env.js';

export const hashPassword = (password) => bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
export const comparePassword = (password, hash) => bcrypt.compare(password, hash);

