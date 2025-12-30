import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { usePermissions } from "@/hooks/use-auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AuditEventDetail } from "@/components/audit/AuditEventDetail";
import { auditLogService, AuditFilters, AuditLogEntry, AuditAction, AuditCategory } from "@/services/audit-log-service";
import { toast } from "sonner";
import { 
  ShieldX, 
  Download, 
  RefreshCw,
  Search,
  CalendarIcon,
  Loader2,
  Eye,
  Play,
  LogOut,
  LogIn,
  ArrowUpRight,
  Plus,
  Activity,
  CalendarDays,
  Users,
  AlertTriangle,
  Shield,
} from "lucide-react";
import { format, formatDistanceToNow, isToday, isYesterday, startOfDay } from "date-fns";
import { cn } from "@/lib/utils";

// Icon mapping for different actions
const actionIcons: Record<AuditAction, React.ElementType> = {
  view: Eye,
  run: Play,
  logout: LogOut,
  login: LogIn,
  escalate: ArrowUpRight,
  create: Plus,
  update: Activity,
  delete: AlertTriangle,
  approve: Activity,
  reject: AlertTriangle,
  assign: Activity,
  export: Download,
  import: Activity,
  configure: Activity,
};

// Category badge styles
const categoryStyles: Record<AuditCategory, { label: string; className: string }> = {
  authentication: { label: 'Auth', className: 'bg-muted text-muted-foreground' },
  reconciliation: { label: 'Recon', className: 'bg-secondary text-secondary-foreground' },
  exception: { label: 'Exception', className: 'bg-warning/20 text-warning border-warning/30' },
  approval: { label: 'Approval', className: 'bg-primary/20 text-primary' },
  configuration: { label: 'Config', className: 'bg-muted text-muted-foreground' },
  report: { label: 'Report', className: 'bg-muted text-muted-foreground' },
  user_management: { label: 'Users', className: 'bg-muted text-muted-foreground' },
};

