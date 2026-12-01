import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import SubscribedRoute from './components/SubscribedRoute.jsx';
import GuestRoute from './components/GuestRoute.jsx';
import AppLayout from './components/AppLayout.jsx';
import SignIn from './pages/SignIn.jsx';
import SignUp from './pages/SignUp.jsx';
import Landing from './pages/Landing.jsx';
import Payment from './pages/Payment.jsx';
import DiaryPage from './pages/DiaryPage.jsx';

/**
 * Route map
 *  /signin, /signup          -> guests only (logged-in users go to /landing)
 *  /landing, /payment        -> signed-in users
 *  /diary                    -> signed-in AND subscribed (others go to /payment)
 */
export default function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/landing" element={<Landing />} />
          <Route path="/payment" element={<Payment />} />
          <Route element={<SubscribedRoute />}>
            <Route path="/diary" element={<DiaryPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/landing" replace />} />
    </Routes>
  );
}
