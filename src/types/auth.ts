// Authentication Types for Ixigo IQ

export type UserRole = "admin" | "manager" | "analyst" | "viewer";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  department?: string;
  lastLoginAt?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

// Role permission mapping
export const rolePermissions: Record<UserRole, {
  canManageReconciliations: boolean;
  canApprove: boolean;
  canConfigureRules: boolean;
  canViewAuditLogs: boolean;
  canExport: boolean;
}> = {
  admin: {
    canManageReconciliations: true,
    canApprove: true,
    canConfigureRules: true,
    canViewAuditLogs: true,
    canExport: true,
  },
  manager: {
    canManageReconciliations: true,
    canApprove: true,
    canConfigureRules: false,
    canViewAuditLogs: true,
    canExport: true,
  },
  analyst: {
    canManageReconciliations: true,
    canApprove: false,
    canConfigureRules: false,
    canViewAuditLogs: false,
    canExport: true,
  },
  viewer: {
    canManageReconciliations: false,
    canApprove: false,
    canConfigureRules: false,
    canViewAuditLogs: false,
    canExport: false,
  },
};
