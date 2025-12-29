/**
 * HOME PAGE
 * ==========
 * Main dashboard showing employee list with CRUD operations.
 *
 * AUTHORIZATION FEATURES:
 * - Employee list is filtered based on user's viewable departments
 * - Salary/TaxId are hidden if user doesn't have permission
 * - Create button only shown to HR department
 * - Edit/Delete buttons shown based on per-employee permissions
 * - HR Manager can view audit logs
 */

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import type { Employee, DepartmentInfo } from "../types";
import {
  getCreatePermission,
  canAccessAuditLogs,
  getPermissions,
} from "../utils/permissions";
import * as api from "../api/mockApi";
import { EmployeeTable } from "../components/EmployeeTable";
import { EmployeeForm } from "../components/EmployeeForm";
import { Modal, ConfirmDialog } from "../components/Modal";
import "./HomePage.css";

const DEPARTMENTS: string[] = ["HR", "IT", "ACCT"];

export function HomePage() {
  const { user, employees } = useAuth();

  // State for employees and departments
  const [_, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<DepartmentInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // State for modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter state
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  /**
   * AUTHORIZATION: Check if current user can create employees
   * Only HR department members can create new employees
   */
  const canCreate = user ? getCreatePermission(user) : false;

  /**
   * AUTHORIZATION: Check if current user can view audit logs
   * Only HR Manager can view audit logs
   */
  const canViewAuditLogs = user ? canAccessAuditLogs(user) : false;

  /**
   * Handle creating a new employee
   */
  const handleCreate = async (data: Partial<Employee>) => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      const response = await api.createEmployee(
        user,
        data as Omit<Employee, "id">
      );

      if (response.success) {
        setIsCreateModalOpen(false);
        await fetchData(); // Refresh the list
      } else {
        throw new Error(response.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Handle editing an employee
   */
  const handleEdit = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsEditModalOpen(true);
  };

  /**
   * Handle updating an employee
   */
  const handleUpdate = async (data: Partial<Employee>) => {
    if (!user || !selectedEmployee) return;

    setIsSubmitting(true);
    try {
      const response = await api.updateEmployee(
        user,
        selectedEmployee.id,
        data
      );

      if (response.success) {
        setIsEditModalOpen(false);
        setSelectedEmployee(null);
        await fetchData(); // Refresh the list
      } else {
        throw new Error(response.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Handle delete button click
   */
  const handleDeleteClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsDeleteDialogOpen(true);
  };

  /**
   * Handle confirming delete
   */
  const handleDeleteConfirm = async () => {
    if (!user || !selectedEmployee) return;

    setIsSubmitting(true);
    try {
      const response = await api.deleteEmployee(user, selectedEmployee.id);

      if (response.success) {
        setIsDeleteDialogOpen(false);
        setSelectedEmployee(null);
        await fetchData(); // Refresh the list
      } else {
        throw new Error(response.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Filter employees by department and search query
   */
  const filteredEmployees = employees.filter((emp) => {
    // Department filter
    if (departmentFilter !== "all" && emp.DEPT_ID !== departmentFilter) {
      return false;
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        emp.FULL_NAME.toLowerCase().includes(query) ||
        emp.EMAIL.toLowerCase().includes(query) ||
        emp.EMP_ID.toString().includes(query)
      );
    }

    return true;
  });

  return (
    <div className="home-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Employee Directory</h1>
          <p className="page-subtitle">{user?.DEPT_ID} Department </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="btn-primary create-btn"
        >
          + Add Employee
        </button>
      </div>

      {/* Filters and Search */}
      <div className="filters-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name, email, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="department-filter">Department:</label>
          <select
            id="department-filter"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
          >
            <option value="all">All Departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        {/* HR Manager: Audit Logs Link */}
        {canViewAuditLogs && (
          <div className="audit-notice">
            📋{" "}
            <span>You can monitor HR department edits in the audit logs</span>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && <div className="message message-error">{error}</div>}

      {/* Statistics Cards */}
      <div className="stats-cards">
        <div className="stat-card">
          <span className="stat-icon">👥</span>
          <div className="stat-info">
            <span className="stat-value">{employees.length}</span>
            <span className="stat-label">Total Visible</span>
          </div>
        </div>
        {departments.map((dept) => (
          <div key={dept.id} className="stat-card">
            <span className="stat-icon">🏢</span>
            <div className="stat-info">
              <span className="stat-value">
                {employees.filter((e) => e.DEPT_ID === dept.name).length}
              </span>
              <span className="stat-label">{dept.name}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Employee Table */}
      <EmployeeTable
        employees={filteredEmployees}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
        isLoading={isLoading}
      />

      {/* Permission Legend */}
      <div className="permission-legend">
        <h4>🔐 Your Permissions</h4>
        <ul>
          {user?.DEPT_ID === "HR" && user?.EMAIL === "manager" && (
            <li className="permission-full">
              ✅ Full access to all employees and audit logs
            </li>
          )}
          {user?.DEPT_ID === "HR" && user?.EMAIL === "employee" && (
            <li className="permission-limited">
              ✅ Can edit non-HR employees • 🔒 HR employees: view only
            </li>
          )}
          {user?.DEPT_ID === "Accounting" && (
            <li className="permission-payroll">
              ✅ View all employees with salary/tax info for payroll
            </li>
          )}
          {user?.DEPT_ID !== "HR" &&
            user?.DEPT_ID !== "Accounting" &&
            user?.EMAIL === "manager" && (
              <li className="permission-manager">
                ✅ View {user.DEPT_ID} employees with salary info
              </li>
            )}
          {user?.DEPT_ID !== "HR" &&
            user?.DEPT_ID !== "Accounting" &&
            user?.EMAIL === "employee" && (
              <li className="permission-employee">
                ✅ View {user.DEPT_ID} employees (no salary info)
              </li>
            )}
        </ul>
      </div>

      {/* Create Employee Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Add New Employee"
        size="large"
      >
        <EmployeeForm
          onSubmit={handleCreate}
          onCancel={() => setIsCreateModalOpen(false)}
          isLoading={isSubmitting}
        />
      </Modal>

      {/* Edit Employee Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedEmployee(null);
        }}
        title={`Edit Employee: ${selectedEmployee?.FULL_NAME}`}
        size="large"
      >
        <EmployeeForm
          employee={selectedEmployee}
          onSubmit={handleUpdate}
          onCancel={() => {
            setIsEditModalOpen(false);
            setSelectedEmployee(null);
          }}
          isLoading={isSubmitting}
        />
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setSelectedEmployee(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Employee"
        message={`Are you sure you want to delete ${selectedEmployee?.name}? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
        isLoading={isSubmitting}
      />
    </div>
  );
}
