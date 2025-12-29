/**
 * AUTHENTICATION CONTEXT
 * ======================
 * This context manages user authentication state throughout the application.
 * It provides login/logout functionality and stores the current user.
 *
 * AUTHENTICATION FLOW:
 * 1. User submits login form with email/password
 * 2. Credentials are validated against the mock API
 * 3. On success, user data with token is stored in context and localStorage
 * 4. Protected routes check this context to verify authentication
 * 5. On logout, user data is cleared from context and localStorage
 */

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
  useMemo,
} from "react";
import type { User, LoginCredentials, Employee } from "../types";
import * as api from "../api/mockApi";

/**
 * Shape of the authentication context
 */
interface AuthContextType {
  employees: Employee[];
  user: Employee | null; // Current authenticated user
  isLoading: boolean; // Loading state during auth operations
  isAuthenticated: boolean; // Quick check for auth status
  login: (
    credentials: LoginCredentials
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateUser: (updatedUser: User) => void;
  refetchEmployees: () => Promise<Employee[]>;
}

// Create the context with default values
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * AuthProvider Component
 * Wraps the application and provides authentication state to all children.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [currEmpId, setCurrEmpId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const currEmployee = useMemo(() => {
    console.log({ currEmpId, employees });
    console.log(employees.find((employee) => employee.EMP_ID === currEmpId));
    return employees.find((employee) => employee.EMP_ID === currEmpId) ?? null;
  }, [employees, currEmpId]);

  const refetchEmployees = async () => {
    const response = await api.getEmployeeList();
    setEmployees(response);

    return response;
  };

  /**
   * AUTHENTICATION: Login function
   * Validates credentials and establishes user session
   */
  const login = async (
    credentials: LoginCredentials
  ): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    try {
      // Call the mock API to authenticate
      const response = await api.login(
        credentials.employeeId,
        credentials.password
      );

      if (response) {
        // AUTHENTICATION SUCCESS: Store user data
        setEmployees(response);
        const splitId = credentials.employeeId.split("_");
        setCurrEmpId(Number(splitId[splitId.length - 1]));
        return { success: true };
      } else {
        throw new Error("Invalid credentials");
      }
    } catch (error) {
      return { success: false, error: "An unexpected error occurred" };
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * AUTHENTICATION: Logout function
   * Clears user session and stored data
   */
  const logout = async (): Promise<void> => {
    setIsLoading(true);
    try {
      await api.logout();
    } finally {
      // Clear user data regardless of API response
      setEmployees([]);
      setIsLoading(false);
    }
  };

  /**
   * Update user data (used after profile updates)
   */
  const updateUser = (updatedUser: Employee): void => {
    setEmployees((prev) =>
      prev.map((employee) =>
        employee.EMP_ID === updatedUser.EMP_ID ? updatedUser : employee
      )
    );
  };

  // Derived state for quick auth check
  const isAuthenticated = currEmployee !== null;

  return (
    <AuthContext.Provider
      value={{
        employees,
        user: currEmployee,
        isLoading,
        isAuthenticated,
        login,
        logout,
        updateUser,
        refetchEmployees,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Custom hook to access auth context
 * Throws error if used outside AuthProvider
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
