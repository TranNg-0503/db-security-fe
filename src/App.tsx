/**
 * MAIN APPLICATION COMPONENT
 * ===========================
 * This is the root component that sets up:
 * - React Router for navigation
 * - Authentication provider for user state
 * - Theme provider for light/dark mode
 * - Protected routes for authenticated pages
 * 
 * ROUTE STRUCTURE:
 * - /login - Public login page (authentication entry point)
 * - / - Protected home page (employee directory)
 * - /employee/:id - Protected employee detail page
 * - /profile - Protected current user profile page
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Header } from './components/Header';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';
import { EmployeePage } from './pages/EmployeePage';
import { ProfilePage } from './pages/ProfilePage';
import './index.css';

/**
 * Layout component that includes the header for authenticated pages
 */
function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
    </>
  );
}

/**
 * Login route that redirects to home if already authenticated
 */
function LoginRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
      </div>
    );
  }

  // If already authenticated, redirect to home
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <LoginPage />;
}

/**
 * App Routes Component
 * Defines all application routes with protection and layouts
 */
function AppRoutes() {
  return (
    <Routes>
      {/* Public Route: Login Page */}
      {/* AUTHENTICATION: Entry point for user authentication */}
      <Route path="/login" element={<LoginRoute />} />

      {/* Protected Routes: Require authentication */}
      {/* AUTHENTICATION: These routes check auth status before rendering */}
      
      {/* Home Page - Employee Directory */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <HomePage />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />

      {/* Employee Detail Page */}
      {/* AUTHORIZATION: Page-level permissions checked in component */}
      <Route
        path="/employee/:id"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <EmployeePage />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />

      {/* Profile Page - Current User */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <ProfilePage />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />

      {/* Fallback: Redirect unknown routes to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

/**
 * Main App Component
 * Wraps the application with all necessary providers
 */
function App() {
  return (
    // ThemeProvider: Manages light/dark theme
    <ThemeProvider>
      {/* BrowserRouter: Enables client-side routing */}
      <BrowserRouter>
        {/* AuthProvider: Manages authentication state */}
        {/* AUTHENTICATION: All auth state is managed here */}
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
