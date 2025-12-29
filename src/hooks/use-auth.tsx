import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { AuthContextType, AuthState, LoginCredentials, User } from "@/types/auth";
import { authService } from "@/services/auth-service";

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(initialState);

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const user = await authService.getSession();
        setState({
          user,
          isAuthenticated: !!user,
          isLoading: false,
          error: null,
        });
      } catch {
        setState({
          ...initialState,
          isLoading: false,
        });
      }
    };

    checkSession();
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const user = await authService.login(credentials);
      setState({
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed";
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: message,
      }));
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  }, []);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

// Hook for checking specific permissions based on role
export function usePermissions() {
  const { user } = useAuth();
  const role = user?.role || "viewer";
  
  return {
    // Navigation Access
    canAccessDashboard: true,
    canAccessReconciliations: true,
    canAccessExceptions: true,
    canAccessApprovals: role === "admin" || role === "manager",
    canAccessReports: true,
    canAccessConfiguration: role === "admin",
    canAccessAuditLogs: role === "admin" || role === "manager",
    canAccessTemplates: role === "admin",
    
    // Action Permissions
    canCreateReconciliation: role === "admin" || role === "manager",
    canRunReconciliation: role !== "viewer",
    canManageExceptions: role !== "viewer",
    canAssignExceptions: role === "admin" || role === "manager",
    canResolveExceptions: role !== "viewer",
    canApproveExceptions: role === "admin" || role === "manager",
    canCloseExceptions: role === "admin" || role === "manager",
    canApproveReconciliations: role === "admin" || role === "manager",
    canConfigureRules: role === "admin",
    canManageUsers: role === "admin",
    canExportData: role !== "viewer",
    
    // Role checks
    isAdmin: role === "admin",
    isManager: role === "manager",
    isAnalyst: role === "analyst",
    isViewer: role === "viewer",
    isReadOnly: role === "viewer",
    
    // Current role
    role,
  };
}
