/**
 * MOCK API SERVICE
 * =================
 * This file simulates a backend API for the Employee Management System.
 * It includes authentication, authorization checks, and CRUD operations.
 *
 * IMPORTANT: In a real application, replace these functions with actual API calls.
 * The authorization checks here simulate what the backend would do.
 *
 * API ENDPOINTS SIMULATED:
 * - POST /auth/login - Authenticate user
 * - GET /employees - Get list of employees (filtered by permissions)
 * - GET /employees/:id - Get single employee
 * - POST /employees - Create new employee
 * - PUT /employees/:id - Update employee
 * - DELETE /employees/:id - Delete employee
 * - GET /departments - Get list of departments
 * - GET /audit-logs - Get audit logs (HR Manager only)
 */

import type {
  Employee,
  User,
  DepartmentInfo,
  ApiResponse,
  LoginCredentials,
  AuditLog,
} from "../types";
import {
  mockEmployees,
  mockDepartments,
  mockAuditLogs,
} from "../data/mockData";
import {
  getPermissions,
  filterEmployeeData,
  getViewableDepartments,
  canAccessAuditLogs,
  getCreatePermission,
  isHRManager,
} from "../utils/permissions";

// Simulate API delay for realistic behavior
const API_DELAY = 300;

// In-memory storage (simulates database)
let employees = [...mockEmployees];
let auditLogs = [...mockAuditLogs];

/**
 * Helper function to simulate API delay
 */
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Generate a simple token (in real app, use JWT)
 */
const generateToken = (userId: string): string => {
  return `mock-token-${userId}-${Date.now()}`;
};

/**
 * AUTHENTICATION: Login
 * =====================
 * Validates user credentials and returns user data with auth token.
 * This is where AUTHENTICATION occurs - verifying the user's identity.
 */
export async function login(
  credentials: LoginCredentials
): Promise<ApiResponse<User>> {
  await delay(API_DELAY);

  // AUTHENTICATION CHECK: Verify email and password match
  const employee = employees.find(
    (emp) =>
      emp.email === credentials.email && emp.password === credentials.password
  );

  if (!employee) {
    return {
      success: false,
      error: "Invalid email or password",
    };
  }

  // Create user object with auth token
  const user: User = {
    id: employee.id,
    name: employee.name,
    dateOfBirth: employee.dateOfBirth,
    email: employee.email,
    department: employee.department,
    salary: employee.salary,
    taxId: employee.taxId,
    role: employee.role,
    token: generateToken(employee.id),
  };

  return {
    success: true,
    data: user,
    message: "Login successful",
  };
}

/**
 * Logout - Invalidate token
 */
export async function logout(): Promise<ApiResponse<null>> {
  await delay(API_DELAY);
  return {
    success: true,
    message: "Logged out successfully",
  };
}

/**
 * GET EMPLOYEES
 * =============
 * Returns list of employees the current user is authorized to view.
 * AUTHORIZATION occurs here - filtering data based on user permissions.
 */
export async function getEmployees(
  user: User
): Promise<ApiResponse<Employee[]>> {
  await delay(API_DELAY);

  // AUTHORIZATION: Determine which departments user can view
  const viewableDepartments = getViewableDepartments(user);

  // AUTHORIZATION: Filter employees based on viewable departments
  let visibleEmployees = employees;
  if (viewableDepartments !== "all") {
    visibleEmployees = employees.filter((emp) =>
      viewableDepartments.includes(emp.department)
    );
  }

  // AUTHORIZATION: Apply field-level permissions (hide salary/taxId if not authorized)
  const filteredEmployees = visibleEmployees.map((emp) => {
    const permissions = getPermissions(user, emp);
    return filterEmployeeData(emp, permissions);
  });

  return {
    success: true,
    data: filteredEmployees,
  };
}

/**
 * GET SINGLE EMPLOYEE
 * ===================
 * Returns a single employee with permission-filtered data.
 */
