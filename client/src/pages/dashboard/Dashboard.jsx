import { Link } from 'react-router-dom';
import { dashboardApi } from '../../api';
import { EventCard } from '../../components/event/EventCard';
import { Alert } from '../../components/ui/Alert';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageLoader } from '../../components/ui/Spinner';
import { StatCard } from '../../components/ui/StatCard';
import { useAuth } from '../../context/AuthContext';
import { useAsync } from '../../hooks/useAsync';
import { formatDateTime } from '../../utils/format';

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => dashboardApi.get(), []);

  if (loading) return <PageLoader />;
  if (error) return <Alert onRetry={reload}>{error}</Alert>;

  const { stats, upcomingEvents, pastEvents, recentRegistrations } = data;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Hi, {user?.name}</h1>
          <p className="muted">Here's what's happening with your events.</p>
        </div>
        <Link to="/dashboard/events/new" className="btn btn--primary">
          + Create event
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard label="Total events" value={stats.totalEvents} icon="📅" />
        <StatCard label="Active events" value={stats.activeEvents} icon="🟢" hint="Published & upcoming" />
        <StatCard label="Total registrations" value={stats.totalRegistrations} icon="👥" />
      </div>

      {stats.totalEvents === 0 ? (
        <EmptyState
          icon="🎉"
          title="Create your first event"
          message="Set up the details, design the landing page and start collecting registrations."
          action={
            <Link to="/dashboard/events/new" className="btn btn--primary">
              Create event
            </Link>
          }
        />
      ) : (
        <>
          <EventList title="Upcoming events" events={upcomingEvents} empty="No upcoming events." />

          <section className="card">
            <h2 className="card__title">Recent registrations</h2>
            {recentRegistrations.length === 0 ? (
              <p className="muted">No registrations yet. Publish an event and share its link.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Event</th>
                      <th>Ticket</th>
                      <th>Registered</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRegistrations.map((r) => (
                      <tr key={r._id}>
                        <td>
                          <strong>{r.name}</strong>
                          <br />
                          <small className="muted">{r.email}</small>
                        </td>
                        <td>
                          {r.event ? <Link to={`/dashboard/events/${r.event._id}/participants`}>{r.event.title}</Link> : '—'}
                        </td>
                        <td>{r.ticketCategory.name}</td>
                        <td>{formatDateTime(r.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <EventList title="Past events" events={pastEvents} empty="No past events yet." />
        </>
      )}
    </div>
  );
}

function EventList({ title, events, empty }) {
  return (
    <section className="section-block">
      <div className="section-block__header">
        <h2>{title}</h2>
        <Link to="/dashboard/events">View all</Link>
      </div>
      {events.length === 0 ? (
        <p className="muted">{empty}</p>
      ) : (
        <div className="event-grid">
          {events.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      )}
    </section>
  );
}
