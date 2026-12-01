import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/** Must be nested inside ProtectedRoute. Unsubscribed users are sent to /payment. */
export default function SubscribedRoute() {
  const { user } = useAuth();
  if (!user?.isSubscribed) {
    return <Navigate to="/payment" replace state={{ reason: 'subscribe-required' }} />;
  }
  return <Outlet />;
}
