/**
 * LOGIN PAGE
 * ===========
 * Authentication page where users enter their credentials.
 * This is where the AUTHENTICATION process begins.
 *
 * AUTHENTICATION FLOW:
 * 1. User enters email and password
 * 2. Credentials are sent to the API for validation
 * 3. On success, user is redirected to the homepage
 * 4. On failure, error message is displayed
 */

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import "./LoginPage.css";

export function LoginPage() {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();
  const { toggleTheme, isDark } = useTheme();

  // Form state
  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  /**
   * AUTHENTICATION: Handle login form submission
   * Validates credentials and establishes user session
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Basic validation
    if (!employeeId || !password) {
      setError("Please enter both email and password");
      return;
    }

    // Attempt authentication
    const result = await login({ employeeId, password });

    if (result.success) {
      // Authentication successful - redirect to home
      navigate("/");
    } else {
      // Authentication failed - show error
      setError(result.error || "Login failed. Please try again.");
    }
  };

  // Quick login buttons for demo purposes
  const demoUsers = [
    {
      email: "alice.johnson@company.com",
      label: "HR Manager",
      role: "(Full Access)",
    },
    {
      email: "bob.smith@company.com",
      label: "HR Employee",
      role: "(Edit Non-HR)",
    },
    {
      email: "david.brown@company.com",
      label: "Accounting Manager",
      role: "(View + Payroll)",
    },
    {
      email: "eva.martinez@company.com",
      label: "Accounting Employee",
      role: "(View + Payroll)",
    },
    {
      email: "grace.kim@company.com",
      label: "Engineering Manager",
      role: "(View Dept + Salary)",
    },
    {
      email: "henry.wilson@company.com",
      label: "Engineering Employee",
      role: "(View Dept Only)",
    },
  ];

  const handleQuickLogin = (empId: string) => {
    setEmployeeId(empId);
    setPassword("password123");
    setError("");
  };

  return (
    <div className="login-page">
      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="theme-toggle-btn"
        title={`Switch to ${isDark ? "light" : "dark"} mode`}
      >
        {isDark ? "☀️" : "🌙"}
      </button>

      <div className="login-container">
        <div className="login-card">
          {/* Header */}
          <div className="login-header">
            <span className="login-logo">👥</span>
            <h1>Employee Management</h1>
            <p>Sign in to access the system</p>
          </div>

          {/* Error Message */}
          {error && <div className="message message-error">{error}</div>}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="employeeId"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                placeholder="Enter your employee ID"
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                disabled={isLoading}
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className="btn-primary login-btn"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="spinner"></span>
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Demo Users Section */}
          <div className="demo-section">
            <p className="demo-title">Quick Login (Demo)</p>
            <p className="demo-subtitle">Password: password123</p>
            <div className="demo-users">
              {demoUsers.map((user) => (
                <button
                  key={user.email}
                  onClick={() => handleQuickLogin(user.email)}
                  className="demo-user-btn"
                  disabled={isLoading}
                >
                  <span className="demo-user-label">{user.label}</span>
                  <span className="demo-user-role">{user.role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Permission Reference */}
        <div className="permission-reference">
          <h3>📋 Permission Reference</h3>
          <ul>
            <li>
              <strong>Regular Employee:</strong> View same dept (no salary)
            </li>
            <li>
              <strong>Department Manager:</strong> View same dept (with salary)
            </li>
            <li>
              <strong>HR Employee:</strong> View/Edit all (except HR dept)
            </li>
            <li>
              <strong>HR Manager:</strong> View/Edit ALL + Monitor HR edits
            </li>
            <li>
              <strong>Accounting:</strong> View same dept + Payroll info of all
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
