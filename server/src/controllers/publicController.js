import crypto from 'node:crypto';
import mongoose from 'mongoose';
import QRCode from 'qrcode';
import { config } from '../config/env.js';
import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { releaseSeat, reserveSeat, toPublicEvent } from '../services/eventService.js';
import { HttpError } from '../utils/HttpError.js';
import { getRegistrationState } from '../utils/registrationState.js';
import { assertValid, str } from '../validators/common.js';
import { validateAnswers } from '../validators/answersValidator.js';

const newRegistrationId = () => `REG-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
const ticketUrl = (registrationId) => `${config.clientUrl}/registration/${registrationId}`;

/** Finds an event visitors are allowed to see: published (or cancelled), not taken down, org active. */
async function findVisibleEvent(slug) {
  const event = await Event.findOne({
    slug: String(slug).toLowerCase(),
    status: { $in: ['published', 'cancelled'] },
    takenDown: false,
  }).populate('organization', 'name logo isActive');
  if (!event || !event.organization?.isActive) throw new HttpError(404, 'Event not found.');
  return event;
}

// GET /api/public/events/:slug
export async function getPublicEvent(req, res) {
  const event = await findVisibleEvent(req.params.slug);
  res.json({ event: toPublicEvent(event, event.organization) });
}

// POST /api/public/events/:slug/register  { ticketCategoryId, answers: { [fieldId]: value } }
export async function registerForEvent(req, res) {
  const event = await findVisibleEvent(req.params.slug);

  const state = getRegistrationState(event);
  if (!state.isOpen) throw new HttpError(400, state.message);

  const category = mongoose.isValidObjectId(req.body.ticketCategoryId)
    ? event.ticketCategories.id(req.body.ticketCategoryId)
    : null;
  if (!category) throw new HttpError(400, 'Please choose a ticket category.', { ticketCategoryId: 'Choose a ticket' });
  if (category.sold >= category.quantity) throw new HttpError(409, `"${category.name}" tickets are sold out.`);

  const { errors, answers } = validateAnswers(event.formFields, req.body.answers);
  assertValid(errors);

  const valueOf = (predicate) => {
    const field = event.formFields.find(predicate);
    return field ? answers.find((a) => a.fieldId === String(field._id))?.value || '' : '';
  };
  const name = valueOf((f) => f.system === 'name');
  const email = String(valueOf((f) => f.system === 'email')).toLowerCase();
  const phone = valueOf((f) => f.type === 'phone');

  if (await Registration.exists({ event: event._id, email })) {
    throw new HttpError(409, 'This email is already registered for this event.');
  }

  // Take the seat first (atomic), then save. If saving fails, give the seat back.
  const reserved = await reserveSeat(event._id, category._id);
  if (!reserved) throw new HttpError(409, 'Sorry, the last seats were just taken.');

  let registration;
  try {
    registration = await Registration.create({
      registrationId: newRegistrationId(),
      event: event._id,
      organization: event.organization._id,
      ticketCategory: { id: category._id, name: category.name },
      name,
      email,
      phone,
      answers,
    });
  } catch (err) {
    await releaseSeat(event._id, category._id);
    if (err.code === 11000) throw new HttpError(409, 'This email is already registered for this event.');
    throw err;
  }

  res.status(201).json({ registrationId: registration.registrationId });
}

// GET /api/public/registrations/:registrationId  - confirmation page / downloadable ticket
export async function getTicket(req, res) {
  const registration = await Registration.findOne({ registrationId: String(req.params.registrationId) }).populate(
    'event',
    'title slug date startTime endTime mode venue onlineLink banner landing.theme.primaryColor',
  );
  if (!registration || !registration.event) throw new HttpError(404, 'Registration not found.');

  const qrCode = await QRCode.toDataURL(ticketUrl(registration.registrationId), { width: 300, margin: 1 });
  // Only what is printed on the ticket; the participant's other answers stay private.
  res.json({
    ticket: {
      registrationId: registration.registrationId,
      name: registration.name,
      ticketCategory: registration.ticketCategory.name,
      registeredAt: registration.createdAt,
      event: registration.event,
      qrCode,
    },
  });
}

// POST /api/public/events/:slug/report  { reason }
export async function reportEvent(req, res) {
  const event = await findVisibleEvent(req.params.slug);
  const reason = str(req.body.reason, 500);
  if (reason.length < 5) throw new HttpError(400, 'Please tell us briefly what is wrong.', { reason: 'Too short' });

  await Event.updateOne({ _id: event._id }, { $push: { reports: { reason } } });
  res.status(201).json({ message: 'Thanks, the platform team will review this event.' });
}
