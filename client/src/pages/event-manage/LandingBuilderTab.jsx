import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { eventApi } from '../../api';
import { getErrorMessage } from '../../api/http';
import { ItemListEditor } from '../../components/builder/ItemListEditor';
import { PreviewPane } from '../../components/builder/PreviewPane';
import { SortableList } from '../../components/builder/SortableList';
import { LandingPage } from '../../components/landing/LandingPage';
import { Alert } from '../../components/ui/Alert';
import { Field } from '../../components/ui/Field';
import { ImageUpload, MultiImageUpload } from '../../components/ui/ImageUpload';
import { Spinner } from '../../components/ui/Spinner';
import { useAuth } from '../../context/AuthContext';
import { FONTS, SECTION_TYPES, TEMPLATES } from '../../utils/constants';
import { toPreviewEvent } from '../../utils/eventPreview';
import { tempId } from '../../utils/format';
import { removeAt, replaceAt } from '../../utils/list';

const COLOR_FIELDS = [
  ['primaryColor', 'Primary'],
  ['backgroundColor', 'Background'],
  ['textColor', 'Text'],
];

/** What the builder edits: the landing settings plus the banner and gallery images. */
const draftFromEvent = (event) => ({
  landing: structuredClone(event.landing),
  banner: event.banner,
  images: [...event.images],
});

