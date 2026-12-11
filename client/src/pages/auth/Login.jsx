import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../../api';
import { getErrorMessage, getFieldErrors } from '../../api/http';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Alert } from '../../components/ui/Alert';
import { Field } from '../../components/ui/Field';
import { Spinner } from '../../components/ui/Spinner';
import { useAuth } from '../../context/AuthContext';
import { isEmail } from '../../utils/validation';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    const fieldErrors = {};
    if (!isEmail(values.email)) fieldErrors.email = 'Enter a valid email address';
    if (!values.password) fieldErrors.password = 'Password is required';
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) return;

    setLoading(true);
    setError('');
    try {
      const { token, org } = await authApi.login(values);
      login(token, 'org', org);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to manage your events."
      footer={
        <>
          New here? <Link to="/signup">Create an organization account</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="form-stack">
        <Field label="Email" htmlFor="email" error={errors.email}>
          <input id="email" type="email" autoComplete="email" value={values.email} onChange={set('email')} />
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password}>
          <input id="password" type="password" autoComplete="current-password" value={values.password} onChange={set('password')} />
        </Field>
        <Alert>{error}</Alert>
        <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
          {loading && <Spinner small />} Log in
        </button>
      </form>
    </AuthLayout>
  );
}
