import { useState } from 'react';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/http';
import { Alert } from '../../components/ui/Alert';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageLoader } from '../../components/ui/Spinner';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAsync } from '../../hooks/useAsync';
import { formatDateTime, formatEventDate } from '../../utils/format';

export default function AdminDashboard() {
  const [tab, setTab] = useState('organizations');
  const stats = useAsync(() => adminApi.stats(), [tab]);

  return (
    <div className="page page--wide">
      <div className="page-header">
        <h1>Platform overview</h1>
      </div>

      {stats.loading && !stats.data ? (
        <PageLoader />
      ) : stats.error ? (
        <Alert onRetry={stats.reload}>{stats.error}</Alert>
      ) : (
        <div className="stats-grid stats-grid--4">
          <StatCard label="Organizations" value={stats.data.organizations} hint={`${stats.data.activeOrganizations} active`} icon="🏢" />
          <StatCard label="Events" value={stats.data.events} hint={`${stats.data.publishedEvents} live`} icon="📅" />
          <StatCard label="Registrations" value={stats.data.registrations} icon="👥" />
          <StatCard label="Reported events" value={stats.data.reportedEvents} icon="🚩" />
        </div>
      )}

      <div className="tabs" role="tablist">
        {[
          ['organizations', 'Organizations'],
          ['events', 'All events'],
          ['reported', 'Reported'],
        ].map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} className={`tab ${tab === key ? 'tab--active' : ''}`} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'organizations' ? <OrganizationsTable onChange={stats.reload} /> : <EventsTable reported={tab === 'reported'} onChange={stats.reload} />}
    </div>
  );
}

function OrganizationsTable({ onChange }) {
  const { data, loading, error, reload, setData } = useAsync(() => adminApi.organizations(), []);
  const [actionError, setActionError] = useState('');

  async function toggle(org) {
    const verb = org.isActive ? 'Deactivate' : 'Activate';
    if (!window.confirm(`${verb} "${org.name}"?${org.isActive ? ' They will be logged out and their events go offline.' : ''}`)) return;
    try {
      const { organization } = await adminApi.setOrganizationStatus(org._id, !org.isActive);
      setData((d) => ({ organizations: d.organizations.map((o) => (o._id === org._id ? { ...o, isActive: organization.isActive } : o)) }));
      onChange();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  if (loading) return <PageLoader />;
  if (error) return <Alert onRetry={reload}>{error}</Alert>;
  if (data.organizations.length === 0) return <EmptyState title="No organizations yet" />;

  return (
    <div className="card">
      <Alert>{actionError}</Alert>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Organization</th>
              <th>Phone</th>
              <th>Events</th>
              <th>Registrations</th>
              <th>Joined</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data.organizations.map((org) => (
              <tr key={org._id}>
                <td>
                  <strong>{org.name}</strong>
                  <br />
                  <small className="muted">{org.email}</small>
                </td>
                <td>{org.phone}</td>
                <td>{org.eventCount}</td>
                <td>{org.registrationCount}</td>
                <td>{formatDateTime(org.createdAt)}</td>
                <td>{org.isActive ? <span className="badge badge--success">Active</span> : <span className="badge badge--danger">Deactivated</span>}</td>
                <td>
                  <button type="button" className={`btn btn--small ${org.isActive ? 'btn--danger-outline' : 'btn--secondary'}`} onClick={() => toggle(org)}>
                    {org.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EventsTable({ reported, onChange }) {
  const { data, loading, error, reload, setData } = useAsync(() => adminApi.events(reported ? { reported: 'true' } : {}), [reported]);
  const [actionError, setActionError] = useState('');

  async function toggle(event) {
    let reason = '';
    if (!event.takenDown) {
      reason = window.prompt(`Take down "${event.title}"? Optional reason shown to the organizer:`, '');
      if (reason === null) return; // cancelled
    }
    try {
      const { event: updated } = await adminApi.setTakedown(event._id, !event.takenDown, reason);
      setData((d) => ({ events: d.events.map((e) => (e._id === event._id ? updated : e)) }));
      onChange();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  if (loading) return <PageLoader />;
  if (error) return <Alert onRetry={reload}>{error}</Alert>;
  if (data.events.length === 0) return <EmptyState title={reported ? 'No reported events 🎉' : 'No events yet'} />;

  return (
    <div className="card">
      <Alert>{actionError}</Alert>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Event</th>
              <th>Organization</th>
              <th>Date</th>
              <th>Registrations</th>
              <th>Status</th>
              <th>Reports</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data.events.map((event) => (
              <tr key={event._id}>
                <td>
                  <strong>{event.title}</strong>
                  <br />
                  {event.status === 'published' && !event.takenDown ? (
                    <a href={`/event/${event.slug}`} target="_blank" rel="noreferrer" className="small">
                      /event/{event.slug}
                    </a>
                  ) : (
                    <small className="muted">/event/{event.slug}</small>
                  )}
                </td>
                <td>{event.organization?.name || '—'}</td>
                <td>{formatEventDate(event.date)}</td>
                <td>{event.registeredCount}</td>
                <td>
                  <StatusBadge event={event} />
                </td>
                <td>
                  {event.reports.length > 0 ? (
                    <details>
                      <summary>🚩 {event.reports.length}</summary>
                      <ul className="report-list">
                        {event.reports.map((r) => (
                          <li key={r._id}>
                            {r.reason} <small className="muted">({formatDateTime(r.createdAt)})</small>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : (
                    '—'
                  )}
                </td>
                <td>
                  <button type="button" className={`btn btn--small ${event.takenDown ? 'btn--secondary' : 'btn--danger-outline'}`} onClick={() => toggle(event)}>
                    {event.takenDown ? 'Restore' : 'Take down'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
