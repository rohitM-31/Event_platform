import multer from 'multer';
import { HttpError } from '../utils/HttpError.js';

export function notFound(req, _res, next) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// Express 5 forwards errors thrown in async handlers here automatically.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, errors: err.errors });
  }
  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'Image is too large (max 3 MB).' : err.message;
    return res.status(400).json({ message });
  }
  if (err.name === 'ValidationError') {
    const errors = Object.fromEntries(Object.entries(err.errors).map(([key, e]) => [key, e.message]));
    return res.status(400).json({ message: 'Invalid data.', errors });
  }
  if (err.name === 'CastError') {
    return res.status(404).json({ message: 'Not found.' });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'This record already exists.' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body.' });
  }

  console.error(err);
  return res.status(500).json({ message: 'Something went wrong on our side. Please try again.' });
}
