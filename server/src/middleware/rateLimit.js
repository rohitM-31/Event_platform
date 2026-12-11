import rateLimit from 'express-rate-limit';

const message = { message: 'Too many requests. Please wait a few minutes and try again.' };

// Slows down password guessing on login / sign-up.
export const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, message });

// Stops one client from spamming public registration or report forms.
export const publicFormLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 60, message });
