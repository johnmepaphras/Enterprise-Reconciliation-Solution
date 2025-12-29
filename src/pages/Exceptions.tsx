import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { ExceptionDetailPanel } from "@/components/exceptions/ExceptionDetailPanel";
import { ManualExceptionDialog } from "@/components/exceptions/ManualExceptionDialog";
import { 
  Search, 
  AlertTriangle,
  Clock,
  Download,
  Plus,
  Filter,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  TrendingUp,
  Users,
  CheckCircle,
} from "lucide-react";
import { 
  Exception,
  ExceptionStatus, 
  ExceptionSeverity,
  exceptionTypeLabels,
  exceptionSeverityLabels,
  exceptionStatusLabels
} from "@/types/exception";
import { exceptionService } from "@/services/exception-service";
import { toast } from "sonner";

const severityConfig: Record<ExceptionSeverity, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-warning/20 text-warning border-warning/30",
  high: "bg-destructive/20 text-destructive border-destructive/30",
  critical: "bg-destructive text-destructive-foreground",
};

const statusConfig: Record<ExceptionStatus, string> = {
  new: "bg-accent/15 text-accent-foreground border-accent/30",
  assigned: "bg-muted text-muted-foreground border-border",
  in_progress: "bg-warning/15 text-warning border-warning/30",
  resolved: "bg-success/15 text-success border-success/30",
  approved: "bg-success/15 text-success border-success/30",
  closed: "bg-muted text-muted-foreground border-border",
};

const ITEMS_PER_PAGE = 15;

