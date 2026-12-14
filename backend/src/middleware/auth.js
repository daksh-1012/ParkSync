import { User } from '../models/User.js';
import { verifyToken } from '../utils/jwt.js';

export async function authenticate(req, res, next) {
  try {
    const header = req.get('authorization');
    if (!header?.startsWith('Bearer ')) return res.status(401).json({ success: false, error: 'Authentication required' });
    const payload = verifyToken(header.slice(7));
    const user = await User.findById(payload.sub);
    if (!user || !user.isActive) return res.status(401).json({ success: false, error: 'Invalid or inactive account' });
    req.user = user;
    next();
  } catch { res.status(401).json({ success: false, error: 'Invalid or expired token' }); }
}

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ success: false, error: 'Insufficient permissions' });
  next();
};

