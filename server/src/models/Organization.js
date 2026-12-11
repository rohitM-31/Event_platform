import mongoose from 'mongoose';
import { passwordPlugin } from './plugins/passwordPlugin.js';

const organizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    logo: { type: String, default: '' },
    description: { type: String, default: '', maxlength: 2000 },
    // Admins can deactivate an organization: it can no longer log in and its events go offline.
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

organizationSchema.plugin(passwordPlugin);

export const Organization = mongoose.model('Organization', organizationSchema);
