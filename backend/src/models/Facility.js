import mongoose from 'mongoose';

const pricingSchema = new mongoose.Schema({
  mode: { type: String, enum: ['fixed', 'dynamic'], default: 'fixed' },
  hourlyPaise: { type: Number, min: 0, required: true },
  dynamicMultipliers: { type: [Number], default: [0.8, 1, 1.25, 1.5, 2] }
}, { _id: false });
const facilitySchema = new mongoose.Schema({
  operator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  locality: { type: String, required: true, trim: true, maxlength: 80, index: true },
  address: { type: String, required: true, trim: true, maxlength: 300 },
  location: { type: { type: String, enum: ['Point'], default: 'Point' }, coordinates: { type: [Number], required: true } },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'suspended'], default: 'pending', index: true },
  isActive: { type: Boolean, default: true },
  isDemonstrationData: { type: Boolean, default: false },
  capacities: { car: { type: Number, min: 0, default: 0 }, two_wheeler: { type: Number, min: 0, default: 0 } },
  pricing: { car: { type: pricingSchema, required: true }, two_wheeler: { type: pricingSchema, required: true } },
  openingHours: { type: Map, of: new mongoose.Schema({ open: String, close: String }, { _id: false }), default: {} },
  averageRating: { type: Number, min: 0, max: 5, default: 0 },
  reviewCount: { type: Number, min: 0, default: 0 },
  currentOccupancy: { car: { type: Number, min: 0, default: 0 }, two_wheeler: { type: Number, min: 0, default: 0 } }
}, { timestamps: true });
facilitySchema.index({ location: '2dsphere' });
facilitySchema.index({ status: 1, isActive: 1, locality: 1 });
export const Facility = mongoose.model('Facility', facilitySchema);