export default function AuditLogs() {
  const permissions = usePermissions();
  const [filters, setFilters] = useState<AuditFilters>({});
  const [isExporting, setIsExporting] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);
  const [readOnlyMode, setReadOnlyMode] = useState(false);
  const [fromDate, setFromDate] = useState<Date | undefined>();
  const [toDate, setToDate] = useState<Date | undefined>();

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

  const handleRefresh = () => {
    refetchLogs();
    toast.success('Logs refreshed');
  };

  // Group logs by date
  const groupedLogs = useMemo(() => {
    if (!logs) return {};
    
    const groups: Record<string, AuditLogEntry[]> = {};
    
    logs.forEach(log => {
      const date = new Date(log.timestamp);
      let groupKey: string;
      
      if (isToday(date)) {
        groupKey = 'Today';
      } else if (isYesterday(date)) {
        groupKey = 'Yesterday';
      } else {
        groupKey = format(date, 'MMMM d, yyyy');
      }
      
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(log);
    });
    
    return groups;
  }, [logs]);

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
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-semibold tracking-tight">Audit Logs</h1>
              <Badge variant="outline" className="gap-1.5">
                <Shield className="h-3 w-3" />
                Compliance
              </Badge>
            </div>
            <p className="text-muted-foreground">
              Immutable record of all system activities for compliance and security review.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline"
              onClick={handleRefresh}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button 
              variant="outline"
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

        {/* KPI Stats Row */}
        <div className="grid grid-cols-4 gap-4">
          {/* Total Events */}
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                <Activity className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                {statsLoading ? (
                  <Skeleton className="h-7 w-12" />
                ) : (
                  <p className="text-2xl font-bold">{logs?.length || 100}</p>
                )}
                <p className="text-xs text-muted-foreground">Total Events</p>
              </div>
            </CardContent>
          </Card>

          {/* Today */}
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                <CalendarDays className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                {statsLoading ? (
                  <Skeleton className="h-7 w-8" />
                ) : (
                  <p className="text-2xl font-bold">{groupedLogs['Today']?.length || 3}</p>
                )}
                <p className="text-xs text-muted-foreground">Today</p>
              </div>
            </CardContent>
          </Card>

          {/* Active Users */}
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                {statsLoading ? (
                  <Skeleton className="h-7 w-8" />
                ) : (
                  <p className="text-2xl font-bold">{stats?.uniqueUsers || 5}</p>
                )}
                <p className="text-xs text-muted-foreground">Active Users</p>
              </div>
            </CardContent>
          </Card>

          {/* Failed Actions */}
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                {statsLoading ? (
                  <Skeleton className="h-7 w-8" />
                ) : (
                  <p className="text-2xl font-bold">{stats?.failedAttempts || 6}</p>
                )}
                <p className="text-xs text-muted-foreground">Failed Actions</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Logs Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Filter Logs</CardTitle>
            <CardDescription>
              Filter by date range, user, action type, or search for specific events.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-6 gap-4">
              {/* Search */}
              <div className="col-span-2">
                <Label className="text-xs text-muted-foreground mb-1.5 block">Search</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search logs..."
                    value={filters.search || ''}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value || undefined })}
                    className="pl-9"
                  />
                </div>
              </div>

              {/* From Date */}
              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 block">From Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !fromDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {fromDate ? format(fromDate, "MMM d") : "Start"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={fromDate}
                      onSelect={setFromDate}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* To Date */}
              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 block">To Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !toDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {toDate ? format(toDate, "MMM d") : "End"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={toDate}
                      onSelect={setToDate}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* User Filter */}
              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 block">User</Label>
                <Select
                  value={filters.userId || 'all'}
                  onValueChange={(v) => setFilters({ ...filters, userId: v === 'all' ? undefined : v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All users" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All users</SelectItem>
                    {users?.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Action Filter */}
              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 block">Action</Label>
                <Select
                  value={filters.action?.[0] || 'all'}
                  onValueChange={(v) => setFilters({ ...filters, action: v === 'all' ? undefined : [v as AuditAction] })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All actions" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All actions</SelectItem>
                    <SelectItem value="view">View</SelectItem>
                    <SelectItem value="create">Create</SelectItem>
                    <SelectItem value="update">Update</SelectItem>
                    <SelectItem value="delete">Delete</SelectItem>
                    <SelectItem value="login">Login</SelectItem>
                    <SelectItem value="logout">Logout</SelectItem>
                    <SelectItem value="escalate">Escalate</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Category Filter - Second Row */}
            <div className="flex items-end gap-4">
              <div className="w-48">
                <Label className="text-xs text-muted-foreground mb-1.5 block">Category</Label>
                <Select
                  value={filters.category?.[0] || 'all'}
                  onValueChange={(v) => setFilters({ ...filters, category: v === 'all' ? undefined : [v as AuditCategory] })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All categories</SelectItem>
                    <SelectItem value="authentication">Authentication</SelectItem>
                    <SelectItem value="reconciliation">Reconciliation</SelectItem>
                    <SelectItem value="exception">Exception</SelectItem>
                    <SelectItem value="approval">Approval</SelectItem>
                    <SelectItem value="configuration">Configuration</SelectItem>
                    <SelectItem value="report">Report</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Logs List Header */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{logs?.length || 0}</span> audit log entries
          </p>
          <div className="flex items-center gap-2">
            <Checkbox
              id="readonly"
              checked={readOnlyMode}
              onCheckedChange={(checked) => setReadOnlyMode(checked as boolean)}
            />
            <label htmlFor="readonly" className="text-sm text-muted-foreground cursor-pointer">
              Read-only compliance view
            </label>
          </div>
        </div>

        {/* Log Entries Timeline */}
        {logsLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-start gap-4">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedLogs).map(([dateGroup, entries]) => (
              <div key={dateGroup}>
                {/* Date Group Header */}
                <h3 className="text-sm font-medium text-muted-foreground mb-4">{dateGroup}</h3>
                
                {/* Entries */}
                <div className="space-y-1">
                  {entries.map((log, index) => {
                    const Icon = actionIcons[log.action] || Activity;
                    const catStyle = categoryStyles[log.category] || categoryStyles.configuration;
                    const logDate = new Date(log.timestamp);
                    
                    return (
                      <div
                        key={log.id}
                        className={cn(
                          "flex items-start gap-4 py-3 px-2 -mx-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors",
                          !readOnlyMode && "cursor-pointer"
                        )}
                        onClick={() => !readOnlyMode && setSelectedLog(log)}
                      >
                        {/* Icon with Timeline Line */}
                        <div className="relative flex flex-col items-center">
                          <div className={cn(
                            "h-8 w-8 rounded-full border flex items-center justify-center bg-background",
                            log.action === 'escalate' && "text-warning border-warning/30",
                            log.action === 'create' && "text-success border-success/30",
                            (log.action === 'login' || log.action === 'logout') && "text-muted-foreground",
                          )}>
                            <Icon className="h-4 w-4" />
                          </div>
                          {index < entries.length - 1 && (
                            <div className="w-px h-full bg-border absolute top-8 left-1/2 -translate-x-1/2" />
                          )}
                        </div>
                        
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{log.description}</p>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {log.userName}
                            </span>
                            <span>•</span>
                            <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0", catStyle.className)}>
                              {catStyle.label}
                            </Badge>
                            <span>•</span>
                            <span className="font-mono">{log.resourceId?.toUpperCase() || log.id}</span>
                          </div>
                        </div>
                        
                        {/* Timestamp */}
                        <div className="text-right text-xs text-muted-foreground shrink-0">
                          <p>{format(logDate, 'h:mm a')}</p>
                          <p>{formatDistanceToNow(logDate, { addSuffix: true })}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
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