import { HttpError } from '../utils/HttpError.js';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Converts anything to a trimmed string of at most `max` characters. */
export const str = (value, max = 500) => (value == null ? '' : String(value).trim().slice(0, max));

export const isEmail = (value) => EMAIL_PATTERN.test(String(value || ''));
// Allows spaces, dashes and brackets; requires 7-15 digits with an optional leading +.
export const isPhone = (value) => /^\+?\d{7,15}$/.test(String(value || '').replace(/[\s()-]/g, ''));
export const isHexColor = (value) => HEX_COLOR.test(String(value || ''));
export const isTime = (value) => TIME.test(String(value || ''));
export const isDateString = (value) =>
  /^\d{4}-\d{2}-\d{2}$/.test(String(value || '')) && !Number.isNaN(Date.parse(value));

export function isHttpUrl(value) {
  try {
    const url = new URL(String(value));
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Images are either files we stored (/uploads/...) or full http(s) URLs. */
export const isAssetUrl = (value) => /^\/uploads\/[\w.-]+$/.test(String(value || '')) || isHttpUrl(value);

/** Optional number: '' / null -> null, otherwise a finite number or NaN (invalid). */
export function optionalNumber(value) {
  if (value === '' || value == null) return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : NaN;
}

/** Throws a 400 with field errors if there are any. */
export function assertValid(errors, message = 'Please fix the highlighted fields.') {
  if (Object.keys(errors).length > 0) throw new HttpError(400, message, errors);
}
