import mongoose from 'mongoose';

const occupancyRecordSchema = new mongoose.Schema({
  facility: { type: mongoose.Schema.Types.ObjectId, ref: 'Facility', required: true, index: true },
  recordedAt: { type: Date, required: true, default: Date.now, index: true },
  carOccupied: { type: Number, min: 0, required: true },
  twoWheelerOccupied: { type: Number, min: 0, required: true },
  source: { type: String, enum: ['system', 'operator', 'demonstration'], default: 'system' },
  isHistoricalEstimate: { type: Boolean, default: false }
}, { timestamps: true });
occupancyRecordSchema.index({ facility: 1, recordedAt: -1 });
export const OccupancyRecord = mongoose.model('OccupancyRecord', occupancyRecordSchema);

