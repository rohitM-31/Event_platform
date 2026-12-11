import mongoose from 'mongoose';
import { passwordPlugin } from './plugins/passwordPlugin.js';

// Platform owner account. Kept separate from organizations so the two can never be confused.
const adminSchema = new mongoose.Schema(
  {
    name: { type: String, default: 'Platform Admin' },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  },
  { timestamps: true },
);

adminSchema.plugin(passwordPlugin);

export const Admin = mongoose.model('Admin', adminSchema);
