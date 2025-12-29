/**
 * EMPLOYEE FORM COMPONENT
 * =======================
 * Form for creating and editing employee information.
 * Respects permission restrictions - disables fields user can't edit.
 */

import React, { useState, useEffect } from "react";
import type { Employee, Department, Role, Permissions } from "../types";
import "./EmployeeForm.css";
import type { CreateEmployeeRequest } from "../api/mockApi";

interface EmployeeFormProps {
  employee?: Employee | null; // Existing employee for edit mode, null for create
  permissions?: Permissions; // Permissions to control field access
  onSubmit: (data: Partial<CreateEmployeeRequest>) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

// Available departments for selection
const DEPARTMENTS: Department[] = ["HR", "IT", "ACCT"];

export function EmployeeForm({
  employee,
  permissions,
  onSubmit,
  onCancel,
  isLoading = false,
}: EmployeeFormProps) {
  // Form state
  const [formData, setFormData] = useState({
    emp_id: "",
    name: "",
    dateOfBirth: "",
    email: "",
    department: "HR",
    salary: "",
    taxId: "",
    password: "",
  });
  const [error, setError] = useState("");

  // Determine if we're in edit or create mode
  const isEditMode = !!employee;

  // Initialize form with employee data in edit mode
  useEffect(() => {
    if (employee) {
      setFormData({
        emp_id: employee.EMP_ID.toString(),
        name: employee.FULL_NAME,
        dateOfBirth: employee.DOB,
        email: employee.EMAIL,
        department: employee.DEPT_ID as Department,
        salary: employee.SALARY?.toString() || "",
        taxId: employee.TAX_CODE || "",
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

    const submitData: Partial<CreateEmployeeRequest> = {
      emp_id: Number(formData.emp_id.trim()),
      full_name: formData.name.trim(),
      dob: formData.dateOfBirth,
      email: formData.email.trim(),
      dept: formData.department,
      tax_code: formData.taxId.trim(),
    };

    submitData.salary = formData.salary ? Number(formData.salary) : 0;

    submitData.tax_code = formData.taxId.trim();

    // Include password only for new employees
    if (!isEditMode && formData.password) {
      submitData.oracle_password = formData.password.trim();
    }

    try {
      await onSubmit(submitData);
    } catch (err) {
      setError("Failed to save employee. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="employee-form">
      {error && <div className="message message-error">{error}</div>}

      <div className="form-grid">
        {/* Employee ID Field */}
        <div className="form-group">
          <label htmlFor="employeeId">Employee ID *</label>
          <input
            type="number"
            id="employeeId"
            name="emp_id"
            value={formData.emp_id}
            onChange={handleChange}
            placeholder="Enter employee ID"
          />
        </div>

        {/* Name Field */}
        <div className="form-group">
          <label htmlFor="name">Full Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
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
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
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
        <button type="submit" className="btn-primary" disabled={isLoading}>
          {isLoading
            ? "Saving..."
            : isEditMode
            ? "Update Employee"
            : "Create Employee"}
        </button>
      </div>
    </form>
  );
}
