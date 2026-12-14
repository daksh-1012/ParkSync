import mongoose from 'mongoose';

const parkingSlotSchema = new mongoose.Schema({
  facility: { type: mongoose.Schema.Types.ObjectId, ref: 'Facility', required: true, index: true },
  code: { type: String, required: true, trim: true, uppercase: true },
  vehicleCategory: { type: String, enum: ['car', 'two_wheeler'], required: true },
  status: { type: String, enum: ['active', 'disabled'], default: 'active' },
  isOccupied: { type: Boolean, default: false }
}, { timestamps: true });
parkingSlotSchema.index({ facility: 1, code: 1 }, { unique: true });
parkingSlotSchema.index({ facility: 1, vehicleCategory: 1, status: 1, isOccupied: 1 });
export const ParkingSlot = mongoose.model('ParkingSlot', parkingSlotSchema);

