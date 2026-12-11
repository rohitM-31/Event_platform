import { assetUrl } from '../../api/http';
import { toEmbedUrl } from '../../utils/format';

/*
 * One small component per section type. Each receives the section (title/text/items)
 * and the event (for venue, contact and gallery data that lives on the event itself).
 */

const Text = ({ children }) => (children ? <p className="lp-text">{children}</p> : null);

function AboutSection({ section, event }) {
  const embed = event.videoUrl ? toEmbedUrl(event.videoUrl) : null;
  return (
    <>
      <Text>{section.text || event.description}</Text>
      {embed && (
        <div className="lp-video">
          <iframe src={embed} title="Promotional video" allowFullScreen loading="lazy" />
        </div>
      )}
      {event.videoUrl && !embed && (
        <a className="lp-button lp-button--outline" href={event.videoUrl} target="_blank" rel="noreferrer">
          ▶ Watch the promo video
        </a>
      )}
    </>
  );
}

function ScheduleSection({ section }) {
  return (
    <ol className="lp-schedule">
      {section.items.map((item, i) => (
        <li key={i}>
          <span className="lp-schedule__time">{item.time}</span>
          <div>
            <strong>{item.title}</strong>
            {item.description && <p>{item.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

function SpeakersSection({ section }) {
  return (
    <div className="lp-grid">
      {section.items.map((item, i) => (
        <div key={i} className="lp-card lp-speaker">
          {item.photo ? (
            <img src={assetUrl(item.photo)} alt={item.name} className="lp-speaker__photo" />
          ) : (
            <span className="lp-speaker__photo lp-speaker__initials">{(item.name || '?').slice(0, 1)}</span>
          )}
          <strong>{item.name}</strong>
          {item.role && <small>{item.role}</small>}
          {item.bio && <p>{item.bio}</p>}
        </div>
      ))}
    </div>
  );
}

function SponsorsSection({ section }) {
  return (
    <div className="lp-sponsors">
      {section.items.map((item, i) => {
        const content = item.logo ? <img src={assetUrl(item.logo)} alt={item.name} /> : <span>{item.name}</span>;
        return item.url ? (
          <a key={i} href={item.url} target="_blank" rel="noreferrer" className="lp-sponsor" title={item.name}>
            {content}
          </a>
        ) : (
          <div key={i} className="lp-sponsor" title={item.name}>
            {content}
          </div>
        );
      })}
    </div>
  );
}

function VenueSection({ section, event }) {
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.venue || '')}`;
  return (
    <div className="lp-card">
      {event.mode === 'online' ? (
        <p>
          <strong>🌐 Online event.</strong> The joining link is shown on your ticket after you register.
        </p>
      ) : (
        <>
          <p>
            <strong>📍 {event.venue}</strong>
          </p>
          <a href={mapUrl} target="_blank" rel="noreferrer" className="lp-link">
            Open in Google Maps →
          </a>
        </>
      )}
      <Text>{section.text}</Text>
    </div>
  );
}

function FaqsSection({ section }) {
  return (
    <div className="lp-faqs">
      {section.items.map((item, i) => (
        <details key={i} className="lp-faq">
          <summary>{item.question}</summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}

function ContactSection({ section, event }) {
  return (
    <div className="lp-card lp-contact">
      {event.organizerName && <strong>{event.organizerName}</strong>}
      {event.organizerDetails && <p>{event.organizerDetails}</p>}
      {event.contactEmail && (
        <a href={`mailto:${event.contactEmail}`} className="lp-link">
          ✉️ {event.contactEmail}
        </a>
      )}
      {event.contactPhone && (
        <a href={`tel:${event.contactPhone.replace(/\s/g, '')}`} className="lp-link">
          📞 {event.contactPhone}
        </a>
      )}
      <Text>{section.text}</Text>
    </div>
  );
}

function GallerySection({ event }) {
  return (
    <div className="lp-gallery">
      {event.images.map((url, i) => (
        <img key={url + i} src={assetUrl(url)} alt={`Event photo ${i + 1}`} loading="lazy" />
      ))}
    </div>
  );
}

export const SECTION_COMPONENTS = {
  about: AboutSection,
  schedule: ScheduleSection,
  speakers: SpeakersSection,
  sponsors: SponsorsSection,
  venue: VenueSection,
  faqs: FaqsSection,
  contact: ContactSection,
  gallery: GallerySection,
};

/** True if the section has something to show (empty sections are hidden on the public page). */
export function sectionHasContent(section, event) {
  switch (section.type) {
    case 'schedule':
    case 'speakers':
    case 'sponsors':
    case 'faqs':
      return section.items.length > 0;
    case 'gallery':
      return event.images.length > 0;
    case 'about':
      return Boolean(section.text || event.description || event.videoUrl);
    default:
      return true; // venue and contact always show event details
  }
}
