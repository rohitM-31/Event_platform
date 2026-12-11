import mongoose from 'mongoose';
import {
  EVENT_CATEGORIES,
  FIELD_TYPES,
  FIELD_TYPES_WITH_OPTIONS,
  FONTS,
  SECTION_ITEM_KEYS,
  TEMPLATES,
} from '../utils/constants.js';
import { SLUG_PATTERN } from '../utils/slug.js';
import {
  isAssetUrl,
  isDateString,
  isEmail,
  isHexColor,
  isHttpUrl,
  isPhone,
  isTime,
  optionalNumber,
  str,
} from './common.js';

/**
 * Keeps the client's _id for an existing sub-document (so ids stay stable between saves).
 * New items have no valid id; we leave the key out and Mongoose creates one.
 */
const withId = (id, doc) => (mongoose.isValidObjectId(id) ? { _id: id, ...doc } : doc);

/* ------------------------------------------------------------------ */
/* Event details (step-by-step creation form + "Details" tab)          */
/* ------------------------------------------------------------------ */
export function validateEventDetails(body) {
  const data = {
    title: str(body.title, 120),
    description: str(body.description, 5000),
    category: EVENT_CATEGORIES.includes(body.category) ? body.category : 'Other',
    date: str(body.date, 10),
    startTime: str(body.startTime, 5),
    endTime: str(body.endTime, 5),
    mode: body.mode === 'online' ? 'online' : 'offline',
    venue: str(body.venue, 300),
    onlineLink: str(body.onlineLink, 500),
    organizerName: str(body.organizerName, 120),
    organizerDetails: str(body.organizerDetails, 1000),
    contactEmail: str(body.contactEmail, 200).toLowerCase(),
    contactPhone: str(body.contactPhone, 30),
    banner: str(body.banner, 500),
    logo: str(body.logo, 500),
    images: Array.isArray(body.images) ? body.images.map((i) => str(i, 500)).filter(Boolean).slice(0, 12) : [],
    videoUrl: str(body.videoUrl, 500),
  };
  if (body.slug !== undefined) data.slug = str(body.slug, 60).toLowerCase();

  const errors = {};
  if (data.title.length < 3) errors.title = 'Event name must be at least 3 characters';
  if (data.description.length < 10) errors.description = 'Add a short description (at least 10 characters)';
  if (!isDateString(data.date)) errors.date = 'Choose a valid date';
  if (!isTime(data.startTime)) errors.startTime = 'Choose a start time';
  if (!isTime(data.endTime)) errors.endTime = 'Choose an end time';
  else if (isTime(data.startTime) && data.endTime <= data.startTime) errors.endTime = 'End time must be after start time';
  if (data.mode === 'offline' && !data.venue) errors.venue = 'Venue is required for offline events';
  if (data.mode === 'online' && !isHttpUrl(data.onlineLink)) errors.onlineLink = 'Enter a valid meeting link (https://...)';
  if (data.mode === 'offline') data.onlineLink = data.onlineLink && isHttpUrl(data.onlineLink) ? data.onlineLink : '';
  if (!data.organizerName) errors.organizerName = 'Organizer name is required';
  if (!isEmail(data.contactEmail)) errors.contactEmail = 'Enter a valid contact email';
  if (data.contactPhone && !isPhone(data.contactPhone)) errors.contactPhone = 'Enter a valid phone number';
  if (data.banner && !isAssetUrl(data.banner)) errors.banner = 'Invalid banner image';
  if (data.logo && !isAssetUrl(data.logo)) errors.logo = 'Invalid logo image';
  if (data.images.some((img) => !isAssetUrl(img))) errors.images = 'One of the images is invalid';
  if (data.videoUrl && !isHttpUrl(data.videoUrl)) errors.videoUrl = 'Enter a valid video URL';
  if (data.slug !== undefined && (!SLUG_PATTERN.test(data.slug) || data.slug.length < 3)) {
    errors.slug = 'Use 3-60 lowercase letters, numbers and dashes';
  }
  return { data, errors };
}

