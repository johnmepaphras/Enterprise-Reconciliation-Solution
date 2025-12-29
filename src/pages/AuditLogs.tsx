import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { usePermissions } from "@/hooks/use-auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AuditLogFilters } from "@/components/audit/AuditLogFilters";
import { AuditLogTimeline } from "@/components/audit/AuditLogTimeline";
import { auditLogService, AuditFilters } from "@/services/audit-log-service";
import { toast } from "sonner";
import { 
  ShieldX, 
  ClipboardList, 
  Download, 
  RefreshCw,
  Activity,
  Users,
  Calendar,
  AlertTriangle,
  Shield,
  Loader2,
} from "lucide-react";

export default function AuditLogs() {
  const permissions = usePermissions();
  const [filters, setFilters] = useState<AuditFilters>({});
  const [isExporting, setIsExporting] = useState(false);

  const { 
    data: logs, 
    isLoading: logsLoading,
    refetch: refetchLogs,
  } = useQuery({
    queryKey: ['audit-logs', filters],
    queryFn: () => auditLogService.getLogs(filters),
  });

  const { data: stats } = useQuery({
    queryKey: ['audit-stats'],
    queryFn: () => auditLogService.getStats(),
  });

  const { data: users } = useQuery({
    queryKey: ['audit-users'],
    queryFn: () => auditLogService.getUsers(),
  });

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const result = await auditLogService.exportLogs(filters);
      if (result.success) {
        toast.success(result.message);
      }
    } finally {
      setIsExporting(false);
    }
  };

  if (!permissions.canAccessAuditLogs) {
    return (
      <AppLayout>
        <div className="p-6 space-y-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Audit Logs</h1>
            <p className="text-muted-foreground mt-1">
              View system activity and user action history.
            </p>
          </div>

          <Alert variant="destructive" className="max-w-lg">
            <ShieldX className="h-4 w-4" />
            <AlertTitle>Access Restricted</AlertTitle>
            <AlertDescription>
              You don't have permission to access Audit Logs. 
              This feature is available to Admin and Manager roles only.
            </AlertDescription>
          </Alert>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-6 space-y-6 animate-fade-up">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-semibold tracking-tight">Audit Logs</h1>
              <Badge variant="outline" className="bg-success/10 text-success border-success/30">
                <Shield className="h-3 w-3 mr-1" />
                Compliance
              </Badge>
            </div>
            <p className="text-muted-foreground mt-1">
              Immutable record of all system activities for compliance and security review.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => refetchLogs()}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleExport}
              disabled={isExporting}
            >
              {isExporting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Download className="h-4 w-4 mr-2" />
              )}
              Export
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-2">
                  <Activity className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats?.totalEvents.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Total Events</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-success/10 p-2">
                  <Calendar className="h-4 w-4 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats?.todayEvents}</p>
                  <p className="text-xs text-muted-foreground">Today</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-accent/10 p-2">
                  <Users className="h-4 w-4 text-accent-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats?.uniqueUsers}</p>
                  <p className="text-xs text-muted-foreground">Active Users</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-destructive/10 p-2">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats?.failedAttempts}</p>
                  <p className="text-xs text-muted-foreground">Failed Actions</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Filter Logs</CardTitle>
            <CardDescription>
              Filter by date range, user, action type, or search for specific events.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AuditLogFilters
              filters={filters}
              onFiltersChange={setFilters}
              users={users || []}
              isLoading={logsLoading}
            />
          </CardContent>
        </Card>

        {/* Results summary */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium text-foreground">{logs?.length || 0}</span> audit log entries
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Shield className="h-3 w-3" />
            Read-only compliance view
          </div>
        </div>

        {/* Timeline */}
        <AuditLogTimeline
          logs={logs || []}
          isLoading={logsLoading}
        />
      </div>
    </AppLayout>
  );
}
