import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function ProtectedRoute({ k, children, requireAuth = false }) {
  const { user, see } = useAuth();

  if (requireAuth && !user) {
    return <Navigate to="/" replace />;
  }

  if (k && !see(k)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export const Guard = ProtectedRoute;
export default ProtectedRoute;

