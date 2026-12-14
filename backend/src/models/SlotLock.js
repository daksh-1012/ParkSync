import mongoose from 'mongoose';

const slotLockSchema = new mongoose.Schema({ slot: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingSlot', required: true, unique: true }, version: { type: Number, default: 0 } }, { timestamps: true });
export const SlotLock = mongoose.model('SlotLock', slotLockSchema);