/* ------------------------------------------------------------------ */
/* Ticket categories & capacity                                         */
/* ------------------------------------------------------------------ */
export function validateTickets(body, event) {
  const errors = {};
  const existing = new Map(event.ticketCategories.map((c) => [String(c._id), c]));
  const input = Array.isArray(body.ticketCategories) ? body.ticketCategories.slice(0, 20) : [];

  if (input.length === 0) errors.ticketCategories = 'Add at least one ticket category';

  const ticketCategories = input.map((cat, index) => {
    const previous = existing.get(String(cat._id));
    const quantity = optionalNumber(cat.quantity);
    const category = withId(previous?._id, {
      name: str(cat.name, 60),
      description: str(cat.description, 300),
      quantity,
      sold: previous ? previous.sold : 0, // never trust "sold" from the client
    });
    if (!category.name) errors[`ticketCategories.${index}.name`] = 'Name is required';
    if (!Number.isInteger(quantity) || quantity < 1) {
      errors[`ticketCategories.${index}.quantity`] = 'Quantity must be a whole number of at least 1';
    } else if (quantity < category.sold) {
      errors[`ticketCategories.${index}.quantity`] = `${category.sold} seats are already booked`;
    }
    return category;
  });

  // A category with registrations cannot be deleted, otherwise those registrations lose their ticket.
  const keptIds = new Set(ticketCategories.filter((c) => c._id).map((c) => String(c._id)));
  for (const cat of event.ticketCategories) {
    if (cat.sold > 0 && !keptIds.has(String(cat._id))) {
      errors.ticketCategories = `"${cat.name}" already has registrations and cannot be removed`;
    }
  }

  const maxRegistrations = optionalNumber(body.maxRegistrations);
  if (!Number.isInteger(maxRegistrations) || maxRegistrations < 1) {
    errors.maxRegistrations = 'Enter the maximum number of registrations';
  } else if (maxRegistrations < event.registeredCount) {
    errors.maxRegistrations = `There are already ${event.registeredCount} registrations`;
  }

  const toDate = (value) => (value ? new Date(value) : null);
  const registrationStart = toDate(body.registrationStart);
  const registrationEnd = toDate(body.registrationEnd);
  if (registrationStart && Number.isNaN(registrationStart.getTime())) errors.registrationStart = 'Invalid date';
  if (registrationEnd && Number.isNaN(registrationEnd.getTime())) errors.registrationEnd = 'Invalid date';
  if (registrationStart && registrationEnd && registrationEnd <= registrationStart) {
    errors.registrationEnd = 'End must be after start';
  }

  return { data: { ticketCategories, maxRegistrations, registrationStart, registrationEnd }, errors };
}

