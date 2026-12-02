import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from './config/database.js';
import User from './models/User.js';

if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 12) {
  throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters in backend/.env');
}
await connectDatabase();
const email = process.env.ADMIN_EMAIL.toLowerCase();
const existing = await User.findOne({ email });
if (existing) {
  console.log(`Admin account already exists: ${email}`);
} else {
  await User.create({ name: 'Marketplace Admin', email, password: process.env.ADMIN_PASSWORD, role: 'admin' });
  console.log(`Created admin account: ${email}`);
}
await mongoose.disconnect();
