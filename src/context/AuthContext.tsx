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
  useEffect,
  type ReactNode,
} from "react";
import type { User, LoginCredentials } from "../types";
import * as api from "../api/mockApi";

/**
 * Shape of the authentication context
 */
interface AuthContextType {
  user: User | null; // Current authenticated user
  isLoading: boolean; // Loading state during auth operations
  isAuthenticated: boolean; // Quick check for auth status
  login: (
    credentials: LoginCredentials
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateUser: (updatedUser: User) => void;
}

// Create the context with default values
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Key for localStorage
const USER_STORAGE_KEY = "employee_management_user";

/**
 * AuthProvider Component
 * Wraps the application and provides authentication state to all children.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * AUTHENTICATION: Check for existing session on app load
   * Looks for stored user data in localStorage to maintain session
   */
  useEffect(() => {
    const storedUser = localStorage.getItem(USER_STORAGE_KEY);
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser) as User;
        // In a real app, you would validate the token with the backend here
        setUser(parsedUser);
      } catch (error) {
        // Invalid stored data, clear it
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    }
    setIsLoading(false);
  }, []);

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
      const response = await api.login(credentials);

      if (response.success && response.data) {
        // AUTHENTICATION SUCCESS: Store user data
        setUser(response.data);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.data));
        return { success: true };
      } else {
        // AUTHENTICATION FAILED: Return error
        return { success: false, error: response.error };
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
      setUser(null);
      localStorage.removeItem(USER_STORAGE_KEY);
      setIsLoading(false);
    }
  };

  /**
   * Update user data (used after profile updates)
   */
  const updateUser = (updatedUser: User): void => {
    setUser(updatedUser);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
  };

  // Derived state for quick auth check
  const isAuthenticated = user !== null;

  return (
    <AuthContext.Provider
      value={{ user, isLoading, isAuthenticated, login, logout, updateUser }}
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
