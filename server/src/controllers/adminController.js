import mongoose from 'mongoose';
import { Admin } from '../models/Admin.js';
import { Event } from '../models/Event.js';
import { Organization } from '../models/Organization.js';
import { Registration } from '../models/Registration.js';
import { HttpError } from '../utils/HttpError.js';
import { signToken } from '../utils/token.js';
import { assertValid, str } from '../validators/common.js';
import { validateLogin } from '../validators/authValidator.js';

// POST /api/admin/login
export async function adminLogin(req, res) {
  const { data, errors } = validateLogin(req.body);
  assertValid(errors);

  const admin = await Admin.findOne({ email: data.email }).select('+password');
  if (!admin || !(await admin.comparePassword(data.password))) throw new HttpError(401, 'Invalid email or password.');
  res.json({ token: signToken(admin._id, 'admin'), admin });
}

// GET /api/admin/me
export async function adminMe(req, res) {
  res.json({ admin: req.admin });
}

// GET /api/admin/stats
export async function getPlatformStats(_req, res) {
  const [organizations, activeOrganizations, events, publishedEvents, registrations, reportedEvents] = await Promise.all([
    Organization.countDocuments(),
    Organization.countDocuments({ isActive: true }),
    Event.countDocuments(),
    Event.countDocuments({ status: 'published', takenDown: false }),
    Registration.countDocuments(),
    Event.countDocuments({ 'reports.0': { $exists: true }, takenDown: false }),
  ]);
  res.json({ organizations, activeOrganizations, events, publishedEvents, registrations, reportedEvents });
}

// GET /api/admin/organizations
export async function listOrganizations(_req, res) {
  const [organizations, eventCounts, registrationCounts] = await Promise.all([
    Organization.find().sort({ createdAt: -1 }).lean(),
    Event.aggregate([{ $group: { _id: '$organization', count: { $sum: 1 } } }]),
    Registration.aggregate([{ $group: { _id: '$organization', count: { $sum: 1 } } }]),
  ]);
  const toMap = (rows) => new Map(rows.map((r) => [String(r._id), r.count]));
  const events = toMap(eventCounts);
  const regs = toMap(registrationCounts);

  res.json({
    organizations: organizations.map(({ password: _password, ...org }) => ({
      ...org,
      eventCount: events.get(String(org._id)) || 0,
      registrationCount: regs.get(String(org._id)) || 0,
    })),
  });
}

// PATCH /api/admin/organizations/:id/status  { isActive }
export async function setOrganizationStatus(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(404, 'Organization not found.');
  const org = await Organization.findByIdAndUpdate(
    req.params.id,
    { isActive: Boolean(req.body.isActive) },
    { returnDocument: 'after' },
  );
  if (!org) throw new HttpError(404, 'Organization not found.');
  res.json({ organization: org });
}

// GET /api/admin/events?reported=true
export async function listAllEvents(req, res) {
  const filter = req.query.reported === 'true' ? { 'reports.0': { $exists: true } } : {};
  const events = await Event.find(filter)
    .sort({ createdAt: -1 })
    .select('title slug date status registeredCount takenDown takedownReason reports organization')
    .populate('organization', 'name email');
  res.json({ events });
}

// PATCH /api/admin/events/:id/takedown  { takenDown, reason }
export async function setEventTakedown(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(404, 'Event not found.');
  const takenDown = Boolean(req.body.takenDown);
  const event = await Event.findByIdAndUpdate(
    req.params.id,
    { takenDown, takedownReason: takenDown ? str(req.body.reason, 300) : '' },
    { returnDocument: 'after' },
  ).populate('organization', 'name email');
  if (!event) throw new HttpError(404, 'Event not found.');
  res.json({ event });
}
