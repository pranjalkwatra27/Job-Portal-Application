import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { NotFoundPage } from './pages/common/NotFoundPage';
import { OnboardingTourModal } from './components/common/OnboardingTourModal';

import { LandingPage } from './pages/landing/LandingPage';
import { CompaniesPage } from './pages/companies/CompaniesPage';
import { JobSearchPage } from './pages/candidate/JobSearchPage';
import { JobDetailPage } from './pages/candidate/JobDetailPage';
import { MyApplicationsPage } from './pages/candidate/MyApplicationsPage';
import { ProfilePage } from './pages/candidate/ProfilePage';
import { SavedJobsPage } from './pages/candidate/SavedJobsPage';

import { CandidateDashboard } from './pages/candidate/CandidateDashboard';
import { RecruiterDashboard } from './pages/recruiter/RecruiterDashboard';
import { JobManagementPage } from './pages/recruiter/JobManagementPage';
import { ApplicantPipelinePage } from './pages/recruiter/ApplicantPipelinePage';

import { AdminDashboard } from './pages/admin/AdminDashboard';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { RecruiterVerificationPage } from './pages/auth/RecruiterVerificationPage';
import { PublicCandidateProfilePage } from './pages/public/PublicCandidateProfilePage';

const DashboardDispatcher = () => {
  const { user } = useAuth();
  if (user?.role === 'recruiter') return <Navigate to="/recruiter/dashboard" replace />;
  if (user?.role === 'admin') return <Navigate to="/admin/analytics" replace />;
  return <CandidateDashboard />;
};

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#0B1020]">
        <div className="h-8 w-8 border-3 border-[#FFB020] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (
    user.role === 'recruiter' &&
    user.recruiterVerification?.status !== 'approved' &&
    location.pathname !== '/recruiter/verification'
  ) {
    return <Navigate to="/recruiter/verification" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'recruiter') return <Navigate to="/recruiter/dashboard" replace />;
    if (user.role === 'admin') return <Navigate to="/admin/analytics" replace />;
    return <Navigate to="/jobs" replace />;
  }

  return children;
};

const AppContent = () => {
  const { user } = useAuth();
  const [onboardingOpen, setOnboardingOpen] = useState(true);

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1020] text-slate-100">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/jobs" element={<JobSearchPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/companies" element={<CompaniesPage />} />

          <Route path="/p/:username" element={<PublicCandidateProfilePage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['candidate', 'recruiter', 'admin']}>
                <DashboardDispatcher />
              </ProtectedRoute>
            }
          />
          <Route
            path="/candidate/dashboard"
            element={
              <ProtectedRoute allowedRoles={['candidate', 'admin']}>
                <CandidateDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/applications"
            element={
              <ProtectedRoute allowedRoles={['candidate', 'admin']}>
                <MyApplicationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={['candidate', 'admin']}>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/saved-jobs"
            element={
              <ProtectedRoute allowedRoles={['candidate', 'admin']}>
                <SavedJobsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/recruiter/dashboard"
            element={
              <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
                <RecruiterDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/jobs"
            element={
              <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
                <JobManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/applicants"
            element={
              <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
                <ApplicantPipelinePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Navigate to="/admin/analytics" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard initialTab="analytics" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/jobs"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard initialTab="jobs" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard initialTab="users" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/verifications"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard initialTab="verifications" />
              </ProtectedRoute>
            }
          />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/recruiter/verification"
            element={
              <ProtectedRoute allowedRoles={['recruiter']}>
                <RecruiterVerificationPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      {user && !user.onboardingCompleted && (
        <OnboardingTourModal isOpen={onboardingOpen} onClose={() => setOnboardingOpen(false)} />
      )}
    </div>
  );
};

export const App = () => {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
};

export default App;
