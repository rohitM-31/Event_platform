import { todayString } from './dates.js';

/**
 * Decides whether an event accepts registrations right now, and why not if it doesn't.
 * Used by the public API (to show the right message) and when a registration is submitted.
 */
export function getRegistrationState(event, now = new Date()) {
  const seatsRemaining = Math.max(0, event.maxRegistrations - event.registeredCount);
  const categoriesLeft = event.ticketCategories.some((c) => c.sold < c.quantity);

  const closed = (code, message) => ({ isOpen: false, code, message, seatsRemaining });

  if (event.takenDown) return closed('unavailable', 'This event is no longer available.');
  if (event.status === 'cancelled') return closed('cancelled', 'This event has been cancelled.');
  if (event.status !== 'published') return closed('unpublished', 'Registrations are not open yet.');
  if (event.registrationsClosed) return closed('closed', 'Registrations for this event are closed.');
  if (event.registrationStart && now < new Date(event.registrationStart)) {
    return closed('not_started', 'Registrations have not started yet.');
  }
  if (event.registrationEnd && now > new Date(event.registrationEnd)) {
    return closed('ended', 'The registration period has ended.');
  }
  // No end date set: registrations stay open until the event day is over.
  if (!event.registrationEnd && todayString(now) > event.date) {
    return closed('ended', 'This event has already taken place.');
  }
  if (seatsRemaining === 0 || !categoriesLeft || event.ticketCategories.length === 0) {
    return closed('sold_out', 'All seats are taken. Registrations are closed.');
  }
  return { isOpen: true, code: 'open', message: 'Registrations are open.', seatsRemaining };
}

/** Seats left in one category, also limited by the event-wide maximum. */
export function seatsLeftInCategory(event, category) {
  const eventLeft = Math.max(0, event.maxRegistrations - event.registeredCount);
  return Math.min(Math.max(0, category.quantity - category.sold), eventLeft);
}
