import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi } from '../../api';
import { getErrorMessage } from '../../api/http';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Alert } from '../../components/ui/Alert';
import { Field } from '../../components/ui/Field';
import { Spinner } from '../../components/ui/Spinner';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!values.email || !values.password) return setError('Enter your email and password.');
    setLoading(true);
    setError('');
    try {
      const { token, admin } = await adminApi.login(values);
      login(token, 'admin', admin);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Admin login" subtitle="Platform administration" footer={<Link to="/login">Organization login</Link>}>
      <form onSubmit={handleSubmit} noValidate className="form-stack">
        <Field label="Email" htmlFor="email">
          <input id="email" type="email" value={values.email} onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))} />
        </Field>
        <Field label="Password" htmlFor="password">
          <input id="password" type="password" value={values.password} onChange={(e) => setValues((v) => ({ ...v, password: e.target.value }))} />
        </Field>
        <Alert>{error}</Alert>
        <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
          {loading && <Spinner small />} Log in
        </button>
      </form>
    </AuthLayout>
  );
}
