import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventApi } from '../../api';
import { getErrorMessage, getFieldErrors } from '../../api/http';
import { EventDetailsFields } from '../../components/event/EventDetailsFields';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { useAuth } from '../../context/AuthContext';
import { DETAIL_STEPS, validateEventDetails } from '../../utils/validation';

/** Step-by-step event creation: Basics -> Date & Place -> Organizer -> Media. */
export default function CreateEvent() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [values, setValues] = useState({
    title: '',
    category: 'Conference',
    description: '',
    date: '',
    startTime: '10:00',
    endTime: '17:00',
    mode: 'offline',
    venue: '',
    onlineLink: '',
    organizerName: user?.name || '',
    organizerDetails: '',
    contactEmail: user?.email || '',
    contactPhone: user?.phone || '',
    banner: '',
    logo: user?.logo || '',
    images: [],
    videoUrl: '',
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const current = DETAIL_STEPS[step];
  const isLast = step === DETAIL_STEPS.length - 1;

  const onChange = (key, value) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
  };

  /** Validates only the fields of the given step. */
  function stepErrors(stepIndex) {
    const all = validateEventDetails(values);
    return Object.fromEntries(Object.entries(all).filter(([key]) => DETAIL_STEPS[stepIndex].fields.includes(key)));
  }

  async function handleNext(e) {
    e.preventDefault();
    const found = stepErrors(step);
    setErrors(found);
    if (Object.keys(found).length) return;
    if (!isLast) return setStep((s) => s + 1);

    setSaving(true);
    setError('');
    try {
      const { event } = await eventApi.create(values);
      navigate(`/dashboard/events/${event._id}/overview`, { state: { created: true } });
    } catch (err) {
      const serverErrors = getFieldErrors(err);
      setErrors(serverErrors);
      setError(getErrorMessage(err));
      // Jump back to the first step that has an error
      const badStep = DETAIL_STEPS.findIndex((s) => s.fields.some((f) => serverErrors[f]));
      if (badStep >= 0) setStep(badStep);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page page--narrow">
      <div className="page-header">
        <div>
          <h1>Create event</h1>
          <p className="muted">You can change everything later. The landing page, form and tickets come next.</p>
        </div>
      </div>

      <ol className="stepper">
        {DETAIL_STEPS.map((s, i) => (
          <li key={s.key} className={`stepper__step ${i === step ? 'is-active' : ''} ${i < step ? 'is-done' : ''}`}>
            <button type="button" onClick={() => i < step && setStep(i)} disabled={i > step}>
              <span className="stepper__num">{i < step ? '✓' : i + 1}</span>
              <span className="stepper__label">{s.title}</span>
            </button>
          </li>
        ))}
      </ol>

      <form className="card" onSubmit={handleNext} noValidate>
        <EventDetailsFields values={values} errors={errors} onChange={onChange} steps={[current.key]} />
        <Alert>{error}</Alert>
        <div className="form-actions">
          <button type="button" className="btn btn--ghost" onClick={() => setStep((s) => s - 1)} disabled={step === 0 || saving}>
            ← Back
          </button>
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving && <Spinner small />} {isLast ? 'Create event' : 'Next →'}
          </button>
        </div>
      </form>
    </div>
  );
}
