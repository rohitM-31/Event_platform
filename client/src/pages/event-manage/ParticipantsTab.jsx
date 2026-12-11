import { useEffect, useState } from 'react';
import { eventApi } from '../../api';
import { getErrorMessage } from '../../api/http';
import { Alert } from '../../components/ui/Alert';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { PageLoader, Spinner } from '../../components/ui/Spinner';
import { useAsync } from '../../hooks/useAsync';
import { formatDateTime } from '../../utils/format';

const NO_FILTERS = { search: '', category: '', from: '', to: '' };

export default function ParticipantsTab({ event }) {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [search, setSearch] = useState(''); // debounced copy of filters.search
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  // Wait until the user stops typing before searching.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(filters.search.trim()), 350);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const params = { search, category: filters.category, from: filters.from, to: filters.to };
  const { data, loading, error, reload } = useAsync(
    () => eventApi.registrations(event._id, { ...params, page, limit: 20 }),
    [event._id, search, filters.category, filters.from, filters.to, page],
  );

  const setFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };
  const hasFilters = Object.values(filters).some(Boolean);

  async function exportCsv() {
    setExporting(true);
    setExportError('');
    try {
      const res = await eventApi.exportCsv(event._id, params);
      const url = URL.createObjectURL(res.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${event.slug}-participants.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(getErrorMessage(err, 'Export failed.'));
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="tab-content">
      <div className="card filters">
        <input
          type="search"
          className="filters__search"
          placeholder="Search name, email, phone or ID..."
          value={filters.search}
          onChange={(e) => setFilter('search', e.target.value)}
          aria-label="Search participants"
        />
        <select value={filters.category} onChange={(e) => setFilter('category', e.target.value)} aria-label="Ticket category">
          <option value="">All tickets</option>
          {event.ticketCategories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <label className="filters__date">
          From <input type="date" value={filters.from} onChange={(e) => setFilter('from', e.target.value)} />
        </label>
        <label className="filters__date">
          To <input type="date" value={filters.to} onChange={(e) => setFilter('to', e.target.value)} />
        </label>
        {hasFilters && (
          <button type="button" className="btn btn--ghost btn--small" onClick={() => { setFilters(NO_FILTERS); setPage(1); }}>
            Clear
          </button>
        )}
        <button type="button" className="btn btn--secondary filters__export" onClick={exportCsv} disabled={exporting}>
          {exporting ? <Spinner small /> : '⬇'} Export CSV
        </button>
      </div>
      <Alert>{exportError}</Alert>

      {loading && !data ? (
        <PageLoader />
      ) : error ? (
        <Alert onRetry={reload}>{error}</Alert>
      ) : data.registrations.length === 0 ? (
        <EmptyState
          icon="👥"
          title={hasFilters ? 'No participants match your filters' : 'No registrations yet'}
          message={hasFilters ? 'Try a different search or clear the filters.' : 'Share your public link to start collecting registrations.'}
        />
      ) : (
        <div className="card">
          <div className="table-header">
            <strong>
              {data.total} participant{data.total === 1 ? '' : 's'}
            </strong>
            {loading && <Spinner small />}
          </div>
          <div className="table-wrap">
            <table className="table table--clickable">
              <thead>
                <tr>
                  <th>Registration ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Ticket</th>
                  <th>Registered</th>
                </tr>
              </thead>
              <tbody>
                {data.registrations.map((r) => (
                  <tr key={r._id} onClick={() => setOpenId(r.registrationId)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setOpenId(r.registrationId)}>
                    <td>
                      <code>{r.registrationId}</code>
                    </td>
                    <td>{r.name}</td>
                    <td>{r.email}</td>
                    <td>{r.phone || '—'}</td>
                    <td>
                      <span className="badge badge--muted">{r.ticketCategory.name}</span>
                    </td>
                    <td>{formatDateTime(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.pages > 1 && (
            <div className="pagination">
              <button type="button" className="btn btn--small btn--secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                ← Previous
              </button>
              <span>
                Page {data.page} of {data.pages}
              </span>
              <button type="button" className="btn btn--small btn--secondary" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>
                Next →
              </button>
            </div>
          )}
        </div>
      )}

      {openId && <ParticipantModal eventId={event._id} registrationId={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
}

function ParticipantModal({ eventId, registrationId, onClose }) {
  const { data, loading, error } = useAsync(() => eventApi.registration(eventId, registrationId), [eventId, registrationId]);
  const reg = data?.registration;

  return (
    <Modal title="Participant details" onClose={onClose}>
      {loading ? (
        <PageLoader />
      ) : error ? (
        <Alert>{error}</Alert>
      ) : (
        <dl className="details-list">
          {[
            ['Registration ID', reg.registrationId],
            ['Ticket', reg.ticketCategory.name],
            ['Registered at', formatDateTime(reg.createdAt)],
            ...reg.answers.map((a) => [a.label, Array.isArray(a.value) ? a.value.join(', ') : String(a.value)]),
          ].map(([label, value], i) => (
            <div key={i} className="details-list__row">
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </Modal>
  );
}
