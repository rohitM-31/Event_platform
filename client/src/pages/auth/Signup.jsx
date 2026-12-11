import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api';
import { getErrorMessage, getFieldErrors } from '../../api/http';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Alert } from '../../components/ui/Alert';
import { Field } from '../../components/ui/Field';
import { Spinner } from '../../components/ui/Spinner';
import { useAuth } from '../../context/AuthContext';
import { isEmail, isPhone } from '../../utils/validation';

const EMPTY = { name: '', email: '', phone: '', password: '', confirmPassword: '', description: '' };

function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = 'Organization name is required';
  if (!isEmail(v.email)) e.email = 'Enter a valid email address';
  if (!isPhone(v.phone)) e.phone = 'Enter a valid phone number';
  if (v.password.length < 8) e.password = 'At least 8 characters';
  else if (!/[A-Za-z]/.test(v.password) || !/\d/.test(v.password)) e.password = 'Use letters and numbers';
  if (v.confirmPassword !== v.password) e.confirmPassword = 'Passwords do not match';
  return e;
}

export default function Signup() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState(EMPTY);
  const [logo, setLogo] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  // Show the chosen logo before uploading; free the preview URL afterwards.
  useEffect(() => {
    if (!logo) return setLogoPreview('');
    const url = URL.createObjectURL(logo);
    setLogoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [logo]);

  function handleLogo(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) return setErrors((er) => ({ ...er, logo: 'Logo must be smaller than 3 MB' }));
    setErrors((er) => ({ ...er, logo: '' }));
    setLogo(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const fieldErrors = validate(values);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) return;

    // multipart/form-data because of the logo file
    const form = new FormData();
    ['name', 'email', 'phone', 'password', 'description'].forEach((key) => form.append(key, values[key]));
    if (logo) form.append('logo', logo);

    setLoading(true);
    setError('');
    try {
      const { token, org } = await authApi.signup(form);
      login(token, 'org', org);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Create your organization"
      subtitle="Start publishing events in minutes. It's free."
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="form-stack">
        <Field label="Organization name" htmlFor="name" error={errors.name} required>
          <input id="name" value={values.name} onChange={set('name')} />
        </Field>
        <div className="form-row">
          <Field label="Email" htmlFor="email" error={errors.email} required>
            <input id="email" type="email" autoComplete="email" value={values.email} onChange={set('email')} />
          </Field>
          <Field label="Phone" htmlFor="phone" error={errors.phone} required>
            <input id="phone" type="tel" value={values.phone} onChange={set('phone')} placeholder="+91 98765 43210" />
          </Field>
        </div>
        <div className="form-row">
          <Field label="Password" htmlFor="password" error={errors.password} hint="8+ characters, letters and numbers" required>
            <input id="password" type="password" autoComplete="new-password" value={values.password} onChange={set('password')} />
          </Field>
          <Field label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword} required>
            <input id="confirmPassword" type="password" autoComplete="new-password" value={values.confirmPassword} onChange={set('confirmPassword')} />
          </Field>
        </div>
        <Field label="Logo" htmlFor="logo" error={errors.logo} hint="PNG, JPG or WEBP, up to 3 MB">
          <div className="logo-picker">
            {logoPreview ? <img src={logoPreview} alt="Logo preview" /> : <span className="logo-picker__empty">Logo</span>}
            <input id="logo" type="file" accept="image/png,image/jpeg,image/webp" onChange={handleLogo} />
          </div>
        </Field>
        <Field label="About your organization" htmlFor="description" error={errors.description}>
          <textarea id="description" rows={3} maxLength={2000} value={values.description} onChange={set('description')} />
        </Field>
        <Alert>{error}</Alert>
        <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
          {loading && <Spinner small />} Create account
        </button>
      </form>
    </AuthLayout>
  );
}