export default function LandingBuilderTab({ event, setEvent }) {
  const { user } = useAuth();
  const [draft, setDraft] = useState(() => draftFromEvent(event));
  const [saved, setSaved] = useState(() => JSON.stringify(draftFromEvent(event)));
  const [selected, setSelected] = useState(null);
  const [newSectionType, setNewSectionType] = useState('about');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  const { landing } = draft;
  const isDirty = JSON.stringify(draft) !== saved;

  const setLanding = (changes) => setDraft((d) => ({ ...d, landing: { ...d.landing, ...changes } }));
  const setTheme = (key, value) => setLanding({ theme: { ...landing.theme, [key]: value } });
  const setSections = (sections) => setLanding({ sections });
  const updateSection = (index, changes) => setSections(replaceAt(landing.sections, index, { ...landing.sections[index], ...changes }));

  function addSection() {
    const config = SECTION_TYPES[newSectionType];
    setSections([...landing.sections, { _id: tempId(), type: newSectionType, title: config.label, visible: true, text: '', items: [] }]);
    setSelected(landing.sections.length);
  }

  function removeSection(index) {
    if (!window.confirm('Remove this section?')) return;
    setSections(removeAt(landing.sections, index));
    setSelected(null);
  }

  async function save() {
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const { event: updated } = await eventApi.updateLanding(event._id, draft);
      setEvent(updated);
      const fresh = draftFromEvent(updated); // sections now have real ids from the server
      setDraft(fresh);
      setSaved(JSON.stringify(fresh));
      setMessage({ type: 'success', text: 'Landing page saved.' });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  const previewEvent = useMemo(
    () => toPreviewEvent({ ...event, landing: draft.landing, banner: draft.banner, images: draft.images }, user),
    [event, draft, user],
  );
  const section = selected !== null ? landing.sections[selected] : null;

  return (
    <div className="builder">
      <div className="builder__panel">
        {/* Template & theme */}
        <section className="card">
          <h2 className="card__title">Template & style</h2>
          <div className="template-picker">
            {TEMPLATES.map((t) => (
              <button
                key={t.value}
                type="button"
                className={`template-option template-option--${t.value} ${landing.template === t.value ? 'is-active' : ''}`}
                onClick={() => setLanding({ template: t.value })}
              >
                <span className="template-option__thumb" aria-hidden />
                <strong>{t.label}</strong>
                <small>{t.description}</small>
              </button>
            ))}
          </div>
          <div className="form-row form-row--3">
            {COLOR_FIELDS.map(([key, label]) => (
              <Field key={key} label={label} htmlFor={key}>
                <div className="color-input">
                  <input id={key} type="color" value={landing.theme[key]} onChange={(e) => setTheme(key, e.target.value)} />
                  <code>{landing.theme[key]}</code>
                </div>
              </Field>
            ))}
          </div>
          <Field label="Font" htmlFor="fontFamily">
            <select id="fontFamily" value={landing.theme.fontFamily} onChange={(e) => setTheme('fontFamily', e.target.value)}>
              {FONTS.map((f) => (
                <option key={f} value={f} style={{ fontFamily: f }}>
                  {f}
                </option>
              ))}
            </select>
          </Field>
        </section>

        {/* Hero */}
        <section className="card">
          <h2 className="card__title">Page header</h2>
          <Field label="Heading" htmlFor="heading" hint="Defaults to the event name">
            <input id="heading" value={landing.heading} maxLength={150} onChange={(e) => setLanding({ heading: e.target.value })} />
          </Field>
          <Field label="Subheading" htmlFor="subheading">
            <input id="subheading" value={landing.subheading} maxLength={300} onChange={(e) => setLanding({ subheading: e.target.value })} />
          </Field>
          <Field label="Banner image">
            <ImageUpload value={draft.banner} onChange={(banner) => setDraft((d) => ({ ...d, banner }))} label="Upload banner" />
          </Field>
          <Field label="Highlights" hint="Short points shown under the header, e.g. “Free lunch”">
            <div className="highlights-editor">
              {landing.highlights.map((h, i) => (
                <div key={i} className="highlights-editor__row">
                  <input value={h} maxLength={120} onChange={(e) => setLanding({ highlights: replaceAt(landing.highlights, i, e.target.value) })} />
                  <button type="button" className="icon-btn icon-btn--danger" aria-label="Remove highlight" onClick={() => setLanding({ highlights: removeAt(landing.highlights, i) })}>
                    ×
                  </button>
                </div>
              ))}
              {landing.highlights.length < 12 && (
                <button type="button" className="btn btn--small btn--secondary" onClick={() => setLanding({ highlights: [...landing.highlights, ''] })}>
                  + Add highlight
                </button>
              )}
            </div>
          </Field>
        </section>

        {/* Sections */}
        <section className="card">
          <h2 className="card__title">Sections</h2>
          <p className="muted small">Drag or use the arrows to reorder. Click a section to edit it.</p>
          <SortableList
            items={landing.sections}
            onReorder={setSections}
            selectedIndex={selected}
            onSelect={setSelected}
            renderRow={(s) => (
              <>
                <span className={s.visible ? '' : 'is-hidden-text'}>{s.title || SECTION_TYPES[s.type].label}</span>
                <small className="muted">{SECTION_TYPES[s.type].label}</small>
              </>
            )}
            renderActions={(s, i) => (
              <>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={s.visible ? 'Hide section' : 'Show section'}
                  title={s.visible ? 'Hide' : 'Show'}
                  onClick={() => updateSection(i, { visible: !s.visible })}
                >
                  {s.visible ? '👁' : '🚫'}
                </button>
                <button type="button" className="icon-btn icon-btn--danger" aria-label="Remove section" onClick={() => removeSection(i)}>
                  🗑
                </button>
              </>
            )}
          />
          <div className="add-row">
            <select value={newSectionType} onChange={(e) => setNewSectionType(e.target.value)} aria-label="Section type">
              {Object.entries(SECTION_TYPES).map(([type, config]) => (
                <option key={type} value={type}>
                  {config.label}
                </option>
              ))}
            </select>
            <button type="button" className="btn btn--secondary" onClick={addSection}>
              + Add section
            </button>
          </div>
        </section>

        {section && (
          <SectionEditor
            section={section}
            images={draft.images}
            onChange={(changes) => updateSection(selected, changes)}
            onImagesChange={(images) => setDraft((d) => ({ ...d, images }))}
            onClose={() => setSelected(null)}
          />
        )}

        <div className="save-bar">
          <Alert type={message.type}>{message.text}</Alert>
          <span className="muted small">{isDirty ? 'Unsaved changes' : 'All changes saved'}</span>
          <button type="button" className="btn btn--primary" onClick={save} disabled={saving || !isDirty}>
            {saving && <Spinner small />} Save landing page
          </button>
        </div>
      </div>

      <div className="builder__preview">
        <PreviewPane
          actions={
            <Link to={`/dashboard/events/${event._id}/preview`} target="_blank" className="btn btn--small btn--ghost">
              Full screen ↗
            </Link>
          }
        >
          <LandingPage event={previewEvent} preview />
        </PreviewPane>
        {isDirty && <p className="muted small center">The full-screen preview shows the last saved version.</p>}
      </div>
    </div>
  );
}

/** Editor for the selected section: title, text and/or a list of items depending on its type. */
function SectionEditor({ section, images, onChange, onImagesChange, onClose }) {
  const config = SECTION_TYPES[section.type];
  return (
    <section className="card card--highlight">
      <div className="card__title-row">
        <h2 className="card__title">Edit: {section.title || config.label}</h2>
        <button type="button" className="icon-btn" aria-label="Close editor" onClick={onClose}>
          ×
        </button>
      </div>
      <Field label="Section title" htmlFor="section-title">
        <input id="section-title" value={section.title} maxLength={100} onChange={(e) => onChange({ title: e.target.value })} />
      </Field>
      {config.text && (
        <Field label={config.text} htmlFor="section-text">
          <textarea id="section-text" rows={5} maxLength={5000} value={section.text} onChange={(e) => onChange({ text: e.target.value })} />
        </Field>
      )}
      {config.items && (
        <ItemListEditor
          items={section.items}
          fields={config.items}
          itemLabel={config.itemLabel}
          onChange={(items) => onChange({ items })}
        />
      )}
      {config.usesEventImages && (
        <Field label="Gallery images" hint="These are the event's images (also editable in Details → Media)">
          <MultiImageUpload value={images} onChange={onImagesChange} />
        </Field>
      )}
    </section>
  );
}
