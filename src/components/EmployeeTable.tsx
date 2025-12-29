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
            <th>Salary</th>
            <th>Tax ID</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => {
            return (
              <tr key={employee.EMP_ID}>
                <td>{employee.EMP_ID}</td>
                <td>
                  <Link
                    to={`/employee/${employee.EMP_ID}`}
                    className="employee-name-link"
                  >
                    {employee.FULL_NAME}
                  </Link>
                </td>
                <td>{employee.EMAIL}</td>
                <td>
                  <span
                    className={`badge badge-dept-${employee.DEPT_ID.toLowerCase()}`}
                  >
                    {employee.DEPT_ID}
                  </span>
                </td>

                <td>
                  {/* AUTHORIZATION: Show salary only if permitted */}
                  {employee.SALARY !== null ? (
                    <span className="salary-value">
                      ${employee.SALARY.toLocaleString()}
                    </span>
                  ) : (
                    <span className="hidden-field">Hidden</span>
                  )}
                </td>
                <td>
                  {/* AUTHORIZATION: Show tax ID only if permitted */}
                  {employee.TAX_CODE !== null ? (
                    <span className="tax-id-value">{employee.TAX_CODE}</span>
                  ) : (
                    <span className="hidden-field">Hidden</span>
                  )}
                </td>
                <td>
                  <div className="action-buttons">
                    {/* View button - always shown if can view */}
                    <Link
                      to={`/employee/${employee.EMP_ID}`}
                      className="btn-icon action-view"
                      title="View details"
                    >
                      👁️
                    </Link>

                    {/* AUTHORIZATION: Edit button - only shown if user can edit */}
                    {onEdit && (
                      <button
                        onClick={() => onEdit(employee)}
                        className="btn-icon action-edit"
                        title="Edit employee"
                      >
                        ✏️
                      </button>
                    )}

                    {/* AUTHORIZATION: Delete button - only shown if user can delete */}
                    {onDelete && (
                      <button
                        onClick={() => onDelete(employee)}
                        className="btn-icon action-delete"
                        title="Delete employee"
                      >
                        🗑️
                      </button>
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
