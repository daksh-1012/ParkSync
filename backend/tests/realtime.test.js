import { jest } from '@jest/globals';
import http from 'node:http';
import jwt from 'jsonwebtoken';
import { io as createClient } from 'socket.io-client';

const userId = '507f1f77bcf86cd799439011';
const ownedFacilityId = '507f1f77bcf86cd799439012';
const otherFacilityId = '507f1f77bcf86cd799439013';

let currentUser = { _id: userId, role: 'driver', isActive: true, operatorApprovalStatus: 'not_applicable' };
let facilities = {
  [ownedFacilityId]: { _id: ownedFacilityId, operator: userId, status: 'approved', isActive: true },
  [otherFacilityId]: { _id: otherFacilityId, operator: '507f1f77bcf86cd799439014', status: 'approved', isActive: true }
};

const userQuery = () => ({ select: () => ({ lean: async () => currentUser }) });
const facilityQuery = (id) => ({ select: () => ({ lean: async () => facilities[id] || null }) });

jest.unstable_mockModule('../src/models/User.js', () => ({ User: { findById: jest.fn(() => userQuery()) } }));
jest.unstable_mockModule('../src/models/Facility.js', () => ({ Facility: { findById: jest.fn((id) => facilityQuery(id.toString())) } }));
jest.unstable_mockModule('../src/models/ParkingSlot.js', () => ({ ParkingSlot: { aggregate: jest.fn().mockResolvedValue([]) } }));
jest.unstable_mockModule('../src/models/Booking.js', () => ({ Booking: { aggregate: jest.fn().mockResolvedValue([]) } }));

const { env } = await import('../src/config/env.js');
const { initializeRealtime, emitRealtime } = await import('../src/services/realtimeService.js');

function tokenFor(role = currentUser.role) {
  return jwt.sign({ sub: userId, role }, env.JWT_SECRET, { expiresIn: '5m' });
}

function connect(port, token) {
  return new Promise((resolve, reject) => {
    const socket = createClient(`http://127.0.0.1:${port}`, { auth: { token }, transports: ['websocket'], reconnection: false });
    socket.once('connect', () => resolve(socket));
    socket.once('connect_error', reject);
  });
}

describe('Socket.IO realtime authorization and delivery', () => {
  let server;
  let ioServer;
  let port;

  beforeAll(async () => {
    server = http.createServer();
    ioServer = initializeRealtime(server);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    port = server.address().port;
  });

  afterEach(() => { currentUser = { _id: userId, role: 'driver', isActive: true, operatorApprovalStatus: 'not_applicable' }; });

  afterAll(async () => {
    ioServer.close();
    await new Promise((resolve) => server.close(resolve));
  });

  test('rejects invalid JWT connections', async () => {
    await expect(connect(port, 'invalid-token')).rejects.toMatchObject({ message: 'Invalid or expired token' });
  });

  test('enforces operator facility ownership', async () => {
    currentUser = { _id: userId, role: 'operator', isActive: true, operatorApprovalStatus: 'approved' };
    const socket = await connect(port, tokenFor('operator'));
    const result = await new Promise((resolve) => socket.emit('facility:subscribe', { facilityId: otherFacilityId }, resolve));
    expect(result).toEqual(expect.objectContaining({ ok: false, statusCode: 403 }));
    socket.close();
  });

  test('allows a driver to subscribe to an approved facility and receives events', async () => {
    const socket = await connect(port, tokenFor('driver'));
    const subscribed = await new Promise((resolve) => socket.emit('facility:subscribe', { facilityId: ownedFacilityId }, resolve));
    expect(subscribed).toEqual({ ok: true, facilityId: ownedFacilityId });
    const received = new Promise((resolve) => socket.once('availability:updated', resolve));
    emitRealtime('availability:updated', { facilityId: ownedFacilityId, reason: 'test' }, { facilityId: ownedFacilityId });
    await expect(received).resolves.toEqual({ facilityId: ownedFacilityId, reason: 'test' });
    socket.close();
  });

  test('removes facility listeners when a client unsubscribes', async () => {
    const socket = await connect(port, tokenFor('driver'));
    await new Promise((resolve) => socket.emit('facility:subscribe', { facilityId: ownedFacilityId }, resolve));
    await new Promise((resolve) => socket.emit('facility:unsubscribe', { facilityId: ownedFacilityId }, resolve));
    let received = false;
    socket.once('availability:updated', () => { received = true; });
    emitRealtime('availability:updated', { facilityId: ownedFacilityId, reason: 'after-unsubscribe' }, { facilityId: ownedFacilityId });
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(received).toBe(false);
    socket.close();
  });
});
