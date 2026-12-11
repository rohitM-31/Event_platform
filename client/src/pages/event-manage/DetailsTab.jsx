import { useState } from 'react';
import { eventApi } from '../../api';
import { getErrorMessage, getFieldErrors } from '../../api/http';
import { EventDetailsFields } from '../../components/event/EventDetailsFields';
import { Alert } from '../../components/ui/Alert';
import { Field } from '../../components/ui/Field';
import { Spinner } from '../../components/ui/Spinner';
import { DETAIL_STEPS, validateEventDetails } from '../../utils/validation';

const KEYS = [...DETAIL_STEPS.flatMap((s) => s.fields), 'slug'];

export default function DetailsTab({ event, setEvent }) {
  const [values, setValues] = useState(() => Object.fromEntries(KEYS.map((k) => [k, event[k] ?? ''])));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  const onChange = (key, value) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateEventDetails(values);
    setErrors(found);
    if (Object.keys(found).length) return setMessage({ type: 'error', text: 'Please fix the highlighted fields.' });

    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const { event: updated } = await eventApi.updateDetails(event._id, values);
      setEvent(updated);
      setMessage({ type: 'success', text: 'Event details saved.' });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="tab-content card" onSubmit={handleSubmit} noValidate>
      <EventDetailsFields values={values} errors={errors} onChange={onChange} steps={DETAIL_STEPS.map((s) => s.key)} />

      <fieldset className="form-section">
        <legend>Public link</legend>
        <Field label="URL" htmlFor="slug" error={errors.slug} hint="Changing this breaks links you already shared.">
          <div className="input-prefix">
            <span>{window.location.origin}/event/</span>
            <input id="slug" value={values.slug} onChange={(e) => onChange('slug', e.target.value.toLowerCase())} />
          </div>
        </Field>
      </fieldset>

      <Alert type={message.type}>{message.text}</Alert>
      <div className="form-actions form-actions--sticky">
        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving && <Spinner small />} Save details
        </button>
      </div>
    </form>
  );
}
