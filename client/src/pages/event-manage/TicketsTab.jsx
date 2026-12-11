import { useState } from 'react';
import { eventApi } from '../../api';
import { getErrorMessage, getFieldErrors } from '../../api/http';
import { Alert } from '../../components/ui/Alert';
import { Field } from '../../components/ui/Field';
import { Spinner } from '../../components/ui/Spinner';
import { formatDateTime, fromLocalInput, tempId, toLocalInput } from '../../utils/format';
import { removeAt, replaceAt } from '../../utils/list';

const initialValues = (event) => ({
  maxRegistrations: event.maxRegistrations,
  registrationStart: toLocalInput(event.registrationStart),
  registrationEnd: toLocalInput(event.registrationEnd),
  ticketCategories: event.ticketCategories.map((c) => ({ ...c })),
});

function validate(v) {
  const e = {};
  const max = Number(v.maxRegistrations);
  if (!Number.isInteger(max) || max < 1) e.maxRegistrations = 'Enter a whole number of at least 1';
  if (v.registrationStart && v.registrationEnd && v.registrationEnd <= v.registrationStart) e.registrationEnd = 'End must be after start';
  if (v.ticketCategories.length === 0) e.ticketCategories = 'Add at least one ticket category';
  v.ticketCategories.forEach((c, i) => {
    if (!c.name.trim()) e[`ticketCategories.${i}.name`] = 'Name is required';
    const qty = Number(c.quantity);
    if (!Number.isInteger(qty) || qty < 1) e[`ticketCategories.${i}.quantity`] = 'At least 1';
    else if (qty < (c.sold || 0)) e[`ticketCategories.${i}.quantity`] = `${c.sold} already booked`;
  });
  return e;
}

export default function TicketsTab({ event, setEvent }) {
  const [values, setValues] = useState(() => initialValues(event));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  const set = (key, value) => setValues((v) => ({ ...v, [key]: value }));
  const setCategory = (index, changes) =>
    set('ticketCategories', replaceAt(values.ticketCategories, index, { ...values.ticketCategories[index], ...changes }));

  const totalCategorySeats = values.ticketCategories.reduce((sum, c) => sum + (Number(c.quantity) || 0), 0);

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return setMessage({ type: 'error', text: found.ticketCategories || 'Please fix the highlighted fields.' });

    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const { event: updated } = await eventApi.updateTickets(event._id, {
        ...values,
        maxRegistrations: Number(values.maxRegistrations),
        registrationStart: fromLocalInput(values.registrationStart),
        registrationEnd: fromLocalInput(values.registrationEnd),
        ticketCategories: values.ticketCategories.map((c) => ({ ...c, quantity: Number(c.quantity) })),
      });
      setEvent(updated);
      setValues(initialValues(updated));
      setMessage({ type: 'success', text: 'Tickets & capacity saved.' });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="tab-content" onSubmit={handleSubmit} noValidate>
      <section className="card">
        <h2 className="card__title">Capacity & registration window</h2>
        <div className="form-row form-row--3">
          <Field
            label="Max registrations (whole event)"
            htmlFor="maxRegistrations"
            error={errors.maxRegistrations}
            hint={`Currently ${event.registeredCount} registered`}
            required
          >
            <input id="maxRegistrations" type="number" min={1} value={values.maxRegistrations} onChange={(e) => set('maxRegistrations', e.target.value)} />
          </Field>
          <Field label="Registrations open" htmlFor="registrationStart" error={errors.registrationStart} hint="Leave empty to open immediately">
            <input id="registrationStart" type="datetime-local" value={values.registrationStart} onChange={(e) => set('registrationStart', e.target.value)} />
          </Field>
          <Field label="Registrations close" htmlFor="registrationEnd" error={errors.registrationEnd} hint="Leave empty to close when the event day ends">
            <input id="registrationEnd" type="datetime-local" value={values.registrationEnd} onChange={(e) => set('registrationEnd', e.target.value)} />
          </Field>
        </div>
        {event.registrationEnd && <p className="muted small">Currently closes on {formatDateTime(event.registrationEnd)}.</p>}
      </section>

      <section className="card">
        <h2 className="card__title">Ticket categories</h2>
        <p className="muted small">
          All tickets are free. Registrations stop automatically when a category, or the whole event, is full.
          {totalCategorySeats > Number(values.maxRegistrations) &&
            ` Categories add up to ${totalCategorySeats} seats, but the event limit of ${values.maxRegistrations} applies first.`}
        </p>

        <div className="ticket-rows">
          {values.ticketCategories.map((cat, i) => (
            <div key={cat._id} className="ticket-row">
              <Field label="Name" htmlFor={`cat-name-${i}`} error={errors[`ticketCategories.${i}.name`]} required>
                <input id={`cat-name-${i}`} value={cat.name} maxLength={60} placeholder="e.g. Student Pass" onChange={(e) => setCategory(i, { name: e.target.value })} />
              </Field>
              <Field label="Description" htmlFor={`cat-desc-${i}`}>
                <input id={`cat-desc-${i}`} value={cat.description} maxLength={300} placeholder="Who is this for?" onChange={(e) => setCategory(i, { description: e.target.value })} />
              </Field>
              <Field label="Seats" htmlFor={`cat-qty-${i}`} error={errors[`ticketCategories.${i}.quantity`]} required>
                <input id={`cat-qty-${i}`} type="number" min={1} value={cat.quantity} onChange={(e) => setCategory(i, { quantity: e.target.value })} />
              </Field>
              <div className="ticket-row__meta">
                <small className="muted">{cat.sold || 0} booked</small>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  aria-label="Remove category"
                  disabled={cat.sold > 0}
                  title={cat.sold > 0 ? 'Has registrations, cannot be removed' : 'Remove'}
                  onClick={() => set('ticketCategories', removeAt(values.ticketCategories, i))}
                >
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => set('ticketCategories', [...values.ticketCategories, { _id: tempId(), name: '', description: '', quantity: 50, sold: 0 }])}
        >
          + Add category
        </button>
      </section>

      <Alert type={message.type}>{message.text}</Alert>
      <div className="form-actions">
        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving && <Spinner small />} Save tickets
        </button>
      </div>
    </form>
  );
}
