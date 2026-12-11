import { useRef, useState } from 'react';
import { uploadImage } from '../../api';
import { assetUrl, getErrorMessage } from '../../api/http';
import { Spinner } from './Spinner';

const MAX_MB = 3;

/** Uploads one image to the server and gives back its URL through onChange. */
export function ImageUpload({ value, onChange, label = 'Upload image', aspect = 'wide' }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError('Please choose an image file.');
    if (file.size > MAX_MB * 1024 * 1024) return setError(`Image must be smaller than ${MAX_MB} MB.`);

    setError('');
    setUploading(true);
    try {
      onChange(await uploadImage(file));
    } catch (err) {
      setError(getErrorMessage(err, 'Upload failed.'));
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="image-upload">
      <div className={`image-upload__preview image-upload__preview--${aspect}`}>
        {value ? <img src={assetUrl(value)} alt="" /> : <span>No image</span>}
        {uploading && (
          <div className="image-upload__overlay">
            <Spinner />
          </div>
        )}
      </div>
      <div className="image-upload__actions">
        <button type="button" className="btn btn--small btn--secondary" onClick={() => inputRef.current?.click()} disabled={uploading}>
          {value ? 'Change' : label}
        </button>
        {value && (
          <button type="button" className="btn btn--small btn--ghost" onClick={() => onChange('')} disabled={uploading}>
            Remove
          </button>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={handleFile} />
      {error && <p className="field__error">{error}</p>}
    </div>
  );
}

/** A list of images (event gallery). */
export function MultiImageUpload({ value = [], onChange, max = 12 }) {
  return (
    <div className="multi-image">
      {value.map((url, index) => (
        <div key={url + index} className="multi-image__item">
          <img src={assetUrl(url)} alt="" />
          <button
            type="button"
            className="multi-image__remove"
            aria-label="Remove image"
            onClick={() => onChange(value.filter((_, i) => i !== index))}
          >
            ×
          </button>
        </div>
      ))}
      {value.length < max && (
        <div className="multi-image__add">
          <ImageUpload value="" aspect="square" label="+ Add image" onChange={(url) => url && onChange([...value, url])} />
        </div>
      )}
    </div>
  );
}
