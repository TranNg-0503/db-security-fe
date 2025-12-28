/**
 * PROTECTED ROUTE COMPONENT
 * ==========================
 * This component implements route-level AUTHENTICATION protection.
 * It checks if the user is authenticated before allowing access to the route.
 * 
 * AUTHENTICATION FLOW:
 * 1. Check if user is authenticated via AuthContext
 * 2. If loading, show loading spinner
 * 3. If not authenticated, redirect to login page
 * 4. If authenticated, render the protected content
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Checking authentication...</p>
      </div>
    );
  }

  // AUTHENTICATION CHECK: Redirect to login if not authenticated
  // Preserves the intended destination for redirect after login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // User is authenticated, render the protected content
  return <>{children}</>;
}

