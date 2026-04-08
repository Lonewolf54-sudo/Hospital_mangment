import { Navigate } from 'react-router-dom';
import { getStoredUser } from '../utils/auth';

function ProtectedRoute({ allowedRole, children }) {
  const token = localStorage.getItem('token');
  const user = getStoredUser();

  if (!token || !user) {
    return <Navigate to="/" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;
