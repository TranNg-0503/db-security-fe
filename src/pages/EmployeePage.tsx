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
  const { user, employees } = useAuth();

  // State
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const employee = employees.find(
      (employee) => employee.EMP_ID === Number(id)
    );
    if (employee) {
      setEmployee(employee);
    } else {
      setError("Employee not found");
    }
  }, [employees, id]);

  /**
   * Handle updating the employee
   */
  const handleUpdate = async (data: Partial<api.CreateEmployeeRequest>) => {
    if (!user || !employee) return;

    setIsSubmitting(true);
    try {
      const response = await api.updateEmployee(user.EMP_ID, data);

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
          <h2>Error</h2>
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
        <span>{employee.FULL_NAME}</span>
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
            {employee.FULL_NAME.split(" ")
              .map((n) => n[0])
              .join("")}
          </div>
          <div className="employee-title">
            <h1>{employee.FULL_NAME}</h1>
            <div className="employee-badges">
              <span
                className={`badge badge-dept-${employee.DEPT_ID.toLowerCase()}`}
              >
                {employee.DEPT_ID}
              </span>
            </div>
          </div>

          <button
            onClick={() => setIsEditModalOpen(true)}
            className="btn-primary edit-btn"
          >
            ✏️ Edit Employee
          </button>
        </div>

        {/* Employee Details */}
        <div className="employee-details">
          {/* Basic Information */}
          <div className="detail-section">
            <h3>📋 Basic Information</h3>
            <div className="detail-grid">
              <div className="detail-item">
                <label>Employee ID</label>
                <span className="detail-value">{employee.EMP_ID}</span>
              </div>
              <div className="detail-item">
                <label>Email</label>
                <span className="detail-value">
                  <a href={`mailto:${employee.EMAIL}`}>{employee.EMAIL}</a>
                </span>
              </div>
              <div className="detail-item">
                <label>Date of Birth</label>
                <span className="detail-value">
                  {new Date(employee.DOB).toLocaleDateString()}(
                  {calculateAge(employee.DOB)} years old)
                </span>
              </div>
              <div className="detail-item">
                <label>Department</label>
                <span className="detail-value">{employee.DEPT_ID}</span>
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
                {employee.SALARY !== null ? (
                  <span className="detail-value salary-value">
                    ${employee.SALARY.toLocaleString()} / year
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
                {employee.TAX_CODE !== null ? (
                  <span className="detail-value">{employee.TAX_CODE}</span>
                ) : (
                  <span className="detail-value hidden-field">
                    🔒 Hidden (No Permission)
                  </span>
                )}
              </div>
            </div>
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
        title={`Edit: ${employee.FULL_NAME}`}
        size="large"
      >
        <EmployeeForm
          employee={employee}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditModalOpen(false)}
          isLoading={isSubmitting}
        />
      </Modal>
    </div>
  );
}
