import { useMemo, useState } from 'react';
import { eventApi } from '../../api';
import { getErrorMessage } from '../../api/http';
import { PreviewPane } from '../../components/builder/PreviewPane';
import { SortableList } from '../../components/builder/SortableList';
import { RegistrationForm } from '../../components/landing/RegistrationForm';
import { Alert } from '../../components/ui/Alert';
import { Field } from '../../components/ui/Field';
import { Spinner } from '../../components/ui/Spinner';
import { FIELD_PRESETS, FIELD_TYPES, FIELD_TYPES_WITH_OPTIONS } from '../../utils/constants';
import { toPreviewEvent } from '../../utils/eventPreview';
import { tempId } from '../../utils/format';
import { removeAt, replaceAt } from '../../utils/list';

const typeLabel = (type) => FIELD_TYPES.find((t) => t.value === type)?.label || type;

const newField = (preset = {}) => ({
  _id: tempId(),
  label: 'New question',
  type: 'text',
  required: false,
  placeholder: '',
  options: [],
  system: null,
  minLength: null,
  maxLength: null,
  min: null,
  max: null,
  ...preset,
});

/** Removes blank options before saving or previewing. */
const cleanFields = (fields) => fields.map((f) => ({ ...f, options: f.options.map((o) => o.trim()).filter(Boolean) }));

function validateFields(fields) {
  for (const [i, f] of fields.entries()) {
    if (!f.label.trim()) return `Field ${i + 1} needs a label.`;
    if (FIELD_TYPES_WITH_OPTIONS.includes(f.type) && f.options.length === 0) return `"${f.label}" needs at least one option.`;
  }
  return '';
}

export default function FormBuilderTab({ event, setEvent }) {
  const [fields, setFields] = useState(() => structuredClone(event.formFields));
  const [saved, setSaved] = useState(() => JSON.stringify(event.formFields));
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  const isDirty = JSON.stringify(fields) !== saved;
  const field = selected !== null ? fields[selected] : null;
  const usedLabels = new Set(fields.map((f) => f.label));

  const updateField = (index, changes) => setFields((list) => replaceAt(list, index, { ...list[index], ...changes }));

  function addField(preset) {
    setFields((list) => [...list, newField(preset)]);
    setSelected(fields.length);
  }

  function removeField(index) {
    setFields((list) => removeAt(list, index));
    setSelected(null);
  }

  async function save() {
    const formFields = cleanFields(fields);
    const problem = validateFields(formFields);
    if (problem) return setMessage({ type: 'error', text: problem });

    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const { event: updated } = await eventApi.updateForm(event._id, { formFields });
      setEvent(updated);
      setFields(structuredClone(updated.formFields));
      setSaved(JSON.stringify(updated.formFields));
      setMessage({ type: 'success', text: 'Registration form saved.' });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  const previewEvent = useMemo(() => toPreviewEvent({ ...event, formFields: cleanFields(fields) }), [event, fields]);

  return (
    <div className="builder">
      <div className="builder__panel">
        <section className="card">
          <h2 className="card__title">Form fields</h2>
          <p className="muted small">Name and Email are always collected. Drag or use the arrows to reorder; click a field to edit.</p>
          <SortableList
            items={fields}
            onReorder={setFields}
            selectedIndex={selected}
            onSelect={setSelected}
            renderRow={(f) => (
              <>
                <span>
                  {f.label || 'Untitled'} {f.required && <span className="field__required">*</span>}
                </span>
                <small className="muted">
                  {typeLabel(f.type)}
                  {f.system && ' · 🔒 always included'}
                </small>
              </>
            )}
            renderActions={(f, i) =>
              !f.system && (
                <button type="button" className="icon-btn icon-btn--danger" aria-label="Remove field" onClick={() => removeField(i)}>
                  🗑
                </button>
              )
            }
          />
        </section>

        <section className="card">
          <h2 className="card__title">Add a field</h2>
          <div className="chip-list">
            {FIELD_PRESETS.filter((p) => !usedLabels.has(p.label)).map((preset) => (
              <button key={preset.label} type="button" className="chip" onClick={() => addField(preset)}>
                + {preset.label}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn--secondary" onClick={() => addField()}>
            + Custom field
          </button>
        </section>

        {field && (
          <FieldEditor
            field={field}
            onChange={(changes) => updateField(selected, changes)}
            onClose={() => setSelected(null)}
          />
        )}

        <div className="save-bar">
          <Alert type={message.type}>{message.text}</Alert>
          <span className="muted small">{isDirty ? 'Unsaved changes' : 'All changes saved'}</span>
          <button type="button" className="btn btn--primary" onClick={save} disabled={saving || !isDirty}>
            {saving && <Spinner small />} Save form
          </button>
        </div>
      </div>

      <div className="builder__preview">
        <PreviewPane title="Form preview">
          <div className="lp form-preview" style={{ '--lp-primary': event.landing.theme.primaryColor }}>
            <RegistrationForm key={fields.length} event={previewEvent} preview />
          </div>
        </PreviewPane>
      </div>
    </div>
  );
}

function FieldEditor({ field, onChange, onClose }) {
  const isSystem = Boolean(field.system);
  const hasOptions = FIELD_TYPES_WITH_OPTIONS.includes(field.type);
  const isText = field.type === 'text' || field.type === 'textarea';
  const numberOrNull = (value) => (value === '' ? null : Number(value));

  return (
    <section className="card card--highlight">
      <div className="card__title-row">
        <h2 className="card__title">Edit field</h2>
        <button type="button" className="icon-btn" aria-label="Close editor" onClick={onClose}>
          ×
        </button>
      </div>
      <Field label="Label" htmlFor="field-label" required>
        <input id="field-label" value={field.label} maxLength={100} onChange={(e) => onChange({ label: e.target.value })} />
      </Field>
      <div className="form-row">
        <Field label="Type" htmlFor="field-type" hint={isSystem ? 'This field type cannot be changed' : ''}>
          <select id="field-type" value={field.type} disabled={isSystem} onChange={(e) => onChange({ type: e.target.value })}>
            {FIELD_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Placeholder" htmlFor="field-placeholder">
          <input id="field-placeholder" value={field.placeholder} maxLength={150} onChange={(e) => onChange({ placeholder: e.target.value })} />
        </Field>
      </div>
      <label className="toggle">
        <input type="checkbox" checked={field.required} disabled={isSystem} onChange={(e) => onChange({ required: e.target.checked })} />
        <span>Required</span>
      </label>

      {hasOptions && (
        <Field label="Options" htmlFor="field-options" hint="One option per line">
          <textarea
            id="field-options"
            rows={5}
            value={field.options.join('\n')}
            onChange={(e) => onChange({ options: e.target.value.split('\n') })}
          />
        </Field>
      )}

      {(isText || field.type === 'number') && (
        <div className="form-row">
          <Field label={isText ? 'Min length' : 'Min value'} htmlFor="rule-min">
            <input
              id="rule-min"
              type="number"
              value={(isText ? field.minLength : field.min) ?? ''}
              onChange={(e) => onChange({ [isText ? 'minLength' : 'min']: numberOrNull(e.target.value) })}
            />
          </Field>
          <Field label={isText ? 'Max length' : 'Max value'} htmlFor="rule-max">
            <input
              id="rule-max"
              type="number"
              value={(isText ? field.maxLength : field.max) ?? ''}
              onChange={(e) => onChange({ [isText ? 'maxLength' : 'max']: numberOrNull(e.target.value) })}
            />
          </Field>
        </div>
      )}
    </section>
  );
}
