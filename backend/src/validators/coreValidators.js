import { z } from 'zod';

const id = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid identifier');
const date = z.coerce.date();
export const idParamSchema = z.object({ id });
export const slotParamSchema = z.object({ id, slotId: id });
export const vehicleSchema = z.object({ registrationNumber: z.string().trim().toUpperCase().regex(/^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{1,4}$/), vehicleCategory: z.enum(['car', 'two_wheeler']), make: z.string().trim().max(60).optional(), model: z.string().trim().max(60).optional(), color: z.string().trim().max(30).optional() });
export const facilitySchema = z.object({ name: z.string().trim().min(2).max(120), locality: z.string().trim().min(2).max(80), address: z.string().trim().min(5).max(300), coordinates: z.tuple([z.number().gte(-180).lte(180), z.number().gte(-90).lte(90)]), capacities: z.object({ car: z.number().int().min(0), two_wheeler: z.number().int().min(0) }), pricing: z.object({ car: z.object({ mode: z.enum(['fixed', 'dynamic']), hourlyPaise: z.number().int().min(0), dynamicMultipliers: z.array(z.number().positive()).length(5).optional() }), two_wheeler: z.object({ mode: z.enum(['fixed', 'dynamic']), hourlyPaise: z.number().int().min(0), dynamicMultipliers: z.array(z.number().positive()).length(5).optional() }) }), openingHours: z.record(z.string(), z.object({ open: z.string(), close: z.string() })).optional() });
export const slotSchema = z.object({ code: z.string().trim().min(1).max(20), vehicleCategory: z.enum(['car', 'two_wheeler']) });
export const bookingSchema = z.object({ facilityId: id, vehicleId: id, slotId: id.optional(), startAt: date, endAt: date, bookingType: z.enum(['advance', 'walk_in']).default('advance') }).refine((value) => value.endAt > value.startAt, { message: 'endAt must be after startAt' });
export const quoteSchema = z.object({ facilityId: id, vehicleCategory: z.enum(['car', 'two_wheeler']), startAt: date, endAt: date }).refine((value) => value.endAt > value.startAt, { message: 'endAt must be after startAt' });
export const paymentSchema = z.object({ bookingId: id, method: z.enum(['cash', 'upi', 'other']), status: z.enum(['pending', 'paid']).default('paid'), reference: z.string().trim().max(120).optional() });
export const reviewSchema = z.object({ bookingId: id, rating: z.number().int().min(1).max(5), comment: z.string().trim().max(500).optional() });
export const sessionSchema = z.object({ bookingReference: z.string().trim().min(5).max(80), token: z.string().trim().min(16).max(200).optional() });
export const occupancySchema = z.object({ carOccupied: z.number().int().min(0), twoWheelerOccupied: z.number().int().min(0), source: z.enum(['system', 'operator', 'demonstration']).optional(), isHistoricalEstimate: z.boolean().optional() });
export const facilityDiscoveryQuerySchema = z.object({ name: z.string().trim().max(120).optional(), locality: z.string().trim().max(80).optional(), vehicleCategory: z.enum(['car', 'two_wheeler']).optional(), maxPricePaise: z.coerce.number().int().min(0).optional(), page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(50).default(20) });
export const availabilityQuerySchema = z.object({ vehicleCategory: z.enum(['car', 'two_wheeler']), startAt: date, endAt: date }).refine((value) => value.endAt > value.startAt, { message: 'endAt must be after startAt' });
export const recommendationQuerySchema = z.object({ longitude: z.coerce.number().gte(-180).lte(180), latitude: z.coerce.number().gte(-90).lte(90), vehicleCategory: z.enum(['car', 'two_wheeler']).default('car'), maxPricePaise: z.coerce.number().int().min(0).optional() });
export const activeUserSchema = z.object({ isActive: z.boolean() });

