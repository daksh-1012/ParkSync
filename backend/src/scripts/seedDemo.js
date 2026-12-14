import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Facility } from '../models/Facility.js';
import { ParkingSlot } from '../models/ParkingSlot.js';
import { OccupancyRecord } from '../models/OccupancyRecord.js';
import { hashPassword } from '../utils/password.js';

if (env.NODE_ENV === 'production' || process.env.SEED_DEMO !== 'true') throw new Error('Demo seed requires NODE_ENV=development/test and SEED_DEMO=true');
if (!env.MONGODB_URI || /<username>|<password>|<cluster>/.test(env.MONGODB_URI)) throw new Error('A real MONGODB_URI is required for the demo seed');

const accounts = [
  { key: 'SEED_DRIVER_PASSWORD', name: 'Demo Driver', email: 'demo.driver@parksync.local', role: 'driver', operatorApprovalStatus: 'not_applicable' },
  { key: 'SEED_OPERATOR_PASSWORD', name: 'Demo Operator', email: 'demo.operator@parksync.local', role: 'operator', operatorApprovalStatus: 'approved' },
  { key: 'SEED_ADMIN_PASSWORD', name: 'Demo Administrator', email: 'demo.admin@parksync.local', role: 'administrator', operatorApprovalStatus: 'not_applicable' }
];
const facilities = [
  ['ParkSync Koramangala Demo', 'Koramangala', 77.6245, 12.9352, 40, 80], ['ParkSync Indiranagar Demo', 'Indiranagar', 77.6408, 12.9784, 55, 100], ['ParkSync Whitefield Demo', 'Whitefield', 77.7500, 12.9698, 100, 180], ['ParkSync Jayanagar Demo', 'Jayanagar', 77.5838, 12.9250, 60, 90], ['ParkSync MG Road Demo', 'MG Road', 77.5946, 12.9756, 80, 120], ['ParkSync Electronic City Demo', 'Electronic City', 77.6602, 12.8452, 120, 220], ['ParkSync HSR Layout Demo', 'HSR Layout', 77.6387, 12.9116, 65, 110], ['ParkSync Malleshwaram Demo', 'Malleshwaram', 77.5713, 13.0031, 45, 70], ['ParkSync Majestic Demo', 'Majestic', 77.5714, 12.9767, 75, 130], ['ParkSync Marathahalli Demo', 'Marathahalli', 77.7011, 12.9591, 90, 160]
];

const run = async () => {
  await connectDatabase();
  for (const account of accounts) { const password = process.env[account.key]; if (!password) throw new Error(`${account.key} must be configured`); await User.findOneAndUpdate({ email: account.email }, { ...account, passwordHash: await hashPassword(password) }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }); }
  const operator = await User.findOne({ email: 'demo.operator@parksync.local' });
  for (const [name, locality, longitude, latitude, car, twoWheeler] of facilities) {
    const facility = await Facility.findOneAndUpdate({ name }, { operator: operator._id, name, locality, address: `${locality}, Bengaluru (demonstration data)`, location: { type: 'Point', coordinates: [longitude, latitude] }, status: 'approved', isActive: true, isDemonstrationData: true, capacities: { car, two_wheeler: twoWheeler }, pricing: { car: { mode: 'dynamic', hourlyPaise: 400 }, two_wheeler: { mode: 'fixed', hourlyPaise: 150 } } }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });
    await ParkingSlot.deleteMany({ facility: facility._id });
    await ParkingSlot.insertMany([...Array(car)].map((_, index) => ({ facility: facility._id, code: `C-${index + 1}`, vehicleCategory: 'car' })).concat([...Array(twoWheeler)].map((_, index) => ({ facility: facility._id, code: `B-${index + 1}`, vehicleCategory: 'two_wheeler' }))));
    await OccupancyRecord.create({ facility: facility._id, carOccupied: 0, twoWheelerOccupied: 0, source: 'demonstration', isHistoricalEstimate: true });
  }
  console.log('ParkSync demonstration seed complete. All facilities and occupancy records are marked demonstration data.');
  await mongoose.disconnect();
};
run().catch(async (error) => { console.error(error.message); await mongoose.disconnect(); process.exitCode = 1; });

