import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { vehicleSchema, facilitySchema, slotSchema, bookingSchema, quoteSchema, paymentSchema, reviewSchema, sessionSchema, occupancySchema, facilityDiscoveryQuerySchema, availabilityQuerySchema, recommendationQuerySchema, idParamSchema, slotParamSchema, activeUserSchema } from '../validators/coreValidators.js';
import * as controller from '../controllers/coreController.js';

const router = Router();
const use = (handler) => asyncHandler(handler);
const driver = [authenticate, authorize('driver')];
const operator = [authenticate, authorize('operator')];
const admin = [authenticate, authorize('administrator')];

router.post('/vehicles', [...driver, validate(vehicleSchema), use(controller.createVehicle)]);
router.get('/vehicles', [...driver, use(controller.listVehicles)]);
router.patch('/vehicles/:id', [...driver, validate(idParamSchema, 'params'), validate(vehicleSchema.partial()), use(controller.updateVehicle)]);
router.delete('/vehicles/:id', [...driver, validate(idParamSchema, 'params'), use(controller.removeVehicle)]);

router.post('/facilities', [...operator, validate(facilitySchema), use(controller.createFacility)]);
router.get('/facilities/mine', [...operator, use(controller.listOwnedFacilities)]);
router.patch('/facilities/:id', [...operator, validate(idParamSchema, 'params'), validate(facilitySchema.partial()), use(controller.updateFacility)]);
router.post('/facilities/:id/slots', [...operator, validate(idParamSchema, 'params'), validate(slotSchema), use(controller.addSlot)]);
router.patch('/facilities/:id/slots/:slotId/toggle', [...operator, validate(slotParamSchema, 'params'), use(controller.toggleSlot)]);
router.post('/facilities/:id/occupancy', [...operator, validate(idParamSchema, 'params'), validate(occupancySchema), use(controller.recordOccupancy)]);

router.post('/admin/operators/:id/approve', [...admin, validate(idParamSchema, 'params'), use(controller.approveOperator)]);
router.post('/admin/facilities/:id/approve', [...admin, validate(idParamSchema, 'params'), use(controller.approveFacility)]);
router.post('/admin/facilities/:id/suspend', [...admin, validate(idParamSchema, 'params'), use(controller.suspendFacility)]);
router.get('/admin/analytics', [...admin, use(controller.adminAnalytics)]);
router.post('/admin/bookings/process-lifecycle', [...admin, use(controller.processBookingLifecycle)]);
router.get('/admin/operators', [...admin, use(controller.listAdminOperators)]);
router.get('/admin/facilities', [...admin, use(controller.listAdminFacilities)]);
router.get('/admin/audit', [...admin, use(controller.listAuditLogs)]);
router.patch('/admin/users/:id/active', [...admin, validate(idParamSchema, 'params'), validate(activeUserSchema), use(controller.setUserActive)]);

router.get('/facilities', [validate(facilityDiscoveryQuerySchema, 'query'), use(controller.discoverFacilities)]);
router.get('/facilities/recommendations', [...driver, validate(recommendationQuerySchema, 'query'), use(controller.recommendations)]);
router.get('/facilities/:id', [validate(idParamSchema, 'params'), use(controller.facilityDetails)]);
router.get('/facilities/:id/slots/available', [validate(idParamSchema, 'params'), validate(availabilityQuerySchema, 'query'), use(controller.availableSlots)]);
router.post('/pricing/quote', validate(quoteSchema), use(controller.quote));

router.post('/bookings', [...driver, validate(bookingSchema), use(controller.createReservation)]);
router.get('/bookings', [authenticate, use(controller.listBookings)]);
router.post('/bookings/:id/cancel', [...driver, validate(idParamSchema, 'params'), use(controller.cancelBooking)]);
router.post('/bookings/:id/qr', [...driver, validate(idParamSchema, 'params'), use(controller.bookingQr)]);
router.post('/parking-sessions/check-in', [...operator, validate(sessionSchema), use(controller.checkIn)]);
router.post('/parking-sessions/check-out', [...operator, validate(sessionSchema.pick({ bookingReference: true })), use(controller.checkOut)]);
router.post('/payments/offline', [...operator, validate(paymentSchema), use(controller.recordPayment)]);
router.post('/reviews', [...driver, validate(reviewSchema), use(controller.createReview)]);
router.get('/operator/analytics', [...operator, use(controller.operatorAnalytics)]);

export default router;

