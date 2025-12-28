/**
 * TYPE DEFINITIONS
 * ================
 * This file contains all TypeScript interfaces and types used throughout the application.
 * These types ensure type safety and define the structure of our data.
 */

// Employee role types - determines base permission level
export type Role = "employee" | "manager";

// Department types - determines department-specific permissions
export type Department =
  | "HR"
  | "Accounting"
  | "Engineering"
  | "Marketing"
  | "Sales";

/**
 * Employee Interface
 * Represents an employee record with all their information.
 * Some fields may be hidden based on viewer's permissions.
 */
export interface Employee {
  id: string;
  name: string;
  dateOfBirth: string;
  email: string;
  department: Department;
  salary: number | null; // null when hidden from viewer
  taxId: string | null; // null when hidden from viewer
  role: Role;
  password?: string; // Only used for authentication, never exposed in API responses
}

/**
 * User Interface
 * Represents the currently logged-in user.
 * Extends Employee with authentication-specific fields.
 */
export interface User extends Employee {
  token: string; // JWT token for API authentication
}

/**
 * Department Interface
 * Represents a department with its manager information.
 */
export interface DepartmentInfo {
  id: string;
  name: Department;
  managerId: string;
  employeeCount: number;
}

/**
 * Permission Flags
 * Defines what actions a user can perform on a specific resource.
 * These are calculated based on the authorization rules.
 */
export interface Permissions {
  canView: boolean; // Can view basic employee info
  canViewSalary: boolean; // Can view salary information
  canViewTaxId: boolean; // Can view tax identification number
  canEdit: boolean; // Can edit employee information
  canDelete: boolean; // Can delete employee
  canCreate: boolean; // Can create new employees
}

/**
 * API Response wrapper
 * Standard response format from our mock API
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Login credentials
 */
export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * Audit Log Entry
 * For tracking HR manager's monitoring of HR department edits
 */
export interface AuditLog {
  id: string;
  action: "create" | "update" | "delete";
  targetEmployeeId: string;
  targetEmployeeName: string;
  performedBy: string;
  performedByName: string;
  timestamp: string;
  changes?: Record<string, { old: unknown; new: unknown }>;
}
