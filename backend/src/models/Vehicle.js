import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  registrationNumber: { type: String, required: true, trim: true, uppercase: true, match: /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{1,4}$/ },
  vehicleCategory: { type: String, enum: ['car', 'two_wheeler'], required: true },
  make: { type: String, trim: true, maxlength: 60 },
  model: { type: String, trim: true, maxlength: 60 },
  color: { type: String, trim: true, maxlength: 30 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });
vehicleSchema.index({ user: 1, registrationNumber: 1 }, { unique: true });
export const Vehicle = mongoose.model('Vehicle', vehicleSchema);

