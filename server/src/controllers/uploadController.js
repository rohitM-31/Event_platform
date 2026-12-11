import { fileUrl } from '../middleware/upload.js';
import { HttpError } from '../utils/HttpError.js';

// POST /api/uploads  (multipart, field "file") -> { url }
export function uploadFile(req, res) {
  if (!req.file) throw new HttpError(400, 'Please choose an image to upload.');
  res.status(201).json({ url: fileUrl(req.file) });
}
