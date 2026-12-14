import { User } from '../models/User.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';

const responseUser = (user) => ({ id: user.id, name: user.name, email: user.email, role: user.role, operatorApprovalStatus: user.operatorApprovalStatus });

export async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;
    const existing = await User.exists({ email });
    if (existing) return res.status(409).json({ success: false, error: 'Email is already registered' });
    const user = await User.create({ name, email, passwordHash: await hashPassword(password), role, operatorApprovalStatus: role === 'operator' ? 'pending' : 'not_applicable' });
    res.status(201).json({ success: true, data: { user: responseUser(user), token: signToken(user) } });
  } catch (err) { next(err); }
}

export async function login(req, res, next) {
  try {
    const user = await User.findOne({ email: req.body.email }).select('+passwordHash');
    if (!user || !user.isActive || !(await comparePassword(req.body.password, user.passwordHash))) return res.status(401).json({ success: false, error: 'Invalid email or password' });
    res.json({ success: true, data: { user: responseUser(user), token: signToken(user) } });
  } catch (err) { next(err); }
}

export function me(req, res) { res.json({ success: true, data: { user: responseUser(req.user) } }); }
export function operatorApproval(_req, res) { res.json({ success: true, data: { message: 'Operator approval foundation is ready; approval workflow is scheduled for the facility phase.' } }); }

