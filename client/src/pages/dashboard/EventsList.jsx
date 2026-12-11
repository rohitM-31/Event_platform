import { useState } from 'react';
import { Link } from 'react-router-dom';
import { eventApi } from '../../api';
import { EventCard } from '../../components/event/EventCard';
import { Alert } from '../../components/ui/Alert';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageLoader } from '../../components/ui/Spinner';
import { useAsync } from '../../hooks/useAsync';

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Drafts' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function EventsList() {
  const [status, setStatus] = useState('');
  const { data, loading, error, reload } = useAsync(() => eventApi.list(status ? { status } : {}), [status]);

  return (
    <div className="page">
      <div className="page-header">
        <h1>My events</h1>
        <Link to="/dashboard/events/new" className="btn btn--primary">
          + Create event
        </Link>
      </div>

      <div className="tabs tabs--pills" role="tablist">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            role="tab"
            aria-selected={status === f.value}
            className={`tab ${status === f.value ? 'tab--active' : ''}`}
            onClick={() => setStatus(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <PageLoader />
      ) : error ? (
        <Alert onRetry={reload}>{error}</Alert>
      ) : data.events.length === 0 ? (
        <EmptyState
          title={status ? 'No events with this status' : 'No events yet'}
          message="Events you create will appear here."
          action={
            <Link to="/dashboard/events/new" className="btn btn--primary">
              Create event
            </Link>
          }
        />
      ) : (
        <div className="event-grid">
          {data.events.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
