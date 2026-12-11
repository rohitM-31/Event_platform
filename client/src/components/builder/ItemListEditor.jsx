import { moveItem, removeAt, replaceAt } from '../../utils/list';
import { ImageUpload } from '../ui/ImageUpload';

/**
 * Edits a list of items whose fields are described by `fields`,
 * e.g. speakers [{ name, role, photo, bio }] or FAQs [{ question, answer }].
 */
export function ItemListEditor({ items, fields, onChange, itemLabel = 'item' }) {
  const empty = Object.fromEntries(fields.map((f) => [f.key, '']));
  const update = (index, key, value) => onChange(replaceAt(items, index, { ...items[index], [key]: value }));

  return (
    <div className="item-list">
      {items.length === 0 && <p className="muted small">No {itemLabel}s yet.</p>}
      {items.map((item, index) => (
        <div key={index} className="item-list__item">
          <div className="item-list__header">
            <strong>
              {itemLabel} {index + 1}
            </strong>
            <div className="item-list__actions">
              <button type="button" className="icon-btn" aria-label="Move up" disabled={index === 0} onClick={() => onChange(moveItem(items, index, index - 1))}>
                ↑
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Move down"
                disabled={index === items.length - 1}
                onClick={() => onChange(moveItem(items, index, index + 1))}
              >
                ↓
              </button>
              <button type="button" className="icon-btn icon-btn--danger" aria-label="Remove" onClick={() => onChange(removeAt(items, index))}>
                🗑
              </button>
            </div>
          </div>
          {fields.map((f) => (
            <label key={f.key} className="item-list__field">
              <span>{f.label}</span>
              {f.type === 'textarea' ? (
                <textarea rows={2} value={item[f.key] || ''} onChange={(e) => update(index, f.key, e.target.value)} />
              ) : f.type === 'image' ? (
                <ImageUpload value={item[f.key]} aspect="square" onChange={(url) => update(index, f.key, url)} />
              ) : (
                <input value={item[f.key] || ''} placeholder={f.placeholder} onChange={(e) => update(index, f.key, e.target.value)} />
              )}
            </label>
          ))}
        </div>
      ))}
      <button type="button" className="btn btn--small btn--secondary" onClick={() => onChange([...items, empty])}>
        + Add {itemLabel}
      </button>
    </div>
  );
}
