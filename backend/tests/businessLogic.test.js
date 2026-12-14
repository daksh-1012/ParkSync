import { calculateEstimatedFee, hourlyRatePaise, occupancyMultiplier, validatePricing } from '../src/services/pricingService.js';
import { haversineDistanceKm, rankFacilities } from '../src/services/recommendationService.js';
import { assertTransition, canTransition, intervalsOverlap, createBooking } from '../src/services/bookingService.js';
import mongoose from 'mongoose';
import { jest } from '@jest/globals';
import { connectDatabase } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { User } from '../src/models/User.js';
import { Facility } from '../src/models/Facility.js';
import { Vehicle } from '../src/models/Vehicle.js';
import { ParkingSlot } from '../src/models/ParkingSlot.js';
import { Booking } from '../src/models/Booking.js';
import { SlotLock } from '../src/models/SlotLock.js';

jest.setTimeout(15000);

describe('hybrid pricing', () => {
  test('uses exact dynamic threshold boundaries', () => {
    expect(occupancyMultiplier(0.2999)).toBe(0.8);
    expect(occupancyMultiplier(0.3)).toBe(1);
    expect(occupancyMultiplier(0.6)).toBe(1.25);
    expect(occupancyMultiplier(0.8)).toBe(1.5);
    expect(occupancyMultiplier(0.9)).toBe(2);
  });
  test('supports fixed pricing and rounds partial hours up', () => {
    expect(hourlyRatePaise({ mode: 'fixed', hourlyPaise: 250 })).toBe(250);
    expect(calculateEstimatedFee('2026-12-14T10:00:00Z', '2026-12-14T11:01:00Z', 250)).toBe(500);
  });
  test('rejects invalid pricing', () => {
    expect(() => validatePricing({ mode: 'dynamic', hourlyPaise: -1, dynamicMultipliers: [] })).toThrow();
  });
});

describe('recommendations', () => {
  const facilities = [
    { status: 'approved', isActive: true, location: { coordinates: [77.6, 12.9] }, capacities: { car: 10 }, currentOccupancy: { car: 2 }, pricing: { car: { hourlyPaise: 300 } }, averageRating: 4 },
    { status: 'approved', isActive: true, location: { coordinates: [77.8, 12.9] }, capacities: { car: 10 }, currentOccupancy: { car: 9 }, pricing: { car: { hourlyPaise: 100 } }, averageRating: 2 },
    { status: 'pending', isActive: true, location: { coordinates: [77.6, 12.9] }, capacities: { car: 10 }, currentOccupancy: { car: 0 }, pricing: { car: { hourlyPaise: 1 } }, averageRating: 5 }
  ];
  test('filters ineligible facilities and returns deterministic scoring components', () => {
    const ranked = rankFacilities(facilities, { origin: [77.6, 12.9], vehicleCategory: 'car' });
    expect(ranked).toHaveLength(2);
    expect(ranked[0].components).toEqual(expect.objectContaining({ distance: expect.any(Number), availability: expect.any(Number) }));
  });
  test('calculates straight-line distance with Haversine formula', () => {
    expect(haversineDistanceKm([77.6, 12.9], [77.6, 12.9])).toBe(0);
  });
});

describe('reservation rules', () => {
  test('uses half-open intervals', () => {
    expect(intervalsOverlap('2026-12-14T10:00:00Z', '2026-12-14T11:00:00Z', '2026-12-14T11:00:00Z', '2026-12-14T12:00:00Z')).toBe(false);
    expect(intervalsOverlap('2026-12-14T10:00:00Z', '2026-12-14T11:00:00Z', '2026-12-14T10:30:00Z', '2026-12-14T12:00:00Z')).toBe(true);
  });
  test('enforces explicit state transitions', () => {
    expect(canTransition('CONFIRMED', 'CHECKED_IN')).toBe(true);
    expect(() => assertTransition('COMPLETED', 'CHECKED_IN')).toThrow();
  });
});

const canRunMongo = Boolean(env.MONGODB_URI && !/<username>|<password>|<cluster>/.test(env.MONGODB_URI));
(canRunMongo ? describe : describe.skip)('MongoDB concurrency integration', () => {
  let user;
  let facility;
  let vehicle;
  let slot;

  beforeAll(async () => {
    await connectDatabase();
    const suffix = Date.now().toString(36);
    const registrationSuffix = Date.now().toString().slice(-4);
    user = await User.create({ name: 'Phase 2 Verification Driver', email: `phase2-${suffix}@parksync.local`, passwordHash: 'not-used', role: 'driver' });
    facility = await Facility.create({ operator: user._id, name: `Phase 2 Verification Facility ${suffix}`, locality: 'Verification', address: 'Isolated verification record', location: { type: 'Point', coordinates: [77.6, 12.9] }, status: 'approved', capacities: { car: 1, two_wheeler: 0 }, pricing: { car: { mode: 'fixed', hourlyPaise: 100 }, two_wheeler: { mode: 'fixed', hourlyPaise: 100 } } });
    vehicle = await Vehicle.create({ user: user._id, registrationNumber: `KA${registrationSuffix.slice(0, 2)}V${registrationSuffix.slice(2)}`, vehicleCategory: 'car' });
    slot = await ParkingSlot.create({ facility: facility._id, code: `VERIFY-${suffix}`, vehicleCategory: 'car' });
  });

  afterAll(async () => {
    if (!facility || !slot || !vehicle || !user) { await mongoose.disconnect(); return; }
    await Booking.deleteMany({ facility: facility._id });
    await SlotLock.deleteMany({ slot: slot._id });
    await ParkingSlot.deleteOne({ _id: slot._id });
    await Vehicle.deleteOne({ _id: vehicle._id });
    await Facility.deleteOne({ _id: facility._id });
    await User.deleteOne({ _id: user._id });
    await mongoose.disconnect();
  });

  test('allows only one simultaneous reservation for the same slot and interval', async () => {
    const request = { userId: user._id, facility, vehicle, slotId: slot._id, startAt: new Date('2030-01-01T10:00:00Z'), endAt: new Date('2030-01-01T11:00:00Z') };
    const results = await Promise.allSettled([createBooking(request), createBooking(request)]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((result) => result.status === 'rejected')).toHaveLength(1);
    expect(results.find((result) => result.status === 'rejected').reason.statusCode).toBe(409);
    expect(await Booking.countDocuments({ facility: facility._id })).toBe(1);
  });
});

