import { Link, useParams } from 'react-router-dom';
import { publicApi } from '../../api';
import { Alert } from '../../components/ui/Alert';
import { PageLoader } from '../../components/ui/Spinner';
import { useAsync } from '../../hooks/useAsync';
import { formatDateTime, formatEventDate, formatTime } from '../../utils/format';
import NotFound from '../NotFound';

/** Confirmation page shown after registering; also the downloadable ticket with QR code. */
export default function Ticket() {
  const { registrationId } = useParams();
  const { data, loading, error, reload } = useAsync(() => publicApi.getTicket(registrationId), [registrationId]);

  if (loading) return <PageLoader label="Loading your ticket..." />;
  if (error === 'Registration not found.') return <NotFound title="Ticket not found" message="Check that the registration ID in the link is correct." />;
  if (error) {
    return (
      <div className="center-page">
        <Alert onRetry={reload}>{error}</Alert>
      </div>
    );
  }

  const { ticket } = data;
  const { event } = ticket;
  const color = event.landing?.theme?.primaryColor || '#4f46e5';

  return (
    <div className="ticket-page">
      <div className="ticket-page__intro no-print">
        <div className="success-icon" aria-hidden>
          ✓
        </div>
        <h1>You're registered!</h1>
        <p className="muted">Save or print this ticket and show the QR code at the entrance. Bookmark this page to open your ticket again.</p>
      </div>

      <article className="ticket" style={{ '--ticket-color': color }}>
        <header className="ticket__header">
          <small>EVENT TICKET</small>
          <h2>{event.title}</h2>
        </header>
        <div className="ticket__body">
          <dl className="ticket__details">
            <div>
              <dt>Attendee</dt>
              <dd>{ticket.name}</dd>
            </div>
            <div>
              <dt>Ticket</dt>
              <dd>{ticket.ticketCategory}</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>{formatEventDate(event.date)}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>
                {formatTime(event.startTime)} – {formatTime(event.endTime)}
              </dd>
            </div>
            <div className="ticket__wide">
              <dt>Where</dt>
              <dd>
                {event.mode === 'online' ? (
                  event.onlineLink ? (
                    <a href={event.onlineLink} target="_blank" rel="noreferrer">
                      Join online
                    </a>
                  ) : (
                    'Online'
                  )
                ) : (
                  event.venue
                )}
              </dd>
            </div>
            <div className="ticket__wide">
              <dt>Registration ID</dt>
              <dd>
                <code>{ticket.registrationId}</code>
              </dd>
            </div>
          </dl>
          <div className="ticket__qr">
            <img src={ticket.qrCode} alt={`QR code for ${ticket.registrationId}`} />
          </div>
        </div>
        <footer className="ticket__footer">Registered on {formatDateTime(ticket.registeredAt)}</footer>
      </article>

      <div className="ticket-page__actions no-print">
        <button type="button" className="btn btn--primary" onClick={() => window.print()}>
          🖨 Print / Save as PDF
        </button>
        <a className="btn btn--secondary" href={ticket.qrCode} download={`${ticket.registrationId}-qr.png`}>
          ⬇ Download QR code
        </a>
        <Link className="btn btn--ghost" to={`/event/${event.slug}`}>
          Back to event
        </Link>
      </div>
    </div>
  );
}