export default function Exceptions() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [selectedExceptionId, setSelectedExceptionId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isManualEntryOpen, setIsManualEntryOpen] = useState(false);
  const { data: exceptions, isLoading: exceptionsLoading, isError, refetch } = useQuery({
    queryKey: ['exceptions', statusFilter, severityFilter, sourceFilter, searchQuery],
    queryFn: () => exceptionService.getExceptions({
      status: statusFilter !== "all" ? [statusFilter as ExceptionStatus] : undefined,
      severity: severityFilter !== "all" ? [severityFilter as ExceptionSeverity] : undefined,
      source: sourceFilter !== "all" ? sourceFilter : undefined,
      search: searchQuery || undefined,
    }),
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['exception-stats'],
    queryFn: () => exceptionService.getExceptionStats(),
  });

  const selectedExceptionData = exceptions?.find(e => e.id === selectedExceptionId);

  const { data: comments = [] } = useQuery({
    queryKey: ['exception-comments', selectedExceptionId],
    queryFn: () => exceptionService.getExceptionComments(selectedExceptionId!),
    enabled: !!selectedExceptionId,
  });

  const { data: auditLogs = [] } = useQuery({
    queryKey: ['exception-audit', selectedExceptionId],
    queryFn: () => exceptionService.getExceptionAuditLog(selectedExceptionId!),
    enabled: !!selectedExceptionId,
  });

  const resolveMutation = useMutation({
    mutationFn: (id: string) => exceptionService.resolveException(id),
    onSuccess: () => {
      toast.success("Exception resolved successfully");
      queryClient.invalidateQueries({ queryKey: ['exceptions'] });
      queryClient.invalidateQueries({ queryKey: ['exception-stats'] });
    },
  });

  const escalateMutation = useMutation({
    mutationFn: (id: string) => exceptionService.escalateException(id),
    onSuccess: () => {
      toast.success("Exception escalated");
      queryClient.invalidateQueries({ queryKey: ['exceptions'] });
    },
  });

  const createExceptionMutation = useMutation({
    mutationFn: (data: {
      reference: string;
      source: string;
      type: string;
      severity: string;
      ledgerAmount: number;
      bankAmount: number;
      description: string;
    }) => exceptionService.createException(data),
    onSuccess: () => {
      toast.success("Exception created successfully");
      queryClient.invalidateQueries({ queryKey: ['exceptions'] });
      queryClient.invalidateQueries({ queryKey: ['exception-stats'] });
      setIsManualEntryOpen(false);
    },
    onError: () => {
      toast.error("Failed to create exception");
    },
  });

  const totalItems = exceptions?.length || 0;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const paginatedExceptions = exceptions?.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
  };

  const formatSlaAge = (exception: Exception) => {
    if (exception.slaStatus === "met") return "Met SLA";
    if (!exception.slaRemainingHours) return "—";
    
    const hours = exception.slaRemainingHours;
    if (hours < 1) return `${Math.round(hours * 60)}m remaining`;
    if (hours < 24) return `${Math.round(hours)}h remaining`;
    return `${Math.round(hours / 24)}d remaining`;
  };

  const getSlaAgeColor = (exception: Exception) => {
    switch (exception.slaStatus) {
      case "breached": return "text-destructive";
      case "at_risk": return "text-destructive";
      case "met": return "text-success";
      default: return "text-muted-foreground";
    }
  };

  return (
    <AppLayout>
      <div className="flex h-full">
        {/* Main Content */}
        <div className={`flex-1 flex flex-col ${selectedExceptionId ? 'pr-0' : ''}`}>
          <div className="p-6 space-y-6 animate-fade-up flex-1 overflow-auto">
            {/* Breadcrumb & Header */}
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <span>Operations</span>
                  <span>/</span>
                  <span>Reconciliation</span>
                </div>
                <h1 className="text-2xl font-semibold">Exceptions Management</h1>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" className="gap-2">
                  <Download className="h-4 w-4" />
                  Export
                </Button>
                <Button className="gap-2" onClick={() => setIsManualEntryOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Manual Entry
                </Button>
              </div>

              {/* Manual Entry Dialog */}
              <ManualExceptionDialog
                open={isManualEntryOpen}
                onOpenChange={setIsManualEntryOpen}
                onSubmit={(data) => {
                  createExceptionMutation.mutate({
                    reference: data.reference,
                    source: data.source,
                    type: data.type,
                    severity: data.severity,
                    ledgerAmount: parseFloat(data.ledgerAmount),
                    bankAmount: parseFloat(data.bankAmount),
                    description: data.description,
                  });
                }}
                isSubmitting={createExceptionMutation.isPending}
              />
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 grid-cols-4">
              {statsLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="p-4 rounded-lg border bg-card">
                    <Skeleton className="h-4 w-24 mb-2" />
                    <Skeleton className="h-8 w-16" />
                  </div>
                ))
              ) : stats ? (
                <>
                  <div className="p-4 rounded-lg border bg-card">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <AlertTriangle className="h-4 w-4 text-destructive" />
                      Critical Exceptions
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold">{stats.criticalCount}</span>
                      <span className="text-sm text-destructive">
                        ({formatCurrency(stats.criticalValue)} Value)
                      </span>
                    </div>
                  </div>
                  <div className="p-4 rounded-lg border bg-card">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <Users className="h-4 w-4" />
                      Unassigned Items
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold">{stats.unassignedCount}</span>
                      <span className="text-sm text-primary">+{stats.unassignedNew} new</span>
                    </div>
                  </div>
                  <div className="p-4 rounded-lg border bg-card">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <CheckCircle className="h-4 w-4 text-success" />
                      Resolved Today
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold">{stats.resolvedToday}</span>
                      <span className="text-sm text-success flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" />
                        {stats.resolvedChange}%
                      </span>
                    </div>
                  </div>
                  <div className="p-4 rounded-lg border bg-card">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <Clock className="h-4 w-4" />
                      Avg Resolution Time
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold">{stats.avgResolutionHours}h</span>
                      <span className="text-sm text-muted-foreground">
                        Target: &lt; {stats.targetResolutionHours}h
                      </span>
                    </div>
                  </div>
                </>
              ) : null}
            </div>

            {/* Filters */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Filter by ID, Amount, or Tag..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={sourceFilter} onValueChange={setSourceFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Source System" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sources</SelectItem>
                  <SelectItem value="SAP">SAP Ledger</SelectItem>
                  <SelectItem value="Nostro">Internal Nostro</SelectItem>
                  <SelectItem value="Swift">Swift Gateway</SelectItem>
                  <SelectItem value="Trade">Trade Repository</SelectItem>
                </SelectContent>
              </Select>
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severity</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="assigned">Assigned</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Pagination Info */}
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Showing {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, totalItems)}-
                {Math.min(currentPage * ITEMS_PER_PAGE, totalItems)} of {totalItems}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Exceptions Table */}
            <div className="rounded-lg border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[140px]">
                      <div className="flex items-center gap-1">
                        EXCEPTION ID
                        <ArrowUpDown className="h-3 w-3" />
                      </div>
                    </TableHead>
                    <TableHead>SOURCE</TableHead>
                    <TableHead>TYPE</TableHead>
                    <TableHead>SEVERITY</TableHead>
                    <TableHead>SLA AGE</TableHead>
                    <TableHead>STATUS</TableHead>
                    <TableHead className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        AMOUNT
                        <ArrowUpDown className="h-3 w-3" />
                      </div>
                    </TableHead>
                    <TableHead className="w-[80px]">OWNER</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {exceptionsLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-8 rounded-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : isError ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        <p className="text-destructive">Error loading exceptions</p>
                        <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-2">
                          Retry
                        </Button>
                      </TableCell>
                    </TableRow>
                  ) : !paginatedExceptions || paginatedExceptions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8}>
                        <EmptyState
                          variant="search"
                          title="No exceptions found"
                          description="Try adjusting your filters"
                        />
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedExceptions.map((exc) => (
                      <TableRow
                        key={exc.id}
                        className={`cursor-pointer hover:bg-muted/50 ${selectedExceptionId === exc.id ? 'bg-muted' : ''}`}
                        onClick={() => setSelectedExceptionId(exc.id)}
                      >
                        <TableCell>
                          <div>
                            <p className="font-mono text-sm font-medium">{exc.id}</p>
                            <p className="text-xs text-muted-foreground">{exc.reconciliationName}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{exc.source}</TableCell>
                        <TableCell className="text-sm">{exceptionTypeLabels[exc.type]}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={severityConfig[exc.severity]}>
                            {exceptionSeverityLabels[exc.severity]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className={`text-sm flex items-center gap-1 ${getSlaAgeColor(exc)}`}>
                            {exc.slaStatus === "at_risk" && <AlertTriangle className="h-3 w-3" />}
                            {formatSlaAge(exc)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={statusConfig[exc.status]}>
                            {exceptionStatusLabels[exc.status]}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(exc.amount)}
                        </TableCell>
                        <TableCell>
                          {exc.owner ? (
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                                {exc.ownerInitials || exc.owner.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                          ) : (
                            <span className="text-muted-foreground text-sm">Unassigned</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>

        {/* Detail Panel */}
        {selectedExceptionId && selectedExceptionData && (
          <ExceptionDetailPanel
            exception={selectedExceptionData}
            comments={comments}
            auditLogs={auditLogs}
            onClose={() => setSelectedExceptionId(null)}
            onResolve={() => resolveMutation.mutate(selectedExceptionId)}
            onEscalate={() => escalateMutation.mutate(selectedExceptionId)}
            onAssign={() => toast.info("Assign functionality coming soon")}
            onAddComment={(content) => toast.success("Comment added")}
          />
        )}
      </div>
    </AppLayout>
  );
}
