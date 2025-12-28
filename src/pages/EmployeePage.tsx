/**
 * EMPLOYEE PAGE
 * ==============
 * Shows detailed information about a specific employee.
 *
 * AUTHORIZATION FEATURES:
 * - Only shows fields the user has permission to view
 * - Salary and Tax ID are hidden if user lacks permission
 * - Edit button only shown if user has edit permission
 * - Different views for different permission levels
 */

import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { Employee, Permissions } from "../types";
import * as api from "../api/mockApi";
import { Modal } from "../components/Modal";
import { EmployeeForm } from "../components/EmployeeForm";
import "./EmployeePage.css";

export function EmployeePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  // State
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [permissions, setPermissions] = useState<Permissions | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  /**
   * Fetch employee data and permissions
   * The API applies authorization filtering to the response
   */
  useEffect(() => {
    const fetchEmployee = async () => {
      if (!user || !id) return;

      setIsLoading(true);
      setError("");

      try {
        // Get employee with permissions from API
        // AUTHORIZATION: API checks if user can view this employee
        const response = await api.getEmployeePermissions(user, id);

        if (response.success && response.data) {
          setEmployee(response.data.employee);
          setPermissions(response.data.permissions);
        } else {
          // AUTHORIZATION DENIED: User cannot view this employee
          setError(
            response.error || "You do not have permission to view this employee"
          );
        }
      } catch (err) {
        setError("An unexpected error occurred");
      } finally {
        setIsLoading(false);
      }
    };

    fetchEmployee();
  }, [user, id]);

  /**
   * Handle updating the employee
   */
  const handleUpdate = async (data: Partial<Employee>) => {
    if (!user || !employee) return;

    setIsSubmitting(true);
    try {
      const response = await api.updateEmployee(user, employee.id, data);

      if (response.success && response.data) {
        setEmployee(response.data);
        setIsEditModalOpen(false);
        setSuccessMessage("Employee updated successfully!");
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        throw new Error(response.error);
      }
    } catch (err) {
      setError("Failed to update employee");
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Calculate age from date of birth
   */
  const calculateAge = (dob: string): number => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="employee-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading employee information...</p>
        </div>
      </div>
    );
  }

  // Error state (including authorization denied)
  if (error || !employee) {
    return (
      <div className="employee-page">
        <div className="error-container">
          <span className="error-icon">🔒</span>
          <h2>Access Denied</h2>
          <p>{error || "Employee not found"}</p>
          <Link to="/" className="btn-primary">
            Back to Directory
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="employee-page">
      {/* Breadcrumb */}
      <nav className="breadcrumb">
        <Link to="/">Employee Directory</Link>
        <span>/</span>
        <span>{employee.name}</span>
      </nav>

      {/* Success Message */}
      {successMessage && (
        <div className="message message-success">{successMessage}</div>
      )}

      {/* Employee Card */}
      <div className="employee-card">
        {/* Header with Avatar */}
        <div className="employee-header">
          <div className="employee-avatar">
            {employee.name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </div>
          <div className="employee-title">
            <h1>{employee.name}</h1>
            <div className="employee-badges">
              <span
                className={`badge badge-dept-${employee.department.toLowerCase()}`}
              >
                {employee.department}
              </span>
              <span
                className={`badge ${
                  employee.role === "manager"
                    ? "badge-warning"
                    : "badge-primary"
                }`}
              >
                {employee.role === "manager" ? "👔 Manager" : "👤 Employee"}
              </span>
            </div>
          </div>

          {/* AUTHORIZATION: Edit button only shown if user has permission */}
          {permissions?.canEdit && (
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="btn-primary edit-btn"
            >
              ✏️ Edit Employee
            </button>
          )}
        </div>

        {/* Employee Details */}
        <div className="employee-details">
          {/* Basic Information */}
          <div className="detail-section">
            <h3>📋 Basic Information</h3>
            <div className="detail-grid">
              <div className="detail-item">
                <label>Employee ID</label>
                <span className="detail-value">{employee.id}</span>
              </div>
              <div className="detail-item">
                <label>Email</label>
                <span className="detail-value">
                  <a href={`mailto:${employee.email}`}>{employee.email}</a>
                </span>
              </div>
              <div className="detail-item">
                <label>Date of Birth</label>
                <span className="detail-value">
                  {new Date(employee.dateOfBirth).toLocaleDateString()}(
                  {calculateAge(employee.dateOfBirth)} years old)
                </span>
              </div>
              <div className="detail-item">
                <label>Department</label>
                <span className="detail-value">{employee.department}</span>
              </div>
              <div className="detail-item">
                <label>Role</label>
                <span className="detail-value">
                  {employee.role.charAt(0).toUpperCase() +
                    employee.role.slice(1)}
                </span>
              </div>
            </div>
          </div>

          {/* Financial Information - AUTHORIZATION: Only shown if permitted */}
          <div className="detail-section">
            <h3>💰 Financial Information</h3>
            <div className="detail-grid">
              <div className="detail-item">
                <label>Salary</label>
                {/* AUTHORIZATION: Show salary only if user has permission */}
                {permissions?.canViewSalary && employee.salary !== null ? (
                  <span className="detail-value salary-value">
                    ${employee.salary.toLocaleString()} / year
                  </span>
                ) : (
                  <span className="detail-value hidden-field">
                    🔒 Hidden (No Permission)
                  </span>
                )}
              </div>
              <div className="detail-item">
                <label>Tax ID</label>
                {/* AUTHORIZATION: Show tax ID only if user has permission */}
                {permissions?.canViewTaxId && employee.taxId !== null ? (
                  <span className="detail-value">{employee.taxId}</span>
                ) : (
                  <span className="detail-value hidden-field">
                    🔒 Hidden (No Permission)
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Permission Info */}
        <div className="permission-info">
          <h4>🔐 Your Permissions for this Employee</h4>
          <div className="permission-list">
            <span
              className={`permission-item ${
                permissions?.canView ? "granted" : "denied"
              }`}
            >
              {permissions?.canView ? "✅" : "❌"} View Basic Info
            </span>
            <span
              className={`permission-item ${
                permissions?.canViewSalary ? "granted" : "denied"
              }`}
            >
              {permissions?.canViewSalary ? "✅" : "❌"} View Salary
            </span>
            <span
              className={`permission-item ${
                permissions?.canViewTaxId ? "granted" : "denied"
              }`}
            >
              {permissions?.canViewTaxId ? "✅" : "❌"} View Tax ID
            </span>
            <span
              className={`permission-item ${
                permissions?.canEdit ? "granted" : "denied"
              }`}
            >
              {permissions?.canEdit ? "✅" : "❌"} Edit Employee
            </span>
            <span
              className={`permission-item ${
                permissions?.canDelete ? "granted" : "denied"
              }`}
            >
              {permissions?.canDelete ? "✅" : "❌"} Delete Employee
            </span>
          </div>
        </div>
      </div>

      {/* Back Button */}
      <div className="page-actions">
        <button onClick={() => navigate(-1)} className="btn-secondary">
          ← Back
        </button>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Edit: ${employee.name}`}
        size="large"
      >
        <EmployeeForm
          employee={employee}
          permissions={permissions || undefined}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditModalOpen(false)}
          isLoading={isSubmitting}
        />
      </Modal>
    </div>
  );
}
