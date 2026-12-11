import { Link } from 'react-router-dom';
import { eventApi } from '../../api';
import { Alert } from '../../components/ui/Alert';
import { PageLoader } from '../../components/ui/Spinner';
import { StatCard } from '../../components/ui/StatCard';
import { useAsync } from '../../hooks/useAsync';
import { formatEventDate, formatTime } from '../../utils/format';

/**
 * Fills missing days with 0 so the chart shows the last `days` days continuously.
 * The server groups by UTC day, so the keys and labels here use UTC too.
 */
function lastDays(rows, days = 14) {
  const counts = new Map(rows.map((r) => [r.date, r.count]));
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(Date.now() - (days - 1 - i) * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' });
    return { date: key, label, day: d.getUTCDate(), count: counts.get(key) || 0 };
  });
}

export default function OverviewTab({ event }) {
  const { data: stats, loading, error, reload } = useAsync(() => eventApi.stats(event._id), [event._id, event.updatedAt]);

  if (loading) return <PageLoader />;
  if (error) return <Alert onRetry={reload}>{error}</Alert>;

  const chart = lastDays(stats.overTime);
  const maxCount = Math.max(1, ...chart.map((d) => d.count));

  return (
    <div className="tab-content">
      {event.status === 'draft' && <NextSteps event={event} />}

      <div className="stats-grid">
        <StatCard label="Total registrations" value={stats.totalRegistrations} icon="👥" />
        <StatCard label="Seats remaining" value={stats.seatsRemaining} hint={`of ${stats.maxRegistrations} max`} icon="🪑" />
        <StatCard label="Event date" value={formatEventDate(event.date)} hint={`${formatTime(event.startTime)} – ${formatTime(event.endTime)}`} icon="📅" />
      </div>

      <div className="grid-2">
        <section className="card">
          <h2 className="card__title">Registrations by ticket</h2>
          <div className="category-stats">
            {stats.perCategory.map((cat) => {
              const percent = Math.round((cat.sold / cat.quantity) * 100);
              return (
                <div key={cat._id} className="category-stat">
                  <div className="category-stat__row">
                    <strong>{cat.name}</strong>
                    <span>
                      {cat.sold} / {cat.quantity} <small className="muted">({cat.remaining} left)</small>
                    </span>
                  </div>
                  <div className="progress">
                    <div className="progress__bar" style={{ width: `${percent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card">
          <h2 className="card__title">Registrations, last 14 days</h2>
          <div className="bar-chart" role="img" aria-label="Registrations per day">
            {chart.map((d) => (
              <div key={d.date} className="bar-chart__col" title={`${d.label}: ${d.count}`}>
                <span className="bar-chart__value">{d.count || ''}</span>
                <div className="bar-chart__bar" style={{ height: `${(d.count / maxCount) * 100}%` }} />
                <span className="bar-chart__label">{d.day}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function NextSteps({ event }) {
  const base = `/dashboard/events/${event._id}`;
  const steps = [
    { to: `${base}/landing`, label: 'Design your landing page', hint: 'Template, colors, sections' },
    { to: `${base}/form`, label: 'Customize the registration form', hint: `${event.formFields.length} fields` },
    { to: `${base}/tickets`, label: 'Set ticket categories & capacity', hint: `${event.ticketCategories.length} categories` },
    { to: `${base}/preview`, label: 'Preview, then click Publish', hint: 'Get your public link' },
  ];
  return (
    <section className="card next-steps">
      <h2 className="card__title">Get your event ready</h2>
      <ol>
        {steps.map((s) => (
          <li key={s.to}>
            <Link to={s.to}>{s.label}</Link> <small className="muted">· {s.hint}</small>
          </li>
        ))}
      </ol>
    </section>
  );
}
