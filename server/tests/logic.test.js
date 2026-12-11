import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { toCsv } from '../src/utils/csv.js';
import { getRegistrationState } from '../src/utils/registrationState.js';
import { slugify } from '../src/utils/slug.js';
import { validateAnswers } from '../src/validators/answersValidator.js';

const fields = [
  { _id: 'f1', label: 'Full Name', type: 'text', required: true, options: [] },
  { _id: 'f2', label: 'Email', type: 'email', required: true, options: [] },
  { _id: 'f3', label: 'Phone', type: 'phone', required: false, options: [] },
  { _id: 'f4', label: 'Age', type: 'number', required: false, options: [], min: 16, max: 99 },
  { _id: 'f5', label: 'Year', type: 'select', required: false, options: ['1st', '2nd'] },
  { _id: 'f6', label: 'Tracks', type: 'checkbox', required: false, options: ['Web', 'AI'] },
];

describe('validateAnswers', () => {
  it('accepts valid answers and converts numbers', () => {
    const { errors, answers } = validateAnswers(fields, {
      f1: ' Priya ',
      f2: 'priya@example.com',
      f3: '+91 98765 43210',
      f4: '21',
      f5: '2nd',
      f6: ['Web'],
    });
    assert.deepEqual(errors, {});
    assert.equal(answers.find((a) => a.fieldId === 'f1').value, 'Priya');
    assert.equal(answers.find((a) => a.fieldId === 'f4').value, 21);
  });

  it('reports required, format and range errors', () => {
    const { errors } = validateAnswers(fields, { f2: 'not-an-email', f3: '12', f4: '10', f5: '5th', f6: ['Hacking'] });
    assert.ok(errors.f1, 'name is required');
    assert.ok(errors.f2, 'email format');
    assert.ok(errors.f3, 'phone format');
    assert.ok(errors.f4, 'number min');
    assert.ok(errors.f5, 'option must exist');
    assert.ok(errors.f6, 'checkbox option must exist');
  });

  it('ignores unknown keys and skips empty optional fields', () => {
    const { errors, answers } = validateAnswers(fields, { f1: 'A', f2: 'a@b.co', hacker: 'x' });
    assert.deepEqual(errors, {});
    assert.deepEqual(answers.map((a) => a.fieldId), ['f1', 'f2']);
  });
});

describe('getRegistrationState', () => {
  const base = {
    status: 'published',
    takenDown: false,
    registrationsClosed: false,
    registrationStart: null,
    registrationEnd: null,
    date: '2099-01-01',
    maxRegistrations: 10,
    registeredCount: 0,
    ticketCategories: [{ quantity: 5, sold: 0 }],
  };

  it('is open for a published event with seats', () => {
    assert.equal(getRegistrationState(base).isOpen, true);
  });
  it('closes when the event limit is reached', () => {
    assert.equal(getRegistrationState({ ...base, registeredCount: 10 }).code, 'sold_out');
  });
  it('closes when all categories are sold out', () => {
    assert.equal(getRegistrationState({ ...base, ticketCategories: [{ quantity: 5, sold: 5 }] }).code, 'sold_out');
  });
  it('closes after the end date', () => {
    assert.equal(getRegistrationState({ ...base, registrationEnd: new Date('2020-01-01') }).code, 'ended');
  });
  it('closes when the organizer closes registrations or the event is a draft', () => {
    assert.equal(getRegistrationState({ ...base, registrationsClosed: true }).code, 'closed');
    assert.equal(getRegistrationState({ ...base, status: 'draft' }).code, 'unpublished');
  });
});

describe('utils', () => {
  it('slugify makes readable URLs', () => {
    assert.equal(slugify('TechFest 2027!'), 'techfest-2027');
    assert.equal(slugify('  Café   Meetup  '), 'cafe-meetup');
    assert.equal(slugify('!!!'), 'event');
  });
  it('toCsv quotes values and blocks formulas', () => {
    assert.equal(toCsv(['a', 'b'], [['x,"y"', '=SUM(A1)']]), '"a","b"\r\n"x,""y""","\'=SUM(A1)"');
    assert.equal(toCsv(['p'], [['+91 98765 43210'], ['+cmd|x']]), '"p"\r\n"+91 98765 43210"\r\n"\'+cmd|x"');
  });
});
