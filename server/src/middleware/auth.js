import { Admin } from '../models/Admin.js';
import { Organization } from '../models/Organization.js';
import { HttpError } from '../utils/HttpError.js';
import { verifyToken } from '../utils/token.js';

function readTokenPayload(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Please log in to continue.');
  try {
    return verifyToken(token);
  } catch {
    throw new HttpError(401, 'Your session has expired. Please log in again.');
  }
}

/**
 * Only logged-in, active organizations get through. Sets req.org.
 * Every org route then filters by req.org._id, so one organization
 * can never read or change another organization's data.
 */
export async function requireOrg(req, _res, next) {
  const payload = readTokenPayload(req);
  if (payload.role !== 'org') throw new HttpError(403, 'Organization account required.');

  const org = await Organization.findById(payload.id);
  if (!org) throw new HttpError(401, 'Account not found. Please log in again.');
  if (!org.isActive) throw new HttpError(403, 'Your organization has been deactivated. Contact support.');

  req.org = org;
  next();
}

export async function requireAdmin(req, _res, next) {
  const payload = readTokenPayload(req);
  if (payload.role !== 'admin') throw new HttpError(403, 'Admin access required.');

  const admin = await Admin.findById(payload.id);
  if (!admin) throw new HttpError(401, 'Account not found. Please log in again.');

  req.admin = admin;
  next();
}
