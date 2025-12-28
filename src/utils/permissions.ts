/**
 * PERMISSION UTILITIES
 * ====================
 * This file implements the authorization logic based on the company policies.
 *
 * AUTHORIZATION RULES SUMMARY:
 *
 * 1. REGULAR DEPARTMENT EMPLOYEES:
 *    - Can VIEW employees in SAME department (excluding salary)
 *    - Cannot EDIT any data (including their own)
 *
 * 2. DEPARTMENT MANAGERS:
 *    - Can VIEW ALL info of employees in their department (including salary)
 *    - Cannot EDIT any data
 *
 * 3. HR EMPLOYEES:
 *    - Can VIEW and EDIT all employees EXCEPT those in HR department
 *    - For HR department employees, they follow rule #1 (view only, no salary)
 *
 * 4. HR MANAGER:
 *    - Can VIEW and EDIT ALL employees (including HR department)
 *    - Can monitor editing of HR department employees (audit logs)
 *
 * 5. ACCOUNTING EMPLOYEES:
 *    - Follow rule #1 for general viewing
 *    - ADDITIONALLY can view: employee ID, salary, and tax ID of ALL employees (for payroll)
 */

import type { Employee, User, Permissions, Department } from "../types";

/**
 * Check if user belongs to HR department
 * HR has special elevated permissions for managing employees
 */
export function isHRDepartment(user: User): boolean {
  return user.department === "HR";
}

/**
 * Check if user is the HR Manager
 * HR Manager has the highest permission level
 */
export function isHRManager(user: User): boolean {
  return user.department === "HR" && user.role === "manager";
}

/**
 * Check if user is an HR employee (not manager)
 */
export function isHREmployee(user: User): boolean {
  return user.department === "HR" && user.role === "employee";
}

/**
 * Check if user belongs to Accounting department
 * Accounting has special view permissions for payroll data
 */
export function isAccountingDepartment(user: User): boolean {
  return user.department === "Accounting";
}

/**
 * Check if user is a department manager
 */
export function isManager(user: User): boolean {
  return user.role === "manager";
}

/**
 * Check if user is in the same department as the target employee
 */
export function isSameDepartment(
  user: User,
  targetDepartment: Department
): boolean {
  return user.department === targetDepartment;
}

/**
 * MAIN AUTHORIZATION FUNCTION
 * ===========================
 * Calculates the permissions a user has for a specific employee.
 * This is the core authorization logic implementing all company policies.
 *
 * @param user - The current logged-in user
 * @param targetEmployee - The employee being accessed
 * @returns Permissions object indicating what actions are allowed
 */
export function getPermissions(
  user: User,
  targetEmployee: Employee
): Permissions {
  // Default permissions - no access
  const permissions: Permissions = {
    canView: false,
    canViewSalary: false,
    canViewTaxId: false,
    canEdit: false,
    canDelete: false,
    canCreate: false,
  };

  // AUTHORIZATION CHECK: HR Manager - highest privilege level
  // HR Manager can view and edit ALL employees including HR department
  if (isHRManager(user)) {
    permissions.canView = true;
    permissions.canViewSalary = true;
    permissions.canViewTaxId = true;
    permissions.canEdit = true;
    permissions.canDelete = true;
    permissions.canCreate = true;
    return permissions;
  }

  // AUTHORIZATION CHECK: HR Employee (non-manager)
  // Can view and edit all employees EXCEPT those in HR department
  if (isHREmployee(user)) {
    if (targetEmployee.department === "HR") {
      // For HR department employees, follow regular employee rules
      // Can only view (no salary), cannot edit
      permissions.canView = true;
      permissions.canViewSalary = false; // Cannot see salary even for same department
      permissions.canViewTaxId = false;
      permissions.canEdit = false;
      permissions.canDelete = false;
      permissions.canCreate = false;
    } else {
      // For non-HR employees, full access to view and edit
      permissions.canView = true;
      permissions.canViewSalary = true;
      permissions.canViewTaxId = true;
      permissions.canEdit = true;
      permissions.canDelete = true;
      permissions.canCreate = true;
    }
    return permissions;
  }

  // AUTHORIZATION CHECK: Accounting Department
  // Special case: Can view employee ID, salary, and tax ID of ALL employees for payroll
  if (isAccountingDepartment(user)) {
    // Always can view basic info and payroll-related fields for ALL employees
    permissions.canView = true; // Can view ID of all
    permissions.canViewSalary = true; // Can view salary of all for payroll
    permissions.canViewTaxId = true; // Can view tax ID of all for payroll

    // For editing and other info - follow same department rules
    if (isSameDepartment(user, targetEmployee.department)) {
      // Same department - managers see all, employees don't edit
      if (isManager(user)) {
        // Accounting Manager - view all info, no edit
        permissions.canEdit = false;
      } else {
        // Accounting Employee - view only, no edit
        permissions.canEdit = false;
      }
    } else {
      // Different department - only payroll access (already granted above)
      permissions.canEdit = false;
    }
    permissions.canDelete = false;
    permissions.canCreate = false;
    return permissions;
  }

  // AUTHORIZATION CHECK: Department Manager (non-HR, non-Accounting)
  // Can view all info (including salary) of employees in their department
  // Cannot edit any data
  if (isManager(user)) {
    if (isSameDepartment(user, targetEmployee.department)) {
      permissions.canView = true;
      permissions.canViewSalary = true; // Managers can see salary in their dept
      permissions.canViewTaxId = true;
      permissions.canEdit = false; // Cannot edit
      permissions.canDelete = false;
      permissions.canCreate = false;
    } else {
      // Cannot access employees from other departments
      permissions.canView = false;
      permissions.canViewSalary = false;
      permissions.canViewTaxId = false;
      permissions.canEdit = false;
      permissions.canDelete = false;
      permissions.canCreate = false;
    }
    return permissions;
  }

  // AUTHORIZATION CHECK: Regular Employee (non-manager, non-HR, non-Accounting)
  // Can only view employees in same department (excluding salary)
  // Cannot edit any information
  if (isSameDepartment(user, targetEmployee.department)) {
    permissions.canView = true;
    permissions.canViewSalary = false; // Cannot see salary
    permissions.canViewTaxId = false; // Cannot see tax ID
    permissions.canEdit = false;
    permissions.canDelete = false;
    permissions.canCreate = false;
  }

  return permissions;
}

/**
 * Get global permissions for creating new employees
 * Only HR employees and HR manager can create new employees
 */
export function getCreatePermission(user: User): boolean {
  return isHRDepartment(user);
}

/**
 * Check if user can access audit logs
 * Only HR Manager can monitor HR department edits
 */
export function canAccessAuditLogs(user: User): boolean {
  return isHRManager(user);
}

/**
 * Filter employee data based on permissions
 * Hides salary and taxId if user doesn't have permission to view them
 */
export function filterEmployeeData(
  employee: Employee,
  permissions: Permissions
): Employee {
  return {
    ...employee,
    salary: permissions.canViewSalary ? employee.salary : null,
    taxId: permissions.canViewTaxId ? employee.taxId : null,
    password: undefined, // Never expose password
  };
}

/**
 * Get the departments that a user can view employees from
 * Used for filtering the employee list on the homepage
 */
export function getViewableDepartments(user: User): Department[] | "all" {
  // HR Manager and HR Employee can view all departments
  if (isHRDepartment(user)) {
    return "all";
  }

  // Accounting can view payroll info from all departments
  if (isAccountingDepartment(user)) {
    return "all";
  }

  // Other employees can only view their own department
  return [user.department];
}
