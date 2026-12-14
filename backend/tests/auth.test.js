import request from 'supertest';
import { app } from '../src/app.js';
import { env } from '../src/config/env.js';

describe('ParkSync API foundation', () => {
  test('returns health without requiring MongoDB credentials', async () => {
    const response = await request(app).get('/api/v1/health');
    expect(response.status).toBe(response.body.data.database === 'connected' ? 200 : 503);
    expect(response.body.data.service).toBe('parksync-backend');
  });

  test('trusts only the Render proxy hop in production', () => {
    expect(app.get('trust proxy')).toBe(env.NODE_ENV === 'production' ? 1 : false);
  });

  test('rejects malformed JSON without exposing an internal error', async () => {
    const response = await request(app).post('/api/v1/auth/login').set('Content-Type', 'application/json').send('{"email":');
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Malformed JSON request');
  });

  test('rejects administrator public registration', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({ name: 'Admin User', email: 'admin@example.com', password: 'password123', role: 'administrator' });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test('rejects malformed registration input', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({ name: 'A', email: 'not-an-email', password: 'short' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Validation failed');
  });

  test('protects authenticated routes', async () => {
    const response = await request(app).get('/api/v1/auth/me');
    expect(response.status).toBe(401);
  });

  test('enforces administrator authorization before protected workflow', async () => {
    const response = await request(app).get('/api/v1/auth/operator-approval');
    expect(response.status).toBe(401);
  });

  test('validates public discovery query values at the route boundary', async () => {
    const response = await request(app).get('/api/v1/facilities?vehicleCategory=bus');
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Validation failed');
  });

  test('validates public availability intervals before database access', async () => {
    const response = await request(app).get('/api/v1/facilities/507f1f77bcf86cd799439011/slots/available').query({ vehicleCategory: 'car', startAt: 'not-a-date', endAt: 'not-a-date' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Validation failed');
  });
});

