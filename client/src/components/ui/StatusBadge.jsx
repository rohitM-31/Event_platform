/** Shows the event's status, e.g. "Published", "Draft", "Registrations closed". */
export function StatusBadge({ event }) {
  if (event.takenDown) return <span className="badge badge--danger">Taken down</span>;
  if (event.status === 'cancelled') return <span className="badge badge--danger">Cancelled</span>;
  if (event.status === 'draft') return <span className="badge badge--muted">Draft</span>;
  if (event.registrationsClosed) return <span className="badge badge--warning">Registrations closed</span>;
  return <span className="badge badge--success">Published</span>;
}
