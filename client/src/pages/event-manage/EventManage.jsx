import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import { eventApi } from '../../api';
import { getErrorMessage } from '../../api/http';
import { Alert } from '../../components/ui/Alert';
import { PageLoader } from '../../components/ui/Spinner';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAsync } from '../../hooks/useAsync';
import NotFound from '../NotFound';
import DetailsTab from './DetailsTab';
import FormBuilderTab from './FormBuilderTab';
import LandingBuilderTab from './LandingBuilderTab';
import OverviewTab from './OverviewTab';
import ParticipantsTab from './ParticipantsTab';
import TicketsTab from './TicketsTab';

const TABS = [
  { key: 'overview', label: 'Overview', Component: OverviewTab },
  { key: 'details', label: 'Details', Component: DetailsTab },
  { key: 'landing', label: 'Landing page', Component: LandingBuilderTab },
  { key: 'form', label: 'Registration form', Component: FormBuilderTab },
  { key: 'tickets', label: 'Tickets', Component: TicketsTab },
  { key: 'participants', label: 'Participants', Component: ParticipantsTab },
];

export default function EventManage() {
  const { id, tab } = useParams();
  const { data, loading, error, reload, setData } = useAsync(() => eventApi.get(id), [id]);

  if (loading && !data) return <PageLoader />;
  if (error) return <Alert onRetry={reload}>{error}</Alert>;

  const event = data.event;
  const current = TABS.find((t) => t.key === tab);
  if (!current) return <NotFound />;

  const setEvent = (updated) => setData({ event: updated });
  const { Component } = current;

  return (
    <div className="page page--wide">
      <EventHeader event={event} setEvent={setEvent} />

      <nav className="tabs" aria-label="Event sections">
        {TABS.map((t) => (
          <NavLink key={t.key} to={`/dashboard/events/${id}/${t.key}`} className={({ isActive }) => `tab ${isActive ? 'tab--active' : ''}`}>
            {t.label}
          </NavLink>
        ))}
      </nav>

      <Component key={event._id} event={event} setEvent={setEvent} />
    </div>
  );
}

/** Title, status, public link and the publish / close / cancel / delete actions. */
function EventHeader({ event, setEvent }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const publicUrl = `${window.location.origin}/event/${event.slug}`;
  const locked = event.status === 'cancelled' || event.takenDown;

  async function runAction(action, confirmText) {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(action);
    setError('');
    try {
      if (action === 'delete') {
        await eventApi.remove(event._id);
        navigate('/dashboard/events', { replace: true });
        return;
      }
      const { event: updated } = await eventApi.setStatus(event._id, action);
      setEvent(updated);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy('');
    }
  }

  async function copyLink() {
    await navigator.clipboard?.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <header className="event-header">
      <div className="event-header__main">
        <Link to="/dashboard/events" className="back-link">
          ← All events
        </Link>
        <div className="event-header__title">
          <h1>{event.title}</h1>
          <StatusBadge event={event} />
        </div>
        {event.status === 'published' && !event.takenDown ? (
          <div className="public-link">
            <a href={publicUrl} target="_blank" rel="noreferrer">
              {publicUrl}
            </a>
            <button type="button" className="btn btn--small btn--secondary" onClick={copyLink}>
              {copied ? 'Copied!' : 'Copy link'}
            </button>
          </div>
        ) : (
          <p className="muted small">
            {event.takenDown
              ? `Taken down by the platform admin${event.takedownReason ? `: ${event.takedownReason}` : '.'}`
              : event.status === 'cancelled'
                ? 'This event was cancelled.'
                : 'Draft: only you can see this event. Publish it to get a public link.'}
          </p>
        )}
        {location.state?.created && event.status === 'draft' && (
          <Alert type="success">Event created! Next: design the landing page, adjust the form and tickets, then publish.</Alert>
        )}
        <Alert>{error}</Alert>
      </div>

      <div className="event-header__actions">
        <Link to={`/dashboard/events/${event._id}/preview`} target="_blank" className="btn btn--secondary">
          👁 Preview
        </Link>
        {!locked && event.status === 'draft' && (
          <button type="button" className="btn btn--primary" disabled={!!busy} onClick={() => runAction('publish')}>
            {busy === 'publish' ? 'Publishing...' : 'Publish'}
          </button>
        )}
        {!locked && event.status === 'published' && (
          <>
            {event.registrationsClosed ? (
              <button type="button" className="btn btn--secondary" disabled={!!busy} onClick={() => runAction('reopen')}>
                Reopen registrations
              </button>
            ) : (
              <button type="button" className="btn btn--secondary" disabled={!!busy} onClick={() => runAction('close', 'Stop accepting new registrations?')}>
                Close registrations
              </button>
            )}
            <button type="button" className="btn btn--secondary" disabled={!!busy} onClick={() => runAction('unpublish', 'Unpublish? The public page will go offline.')}>
              Unpublish
            </button>
          </>
        )}
        <details className="dropdown">
          <summary className="btn btn--ghost" aria-label="More actions">
            ⋯
          </summary>
          <div className="dropdown__menu">
            {!locked && (
              <button type="button" onClick={() => runAction('cancel', 'Cancel this event? Registrations will close and the page will show it as cancelled. This cannot be undone.')}>
                Cancel event
              </button>
            )}
            <button
              type="button"
              className="danger"
              onClick={() => runAction('delete', 'Delete this event and ALL its registrations permanently?')}
            >
              Delete event
            </button>
          </div>
        </details>
      </div>
    </header>
  );
}
