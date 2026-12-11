import mongoose from 'mongoose';
import {
  EVENT_MODES,
  EVENT_STATUS,
  FIELD_TYPES,
  FONTS,
  SECTION_TYPES,
  SYSTEM_FIELDS,
  TEMPLATES,
} from '../utils/constants.js';

const { Schema } = mongoose;

/*
 * Ticket categories, form fields and landing page sections are embedded in the event:
 * they are always read together with the event, are small, and belong to exactly one event.
 * Registrations can grow without limit, so they live in their own collection.
 */

const ticketCategorySchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  description: { type: String, default: '', maxlength: 300 },
  quantity: { type: Number, required: true, min: 1 },
  sold: { type: Number, default: 0, min: 0 }, // only changed by the server when someone registers
});

const formFieldSchema = new Schema({
  label: { type: String, required: true, trim: true, maxlength: 100 },
  type: { type: String, enum: FIELD_TYPES, required: true },
  required: { type: Boolean, default: false },
  placeholder: { type: String, default: '', maxlength: 150 },
  options: { type: [String], default: [] }, // for select / radio / checkbox
  system: { type: String, enum: [...SYSTEM_FIELDS, null], default: null },
  // Optional custom validation rules
  minLength: { type: Number, default: null },
  maxLength: { type: Number, default: null },
  min: { type: Number, default: null },
  max: { type: Number, default: null },
});

const sectionSchema = new Schema({
  type: { type: String, enum: SECTION_TYPES, required: true },
  title: { type: String, default: '', maxlength: 100 },
  visible: { type: Boolean, default: true },
  text: { type: String, default: '', maxlength: 5000 },
  items: { type: [Schema.Types.Mixed], default: [] }, // shape depends on section type
});

const landingSchema = new Schema(
  {
    template: { type: String, enum: TEMPLATES, default: 'classic' },
    heading: { type: String, default: '', maxlength: 150 },
    subheading: { type: String, default: '', maxlength: 300 },
    highlights: { type: [String], default: [] },
    theme: {
      primaryColor: { type: String, default: '#4f46e5' },
      backgroundColor: { type: String, default: '#ffffff' },
      textColor: { type: String, default: '#1f2937' },
      fontFamily: { type: String, enum: FONTS, default: 'Inter' },
    },
    sections: { type: [sectionSchema], default: [] },
  },
  { _id: false },
);

const eventSchema = new Schema(
  {
    organization: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },

    // Basic details
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '', maxlength: 5000 },
    category: { type: String, default: 'Other' },
    date: { type: String, required: true }, // "YYYY-MM-DD" in the organizer's local time
    startTime: { type: String, required: true }, // "HH:mm"
    endTime: { type: String, required: true },
    mode: { type: String, enum: EVENT_MODES, default: 'offline' },
    venue: { type: String, default: '' },
    onlineLink: { type: String, default: '' },
    organizerName: { type: String, default: '' },
    organizerDetails: { type: String, default: '' },
    contactEmail: { type: String, default: '' },
    contactPhone: { type: String, default: '' },

    // Media
    banner: { type: String, default: '' },
    logo: { type: String, default: '' },
    images: { type: [String], default: [] },
    videoUrl: { type: String, default: '' },

    // Publishing
    status: { type: String, enum: EVENT_STATUS, default: 'draft', index: true },
    registrationsClosed: { type: Boolean, default: false },

    // Tickets & capacity
    registrationStart: { type: Date, default: null },
    registrationEnd: { type: Date, default: null },
    maxRegistrations: { type: Number, default: 100, min: 1 },
    registeredCount: { type: Number, default: 0, min: 0 },
    ticketCategories: { type: [ticketCategorySchema], default: [] },

    // Builders
    formFields: { type: [formFieldSchema], default: [] },
    landing: { type: landingSchema, default: () => ({}) },

    // Moderation (admin panel)
    takenDown: { type: Boolean, default: false },
    takedownReason: { type: String, default: '' },
    reports: {
      type: [{ reason: String, createdAt: { type: Date, default: Date.now } }],
      default: [],
    },
  },
  { timestamps: true },
);

eventSchema.index({ organization: 1, date: 1 });

export const Event = mongoose.model('Event', eventSchema);
