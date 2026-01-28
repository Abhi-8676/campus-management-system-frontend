import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';

import { Navbar } from './components/Navbar.jsx';
import { LoginForm } from './components/LoginForm.jsx';
import { RegisterForm } from './components/RegisterForm.jsx';
import { EventsList } from './components/EventCard.jsx';
import { CreateEventForm } from './components/CreateEventForm.jsx';
import { EventDetailPage } from './components/EventDetailPage.jsx';
import { EventDraftsList } from './components/EventDraftsList.jsx';
import { AdminEventApprovalPanel } from './components/AdminEventApprovalPanel.jsx';
import { ResourceList } from './components/ResourceList.jsx';
import { CreateResourceForm } from './components/CreateResourceForm.jsx';
import { BookingForm } from './components/BookingForm.jsx';
import { UserBookingsPage } from './components/UserBookingsPage.jsx';
import { AdminBookingApprovalPanel } from './components/AdminBookingApprovalPanel.jsx';
import { OTPVerification } from './components/OTPVerification.jsx';
import { PasswordReset } from './components/PasswordReset.jsx';
import { ClubManagement } from './components/ClubManagement.jsx';
import { RemindersPage } from './components/RemindersPage.jsx';
import { AnalyticsDashboard } from './components/AnalyticsDashboard.jsx';
import MessagingPage from './components/messaging/MessagingPage.jsx';
import { CollaborationDashboard } from './components/CollaborationDashboard.jsx';
import { NotificationCenter } from './components/NotificationCenter.jsx';
import { EditProfileForm } from './components/EditProfileForm.jsx';
import { Home } from './pages/Home.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { useAuthStore } from './context/store.js';
import { authService, healthService } from './services/services.js';

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow p-8 max-w-md w-full text-center">
            <h1 className="text-3xl font-bold text-red-600 mb-4">Oops! Something went wrong</h1>
            <p className="text-gray-600 mb-6">{this.state.error?.message || 'An unexpected error occurred'}</p>
            <button
              onClick={() => window.location.href = '/'}
              className="bg-primary text-white px-6 py-2 rounded font-semibold hover:bg-blue-700 transition"
            >
              Go Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() {
  const { isAuthenticated, user, setUser, logout } = useAuthStore();

  // Check backend health on mount
  useEffect(() => {
    healthService.checkHealth()
      .catch((err) => {
        console.error('Backend health check failed:', err);
        toast.error('Unable to connect to server. Please check your connection.');
      });
  }, []);

  // Auto-load current user if authenticated
  useEffect(() => {
    if (isAuthenticated && !user) {
      authService.getCurrentUser()
        .then((res) => {
          if (res?.data?.user) {
            setUser(res.data.user);
          }
        })
        .catch((err) => {
          console.error('Failed to fetch current user:', err?.message);
          // If token is invalid, logout
          if (err?.status === 401) {
            logout();
            toast.error('Session expired. Please login again.');
          }
        });
    }
  }, [isAuthenticated, user, setUser, logout]);

  // Unregister service workers
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations()
        .then((regs) => {
          regs.forEach((reg) => reg.unregister().catch(() => {}));
        })
        .catch(() => {});
    }
  }, []);

  return (
    <ErrorBoundary>
      <Router>
        <div className="App">
          <Navbar />
          <ToastContainer 
            position="top-right" 
            autoClose={3000} 
            draggable={false}
            theme="light"
            pauseOnHover
          />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/verify-otp" element={<OTPVerification />} />
          <Route path="/reset-password" element={<PasswordReset />} />
          
          {/* Events Routes */}
          <Route path="/events" element={<EventsList />} />
          <Route path="/events/:eventId" element={<EventDetailPage />} />
          <Route 
            path="/events/create" 
            element={isAuthenticated ? <CreateEventForm /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/events/:eventId/edit" 
            element={isAuthenticated ? <CreateEventForm /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/events/drafts" 
            element={isAuthenticated ? <EventDraftsList /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/events/:eventId/collaboration" 
            element={isAuthenticated ? <CollaborationDashboard /> : <Navigate to="/login" />} 
          />
          
          {/* Admin Event Approval */}
          <Route 
            path="/admin/events" 
            element={isAuthenticated ? <AdminEventApprovalPanel /> : <Navigate to="/login" />} 
          />
          
          {/* Resources Routes */}
          <Route path="/resources" element={<ResourceList />} />
          <Route 
            path="/resources/create" 
            element={isAuthenticated ? <CreateResourceForm /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/resources/:resourceId/book" 
            element={isAuthenticated ? <BookingForm /> : <Navigate to="/login" />} 
          />
          
          {/* Bookings Routes */}
          <Route 
            path="/bookings" 
            element={isAuthenticated ? <UserBookingsPage /> : <Navigate to="/login" />} 
          />
          
          {/* Admin Booking Approval */}
          <Route 
            path="/admin/bookings" 
            element={isAuthenticated ? <AdminBookingApprovalPanel /> : <Navigate to="/login" />} 
          />
          
          {/* Club Management */}
          <Route 
            path="/clubs" 
            element={isAuthenticated ? <ClubManagement /> : <Navigate to="/login" />} 
          />

          {/* Reminders */}
          <Route 
            path="/reminders" 
            element={isAuthenticated ? <RemindersPage /> : <Navigate to="/login" />} 
          />

          {/* Analytics Dashboard */}
          <Route 
            path="/analytics" 
            element={isAuthenticated ? <AnalyticsDashboard /> : <Navigate to="/login" />} 
          />

          {/* Messaging */}
          <Route
            path="/messages"
            element={isAuthenticated ? <MessagingPage /> : <Navigate to="/login" />}
          />

          {/* Notifications */}
          <Route 
            path="/notifications" 
            element={isAuthenticated ? <NotificationCenter /> : <Navigate to="/login" />} 
          />

          {/* Profile */}
          <Route path="/profile/edit" element={isAuthenticated ? <EditProfileForm /> : <Navigate to="/login" />} />
          
          {/* Default Routes */}
          <Route 
            path="/dashboard" 
            element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} 
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
    </ErrorBoundary>
  );
}

export default App;
