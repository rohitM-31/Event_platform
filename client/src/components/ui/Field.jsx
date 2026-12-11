/** Label + input + hint/error, used by every form in the app. */
export function Field({ label, htmlFor, error, hint, required, children, className = '' }) {
  return (
    <div className={`field ${error ? 'field--error' : ''} ${className}`}>
      {label && (
        <label htmlFor={htmlFor} className="field__label">
          {label}
          {required && <span className="field__required"> *</span>}
        </label>
      )}
      {children}
      {error ? <p className="field__error">{error}</p> : hint ? <p className="field__hint">{hint}</p> : null}
    </div>
  );
}
