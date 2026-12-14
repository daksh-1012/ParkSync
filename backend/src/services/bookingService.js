import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { Booking } from '../models/Booking.js';
import { ParkingSlot } from '../models/ParkingSlot.js';
import { SlotLock } from '../models/SlotLock.js';
import { calculateEstimatedFee, hourlyRatePaise } from './pricingService.js';

export const ACTIVE_BOOKING_STATUSES = ['CONFIRMED', 'CHECKED_IN'];
export const transitions = {
  CONFIRMED: ['CHECKED_IN', 'CANCELLED', 'EXPIRED', 'NO_SHOW'],
  CHECKED_IN: ['COMPLETED'],
  COMPLETED: [], CANCELLED: [], EXPIRED: [], NO_SHOW: []
};
export function canTransition(from, to) { return transitions[from]?.includes(to) ?? false; }
export function assertTransition(from, to) { if (!canTransition(from, to)) throw new Error(`Invalid booking transition: ${from} -> ${to}`); }
export function intervalsOverlap(startA, endA, startB, endB) { return new Date(startA) < new Date(endB) && new Date(endA) > new Date(startB); }
const reference = () => `PS-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

export async function createBooking({ userId, facility, vehicle, slotId, startAt, endAt, bookingType = 'advance' }) {
  const session = await mongoose.startSession();
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      let booking;
      await session.withTransaction(async () => {
        const [slot] = await ParkingSlot.find({ _id: slotId, facility: facility._id, vehicleCategory: vehicle.vehicleCategory, status: 'active' }).session(session);
        if (!slot) throw Object.assign(new Error('Selected slot is unavailable'), { statusCode: 409 });
        await SlotLock.findOneAndUpdate({ slot: slot._id }, { $inc: { version: 1 }, $setOnInsert: { slot: slot._id } }, { upsert: true, returnDocument: 'after', session });
        const conflict = await Booking.exists({ slot: slot._id, status: { $in: ACTIVE_BOOKING_STATUSES }, startAt: { $lt: new Date(endAt) }, endAt: { $gt: new Date(startAt) } }).session(session);
        if (conflict) throw Object.assign(new Error('The parking slot is already reserved for that interval'), { statusCode: 409 });
        const ratio = (facility.currentOccupancy?.[vehicle.vehicleCategory] ?? 0) / Math.max(facility.capacities?.[vehicle.vehicleCategory] ?? 1, 1);
        const hourlyRate = hourlyRatePaise(facility.pricing[vehicle.vehicleCategory], ratio);
        const token = crypto.randomBytes(32).toString('hex');
        [booking] = await Booking.create([{ user: userId, facility: facility._id, vehicle: vehicle._id, slot: slot._id, startAt, endAt, bookingType, bookingReference: reference(), qrTokenHash: crypto.createHash('sha256').update(token).digest('hex'), qrTokenExpiresAt: new Date(endAt), hourlyRatePaise: hourlyRate, estimatedFeePaise: calculateEstimatedFee(startAt, endAt, hourlyRate) }], { session });
        booking._rawQrToken = token;
      });
      await session.endSession();
      return booking;
    } catch (error) {
      if (attempt === 2 || !(error.hasErrorLabel?.('TransientTransactionError') || error.code === 112 || error.code === 11000)) { await session.endSession(); throw error; }
    }
  }
}

export async function selectAvailableSlot({ facilityId, vehicleCategory, startAt, endAt }) {
  const slots = await ParkingSlot.find({ facility: facilityId, vehicleCategory, status: 'active' }).lean();
  const bookings = await Booking.find({ facility: facilityId, status: { $in: ACTIVE_BOOKING_STATUSES }, startAt: { $lt: new Date(endAt) }, endAt: { $gt: new Date(startAt) } }).select('slot').lean();
  const used = new Set(bookings.map((booking) => booking.slot.toString()));
  return slots.find((slot) => !used.has(slot._id.toString()));
}

export async function expireAndMarkNoShows(now = new Date()) {
  const expiring = await Booking.find({ status: 'CONFIRMED', endAt: { $lt: now } }).select('_id facility user').lean();
  const noShowCandidates = await Booking.find({ status: 'CONFIRMED', startAt: { $lt: now }, endAt: { $gte: now } }).select('_id facility user').lean();
  const expired = await Booking.updateMany({ status: 'CONFIRMED', endAt: { $lt: now } }, { $set: { status: 'EXPIRED' } });
  const noShows = await Booking.updateMany({ status: 'CONFIRMED', startAt: { $lt: now }, endAt: { $gte: now } }, { $set: { status: 'NO_SHOW' } });
  return { expired: expired.modifiedCount, noShows: noShows.modifiedCount, updatedBookings: [...expiring.map((booking) => ({ ...booking, status: 'EXPIRED' })), ...noShowCandidates.map((booking) => ({ ...booking, status: 'NO_SHOW' }))] };
}

