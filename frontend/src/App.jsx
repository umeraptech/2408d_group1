import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';
import Chatbot from './components/Chatbot';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import ExposPage from './pages/public/ExposPage';
import ExpoDetailsPage from './pages/public/ExpoDetailsPage';
import ExhibitorsPage from './pages/public/ExhibitorsPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import ForgotPasswordPage from './pages/public/ForgotPasswordPage';
import ResetPasswordPage from './pages/public/ResetPasswordPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import CreatorMasterPanel from './pages/admin/CreatorMasterPanel';
import ExpoManagement from './pages/admin/ExpoManagement';
import ExhibitorManagement from './pages/admin/ExhibitorManagement';
import BoothManagement from './pages/admin/BoothManagement';
import ScheduleManagement from './pages/admin/ScheduleManagement';
import AttendeeManagement from './pages/admin/AttendeeManagement';
import FeedbackManagement from './pages/admin/FeedbackManagement';
import BroadcastNotification from './pages/admin/BroadcastNotification';

// Exhibitor Pages
import ExhibitorDashboard from './pages/exhibitor/ExhibitorDashboard';
import CompanyProfile from './pages/exhibitor/CompanyProfile';
import BrowseExpos from './pages/exhibitor/BrowseExpos';
import BoothSelection from './pages/exhibitor/BoothSelection';
import ProductCatalog from './pages/exhibitor/ProductCatalog';
import BoothStaff from './pages/exhibitor/BoothStaff';

// Attendee Pages
import AttendeeDashboard from './pages/attendee/AttendeeDashboard';
import MyTickets from './pages/attendee/MyTickets';
import FloorPlanViewer from './pages/attendee/FloorPlanViewer';
import EventSchedule from './pages/attendee/EventSchedule';
import SubmitFeedback from './pages/attendee/SubmitFeedback';

// Shared Pages
import MessagingPage from './pages/shared/MessagingPage';

// Strict Admin Route Guard (Exclusive to Hassan & Zaid)
const AdminRoute = ({ children }) => {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return null;
  const isAllowedAdmin =
    (isAdmin || user?.role === 'admin') &&
    (user?.email === 'hassan@gmail.com' || user?.email === 'zaid@gmail.com');

  if (!isAllowedAdmin) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

// Dynamic Index Dashboard Switcher according to User Role & Admin Status
const DashboardIndex = () => {
  const { user, isAdmin } = useAuth();
  const isAllowedAdmin =
    (isAdmin || user?.role === 'admin') &&
    (user?.email === 'hassan@gmail.com' || user?.email === 'zaid@gmail.com');

  if (isAllowedAdmin) {
    return <AdminDashboard />;
  }
  if (user?.role === 'exhibitor') {
    return <ExhibitorDashboard />;
  }
  return <AttendeeDashboard />;
};

function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#0F172A',
            color: '#FFFFFF',
            fontSize: '12px',
            borderRadius: '0.75rem',
            padding: '12px 16px',
            border: '1px solid #1E293B'
          }
        }}
      />

      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/expos" element={<ExposPage />} />
          <Route path="/expos/:id" element={<ExpoDetailsPage />} />
          <Route path="/exhibitors" element={<ExhibitorsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/creator-admin" element={<Navigate to="/dashboard/users" replace />} />
          <Route path="/admin" element={<Navigate to="/dashboard" replace />} />
        </Route>

        {/* Protected Dashboard Routes */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardIndex />} />

          {/* Admin Routes (Strictly Hassan & Zaid) */}
          <Route path="users" element={<AdminRoute><CreatorMasterPanel initialTab="users" /></AdminRoute>} />
          <Route path="logins" element={<AdminRoute><CreatorMasterPanel initialTab="logins" /></AdminRoute>} />
          <Route path="creator-panel" element={<AdminRoute><CreatorMasterPanel /></AdminRoute>} />
          <Route path="overview" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="analytics" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="expos" element={<AdminRoute><ExpoManagement /></AdminRoute>} />
          <Route path="applications" element={<AdminRoute><ExhibitorManagement /></AdminRoute>} />
          <Route path="booths" element={<AdminRoute><BoothManagement /></AdminRoute>} />
          <Route path="sessions" element={<AdminRoute><ScheduleManagement /></AdminRoute>} />
          <Route path="attendees" element={<AdminRoute><AttendeeManagement /></AdminRoute>} />
          <Route path="feedback" element={<AdminRoute><FeedbackManagement /></AdminRoute>} />
          <Route path="broadcast" element={<AdminRoute><BroadcastNotification /></AdminRoute>} />

          {/* Exhibitor Routes */}
          <Route path="profile" element={<CompanyProfile />} />
          <Route path="apply-expos" element={<BrowseExpos />} />
          <Route path="reserve-booth" element={<BoothSelection />} />
          <Route path="products" element={<ProductCatalog />} />
          <Route path="staff" element={<BoothStaff />} />
          <Route path="messages" element={<MessagingPage />} />

          {/* Attendee Routes */}
          <Route path="tickets" element={<MyTickets />} />
          <Route path="floor-plan" element={<FloorPlanViewer />} />
          <Route path="my-schedule" element={<EventSchedule />} />
          <Route path="inquiries" element={<MessagingPage />} />
          <Route path="submit-feedback" element={<SubmitFeedback />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Floating AI Assistant Chatbot */}
      <Chatbot />
    </>
  );
}

export default App;
