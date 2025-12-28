/**
 * MOCK DATA
 * =========
 * Sample data for testing the application.
 * This data simulates a company with multiple departments and employees.
 *
 * DEPARTMENTS:
 * - HR (Human Resources): Has special permissions to manage all employees
 * - Accounting: Has special access to salary/tax info for payroll
 * - Engineering: Regular department
 * - Marketing: Regular department
 * - Sales: Regular department
 */

import { type Employee, type Department, type AuditLog } from "../types";

/**
 * Sample employees with various roles and departments.
 * Passwords are included for mock authentication (in real app, never store plain passwords!)
 */
export const mockEmployees: Employee[] = [
  // HR Department
  {
    id: "EMP001",
    name: "Alice Johnson",
    dateOfBirth: "1985-03-15",
    email: "alice.johnson@company.com",
    department: "HR",
    salary: 75000,
    taxId: "TAX-HR-001",
    role: "manager", // HR Manager - can view/edit ALL employees and monitor HR edits
    password: "password123",
  },
  {
    id: "EMP002",
    name: "Bob Smith",
    dateOfBirth: "1990-07-22",
    email: "bob.smith@company.com",
    department: "HR",
    salary: 55000,
    taxId: "TAX-HR-002",
    role: "employee", // HR Employee - can view/edit all except HR department
    password: "password123",
  },
  {
    id: "EMP003",
    name: "Carol White",
    dateOfBirth: "1988-11-30",
    email: "carol.white@company.com",
    department: "HR",
    salary: 52000,
    taxId: "TAX-HR-003",
    role: "employee",
    password: "password123",
  },

  // Accounting Department
  {
    id: "EMP004",
    name: "David Brown",
    dateOfBirth: "1982-05-10",
    email: "david.brown@company.com",
    department: "Accounting",
    salary: 70000,
    taxId: "TAX-ACC-001",
    role: "manager", // Accounting Manager - view all dept info including salary
    password: "password123",
  },
  {
    id: "EMP005",
    name: "Eva Martinez",
    dateOfBirth: "1995-01-25",
    email: "eva.martinez@company.com",
    department: "Accounting",
    salary: 48000,
    taxId: "TAX-ACC-002",
    role: "employee", // Accounting Employee - can view salary/tax of ALL for payroll
    password: "password123",
  },
  {
    id: "EMP006",
    name: "Frank Lee",
    dateOfBirth: "1991-09-08",
    email: "frank.lee@company.com",
    department: "Accounting",
    salary: 50000,
    taxId: "TAX-ACC-003",
    role: "employee",
    password: "password123",
  },

  // Engineering Department
  {
    id: "EMP007",
    name: "Grace Kim",
    dateOfBirth: "1987-12-03",
    email: "grace.kim@company.com",
    department: "Engineering",
    salary: 95000,
    taxId: "TAX-ENG-001",
    role: "manager", // Engineering Manager
    password: "password123",
  },
  {
    id: "EMP008",
    name: "Henry Wilson",
    dateOfBirth: "1993-04-18",
    email: "henry.wilson@company.com",
    department: "Engineering",
    salary: 85000,
    taxId: "TAX-ENG-002",
    role: "employee",
    password: "password123",
  },
  {
    id: "EMP009",
    name: "Ivy Chen",
    dateOfBirth: "1996-08-12",
    email: "ivy.chen@company.com",
    department: "Engineering",
    salary: 78000,
    taxId: "TAX-ENG-003",
    role: "employee",
    password: "password123",
  },

  // Marketing Department
  {
    id: "EMP010",
    name: "Jack Taylor",
    dateOfBirth: "1984-02-28",
    email: "jack.taylor@company.com",
    department: "Marketing",
    salary: 72000,
    taxId: "TAX-MKT-001",
    role: "manager", // Marketing Manager
    password: "password123",
  },
  {
    id: "EMP011",
    name: "Karen Davis",
    dateOfBirth: "1992-06-14",
    email: "karen.davis@company.com",
    department: "Marketing",
    salary: 55000,
    taxId: "TAX-MKT-002",
    role: "employee",
    password: "password123",
  },

  // Sales Department
  {
    id: "EMP012",
    name: "Leo Garcia",
    dateOfBirth: "1986-10-20",
    email: "leo.garcia@company.com",
    department: "Sales",
    salary: 68000,
    taxId: "TAX-SAL-001",
    role: "manager", // Sales Manager
    password: "password123",
  },
  {
    id: "EMP013",
    name: "Mia Rodriguez",
    dateOfBirth: "1994-03-05",
    email: "mia.rodriguez@company.com",
    department: "Sales",
    salary: 52000,
    taxId: "TAX-SAL-002",
    role: "employee",
    password: "password123",
  },
  {
    id: "EMP014",
    name: "Nathan Clark",
    dateOfBirth: "1989-07-30",
    email: "nathan.clark@company.com",
    department: "Sales",
    salary: 54000,
    taxId: "TAX-SAL-003",
    role: "employee",
    password: "password123",
  },
];

/**
 * Department information with manager references
 */
export const mockDepartments: {
  id: string;
  name: Department;
  managerId: string;
}[] = [
  { id: "DEPT001", name: "HR", managerId: "EMP001" },
  { id: "DEPT002", name: "Accounting", managerId: "EMP004" },
  { id: "DEPT003", name: "Engineering", managerId: "EMP007" },
  { id: "DEPT004", name: "Marketing", managerId: "EMP010" },
  { id: "DEPT005", name: "Sales", managerId: "EMP012" },
];

/**
 * Audit logs for tracking HR department edits
 * This is monitored by the HR Manager
 */
export const mockAuditLogs: AuditLog[] = [
  {
    id: "LOG001",
    action: "update",
    targetEmployeeId: "EMP002",
    targetEmployeeName: "Bob Smith",
    performedBy: "EMP001",
    performedByName: "Alice Johnson",
    timestamp: "2024-01-15T10:30:00Z",
    changes: {
      salary: { old: 50000, new: 55000 },
    },
  },
];
