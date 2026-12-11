import { EVENT_CATEGORIES } from '../../utils/constants';
import { Field } from '../ui/Field';
import { ImageUpload, MultiImageUpload } from '../ui/ImageUpload';

/**
 * The event detail inputs, grouped by step. The creation wizard shows one step at a time;
 * the Details tab shows all of them on one page.
 */
export function EventDetailsFields({ values, errors, onChange, steps }) {
  const show = (step) => steps.includes(step);
  const input = (key) => ({ id: key, value: values[key] ?? '', onChange: (e) => onChange(key, e.target.value) });

  return (
    <div className="form-stack">
      {show('basics') && (
        <fieldset className="form-section">
          <legend>Basic details</legend>
          <Field label="Event name" htmlFor="title" error={errors.title} required>
            <input {...input('title')} placeholder="e.g. TechFest 2027" maxLength={120} />
          </Field>
          <Field label="Category" htmlFor="category">
            <select {...input('category')}>
              {EVENT_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Description" htmlFor="description" error={errors.description} required>
            <textarea {...input('description')} rows={5} maxLength={5000} placeholder="What is this event about?" />
          </Field>
        </fieldset>
      )}

      {show('when') && (
        <fieldset className="form-section">
          <legend>Date & location</legend>
          <div className="form-row form-row--3">
            <Field label="Date" htmlFor="date" error={errors.date} required>
              <input {...input('date')} type="date" />
            </Field>
            <Field label="Start time" htmlFor="startTime" error={errors.startTime} required>
              <input {...input('startTime')} type="time" />
            </Field>
            <Field label="End time" htmlFor="endTime" error={errors.endTime} required>
              <input {...input('endTime')} type="time" />
            </Field>
          </div>
          <Field label="Event type">
            <div className="segmented">
              {[
                ['offline', '📍 In person'],
                ['online', '🌐 Online'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={`segmented__option ${values.mode === value ? 'segmented__option--active' : ''}`}
                  onClick={() => onChange('mode', value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </Field>
          {values.mode === 'offline' ? (
            <Field label="Venue / address" htmlFor="venue" error={errors.venue} required>
              <input {...input('venue')} placeholder="Hall name, street, city" />
            </Field>
          ) : (
            <Field label="Meeting link" htmlFor="onlineLink" error={errors.onlineLink} hint="Only shown to registered participants" required>
              <input {...input('onlineLink')} type="url" placeholder="https://meet.google.com/..." />
            </Field>
          )}
        </fieldset>
      )}

      {show('organizer') && (
        <fieldset className="form-section">
          <legend>Organizer & contact</legend>
          <Field label="Organizer name" htmlFor="organizerName" error={errors.organizerName} required>
            <input {...input('organizerName')} />
          </Field>
          <Field label="About the organizer" htmlFor="organizerDetails">
            <textarea {...input('organizerDetails')} rows={2} maxLength={1000} />
          </Field>
          <div className="form-row">
            <Field label="Contact email" htmlFor="contactEmail" error={errors.contactEmail} required>
              <input {...input('contactEmail')} type="email" />
            </Field>
            <Field label="Contact phone" htmlFor="contactPhone" error={errors.contactPhone}>
              <input {...input('contactPhone')} type="tel" />
            </Field>
          </div>
        </fieldset>
      )}

      {show('media') && (
        <fieldset className="form-section">
          <legend>Media</legend>
          <div className="form-row">
            <Field label="Banner" hint="Wide image, e.g. 1600 × 600" error={errors.banner}>
              <ImageUpload value={values.banner} onChange={(url) => onChange('banner', url)} label="Upload banner" />
            </Field>
            <Field label="Event logo" error={errors.logo}>
              <ImageUpload value={values.logo} onChange={(url) => onChange('logo', url)} aspect="square" label="Upload logo" />
            </Field>
          </div>
          <Field label="Gallery images" hint="Shown in the Gallery section of your page" error={errors.images}>
            <MultiImageUpload value={values.images} onChange={(images) => onChange('images', images)} />
          </Field>
          <Field label="Promotional video link" htmlFor="videoUrl" error={errors.videoUrl} hint="YouTube or Vimeo links are embedded on the page">
            <input {...input('videoUrl')} type="url" placeholder="https://www.youtube.com/watch?v=..." />
          </Field>
        </fieldset>
      )}
    </div>
  );
}
