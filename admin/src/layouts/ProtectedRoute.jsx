import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlobalLoader from '../components/ui/GlobalLoader';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading, isLoggingOut } = useAuth();

  if (loading || isLoggingOut) {
    return (
      <GlobalLoader
        show={true}
        message={isLoggingOut ? "Signing out of JODIFY..." : "Verifying Credentials..."}
        subtext={isLoggingOut ? "Securing your workspace & clearing credentials" : "Authenticating your JODIFY session"}
        fullScreen={true}
      />
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;

  return children;
}
