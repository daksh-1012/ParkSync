import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true, index: true },
  facility: { type: mongoose.Schema.Types.ObjectId, ref: 'Facility', required: true, index: true },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amountPaise: { type: Number, required: true, min: 0 },
  method: { type: String, enum: ['cash', 'upi', 'other'], required: true },
  status: { type: String, enum: ['pending', 'paid'], default: 'paid' },
  reference: { type: String, trim: true, maxlength: 120 }
}, { timestamps: true });
export const Payment = mongoose.model('Payment', paymentSchema);