/* ------------------------------------------------------------------ */
/* Registration form builder                                            */
/* ------------------------------------------------------------------ */
export function validateFormFields(body, event) {
  const errors = {};
  const systemById = new Map(event.formFields.filter((f) => f.system).map((f) => [String(f._id), f.system]));
  const input = Array.isArray(body.formFields) ? body.formFields.slice(0, 40) : [];

  const formFields = input.map((field, index) => {
    const system = systemById.get(String(field._id)) || null;
    const type = system === 'email' ? 'email' : system === 'name' ? 'text' : field.type;
    const options = Array.isArray(field.options)
      ? [...new Set(field.options.map((o) => str(o, 100)).filter(Boolean))].slice(0, 30)
      : [];
    const clean = withId(field._id, {
      label: str(field.label, 100),
      type,
      required: system ? true : Boolean(field.required),
      placeholder: str(field.placeholder, 150),
      options: FIELD_TYPES_WITH_OPTIONS.includes(type) ? options : [],
      system,
      minLength: optionalNumber(field.minLength),
      maxLength: optionalNumber(field.maxLength),
      min: optionalNumber(field.min),
      max: optionalNumber(field.max),
    });
    const key = (name) => `formFields.${index}.${name}`;
    if (!clean.label) errors[key('label')] = 'Label is required';
    if (!FIELD_TYPES.includes(type)) errors[key('type')] = 'Unknown field type';
    if (FIELD_TYPES_WITH_OPTIONS.includes(type) && clean.options.length === 0) {
      errors[key('options')] = 'Add at least one option';
    }
    for (const rule of ['minLength', 'maxLength', 'min', 'max']) {
      if (Number.isNaN(clean[rule])) errors[key(rule)] = 'Must be a number';
    }
    if (clean.minLength != null && clean.maxLength != null && clean.minLength > clean.maxLength) {
      errors[key('maxLength')] = 'Max length must be greater than min length';
    }
    if (clean.min != null && clean.max != null && clean.min > clean.max) {
      errors[key('max')] = 'Max must be greater than min';
    }
    return clean;
  });

  if (!formFields.some((f) => f.system === 'name') || !formFields.some((f) => f.system === 'email')) {
    errors.formFields = 'The Full Name and Email fields are required and cannot be removed';
  }
  return { data: { formFields }, errors };
}

/* ------------------------------------------------------------------ */
/* Landing page builder                                                 */
/* ------------------------------------------------------------------ */
const LONG_TEXT_KEYS = ['description', 'bio', 'answer'];

function sanitizeItem(item, keys) {
  const clean = {};
  for (const key of keys) {
    const value = str(item?.[key], LONG_TEXT_KEYS.includes(key) ? 2000 : 200);
    // Links and images must be safe URLs (no "javascript:" links on the public page).
    if (key === 'url') clean[key] = isHttpUrl(value) ? value : '';
    else if (key === 'photo' || key === 'logo') clean[key] = isAssetUrl(value) ? value : '';
    else clean[key] = value;
  }
  return clean;
}

export function validateLanding(body) {
  const errors = {};
  const landing = body.landing || {};
  const theme = landing.theme || {};

  const sections = (Array.isArray(landing.sections) ? landing.sections : []).slice(0, 30).flatMap((section) => {
    if (!(section?.type in SECTION_ITEM_KEYS)) return [];
    const keys = SECTION_ITEM_KEYS[section.type];
    return [
      withId(section._id, {
        type: section.type,
        title: str(section.title, 100),
        visible: section.visible !== false,
        text: str(section.text, 5000),
        items: keys && Array.isArray(section.items) ? section.items.slice(0, 50).map((i) => sanitizeItem(i, keys)) : [],
      }),
    ];
  });

  const data = {
    landing: {
      template: TEMPLATES.includes(landing.template) ? landing.template : 'classic',
      heading: str(landing.heading, 150),
      subheading: str(landing.subheading, 300),
      highlights: Array.isArray(landing.highlights)
        ? landing.highlights.map((h) => str(h, 120)).filter(Boolean).slice(0, 12)
        : [],
      theme: {
        primaryColor: isHexColor(theme.primaryColor) ? theme.primaryColor : '#4f46e5',
        backgroundColor: isHexColor(theme.backgroundColor) ? theme.backgroundColor : '#ffffff',
        textColor: isHexColor(theme.textColor) ? theme.textColor : '#1f2937',
        fontFamily: FONTS.includes(theme.fontFamily) ? theme.fontFamily : 'Inter',
      },
      sections,
    },
    banner: str(body.banner, 500),
    images: Array.isArray(body.images) ? body.images.map((i) => str(i, 500)).filter(Boolean).slice(0, 12) : [],
  };

  if (data.banner && !isAssetUrl(data.banner)) errors.banner = 'Invalid banner image';
  if (data.images.some((img) => !isAssetUrl(img))) errors.images = 'One of the images is invalid';
  return { data, errors };
}
