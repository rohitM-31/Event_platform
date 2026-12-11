import { Link } from 'react-router-dom';
import { assetUrl } from '../../api/http';
import { formatEventDate, formatTime } from '../../utils/format';
import { StatusBadge } from '../ui/StatusBadge';

export function EventCard({ event }) {
  const percent = Math.min(100, Math.round((event.registeredCount / event.maxRegistrations) * 100) || 0);
  return (
    <Link to={`/dashboard/events/${event._id}/overview`} className="event-card">
      <div className="event-card__banner">
        {event.banner ? <img src={assetUrl(event.banner)} alt="" /> : <span>{event.title.slice(0, 1)}</span>}
      </div>
      <div className="event-card__body">
        <div className="event-card__top">
          <StatusBadge event={event} />
          <small className="muted">{event.mode === 'online' ? 'Online' : 'In person'}</small>
        </div>
        <h3>{event.title}</h3>
        <p className="muted">
          {formatEventDate(event.date)} · {formatTime(event.startTime)}
        </p>
        <div className="progress" aria-label={`${percent}% full`}>
          <div className="progress__bar" style={{ width: `${percent}%` }} />
        </div>
        <small className="muted">
          {event.registeredCount} / {event.maxRegistrations} registered
        </small>
      </div>
    </Link>
  );
}
