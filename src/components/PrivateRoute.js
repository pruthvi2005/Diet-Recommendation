import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function PrivateRoute({ children, adminOnly = false }) {
  const { currentUser, isAdmin } = useAuth();
  
  if (!currentUser) {
    // Redirect to login if not authenticated
    return <Navigate to="/login" />;
  }
  
  // Check if admin access is required
  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" />;
  }
  
  // If children is a function, call it with user data
  if (typeof children === 'function') {
    return children({ userData: currentUser });
  }
  
  return children;
}

export function PublicRoute({ children }) {
  const { currentUser } = useAuth();
  
  // If user is logged in, redirect to dashboard
  if (currentUser) {
    return <Navigate to="/dashboard" />;
  }
  
  return children;
}
