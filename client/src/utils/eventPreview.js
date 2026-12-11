/**
 * Converts the organizer's full event into the same shape the public API returns,
 * so the builder preview and the real public page use the exact same components.
 */
export function toPreviewEvent(event, organization) {
  const eventLeft = Math.max(0, event.maxRegistrations - event.registeredCount);
  return {
    ...event,
    ticketCategories: event.ticketCategories.map((cat) => ({
      _id: cat._id,
      name: cat.name,
      description: cat.description,
      seatsLeft: Math.min(Math.max(0, cat.quantity - (cat.sold || 0)), eventLeft),
    })),
    registration: { isOpen: true, code: 'preview', message: 'Preview mode', seatsRemaining: eventLeft },
    organization: organization ? { name: organization.name, logo: organization.logo } : null,
  };
}
