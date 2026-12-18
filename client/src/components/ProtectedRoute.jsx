import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Only renders its children when logged in; otherwise redirects to /login.
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center">Loading...</p>;
  return user ? children : <Navigate to="/login" replace />;
}
