import type { Employee } from "../types";
import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "http://localhost:3000",
});

// Add axios interceptor to attach "username" and "password" to headers for all requests

axiosInstance.interceptors.request.use((config) => {
  // For demonstration, fetch credentials from localStorage (or use mocks if needed)
  // In real app, you would have proper state management/auth flow here
  const username = localStorage.getItem("username") || "";
  const password = localStorage.getItem("password") || "";
  if (config && config.headers) {
    config.headers["username"] = username;
    config.headers["password"] = password;
  }

  return config;
});

export const DEPARTMENT_IDS = {
  HR: "HR",
  ACCT: "ACCT",
  IT: "IT",
};

export const getEmployeeList = async () => {
  const result = await axiosInstance.get<Omit<Employee, "oracle_password">[]>(
    "/api/employees"
  );
  return result.data;
};

export type CreateEmployeeRequest = {
  emp_id: string;
  full_name: string;
  dob: string;
  email: string;
  dept: string;
  salary: number;
  tax_code: string;
  oracle_password: string; // Only used for authentication, never exposed in API responses
};

export const createEmployee = async (employee: CreateEmployeeRequest) => {
  const result = await axiosInstance.post("/api/employees/create", employee);
  return result.data;
};

export const deleteEmployee = async (emp_id: string) => {
  const result = await axiosInstance.delete(`/api/employees/${emp_id}`);
  return result.data;
};

export const updateEmployee = async (
  employeeId: number,
  employee: Partial<Omit<CreateEmployeeRequest, "oracle_password">>
) => {
  const result = await axiosInstance.put(
    `/api/employees/${employeeId}`,
    employee
  );
  return result.data;
};

export const login = async (username: string, password: string) => {
  localStorage.setItem("username", username);
  localStorage.setItem("password", password);

  const result = await getEmployeeList();
  return result;
};

export const logout = async () => {
  localStorage.removeItem("username");
  localStorage.removeItem("password");
  return true;
};
