import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { usePermissions } from "@/hooks/use-auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { AuditActivityVolume } from "@/components/audit/AuditActivityVolume";
import { AuditEventDetail } from "@/components/audit/AuditEventDetail";
import { auditLogService, AuditFilters, AuditLogEntry, AuditAction } from "@/services/audit-log-service";
import { toast } from "sonner";
import { 
  ShieldX, 
  Download, 
  RefreshCw,
  Search,
  CalendarIcon,
  X,
  Loader2,
  ChevronRight,
  Home,
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const actionBadgeStyles: Record<string, string> = {
  update: 'bg-primary/20 text-primary',
  configure: 'bg-primary/20 text-primary',
  run: 'bg-primary/20 text-primary',
  create: 'bg-success/20 text-success',
  approve: 'bg-success/20 text-success',
  delete: 'bg-destructive/20 text-destructive',
  reject: 'bg-destructive/20 text-destructive',
  export: 'bg-warning/20 text-warning',
  view: 'bg-muted text-muted-foreground',
  login: 'bg-success/20 text-success',
  logout: 'bg-muted text-muted-foreground',
};

const actionLabels: Record<AuditAction, string> = {
  login: 'LOGIN',
  logout: 'LOGOUT',
  view: 'VIEW',
  create: 'CREATE_USER',
  update: 'UPDATE_RULE',
  delete: 'DELETE_SOURCE',
  approve: 'APPROVE',
  reject: 'REJECT',
  assign: 'ASSIGN',
  escalate: 'ESCALATE',
  export: 'EXPORT_DATA',
  import: 'IMPORT',
  configure: 'UPDATE_RULE',
  run: 'AUTO_RECON',
};

export default function AuditLogs() {
  const permissions = usePermissions();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<AuditFilters>({});
  const [isExporting, setIsExporting] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<'all' | 'success' | 'failure'>('all');
  const itemsPerPage = 10;

  const { 
    data: logs, 
    isLoading: logsLoading,
    refetch: refetchLogs,
  } = useQuery({
    queryKey: ['audit-logs', filters],
    queryFn: () => auditLogService.getLogs(filters),
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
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

  const clearFilters = () => {
    setFilters({});
    setStatusFilter('all');
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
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

  // Filter logs by status
  const filteredLogs = logs?.filter(log => {
    if (statusFilter === 'all') return true;
    return log.status === statusFilter;
  }) || [];

  // Pagination
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <AppLayout>
      <div className="p-6 space-y-6 animate-fade-up">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Home className="h-4 w-4" />
          <ChevronRight className="h-4 w-4" />
          <span>Compliance</span>
          <ChevronRight className="h-4 w-4" />
          <span className="text-foreground font-medium">Audit Logs</span>
        </div>

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Audit Logs & Traceability</h1>
            <p className="text-muted-foreground mt-1 max-w-2xl">
              Track all user activities, system events, and configuration changes. 
              This view is read-only and immutable for compliance purposes.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Last synced: Just now</span>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => refetchLogs()}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button 
              size="sm"
              onClick={handleExport}
              disabled={isExporting}
            >
              {isExporting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Download className="h-4 w-4 mr-2" />
              )}
              Export Report
            </Button>
          </div>
        </div>

        {/* Activity Volume Chart */}
        <AuditActivityVolume stats={stats} isLoading={statsLoading} />

        {/* Filters */}
        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center gap-4">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by ID, Resource, or Description..."
                  value={filters.search || ''}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value || undefined })}
                  className="pl-9"
                />
              </div>

              {/* User Filter */}
              <Select
                value={filters.userId || 'all'}
                onValueChange={(v) => setFilters({ ...filters, userId: v === 'all' ? undefined : v })}
              >
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="User: All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">User: All</SelectItem>
                  {users?.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-4">
              {/* Action Filter */}
              <Select
                value={filters.action?.[0] || 'all'}
                onValueChange={(v) => setFilters({ ...filters, action: v === 'all' ? undefined : [v as AuditAction] })}
              >
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Action: All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Action: All</SelectItem>
                  <SelectItem value="create">Create</SelectItem>
                  <SelectItem value="update">Update</SelectItem>
                  <SelectItem value="delete">Delete</SelectItem>
                  <SelectItem value="export">Export</SelectItem>
                  <SelectItem value="login">Login</SelectItem>
                </SelectContent>
              </Select>

              {/* Resource Filter */}
              <Select defaultValue="all">
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Resource: All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Resource: All</SelectItem>
                  <SelectItem value="rule">Matching Rule</SelectItem>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="report">Report</SelectItem>
                </SelectContent>
              </Select>

              {/* Date Range */}
              <Button variant="outline" className="gap-2">
                <CalendarIcon className="h-4 w-4" />
                Date: Last 7 Days
              </Button>

              {/* Clear Button */}
              <Button variant="ghost" size="sm" onClick={clearFilters} className="text-primary">
                <X className="h-4 w-4 mr-1" />
                Clear
              </Button>
            </div>

            {/* Active Filter Chips */}
            {statusFilter !== 'all' && (
              <div className="flex items-center gap-2">
                <Badge 
                  variant="outline" 
                  className={cn(
                    "cursor-pointer",
                    statusFilter === 'success' && "bg-success/10 text-success"
                  )}
                  onClick={() => setStatusFilter('all')}
                >
                  Status: {statusFilter === 'success' ? 'Success' : 'Failure'}
                  <X className="h-3 w-3 ml-1" />
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-xs uppercase">Timestamp</TableHead>
                  <TableHead className="text-xs uppercase">User / Actor</TableHead>
                  <TableHead className="text-xs uppercase">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logsLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    </TableRow>
                  ))
                ) : paginatedLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                      No audit logs found
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedLogs.map((log) => (
                    <TableRow 
                      key={log.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedLog(log)}
                    >
                      <TableCell className="font-mono text-sm">
                        {format(new Date(log.timestamp), 'MMM d, yyyy HH:mm:ss')}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs bg-muted">
                              {getInitials(log.userName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{log.userName}</p>
                            <p className="text-xs text-muted-foreground">{log.userEmail}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={cn(
                            "font-mono text-xs",
                            actionBadgeStyles[log.action] || 'bg-muted'
                          )}
                        >
                          • {actionLabels[log.action]}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            {/* Pagination */}
            {filteredLogs.length > 0 && (
              <div className="flex items-center justify-between px-4 py-3 border-t">
                <p className="text-sm text-muted-foreground">
                  Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, filteredLogs.length)}</span> of{' '}
                  <span className="font-medium">{filteredLogs.length.toLocaleString()}</span> results
                </p>
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious 
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                    {[1, 2, 3].map((page) => (
                      <PaginationItem key={page}>
                        <PaginationLink
                          onClick={() => setCurrentPage(page)}
                          isActive={currentPage === page}
                          className="cursor-pointer"
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                    {totalPages > 4 && (
                      <>
                        <PaginationItem>
                          <PaginationEllipsis />
                        </PaginationItem>
                        <PaginationItem>
                          <PaginationLink
                            onClick={() => setCurrentPage(totalPages)}
                            isActive={currentPage === totalPages}
                            className="cursor-pointer"
                          >
                            {totalPages}
                          </PaginationLink>
                        </PaginationItem>
                      </>
                    )}
                    <PaginationItem>
                      <PaginationNext 
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Event Detail Sidebar */}
      {selectedLog && (
        <AuditEventDetail 
          log={selectedLog} 
          onClose={() => setSelectedLog(null)} 
        />
      )}
    </AppLayout>
  );
}
