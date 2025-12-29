import { ReactNode } from "react";
import { usePermissions } from "@/hooks/use-auth";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ShieldX } from "lucide-react";

type PermissionKey = keyof ReturnType<typeof usePermissions>;

interface RequirePermissionProps {
  permission: PermissionKey | PermissionKey[];
  children: ReactNode;
  fallback?: ReactNode;
  showAccessDenied?: boolean;
}

/**
 * Wrapper component that conditionally renders children based on user permissions.
 * 
 * @param permission - Single permission key or array of permission keys (any match = allowed)
 * @param children - Content to render if permission check passes
 * @param fallback - Optional content to render if permission check fails
 * @param showAccessDenied - If true, shows an access denied message instead of nothing
 */
export function RequirePermission({
  permission,
  children,
  fallback = null,
  showAccessDenied = false,
}: RequirePermissionProps) {
  const permissions = usePermissions();
  
  const hasPermission = Array.isArray(permission)
    ? permission.some((p) => permissions[p])
    : permissions[permission];

  if (hasPermission) {
    return <>{children}</>;
  }

  if (showAccessDenied) {
    return (
      <Alert variant="destructive" className="max-w-md">
        <ShieldX className="h-4 w-4" />
        <AlertDescription>
          You don't have permission to access this feature. Contact your administrator for access.
        </AlertDescription>
      </Alert>
    );
  }

  return <>{fallback}</>;
}

/**
 * Hook to check if current user has specific permission(s)
 */
export function useHasPermission(permission: PermissionKey | PermissionKey[]): boolean {
  const permissions = usePermissions();
  
  return Array.isArray(permission)
    ? permission.some((p) => Boolean(permissions[p]))
    : Boolean(permissions[permission]);
}

/**
 * Higher-order component for permission-based rendering
 */
export function withPermission<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  permission: PermissionKey | PermissionKey[]
) {
  return function WithPermissionComponent(props: P) {
    return (
      <RequirePermission permission={permission}>
        <WrappedComponent {...props} />
      </RequirePermission>
    );
  };
}
