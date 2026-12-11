import mongoose from 'mongoose';
import { Registration } from '../models/Registration.js';
import { findOwnedEvent } from '../services/eventService.js';
import { toCsv } from '../utils/csv.js';
import { parseDay } from '../utils/dates.js';
import { HttpError } from '../utils/HttpError.js';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Builds the MongoDB filter from ?search=&category=&from=&to= */
function buildFilter(eventId, query) {
  const filter = { event: eventId };

  const search = String(query.search || '').trim().slice(0, 100);
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }, { phone: pattern }, { registrationId: pattern }];
  }
  if (mongoose.isValidObjectId(query.category)) {
    filter['ticketCategory.id'] = new mongoose.Types.ObjectId(String(query.category));
  }
  const from = parseDay(query.from);
  const to = parseDay(query.to, true);
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = from;
    if (to) filter.createdAt.$lte = to;
  }
  return filter;
}

// GET /api/events/:id/stats
export async function getEventStats(req, res) {
  const event = await findOwnedEvent(req.org._id, req.params.id);

  const since = new Date();
  since.setDate(since.getDate() - 29);
  since.setHours(0, 0, 0, 0);

  const overTime = await Registration.aggregate([
    { $match: { event: event._id, createdAt: { $gte: since } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    totalRegistrations: event.registeredCount,
    maxRegistrations: event.maxRegistrations,
    seatsRemaining: Math.max(0, event.maxRegistrations - event.registeredCount),
    perCategory: event.ticketCategories.map((cat) => ({
      _id: cat._id,
      name: cat.name,
      quantity: cat.quantity,
      sold: cat.sold,
      remaining: Math.max(0, cat.quantity - cat.sold),
    })),
    overTime: overTime.map((row) => ({ date: row._id, count: row.count })),
  });
}

// GET /api/events/:id/registrations?search=&category=&from=&to=&page=&limit=
export async function listRegistrations(req, res) {
  const event = await findOwnedEvent(req.org._id, req.params.id);
  const filter = buildFilter(event._id, req.query);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  const page = Math.max(Number(req.query.page) || 1, 1);

  const [registrations, total] = await Promise.all([
    Registration.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('registrationId name email phone ticketCategory createdAt'),
    Registration.countDocuments(filter),
  ]);
  res.json({ registrations, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}

// GET /api/events/:id/registrations/:registrationId  - full details of one participant
export async function getRegistration(req, res) {
  const event = await findOwnedEvent(req.org._id, req.params.id);
  const registration = await Registration.findOne({ event: event._id, registrationId: String(req.params.registrationId) });
  if (!registration) throw new HttpError(404, 'Registration not found.');
  res.json({ registration });
}

// GET /api/events/:id/registrations/export  - CSV with the same filters as the list
export async function exportRegistrations(req, res) {
  const event = await findOwnedEvent(req.org._id, req.params.id);
  const registrations = await Registration.find(buildFilter(event._id, req.query)).sort({ createdAt: 1 }).lean();

  // Name and email have their own columns; every other form field gets one column.
  // Answers to fields that were removed from the form later still get a column.
  const systemIds = new Set(event.formFields.filter((f) => f.system).map((f) => String(f._id)));
  const columns = event.formFields.filter((f) => !f.system).map((f) => ({ id: String(f._id), label: f.label }));
  const known = new Set([...systemIds, ...columns.map((c) => c.id)]);
  for (const reg of registrations) {
    for (const answer of reg.answers) {
      if (!known.has(answer.fieldId)) {
        known.add(answer.fieldId);
        columns.push({ id: answer.fieldId, label: answer.label });
      }
    }
  }

  const headers = ['Registration ID', 'Name', 'Email', 'Ticket Category', 'Registered At', ...columns.map((c) => c.label)];
  const rows = registrations.map((reg) => {
    const byField = new Map(reg.answers.map((a) => [a.fieldId, a.value]));
    return [
      reg.registrationId,
      reg.name,
      reg.email,
      reg.ticketCategory.name,
      new Date(reg.createdAt).toISOString(),
      ...columns.map((c) => byField.get(c.id) ?? ''),
    ];
  });

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${event.slug}-participants.csv"`);
  res.send(`﻿${toCsv(headers, rows)}`); // BOM so Excel reads UTF-8 correctly
}
