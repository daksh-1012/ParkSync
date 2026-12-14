import { Router } from 'express';
import { register, login, me, operatorApproval } from '../controllers/authController.js';
import { registerSchema, loginSchema } from '../validators/authValidators.js';
import { validate } from '../middleware/validate.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/me', authenticate, me);
router.get('/operator-approval', authenticate, authorize('administrator'), operatorApproval);
export default router;

