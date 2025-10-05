import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import ScrollToTop from './components/ScrollToTop';

// Import components
import SignIn from './pages/signin';
import SignUp from './pages/signup';
import ScheduleMeeting from './pages/schedule-meeting';
import MeetingRoom from './pages/meeting-room';
import RecordingsLibrary from './pages/recordings-library';
import Dashboard from './pages/dashboard';
import Profile from './pages/Profile';
import Settings from './pages/settings';
import Home from './pages/Home';
import Join from './pages/join';
import NotFound from './pages/NotFound';
import ResetPassword from './pages/reset-password';
import DebugAuth from './pages/debug-auth';

// Protected route wrapper component
const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/signin" replace />;
};

function AppRoutes() {
  return (
    <ErrorBoundary>
      <ScrollToTop />
      <Routes>
        {/* Public routes */}
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/" element={<Home />} />
  <Route path="/join" element={<Join />} />

        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

        <Route
          path="/schedule-meeting"
          element={
            <ProtectedRoute>
              <ScheduleMeeting />
            </ProtectedRoute>
          }
        />

        <Route
          path="/meeting-room/:roomId?"
          element={
            <ProtectedRoute>
              <MeetingRoom />
            </ProtectedRoute>
          }
        />

        <Route
          path="/recordings-library"
          element={
            <ProtectedRoute>
              <RecordingsLibrary />
            </ProtectedRoute>
          }
        />
        {/* Removed ReactDOM.render block to prevent app bootstrap during import */}
        {/* <Route
          path="/MeetingRoomShortcut"
          element={
            <ProtectedRoute>
              <MeetingRoomShortcut />
            </ProtectedRoute>
          }
        /> */}

        <Route path="/reset-password" element={<ResetPassword />} />
        {import.meta.env.DEV && (
          <Route path="/debug-auth" element={<DebugAuth />} />
        )}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ErrorBoundary>
  );
}

export default AppRoutes;