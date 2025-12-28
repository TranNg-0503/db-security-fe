/**
 * EMPLOYEE TABLE COMPONENT
 * ========================
 * Displays a table of employees with action buttons.
 * Actions are shown/hidden based on user permissions.
 */

import { Link } from "react-router-dom";
import type { Employee, Permissions } from "../types";
import { useAuth } from "../context/AuthContext";
import { getPermissions } from "../utils/permissions";
import "./EmployeeTable.css";

interface EmployeeTableProps {
  employees: Employee[];
  onEdit?: (employee: Employee) => void;
  onDelete?: (employee: Employee) => void;
  isLoading?: boolean;
}

export function EmployeeTable({
  employees,
  onEdit,
  onDelete,
  isLoading = false,
}: EmployeeTableProps) {
  const { user } = useAuth();

  if (isLoading) {
    return (
      <div className="table-loading">
        <div className="spinner"></div>
        <p>Loading employees...</p>
      </div>
    );
  }

  if (employees.length === 0) {
    return (
      <div className="table-empty">
        <p>No employees found</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table className="employee-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Department</th>
            <th>Role</th>
            <th>Salary</th>
            <th>Tax ID</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => {
            /**
             * AUTHORIZATION: Calculate permissions for each employee
             * This determines what actions the current user can perform
             */
            const permissions: Permissions | null = user
              ? getPermissions(user, employee)
              : null;

            return (
              <tr key={employee.id}>
                <td>{employee.id}</td>
                <td>
                  <Link
                    to={`/employee/${employee.id}`}
                    className="employee-name-link"
                  >
                    {employee.name}
                  </Link>
                </td>
                <td>{employee.email}</td>
                <td>
                  <span
                    className={`badge badge-dept-${employee.department.toLowerCase()}`}
                  >
                    {employee.department}
                  </span>
                </td>
                <td>
                  <span
                    className={`badge ${
                      employee.role === "manager"
                        ? "badge-warning"
                        : "badge-primary"
                    }`}
                  >
                    {employee.role === "manager" ? "👔 Manager" : "👤 Employee"}
                  </span>
                </td>
                <td>
                  {/* AUTHORIZATION: Show salary only if permitted */}
                  {employee.salary !== null ? (
                    <span className="salary-value">
                      ${employee.salary.toLocaleString()}
                    </span>
                  ) : (
                    <span className="hidden-field">Hidden</span>
                  )}
                </td>
                <td>
                  {/* AUTHORIZATION: Show tax ID only if permitted */}
                  {employee.taxId !== null ? (
                    <span className="tax-id-value">{employee.taxId}</span>
                  ) : (
                    <span className="hidden-field">Hidden</span>
                  )}
                </td>
                <td>
                  <div className="action-buttons">
                    {/* View button - always shown if can view */}
                    <Link
                      to={`/employee/${employee.id}`}
                      className="btn-icon action-view"
                      title="View details"
                    >
                      👁️
                    </Link>

                    {/* AUTHORIZATION: Edit button - only shown if user can edit */}
                    {permissions?.canEdit && onEdit && (
                      <button
                        onClick={() => onEdit(employee)}
                        className="btn-icon action-edit"
                        title="Edit employee"
                      >
                        ✏️
                      </button>
                    )}

                    {/* AUTHORIZATION: Delete button - only shown if user can delete */}
                    {permissions?.canDelete && onDelete && (
                      <button
                        onClick={() => onDelete(employee)}
                        className="btn-icon action-delete"
                        title="Delete employee"
                      >
                        🗑️
                      </button>
                    )}

                    {/* Show lock icon if user cannot edit */}
                    {!permissions?.canEdit && (
                      <span className="no-edit-icon" title="No edit permission">
                        🔒
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
