import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/** Renders child routes only for the right kind of account; otherwise redirects to its login page. */
export function ProtectedRoute({ role }) {
  const { auth } = useAuth();
  const location = useLocation();

  if (!auth || auth.role !== role) {
    const loginPath = role === 'admin' ? '/admin/login' : '/login';
    return <Navigate to={loginPath} replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}