export async function getEmployee(
  user: User,
  employeeId: string
): Promise<ApiResponse<Employee>> {
  await delay(API_DELAY);

  const employee = employees.find((emp) => emp.id === employeeId);

  if (!employee) {
    return {
      success: false,
      error: "Employee not found",
    };
  }

  // AUTHORIZATION: Check if user can view this employee
  const permissions = getPermissions(user, employee);

  if (!permissions.canView) {
    return {
      success: false,
      error: "You do not have permission to view this employee",
    };
  }

  // AUTHORIZATION: Filter fields based on permissions
  const filteredEmployee = filterEmployeeData(employee, permissions);

  return {
    success: true,
    data: filteredEmployee,
  };
}

/**
 * CREATE EMPLOYEE
 * ===============
 * Creates a new employee. Only HR department can create employees.
 */
export async function createEmployee(
  user: User,
  employeeData: Omit<Employee, "id">
): Promise<ApiResponse<Employee>> {
  await delay(API_DELAY);

  // AUTHORIZATION: Check if user can create employees
  if (!getCreatePermission(user)) {
    return {
      success: false,
      error: "You do not have permission to create employees",
    };
  }

  // Generate new employee ID
  const newId = `EMP${String(employees.length + 1).padStart(3, "0")}`;

  const newEmployee: Employee = {
    ...employeeData,
    id: newId,
  };

  // Add to database
  employees.push(newEmployee);

  // Log the action for HR Manager monitoring
  addAuditLog("create", newEmployee, user);

  return {
    success: true,
    data: filterEmployeeData(newEmployee, getPermissions(user, newEmployee)),
    message: "Employee created successfully",
  };
}

/**
 * UPDATE EMPLOYEE
 * ===============
 * Updates an employee's information. Authorization checked per field.
 */
export async function updateEmployee(
  user: User,
  employeeId: string,
  updates: Partial<Employee>
): Promise<ApiResponse<Employee>> {
  await delay(API_DELAY);

  const employeeIndex = employees.findIndex((emp) => emp.id === employeeId);

  if (employeeIndex === -1) {
    return {
      success: false,
      error: "Employee not found",
    };
  }

  const employee = employees[employeeIndex];

  // AUTHORIZATION: Check if user can edit this employee
  const permissions = getPermissions(user, employee);

  if (!permissions.canEdit) {
    return {
      success: false,
      error: "You do not have permission to edit this employee",
    };
  }

  // Track changes for audit log
  const changes: Record<string, { old: unknown; new: unknown }> = {};

  // Apply updates
  const updatedEmployee = { ...employee };

  for (const [key, value] of Object.entries(updates)) {
    if (key !== "id" && key !== "password") {
      // Don't allow changing ID or password directly
      const oldValue = updatedEmployee[key as keyof Employee];
      if (oldValue !== value) {
        changes[key] = { old: oldValue, new: value };
        (updatedEmployee as Record<string, unknown>)[key] = value;
      }
    }
  }

  employees[employeeIndex] = updatedEmployee;

  // AUDIT: Log the edit for HR Manager monitoring (especially for HR dept edits)
  if (Object.keys(changes).length > 0) {
    addAuditLog("update", updatedEmployee, user, changes);
  }

  return {
    success: true,
    data: filterEmployeeData(updatedEmployee, permissions),
    message: "Employee updated successfully",
  };
}

/**
 * DELETE EMPLOYEE
 * ===============
 * Deletes an employee from the system.
 */
export async function deleteEmployee(
  user: User,
  employeeId: string
): Promise<ApiResponse<null>> {
  await delay(API_DELAY);

  const employeeIndex = employees.findIndex((emp) => emp.id === employeeId);

  if (employeeIndex === -1) {
    return {
      success: false,
      error: "Employee not found",
    };
  }

  const employee = employees[employeeIndex];

  // AUTHORIZATION: Check if user can delete this employee
  const permissions = getPermissions(user, employee);

  if (!permissions.canDelete) {
    return {
      success: false,
      error: "You do not have permission to delete this employee",
    };
  }

  // AUDIT: Log the deletion
  addAuditLog("delete", employee, user);

  // Remove from database
  employees.splice(employeeIndex, 1);

  return {
    success: true,
    message: "Employee deleted successfully",
  };
}

/**
 * GET DEPARTMENTS
 * ===============
 * Returns list of departments with employee counts.
 */
