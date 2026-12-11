import { fileUrl } from '../middleware/upload.js';
import { Organization } from '../models/Organization.js';
import { HttpError } from '../utils/HttpError.js';
import { signToken } from '../utils/token.js';
import { assertValid } from '../validators/common.js';
import { validateLogin, validateSignup } from '../validators/authValidator.js';

// POST /api/auth/signup  (multipart form: fields + optional "logo" file)
export async function signup(req, res) {
  const { data, errors } = validateSignup(req.body);
  assertValid(errors);

  if (await Organization.exists({ email: data.email })) {
    throw new HttpError(409, 'An account with this email already exists.', { email: 'Email is already registered' });
  }

  const org = await Organization.create({ ...data, logo: req.file ? fileUrl(req.file) : '' });
  res.status(201).json({ token: signToken(org._id, 'org'), org });
}

// POST /api/auth/login
export async function login(req, res) {
  const { data, errors } = validateLogin(req.body);
  assertValid(errors);

  const org = await Organization.findOne({ email: data.email }).select('+password');
  // Same message for "no such email" and "wrong password", so emails can't be probed.
  if (!org || !(await org.comparePassword(data.password))) {
    throw new HttpError(401, 'Invalid email or password.');
  }
  if (!org.isActive) throw new HttpError(403, 'Your organization has been deactivated. Contact support.');

  res.json({ token: signToken(org._id, 'org'), org });
}

// GET /api/auth/me
export async function me(req, res) {
  res.json({ org: req.org });
}
