/**
 * HEADER COMPONENT
 * ================
 * Main navigation header showing user info and navigation links.
 * Includes theme toggle and logout functionality.
 */

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './Header.css';

export function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const location = useLocation();

  // Handle logout button click
  const handleLogout = async () => {
    await logout();
  };

  // Check if a nav link is active
  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="header">
      <div className="header-container">
        {/* Logo and title */}
        <Link to="/" className="header-logo">
          <span className="logo-icon">👥</span>
          <span className="logo-text">Employee Management</span>
        </Link>

        {/* Navigation links - only shown when authenticated */}
        {isAuthenticated && (
          <nav className="header-nav">
            <Link 
              to="/" 
              className={`nav-link ${isActive('/') ? 'active' : ''}`}
            >
              Home
            </Link>
            <Link 
              to="/profile" 
              className={`nav-link ${isActive('/profile') ? 'active' : ''}`}
            >
              My Profile
            </Link>
          </nav>
        )}

        {/* Right side actions */}
        <div className="header-actions">
          {/* Theme toggle button */}
          <button 
            onClick={toggleTheme} 
            className="btn-icon theme-toggle"
            title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          >
            {isDark ? '☀️' : '🌙'}
          </button>

          {/* User info and logout - only shown when authenticated */}
          {isAuthenticated && user && (
            <div className="user-section">
              <div className="user-info">
                <span className="user-name">{user.name}</span>
                <span className="user-role">
                  {user.role === 'manager' ? '👔' : '👤'} {user.department}
                </span>
              </div>
              <button onClick={handleLogout} className="btn-secondary logout-btn">
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