export async function getDepartments(): Promise<ApiResponse<DepartmentInfo[]>> {
  await delay(API_DELAY);

  const departments: DepartmentInfo[] = mockDepartments.map((dept) => ({
    id: dept.id,
    name: dept.name,
    managerId: dept.managerId,
    employeeCount: employees.filter((emp) => emp.department === dept.name)
      .length,
  }));

  return {
    success: true,
    data: departments,
  };
}

/**
 * GET AUDIT LOGS
 * ==============
 * Returns audit logs for HR Manager to monitor HR department edits.
 * Only accessible by HR Manager.
 */
export async function getAuditLogs(
  user: User
): Promise<ApiResponse<AuditLog[]>> {
  await delay(API_DELAY);

  // AUTHORIZATION: Only HR Manager can access audit logs
  if (!canAccessAuditLogs(user)) {
    return {
      success: false,
      error: "You do not have permission to view audit logs",
    };
  }

  // Filter to show only HR department related edits for monitoring
  const hrAuditLogs = auditLogs.filter((log) => {
    const targetEmployee = employees.find(
      (emp) => emp.id === log.targetEmployeeId
    );
    return targetEmployee?.department === "HR" || !targetEmployee; // Show deleted HR employees too
  });

  return {
    success: true,
    data: hrAuditLogs,
  };
}

/**
 * Helper function to add audit log entry
 */
function addAuditLog(
  action: "create" | "update" | "delete",
  employee: Employee,
  performedBy: User,
  changes?: Record<string, { old: unknown; new: unknown }>
): void {
  // Only log if action is on HR department employee (for HR Manager monitoring)
  // or if performer is HR (for tracking all HR actions)
  if (employee.department === "HR" || performedBy.department === "HR") {
    const logEntry: AuditLog = {
      id: `LOG${String(auditLogs.length + 1).padStart(3, "0")}`,
      action,
      targetEmployeeId: employee.id,
      targetEmployeeName: employee.name,
      performedBy: performedBy.id,
      performedByName: performedBy.name,
      timestamp: new Date().toISOString(),
      changes,
    };
    auditLogs.push(logEntry);
  }
}

/**
 * GET EMPLOYEE PERMISSIONS
 * ========================
 * Returns the permissions the current user has for a specific employee.
 * Useful for the frontend to determine what UI elements to show.
 */
export async function getEmployeePermissions(
  user: User,
  employeeId: string
): Promise<
  ApiResponse<{
    employee: Employee;
    permissions: ReturnType<typeof getPermissions>;
  }>
> {
  await delay(API_DELAY);

  const employee = employees.find((emp) => emp.id === employeeId);

  if (!employee) {
    return {
      success: false,
      error: "Employee not found",
    };
  }

  const permissions = getPermissions(user, employee);

  if (!permissions.canView) {
    return {
      success: false,
      error: "You do not have permission to view this employee",
    };
  }

  return {
    success: true,
    data: {
      employee: filterEmployeeData(employee, permissions),
      permissions,
    },
  };
}

/**
 * UPDATE CURRENT USER
 * ===================
 * Allows user to update their own information.
 * Limited fields can be updated by the user themselves.
 */
export async function updateCurrentUser(
  user: User,
  updates: Pick<Employee, "email">
): Promise<ApiResponse<User>> {
  await delay(API_DELAY);

  const employeeIndex = employees.findIndex((emp) => emp.id === user.id);

  if (employeeIndex === -1) {
    return {
      success: false,
      error: "User not found",
    };
  }

  // Users can only update limited fields about themselves
  // In this case, only email can be updated
  const updatedEmployee = {
    ...employees[employeeIndex],
    email: updates.email,
  };

  employees[employeeIndex] = updatedEmployee;

  const updatedUser: User = {
    ...user,
    email: updates.email,
  };

  return {
    success: true,
    data: updatedUser,
    message: "Profile updated successfully",
  };
}

/**
 * Reset mock data (for testing purposes)
 */
export function resetMockData(): void {
  employees = [...mockEmployees];
  auditLogs = [...mockAuditLogs];
}
