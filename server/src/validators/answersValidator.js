import { isDateString, isEmail, isPhone } from './common.js';

const MAX_LENGTH = { text: 300, textarea: 5000 };

/** Returns an error message for one non-empty value, or null if it is valid. */
function checkValue(field, value) {
  switch (field.type) {
    case 'email':
      return isEmail(value) ? null : 'Enter a valid email address';
    case 'phone':
      return isPhone(value) ? null : 'Enter a valid phone number';
    case 'date':
      return isDateString(value) ? null : 'Enter a valid date';
    case 'select':
    case 'radio':
      return field.options.includes(value) ? null : 'Choose one of the options';
    case 'checkbox':
      return value.every((v) => field.options.includes(v)) ? null : 'Invalid option selected';
    case 'number': {
      const num = Number(value);
      if (!Number.isFinite(num)) return 'Enter a valid number';
      if (field.min != null && num < field.min) return `Must be at least ${field.min}`;
      if (field.max != null && num > field.max) return `Must be at most ${field.max}`;
      return null;
    }
    case 'text':
    case 'textarea': {
      if (field.minLength != null && value.length < field.minLength) return `Must be at least ${field.minLength} characters`;
      const max = field.maxLength ?? MAX_LENGTH[field.type];
      if (value.length > max) return `Must be at most ${max} characters`;
      return null;
    }
    default:
      return 'Unknown field';
  }
}

/**
 * Validates a participant's answers against the event's form fields.
 * `rawAnswers` is { [fieldId]: value }. Unknown keys are ignored.
 * Returns { errors: { [fieldId]: message }, answers: [{ fieldId, label, type, value }] }.
 */
export function validateAnswers(fields, rawAnswers) {
  const input = rawAnswers && typeof rawAnswers === 'object' ? rawAnswers : {};
  const errors = {};
  const answers = [];

  for (const field of fields) {
    const id = String(field._id);
    const raw = input[id];
    const value =
      field.type === 'checkbox'
        ? (Array.isArray(raw) ? raw : raw ? [raw] : []).map((v) => String(v))
        : raw == null
          ? ''
          : String(raw).trim();

    const isEmpty = field.type === 'checkbox' ? value.length === 0 : value === '';
    if (isEmpty) {
      if (field.required) errors[id] = `${field.label} is required`;
      continue;
    }

    const error = checkValue(field, value);
    if (error) {
      errors[id] = error;
      continue;
    }
    answers.push({
      fieldId: id,
      label: field.label,
      type: field.type,
      value: field.type === 'number' ? Number(value) : value,
    });
  }

  return { errors, answers };
}
