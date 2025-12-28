/**
 * PROFILE PAGE (Current User Page)
 * =================================
 * Shows and allows editing of the current user's own information.
 * 
 * AUTHORIZATION NOTES:
 * - Users can view all their own information (including salary/tax)
 * - Users can only update limited fields (email in this implementation)
 * - Other fields require HR to update
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as api from '../api/mockApi';
import './ProfilePage.css';

export function ProfilePage() {
  const { user, updateUser } = useAuth();

  // State
  const [isEditing, setIsEditing] = useState(false);
  const [email, setEmail] = useState(user?.email || '');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (!user) {
    return (
      <div className="profile-page">
        <div className="error-container">
          <p>Please log in to view your profile.</p>
        </div>
      </div>
    );
  }

  /**
   * Calculate age from date of birth
   */
  const calculateAge = (dob: string): number => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  /**
   * Handle saving profile changes
   */
  const handleSave = async () => {
    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await api.updateCurrentUser(user, { email: email.trim() });
      
      if (response.success && response.data) {
        updateUser(response.data);
        setIsEditing(false);
        setSuccessMessage('Profile updated successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.error || 'Failed to update profile');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Cancel editing
   */
  const handleCancel = () => {
    setEmail(user.email);
    setIsEditing(false);
    setError('');
  };

  return (
    <div className="profile-page">
      <h1>My Profile</h1>
      <p className="page-subtitle">View and manage your personal information</p>

      {/* Success Message */}
      {successMessage && (
        <div className="message message-success">{successMessage}</div>
      )}

      {/* Error Message */}
      {error && (
        <div className="message message-error">{error}</div>
      )}

      <div className="profile-card">
        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-avatar">
            {user.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="profile-title">
            <h2>{user.name}</h2>
            <div className="profile-badges">
              <span className={`badge badge-dept-${user.department.toLowerCase()}`}>
                {user.department}
              </span>
              <span className={`badge ${user.role === 'manager' ? 'badge-warning' : 'badge-primary'}`}>
                {user.role === 'manager' ? '👔 Manager' : '👤 Employee'}
              </span>
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="profile-details">
          {/* Basic Information */}
          <div className="detail-section">
            <div className="section-header">
              <h3>📋 Basic Information</h3>
              {!isEditing && (
                <button 
                  onClick={() => setIsEditing(true)} 
                  className="btn-secondary btn-sm"
                >
                  ✏️ Edit
                </button>
              )}
            </div>
            <div className="detail-grid">
              <div className="detail-item">
                <label>Employee ID</label>
                <span className="detail-value">{user.id}</span>
              </div>
              <div className="detail-item">
                <label>Full Name</label>
                <span className="detail-value">
                  {user.name}
                  <span className="readonly-note">(Contact HR to change)</span>
                </span>
              </div>
              <div className="detail-item">
                <label>Email</label>
                {isEditing ? (
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                  />
                ) : (
                  <span className="detail-value">{user.email}</span>
                )}
              </div>
              <div className="detail-item">
                <label>Date of Birth</label>
                <span className="detail-value">
                  {new Date(user.dateOfBirth).toLocaleDateString()}
                  ({calculateAge(user.dateOfBirth)} years old)
                  <span className="readonly-note">(Contact HR to change)</span>
                </span>
              </div>
              <div className="detail-item">
                <label>Department</label>
                <span className="detail-value">
                  {user.department}
                  <span className="readonly-note">(Contact HR to change)</span>
                </span>
              </div>
              <div className="detail-item">
                <label>Role</label>
                <span className="detail-value">
                  {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                </span>
              </div>
            </div>

            {/* Edit Actions */}
            {isEditing && (
              <div className="edit-actions">
                <button 
                  onClick={handleCancel} 
                  className="btn-secondary"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave} 
                  className="btn-primary"
                  disabled={isLoading}
                >
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </div>

          {/* Financial Information - Users can view their own */}
          <div className="detail-section">
            <h3>💰 Financial Information</h3>
            <p className="section-note">
              Your financial information is visible to you and authorized HR/Accounting personnel.
            </p>
            <div className="detail-grid">
              <div className="detail-item">
                <label>Salary</label>
                <span className="detail-value salary-value">
                  ${user.salary?.toLocaleString() || 'N/A'} / year
                </span>
              </div>
              <div className="detail-item">
                <label>Tax ID</label>
                <span className="detail-value">{user.taxId || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Permission Summary */}
          <div className="detail-section permission-section">
            <h3>🔐 Your Access Permissions</h3>
            <p className="section-note">
              Based on your role as {user.role === 'manager' ? 'a Manager' : 'an Employee'} in the {user.department} department:
            </p>
            <div className="permission-summary">
              {user.department === 'HR' && user.role === 'manager' && (
                <>
                  <div className="permission-card granted">
                    <span className="permission-icon">✅</span>
                    <span>Full access to view and edit ALL employees</span>
                  </div>
                  <div className="permission-card granted">
                    <span className="permission-icon">✅</span>
                    <span>Can monitor HR department edit history (Audit Logs)</span>
                  </div>
                  <div className="permission-card granted">
                    <span className="permission-icon">✅</span>
                    <span>Can create and delete employee records</span>
                  </div>
                </>
              )}
              {user.department === 'HR' && user.role === 'employee' && (
                <>
                  <div className="permission-card granted">
                    <span className="permission-icon">✅</span>
                    <span>Can view and edit employees in all non-HR departments</span>
                  </div>
                  <div className="permission-card limited">
                    <span className="permission-icon">⚠️</span>
                    <span>HR employees: view only (no salary access)</span>
                  </div>
                  <div className="permission-card granted">
                    <span className="permission-icon">✅</span>
                    <span>Can create new employee records</span>
                  </div>
                </>
              )}
              {user.department === 'Accounting' && (
                <>
                  <div className="permission-card granted">
                    <span className="permission-icon">✅</span>
                    <span>Can view ALL employees with salary and tax ID (for payroll)</span>
                  </div>
                  <div className="permission-card limited">
                    <span className="permission-icon">⚠️</span>
                    <span>Cannot edit any employee records</span>
                  </div>
                  <div className="permission-card granted">
                    <span className="permission-icon">✅</span>
                    <span>Full view of {user.department} department {user.role === 'manager' ? '(with salary)' : '(no salary)'}</span>
                  </div>
                </>
              )}
              {user.department !== 'HR' && user.department !== 'Accounting' && (
                <>
                  <div className="permission-card granted">
                    <span className="permission-icon">✅</span>
                    <span>Can view {user.department} department employees</span>
                  </div>
                  {user.role === 'manager' ? (
                    <div className="permission-card granted">
                      <span className="permission-icon">✅</span>
                      <span>Can view salary information of your department</span>
                    </div>
                  ) : (
                    <div className="permission-card limited">
                      <span className="permission-icon">⚠️</span>
                      <span>Cannot view salary information</span>
                    </div>
                  )}
                  <div className="permission-card limited">
                    <span className="permission-icon">⚠️</span>
                    <span>Cannot edit any employee records</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

