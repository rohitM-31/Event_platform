import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  ['🎨', 'Landing page builder', 'Pick a template, set colors and fonts, and arrange sections like schedule, speakers and FAQs.'],
  ['📝', 'Custom registration forms', 'Collect exactly what you need with text, dropdown, checkbox, date and more field types.'],
  ['🎟️', 'Ticket categories', 'General, Student, VIP... set seats per category and registrations stop when they run out.'],
  ['📊', 'Participant dashboard', 'Search, filter and export participants to CSV. See registrations over time.'],
];

export default function Home() {
  const { role } = useAuth();
  const dashboardLink = role === 'admin' ? '/admin' : '/dashboard';

  return (
    <div className="home">
      <header className="home__nav container">
        <Link to="/" className="brand">
          <span className="brand__mark">E</span> Eventify
        </Link>
        <nav className="home__links">
          {role ? (
            <Link to={dashboardLink} className="btn btn--primary">
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn--ghost">
                Log in
              </Link>
              <Link to="/signup" className="btn btn--primary">
                Get started
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="home__hero container">
        <h1>
          Create events. Publish a page. <span className="text-primary">Collect registrations.</span>
        </h1>
        <p>
          Eventify helps organizations run free events end to end: build a beautiful landing page without code, design the
          registration form, manage tickets and see every participant in one dashboard.
        </p>
        <div className="home__cta">
          <Link to="/signup" className="btn btn--primary btn--large">
            Create your organization
          </Link>
          <Link to="/login" className="btn btn--secondary btn--large">
            I already have an account
          </Link>
        </div>
      </section>

      <section className="home__features container">
        {FEATURES.map(([icon, title, text]) => (
          <div key={title} className="card feature">
            <span className="feature__icon" aria-hidden>
              {icon}
            </span>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </section>

      <footer className="home__footer container">
        <span>© {new Date().getFullYear()} Eventify</span>
        <Link to="/admin/login">Admin login</Link>
      </footer>
    </div>
  );
}
