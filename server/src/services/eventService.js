import mongoose from 'mongoose';
import { Event } from '../models/Event.js';
import { HttpError } from '../utils/HttpError.js';
import { getRegistrationState, seatsLeftInCategory } from '../utils/registrationState.js';

/**
 * Loads an event only if it belongs to the given organization.
 * This is the access-control check for every /api/events/:id route.
 */
export async function findOwnedEvent(orgId, eventId) {
  if (!mongoose.isValidObjectId(eventId)) throw new HttpError(404, 'Event not found.');
  const event = await Event.findOne({ _id: eventId, organization: orgId });
  if (!event) throw new HttpError(404, 'Event not found.');
  return event;
}

/**
 * Takes one seat atomically. The update only matches if the event still has room
 * AND the chosen category still has room, so two people can never get the last seat.
 * Returns true if a seat was reserved.
 */
export async function reserveSeat(eventId, categoryId) {
  const result = await Event.updateOne(
    {
      _id: eventId,
      'ticketCategories._id': categoryId,
      $expr: {
        $and: [
          { $lt: ['$registeredCount', '$maxRegistrations'] },
          {
            $anyElementTrue: {
              $map: {
                input: '$ticketCategories',
                as: 'cat',
                in: { $and: [{ $eq: ['$$cat._id', categoryId] }, { $lt: ['$$cat.sold', '$$cat.quantity'] }] },
              },
            },
          },
        ],
      },
    },
    { $inc: { registeredCount: 1, 'ticketCategories.$.sold': 1 } },
  );
  return result.modifiedCount === 1;
}

/** Gives a seat back (used if saving the registration fails after reserving). */
export async function releaseSeat(eventId, categoryId) {
  await Event.updateOne(
    { _id: eventId, 'ticketCategories._id': categoryId },
    { $inc: { registeredCount: -1, 'ticketCategories.$.sold': -1 } },
  );
}

/** The event as visitors see it: no moderation data, plus seats left and registration status. */
export function toPublicEvent(event, organization) {
  const plain = event.toObject();
  return {
    _id: plain._id,
    title: plain.title,
    slug: plain.slug,
    description: plain.description,
    category: plain.category,
    date: plain.date,
    startTime: plain.startTime,
    endTime: plain.endTime,
    mode: plain.mode,
    venue: plain.venue,
    // onlineLink is intentionally left out: only registered participants get it (email + ticket).
    organizerName: plain.organizerName,
    organizerDetails: plain.organizerDetails,
    contactEmail: plain.contactEmail,
    contactPhone: plain.contactPhone,
    banner: plain.banner,
    logo: plain.logo,
    images: plain.images,
    videoUrl: plain.videoUrl,
    status: plain.status,
    registrationStart: plain.registrationStart,
    registrationEnd: plain.registrationEnd,
    formFields: plain.formFields,
    landing: plain.landing,
    ticketCategories: event.ticketCategories.map((cat) => ({
      _id: cat._id,
      name: cat.name,
      description: cat.description,
      seatsLeft: seatsLeftInCategory(event, cat),
    })),
    registration: getRegistrationState(event),
    organization: organization ? { name: organization.name, logo: organization.logo } : null,
  };
}
