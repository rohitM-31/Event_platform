// Client-side validation for instant feedback. The server repeats every check
// (server/src/validators), so these rules are a convenience, not the security boundary.

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || ''));
export const isPhone = (v) => /^\+?\d{7,15}$/.test(String(v || '').replace(/[\s()-]/g, ''));
export const isHttpUrl = (v) => /^https?:\/\/\S+$/i.test(String(v || ''));

/** Validates one dynamic form value; returns an error message or ''. */
export function validateFieldValue(field, value) {
  const empty = Array.isArray(value) ? value.length === 0 : String(value ?? '').trim() === '';
  if (empty) return field.required ? `${field.label} is required` : '';

  const text = Array.isArray(value) ? value : String(value).trim();
  switch (field.type) {
    case 'email':
      return isEmail(text) ? '' : 'Enter a valid email address';
    case 'phone':
      return isPhone(text) ? '' : 'Enter a valid phone number';
    case 'number': {
      const n = Number(text);
      if (!Number.isFinite(n)) return 'Enter a valid number';
      if (field.min != null && n < field.min) return `Must be at least ${field.min}`;
      if (field.max != null && n > field.max) return `Must be at most ${field.max}`;
      return '';
    }
    case 'text':
    case 'textarea':
      if (field.minLength != null && text.length < field.minLength) return `Must be at least ${field.minLength} characters`;
      if (field.maxLength != null && text.length > field.maxLength) return `Must be at most ${field.maxLength} characters`;
      return '';
    default:
      return '';
  }
}

export function validateAnswers(fields, answers) {
  const errors = {};
  for (const field of fields) {
    const message = validateFieldValue(field, answers[field._id]);
    if (message) errors[field._id] = message;
  }
  return errors;
}

/** Which event-detail fields belong to each step of the creation wizard. */
export const DETAIL_STEPS = [
  { key: 'basics', title: 'Basics', fields: ['title', 'category', 'description'] },
  { key: 'when', title: 'Date & Place', fields: ['date', 'startTime', 'endTime', 'mode', 'venue', 'onlineLink'] },
  { key: 'organizer', title: 'Organizer', fields: ['organizerName', 'organizerDetails', 'contactEmail', 'contactPhone'] },
  { key: 'media', title: 'Media', fields: ['banner', 'logo', 'images', 'videoUrl'] },
];

export function validateEventDetails(v) {
  const e = {};
  if (!v.title || v.title.trim().length < 3) e.title = 'Event name must be at least 3 characters';
  if (!v.description || v.description.trim().length < 10) e.description = 'Add a short description (at least 10 characters)';
  if (!v.date) e.date = 'Choose a date';
  if (!v.startTime) e.startTime = 'Choose a start time';
  if (!v.endTime) e.endTime = 'Choose an end time';
  else if (v.startTime && v.endTime <= v.startTime) e.endTime = 'End time must be after start time';
  if (v.mode === 'offline' && !v.venue?.trim()) e.venue = 'Venue is required for offline events';
  if (v.mode === 'online' && !isHttpUrl(v.onlineLink)) e.onlineLink = 'Enter a valid meeting link (https://...)';
  if (!v.organizerName?.trim()) e.organizerName = 'Organizer name is required';
  if (!isEmail(v.contactEmail)) e.contactEmail = 'Enter a valid contact email';
  if (v.contactPhone && !isPhone(v.contactPhone)) e.contactPhone = 'Enter a valid phone number';
  if (v.videoUrl && !isHttpUrl(v.videoUrl)) e.videoUrl = 'Enter a valid video URL';
  if (v.slug !== undefined && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.slug)) e.slug = 'Use lowercase letters, numbers and dashes';
  return e;
}
