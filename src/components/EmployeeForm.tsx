/**
 * EMPLOYEE FORM COMPONENT
 * =======================
 * Form for creating and editing employee information.
 * Respects permission restrictions - disables fields user can't edit.
 */

import React, { useState, useEffect } from "react";
import type { Employee, Department, Role, Permissions } from "../types";
import "./EmployeeForm.css";

interface EmployeeFormProps {
  employee?: Employee | null; // Existing employee for edit mode, null for create
  permissions?: Permissions; // Permissions to control field access
  onSubmit: (data: Partial<Employee>) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

// Available departments for selection
const DEPARTMENTS: Department[] = [
  "HR",
  "Accounting",
  "Engineering",
  "Marketing",
  "Sales",
];

// Available roles for selection
const ROLES: Role[] = ["employee", "manager"];

export function EmployeeForm({
  employee,
  permissions,
  onSubmit,
  onCancel,
  isLoading = false,
}: EmployeeFormProps) {
  // Form state
  const [formData, setFormData] = useState({
    name: "",
    dateOfBirth: "",
    email: "",
    department: "Engineering" as Department,
    salary: "",
    taxId: "",
    role: "employee" as Role,
    password: "",
  });
  const [error, setError] = useState("");

  // Determine if we're in edit or create mode
  const isEditMode = !!employee;

  // Initialize form with employee data in edit mode
  useEffect(() => {
    if (employee) {
      setFormData({
        name: employee.name,
        dateOfBirth: employee.dateOfBirth,
        email: employee.email,
        department: employee.department,
        salary: employee.salary?.toString() || "",
        taxId: employee.taxId || "",
        role: employee.role,
        password: "",
      });
    }
  }, [employee]);

  // Handle input changes
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  // Form validation
  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      setError("Name is required");
      return false;
    }
    if (!formData.email.trim()) {
      setError("Email is required");
      return false;
    }
    if (!formData.email.includes("@")) {
      setError("Please enter a valid email");
      return false;
    }
    if (!formData.dateOfBirth) {
      setError("Date of birth is required");
      return false;
    }
    if (!isEditMode && !formData.password) {
      setError("Password is required for new employees");
      return false;
    }
    if (formData.salary && isNaN(Number(formData.salary))) {
      setError("Salary must be a valid number");
      return false;
    }
    return true;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    const submitData: Partial<Employee> = {
      name: formData.name.trim(),
      dateOfBirth: formData.dateOfBirth,
      email: formData.email.trim(),
      department: formData.department,
      role: formData.role,
    };

    // Only include salary if user can edit/view it
    if (!permissions || permissions.canViewSalary) {
      submitData.salary = formData.salary ? Number(formData.salary) : 0;
    }

    // Only include taxId if user can edit/view it
    if (!permissions || permissions.canViewTaxId) {
      submitData.taxId = formData.taxId.trim();
    }

    // Include password only for new employees
    if (!isEditMode && formData.password) {
      submitData.password = formData.password;
    }

    try {
      await onSubmit(submitData);
    } catch (err) {
      setError("Failed to save employee. Please try again.");
    }
  };

  /**
   * AUTHORIZATION: Determine if a field should be disabled
   * Fields are disabled if user doesn't have edit permission
   */
  const isFieldDisabled = (fieldName: string): boolean => {
    if (isLoading) return true;

    // In create mode, all fields are enabled (only HR can create)
    if (!isEditMode) return false;

    // In edit mode, check permissions
    if (!permissions?.canEdit) return true;

    // Special handling for salary and taxId fields
    if (fieldName === "salary" && !permissions?.canViewSalary) return true;
    if (fieldName === "taxId" && !permissions?.canViewTaxId) return true;

    return false;
  };

  return (
    <form onSubmit={handleSubmit} className="employee-form">
      {error && <div className="message message-error">{error}</div>}

      <div className="form-grid">
        {/* Name Field */}
        <div className="form-group">
          <label htmlFor="name">Full Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            disabled={isFieldDisabled("name")}
            placeholder="Enter full name"
          />
        </div>

        {/* Email Field */}
        <div className="form-group">
          <label htmlFor="email">Email *</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            disabled={isFieldDisabled("email")}
            placeholder="Enter email address"
          />
        </div>

        {/* Date of Birth Field */}
        <div className="form-group">
          <label htmlFor="dateOfBirth">Date of Birth *</label>
          <input
            type="date"
            id="dateOfBirth"
            name="dateOfBirth"
            value={formData.dateOfBirth}
            onChange={handleChange}
            disabled={isFieldDisabled("dateOfBirth")}
          />
        </div>

        {/* Department Field */}
        <div className="form-group">
          <label htmlFor="department">Department *</label>
          <select
            id="department"
            name="department"
            value={formData.department}
            onChange={handleChange}
            disabled={isFieldDisabled("department")}
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        {/* Role Field */}
        <div className="form-group">
          <label htmlFor="role">Role *</label>
          <select
            id="role"
            name="role"
            value={formData.role}
            onChange={handleChange}
            disabled={isFieldDisabled("role")}
          >
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Salary Field - Only shown if user can view salary */}
        {(!permissions || permissions.canViewSalary) && (
          <div className="form-group">
            <label htmlFor="salary">
              Salary
              {permissions && !permissions.canViewSalary && " (Hidden)"}
            </label>
            <input
              type="number"
              id="salary"
              name="salary"
              value={formData.salary}
              onChange={handleChange}
              disabled={isFieldDisabled("salary")}
              placeholder="Enter salary"
              min="0"
            />
          </div>
        )}

        {/* Tax ID Field - Only shown if user can view taxId */}
        {(!permissions || permissions.canViewTaxId) && (
          <div className="form-group">
            <label htmlFor="taxId">
              Tax ID
              {permissions && !permissions.canViewTaxId && " (Hidden)"}
            </label>
            <input
              type="text"
              id="taxId"
              name="taxId"
              value={formData.taxId}
              onChange={handleChange}
              disabled={isFieldDisabled("taxId")}
              placeholder="Enter tax ID"
            />
          </div>
        )}

        {/* Password Field - Only for new employees */}
        {!isEditMode && (
          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              disabled={isLoading}
              placeholder="Enter password"
            />
          </div>
        )}
      </div>

      {/* Form Actions */}
      <div className="form-actions">
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary"
          disabled={isLoading}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn-primary"
          disabled={isLoading || (isEditMode && !permissions?.canEdit)}
        >
          {isLoading
            ? "Saving..."
            : isEditMode
            ? "Update Employee"
            : "Create Employee"}
        </button>
      </div>

      {/* Permission Notice */}
      {isEditMode && !permissions?.canEdit && (
        <p className="permission-notice">
          ⚠️ You don't have permission to edit this employee's information.
        </p>
      )}
    </form>
  );
}
