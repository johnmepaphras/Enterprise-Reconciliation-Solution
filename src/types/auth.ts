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

// Comprehensive role permission mapping
export const rolePermissions: Record<UserRole, {
  // Navigation Access
  canAccessDashboard: boolean;
  canAccessReconciliations: boolean;
  canAccessExceptions: boolean;
  canAccessApprovals: boolean;
  canAccessReports: boolean;
  canAccessConfiguration: boolean;
  canAccessAuditLogs: boolean;
  
  // Action Permissions
  canCreateReconciliation: boolean;
  canRunReconciliation: boolean;
  canManageExceptions: boolean;
  canAssignExceptions: boolean;
  canResolveExceptions: boolean;
  canApproveExceptions: boolean;
  canCloseExceptions: boolean;
  canApproveReconciliations: boolean;
  canConfigureRules: boolean;
  canManageUsers: boolean;
  canExportData: boolean;
  
  // UI Modifiers
  isReadOnly: boolean;
}> = {
  admin: {
    canAccessDashboard: true,
    canAccessReconciliations: true,
    canAccessExceptions: true,
    canAccessApprovals: true,
    canAccessReports: true,
    canAccessConfiguration: true,
    canAccessAuditLogs: true,
    canCreateReconciliation: true,
    canRunReconciliation: true,
    canManageExceptions: true,
    canAssignExceptions: true,
    canResolveExceptions: true,
    canApproveExceptions: true,
    canCloseExceptions: true,
    canApproveReconciliations: true,
    canConfigureRules: true,
    canManageUsers: true,
    canExportData: true,
    isReadOnly: false,
  },
  manager: {
    canAccessDashboard: true,
    canAccessReconciliations: true,
    canAccessExceptions: true,
    canAccessApprovals: true,
    canAccessReports: true,
    canAccessConfiguration: false,
    canAccessAuditLogs: true,
    canCreateReconciliation: true,
    canRunReconciliation: true,
    canManageExceptions: true,
    canAssignExceptions: true,
    canResolveExceptions: true,
    canApproveExceptions: true,
    canCloseExceptions: true,
    canApproveReconciliations: true,
    canConfigureRules: false,
    canManageUsers: false,
    canExportData: true,
    isReadOnly: false,
  },
  analyst: {
    canAccessDashboard: true,
    canAccessReconciliations: true,
    canAccessExceptions: true,
    canAccessApprovals: false,
    canAccessReports: true,
    canAccessConfiguration: false,
    canAccessAuditLogs: false,
    canCreateReconciliation: false,
    canRunReconciliation: true,
    canManageExceptions: true,
    canAssignExceptions: false,
    canResolveExceptions: true,
    canApproveExceptions: false,
    canCloseExceptions: false,
    canApproveReconciliations: false,
    canConfigureRules: false,
    canManageUsers: false,
    canExportData: true,
    isReadOnly: false,
  },
  viewer: {
    canAccessDashboard: true,
    canAccessReconciliations: true,
    canAccessExceptions: true,
    canAccessApprovals: false,
    canAccessReports: true,
    canAccessConfiguration: false,
    canAccessAuditLogs: false,
    canCreateReconciliation: false,
    canRunReconciliation: false,
    canManageExceptions: false,
    canAssignExceptions: false,
    canResolveExceptions: false,
    canApproveExceptions: false,
    canCloseExceptions: false,
    canApproveReconciliations: false,
    canConfigureRules: false,
    canManageUsers: false,
    canExportData: false,
    isReadOnly: true,
  },
};
