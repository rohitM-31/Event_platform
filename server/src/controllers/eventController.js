import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { findOwnedEvent } from '../services/eventService.js';
import { defaultFormFields, defaultLanding, defaultTicketCategories } from '../utils/eventDefaults.js';
import { HttpError } from '../utils/HttpError.js';
import { slugify, uniqueSlug } from '../utils/slug.js';
import { assertValid } from '../validators/common.js';
import {
  validateEventDetails,
  validateFormFields,
  validateLanding,
  validateTickets,
} from '../validators/eventValidator.js';

// GET /api/events?status=draft|published|cancelled
export async function listEvents(req, res) {
  const filter = { organization: req.org._id };
  if (['draft', 'published', 'cancelled'].includes(req.query.status)) filter.status = req.query.status;

  const events = await Event.find(filter)
    .sort({ date: -1 })
    .select('title slug category date startTime endTime mode venue status registrationsClosed registeredCount maxRegistrations banner takenDown');
  res.json({ events });
}

// POST /api/events  - creates a draft with a default form, ticket and landing page
export async function createEvent(req, res) {
  const { data, errors } = validateEventDetails({ ...req.body, slug: undefined });
  assertValid(errors);

  const slug = await uniqueSlug(Event, slugify(data.title));
  const event = await Event.create({
    ...data,
    slug,
    organization: req.org._id,
    formFields: defaultFormFields(),
    ticketCategories: defaultTicketCategories(),
    landing: defaultLanding(data),
  });
  res.status(201).json({ event });
}

// GET /api/events/:id
export async function getEvent(req, res) {
  const event = await findOwnedEvent(req.org._id, req.params.id);
  res.json({ event });
}

// PUT /api/events/:id  - basic details + media
export async function updateEventDetails(req, res) {
  const event = await findOwnedEvent(req.org._id, req.params.id);
  const { data, errors } = validateEventDetails(req.body);
  assertValid(errors);

  if (data.slug && data.slug !== event.slug && (await Event.exists({ slug: data.slug }))) {
    throw new HttpError(409, 'This public link is already taken.', { slug: 'Already taken, try another one' });
  }
  if (!data.slug) delete data.slug;

  event.set(data);
  await event.save();
  res.json({ event });
}

// PUT /api/events/:id/landing  - landing page builder
export async function updateLanding(req, res) {
  const event = await findOwnedEvent(req.org._id, req.params.id);
  const { data, errors } = validateLanding(req.body);
  assertValid(errors);

  event.landing = data.landing;
  event.banner = data.banner;
  event.images = data.images;
  await event.save();
  res.json({ event });
}

// PUT /api/events/:id/form  - registration form builder
export async function updateForm(req, res) {
  const event = await findOwnedEvent(req.org._id, req.params.id);
  const { data, errors } = validateFormFields(req.body, event);
  assertValid(errors, errors.formFields || 'Please fix the highlighted fields.');

  event.formFields = data.formFields;
  await event.save();
  res.json({ event });
}

// PUT /api/events/:id/tickets  - ticket categories, capacity and registration window
export async function updateTickets(req, res) {
  const event = await findOwnedEvent(req.org._id, req.params.id);
  const { data, errors } = validateTickets(req.body, event);
  assertValid(errors, errors.ticketCategories || 'Please fix the highlighted fields.');

  event.set(data);
  await event.save();
  res.json({ event });
}

// PATCH /api/events/:id/status  { action: publish | unpublish | close | reopen | cancel }
export async function updateStatus(req, res) {
  const event = await findOwnedEvent(req.org._id, req.params.id);
  const { action } = req.body;

  if (event.takenDown) throw new HttpError(403, 'This event was taken down by the platform admin.');
  if (event.status === 'cancelled') throw new HttpError(400, 'A cancelled event cannot be changed.');

  switch (action) {
    case 'publish':
      if (event.ticketCategories.length === 0) throw new HttpError(400, 'Add at least one ticket category before publishing.');
      event.status = 'published';
      break;
    case 'unpublish':
      event.status = 'draft';
      break;
    case 'close':
      event.registrationsClosed = true;
      break;
    case 'reopen':
      event.registrationsClosed = false;
      break;
    case 'cancel':
      event.status = 'cancelled';
      event.registrationsClosed = true;
      break;
    default:
      throw new HttpError(400, 'Unknown action.');
  }
  await event.save();
  res.json({ event });
}

// DELETE /api/events/:id  - removes the event and all its registrations
export async function deleteEvent(req, res) {
  const event = await findOwnedEvent(req.org._id, req.params.id);
  await Registration.deleteMany({ event: event._id });
  await event.deleteOne();
  res.json({ message: 'Event deleted.' });
}
