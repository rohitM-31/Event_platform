import { useState } from 'react';

/** Live preview area with a desktop / mobile width toggle. */
export function PreviewPane({ title = 'Live preview', children, actions }) {
  const [device, setDevice] = useState('desktop');
  return (
    <div className="preview-pane">
      <div className="preview-pane__toolbar">
        <strong>{title}</strong>
        <div className="segmented segmented--small">
          {['desktop', 'mobile'].map((d) => (
            <button
              key={d}
              type="button"
              className={`segmented__option ${device === d ? 'segmented__option--active' : ''}`}
              onClick={() => setDevice(d)}
            >
              {d === 'desktop' ? '🖥 Desktop' : '📱 Mobile'}
            </button>
          ))}
        </div>
        {actions}
      </div>
      <div className="preview-pane__viewport">
        <div className={`preview-pane__frame preview-pane__frame--${device}`}>{children}</div>
      </div>
    </div>
  );
}
