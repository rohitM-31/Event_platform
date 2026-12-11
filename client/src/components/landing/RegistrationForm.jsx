import { useState } from 'react';
import { publicApi } from '../../api';
import { getErrorMessage, getFieldErrors } from '../../api/http';
import { validateAnswers } from '../../utils/validation';
import { Alert } from '../ui/Alert';
import { Spinner } from '../ui/Spinner';
import { DynamicField } from './DynamicField';

/**
 * The public registration form: pick a ticket category, fill the organizer's custom fields, submit.
 * In preview mode it renders exactly the same but cannot be submitted.
 */
export function RegistrationForm({ event, preview = false, onRegistered }) {
  const firstAvailable = event.ticketCategories.find((c) => c.seatsLeft > 0);
  const [ticketCategoryId, setTicketCategoryId] = useState(firstAvailable?._id || '');
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { registration } = event;

  if (!preview && !registration.isOpen) {
    return (
      <div className="lp-closed">
        <h3>Registrations closed</h3>
        <p>{registration.message}</p>
      </div>
    );
  }

  const setAnswer = (fieldId, value) => {
    setAnswers((a) => ({ ...a, [fieldId]: value }));
    if (errors[fieldId]) setErrors((e) => ({ ...e, [fieldId]: '' }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (preview) return;
    setServerError('');

    const fieldErrors = validateAnswers(event.formFields, answers);
    if (!ticketCategoryId) fieldErrors.ticketCategoryId = 'Choose a ticket';
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) {
      setServerError('Please fix the highlighted fields.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await publicApi.register(event.slug, { ticketCategoryId, answers });
      onRegistered?.(result.registrationId);
    } catch (err) {
      setErrors(getFieldErrors(err));
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="lp-form" onSubmit={handleSubmit} noValidate>
      <fieldset className="lp-tickets">
        <legend>Choose your ticket</legend>
        {event.ticketCategories.map((cat) => {
          const soldOut = cat.seatsLeft <= 0;
          return (
            <label key={cat._id} className={`lp-ticket ${ticketCategoryId === cat._id ? 'lp-ticket--active' : ''} ${soldOut ? 'lp-ticket--soldout' : ''}`}>
              <input
                type="radio"
                name="ticketCategory"
                value={cat._id}
                checked={ticketCategoryId === cat._id}
                disabled={soldOut}
                onChange={() => setTicketCategoryId(cat._id)}
              />
              <span className="lp-ticket__body">
                <strong>{cat.name}</strong>
                {cat.description && <small>{cat.description}</small>}
              </span>
              <span className="lp-ticket__meta">
                <span className="lp-ticket__price">Free</span>
                <small>{soldOut ? 'Sold out' : `${cat.seatsLeft} seats left`}</small>
              </span>
            </label>
          );
        })}
        {errors.ticketCategoryId && <p className="field__error">{errors.ticketCategoryId}</p>}
      </fieldset>

      {event.formFields.map((field) => (
        <DynamicField
          key={field._id}
          field={field}
          value={answers[field._id]}
          error={errors[field._id]}
          onChange={(value) => setAnswer(field._id, value)}
        />
      ))}

      <Alert>{serverError}</Alert>
      {preview && <Alert type="info">Preview mode: the form is shown exactly as visitors will see it, but cannot be submitted.</Alert>}

      <button type="submit" className="lp-button lp-button--block" disabled={submitting || preview}>
        {submitting ? <Spinner small /> : null} {submitting ? 'Registering...' : 'Complete registration'}
      </button>
    </form>
  );
}
