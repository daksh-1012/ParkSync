import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  facility: { type: mongoose.Schema.Types.ObjectId, ref: 'Facility', required: true, index: true },
  slot: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingSlot', required: true, index: true },
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  startAt: { type: Date, required: true },
  endAt: { type: Date, required: true },
  status: { type: String, enum: ['CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED', 'EXPIRED', 'NO_SHOW'], default: 'CONFIRMED', index: true },
  bookingType: { type: String, enum: ['advance', 'walk_in'], default: 'advance' },
  bookingReference: { type: String, required: true, unique: true, index: true },
  qrTokenHash: { type: String, select: false },
  qrTokenExpiresAt: { type: Date },
  hourlyRatePaise: { type: Number, required: true, min: 0 },
  estimatedFeePaise: { type: Number, required: true, min: 0 },
  finalFeePaise: { type: Number, min: 0 },
  checkedInAt: Date,
  checkedOutAt: Date,
  cancelledAt: Date,
  cancellationReason: { type: String, maxlength: 300 }
}, { timestamps: true });
bookingSchema.index({ slot: 1, startAt: 1, endAt: 1, status: 1 });
bookingSchema.index({ facility: 1, status: 1, startAt: 1 });
export const Booking = mongoose.model('Booking', bookingSchema);

