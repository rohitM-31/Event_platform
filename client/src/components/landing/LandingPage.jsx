import { useState } from 'react';
import { publicApi } from '../../api';
import { assetUrl, getErrorMessage } from '../../api/http';
import { formatEventDate, formatTime } from '../../utils/format';
import { Alert } from '../ui/Alert';
import { Modal } from '../ui/Modal';
import { SECTION_COMPONENTS, sectionHasContent } from './LandingSections';
import { RegistrationForm } from './RegistrationForm';

/**
 * Renders an event landing page from its data: template, theme, hero, highlights,
 * the organizer's sections in their chosen order, and the registration form.
 * Used by the public page, the full preview and the live preview inside the builder.
 */
export function LandingPage({ event, preview = false, onRegistered }) {
  const { landing, registration } = event;
  const { theme } = landing;

  const style = {
    '--lp-primary': theme.primaryColor,
    '--lp-bg': theme.backgroundColor,
    '--lp-text': theme.textColor,
    fontFamily: `'${theme.fontFamily}', system-ui, sans-serif`,
  };

  const sections = landing.sections.filter((s) => s.visible && (preview || sectionHasContent(s, event)));
  const where = event.mode === 'online' ? 'Online' : event.venue;
  const seats = registration.seatsRemaining;

  return (
    <div className={`lp lp--${landing.template}`} style={style}>
      <nav className="lp-nav">
        <div className="lp-container lp-nav__inner">
          <span className="lp-nav__brand">
            {event.logo && <img src={assetUrl(event.logo)} alt="" />}
            {event.organization?.name || event.organizerName}
          </span>
          {(registration.isOpen || preview) && (
            <a href="#register" className="lp-button lp-button--small">
              Register
            </a>
          )}
        </div>
      </nav>

      {event.status === 'cancelled' && <div className="lp-banner-warning">This event has been cancelled.</div>}

      <header className={`lp-hero ${event.banner ? 'lp-hero--has-banner' : ''}`}>
        <div className="lp-container lp-hero__inner">
          {event.banner && (
            <div className="lp-hero__media">
              <img src={assetUrl(event.banner)} alt="" />
            </div>
          )}
          <div className="lp-hero__content">
            <span className="lp-chip">{event.category}</span>
            <h1>{landing.heading || event.title}</h1>
            {landing.subheading && <p className="lp-hero__sub">{landing.subheading}</p>}
            <ul className="lp-meta">
              <li>📅 {formatEventDate(event.date)}</li>
              <li>
                🕒 {formatTime(event.startTime)} – {formatTime(event.endTime)}
              </li>
              <li>📍 {where}</li>
            </ul>
            <div className="lp-hero__actions">
              {(registration.isOpen || preview) && (
                <a href="#register" className="lp-button">
                  Register for free
                </a>
              )}
              <span className="lp-seats">
                {registration.isOpen || preview ? `${seats} seats remaining` : registration.message}
              </span>
            </div>
          </div>
        </div>
      </header>

      {landing.highlights.length > 0 && (
        <section className="lp-highlights">
          <div className="lp-container lp-highlights__list">
            {landing.highlights.map((h, i) => (
              <div key={i} className="lp-highlight">
                ✦ {h}
              </div>
            ))}
          </div>
        </section>
      )}

      {sections.map((section) => {
        const Component = SECTION_COMPONENTS[section.type];
        const empty = !sectionHasContent(section, event);
        return (
          <section key={section._id} className="lp-section" id={`section-${section.type}`}>
            <div className="lp-container">
              <h2 className="lp-section__title">{section.title}</h2>
              {empty ? <p className="lp-placeholder">This section is empty and will be hidden on the public page.</p> : <Component section={section} event={event} />}
            </div>
          </section>
        );
      })}

      <section className="lp-section lp-register" id="register">
        <div className="lp-container lp-container--narrow">
          <h2 className="lp-section__title">Register</h2>
          <RegistrationForm event={event} preview={preview} onRegistered={onRegistered} />
        </div>
      </section>

      <footer className="lp-footer">
        <div className="lp-container lp-footer__inner">
          <span>
            Organized by <strong>{event.organization?.name || event.organizerName}</strong>
          </span>
          {!preview && <ReportLink slug={event.slug} />}
          <span>Powered by Eventify</span>
        </div>
      </footer>
    </div>
  );
}

/** "Report this event" link + modal (feeds the admin panel's moderation list). */
function ReportLink({ slug }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [status, setStatus] = useState({ sending: false, error: '', done: false });

  async function submit() {
    if (reason.trim().length < 5) return setStatus({ sending: false, error: 'Please describe the problem.', done: false });
    setStatus({ sending: true, error: '', done: false });
    try {
      await publicApi.report(slug, reason);
      setStatus({ sending: false, error: '', done: true });
    } catch (err) {
      setStatus({ sending: false, error: getErrorMessage(err), done: false });
    }
  }

  return (
    <>
      <button type="button" className="lp-footer__report" onClick={() => setOpen(true)}>
        Report this event
      </button>
      {open && (
        <Modal
          title="Report this event"
          onClose={() => setOpen(false)}
          footer={
            !status.done && (
              <button type="button" className="btn btn--danger" disabled={status.sending} onClick={submit}>
                {status.sending ? 'Sending...' : 'Send report'}
              </button>
            )
          }
        >
          {status.done ? (
            <Alert type="success">Thanks. The platform team will review this event.</Alert>
          ) : (
            <>
              <p className="muted">Tell us what is wrong with this event (spam, misleading, inappropriate...).</p>
              <textarea rows={4} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} />
              <Alert>{status.error}</Alert>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
