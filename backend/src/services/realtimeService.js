import mongoose from 'mongoose';
import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Facility } from '../models/Facility.js';
import { ParkingSlot } from '../models/ParkingSlot.js';
import { Booking } from '../models/Booking.js';
import { verifyToken } from '../utils/jwt.js';

let io;

const roomForUser = (id) => `user:${id}`;
const roomForRole = (role) => `role:${role}`;
const roomForFacility = (id) => `facility:${id}`;
const origins = env.CORS_ORIGIN.split(',').map((value) => value.trim());

function socketError(message, statusCode = 400) {
  return Object.assign(new Error(message), { statusCode });
}

function getToken(socket) {
  const authToken = socket.handshake.auth?.token;
  const header = socket.handshake.headers?.authorization;
  return authToken || (header?.startsWith('Bearer ') ? header.slice(7) : null);
}

async function authenticateSocket(socket, next) {
  try {
    const token = getToken(socket);
    if (!token) return next(socketError('Authentication required', 401));
    const payload = verifyToken(token);
    const user = await User.findById(payload.sub).select('_id role isActive operatorApprovalStatus').lean();
    if (!user || !user.isActive) return next(socketError('Invalid or inactive account', 401));
    socket.data.user = user;
    next();
  } catch {
    next(socketError('Invalid or expired token', 401));
  }
}

function acknowledge(ack, result) {
  if (typeof ack === 'function') ack(result);
}

async function canSubscribe(user, facilityId) {
  if (!mongoose.isValidObjectId(facilityId)) throw socketError('Invalid facility identifier');
  const facility = await Facility.findById(facilityId).select('operator status isActive').lean();
  if (!facility) throw socketError('Facility not found', 404);
  if (user.role === 'administrator') return facility;
  if (user.role === 'operator') {
    if (user.operatorApprovalStatus !== 'approved' || facility.operator.toString() !== user._id.toString()) throw socketError('Facility ownership required', 403);
    return facility;
  }
  if (user.role === 'driver' && (!facility.isActive || facility.status !== 'approved')) throw socketError('Facility is not publicly available', 403);
  if (user.role !== 'driver') throw socketError('Insufficient permissions', 403);
  return facility;
}

export function initializeRealtime(httpServer) {
  io = new Server(httpServer, { cors: { origin: origins } });
  io.use(authenticateSocket);
  io.on('connection', (socket) => {
    const { user } = socket.data;
    const userId = user._id.toString();
    socket.join(roomForUser(userId));
    socket.join(roomForRole(user.role));

    socket.on('facility:subscribe', async (payload = {}, ack) => {
      try {
        const facility = await canSubscribe(user, payload.facilityId);
        socket.join(roomForFacility(facility._id.toString()));
        acknowledge(ack, { ok: true, facilityId: facility._id.toString() });
      } catch (error) {
        acknowledge(ack, { ok: false, error: error.message, statusCode: error.statusCode || 400 });
      }
    });

    socket.on('facility:unsubscribe', (payload = {}, ack) => {
      if (mongoose.isValidObjectId(payload.facilityId)) socket.leave(roomForFacility(payload.facilityId));
      acknowledge(ack, { ok: true, facilityId: payload.facilityId });
    });
  });
  return io;
}

export function realtimeServer() {
  return io;
}

export function emitRealtime(event, payload, { facilityId, userIds = [], roles = [] } = {}) {
  if (!io) return;
  const rooms = new Set();
  if (facilityId) rooms.add(roomForFacility(facilityId.toString()));
  userIds.filter(Boolean).forEach((id) => rooms.add(roomForUser(id.toString())));
  roles.filter(Boolean).forEach((role) => rooms.add(roomForRole(role)));
  if (!rooms.size) return;
  io.to([...rooms]).emit(event, payload);
}

function objectId(value) {
  return value?._id || value?.id || value;
}

export function realtimeBookingPayload(booking) {
  const value = booking?.toObject ? booking.toObject() : { ...booking };
  delete value.qrTokenHash;
  delete value._rawQrToken;
  return value;
}

export async function emitBookingStatus(booking, reason) {
  if (!booking) return;
  const facilityId = objectId(booking.facility);
  const userId = objectId(booking.user);
  emitRealtime('booking:status', { reason, booking: realtimeBookingPayload(booking), updatedAt: new Date().toISOString() }, { facilityId, userIds: [userId], roles: ['administrator'] });
}

export async function emitAvailabilityUpdated(facilityId, reason) {
  if (!io || !facilityId) return;
  try {
    const [facility, slots, bookings] = await Promise.all([
      Facility.findById(facilityId).select('capacities currentOccupancy').lean(),
      ParkingSlot.aggregate([{ $match: { facility: new mongoose.Types.ObjectId(facilityId) } }, { $group: { _id: '$vehicleCategory', total: { $sum: 1 }, active: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } }, occupied: { $sum: { $cond: ['$isOccupied', 1, 0] } } } }]),
      Booking.aggregate([{ $match: { facility: new mongoose.Types.ObjectId(facilityId), status: { $in: ['CONFIRMED', 'CHECKED_IN'] } } }, { $lookup: { from: 'parkingSlots', localField: 'slot', foreignField: '_id', as: 'slot' } }, { $unwind: '$slot' }, { $group: { _id: '$slot.vehicleCategory', reserved: { $sum: 1 } } }])
    ]);
    if (!facility) return;
    const slotState = Object.fromEntries(slots.map((item) => [item._id, { total: item.total, active: item.active, occupied: item.occupied }]));
    const reservedState = Object.fromEntries(bookings.map((item) => [item._id, item.reserved]));
    emitRealtime('availability:updated', { facilityId: facilityId.toString(), capacities: facility.capacities, currentOccupancy: facility.currentOccupancy, slots: slotState, reserved: reservedState, reason, updatedAt: new Date().toISOString() }, { facilityId, roles: ['administrator'] });
  } catch (error) {
    console.warn(`Realtime availability snapshot failed: ${error.message}`);
  }
}

export function emitOccupancyUpdated(facility, reason) {
  if (!facility) return;
  const facilityId = objectId(facility);
  emitRealtime('occupancy:updated', { facilityId: facilityId.toString(), currentOccupancy: facility.currentOccupancy, reason, updatedAt: new Date().toISOString() }, { facilityId, roles: ['administrator'] });
}
