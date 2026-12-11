import { Field } from '../ui/Field';

/** Renders one registration form field based on its type (text, dropdown, checkbox, ...). */
export function DynamicField({ field, value, onChange, error, disabled }) {
  const id = `field-${field._id}`;
  const common = { id, name: id, disabled, placeholder: field.placeholder || '', 'aria-invalid': Boolean(error) };

  let input;
  switch (field.type) {
    case 'textarea':
      input = <textarea {...common} rows={4} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
      break;
    case 'select':
      input = (
        <select {...common} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">Select...</option>
          {field.options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      );
      break;
    case 'radio':
      input = (
        <div className="choice-group" role="radiogroup" aria-labelledby={`${id}-label`}>
          {field.options.map((opt) => (
            <label key={opt} className="choice">
              <input type="radio" name={id} disabled={disabled} checked={value === opt} onChange={() => onChange(opt)} />
              {opt}
            </label>
          ))}
        </div>
      );
      break;
    case 'checkbox': {
      const selected = Array.isArray(value) ? value : [];
      const toggle = (opt) => onChange(selected.includes(opt) ? selected.filter((v) => v !== opt) : [...selected, opt]);
      input = (
        <div className="choice-group">
          {field.options.map((opt) => (
            <label key={opt} className="choice">
              <input type="checkbox" disabled={disabled} checked={selected.includes(opt)} onChange={() => toggle(opt)} />
              {opt}
            </label>
          ))}
        </div>
      );
      break;
    }
    default: {
      const htmlType = { email: 'email', phone: 'tel', number: 'number', date: 'date' }[field.type] || 'text';
      input = (
        <input
          {...common}
          type={htmlType}
          value={value ?? ''}
          min={field.min ?? undefined}
          max={field.max ?? undefined}
          maxLength={field.maxLength ?? undefined}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    }
  }

  return (
    <Field label={field.label} htmlFor={id} error={error} required={field.required}>
      {input}
    </Field>
  );
}
