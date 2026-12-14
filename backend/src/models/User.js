import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['driver', 'operator', 'administrator'], default: 'driver', index: true },
  operatorApprovalStatus: { type: String, enum: ['not_applicable', 'pending', 'approved', 'rejected'], default: 'not_applicable' },
  isActive: { type: Boolean, default: true, index: true }
}, { timestamps: true });

userSchema.set('toJSON', { transform: (_doc, ret) => { delete ret.passwordHash; return ret; } });
export const User = mongoose.model('User', userSchema);

