import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { TableSkeleton } from "@/components/ui/loading-state";
import { 
  Search, 
  Loader2, 
  AlertTriangle,
  User,
  Clock,
  RefreshCw,
} from "lucide-react";
import { 
  ExceptionStatus, 
  ExceptionSeverity,
  exceptionTypeLabels,
  exceptionSeverityLabels,
  exceptionStatusLabels
} from "@/types/exception";
import { exceptionService } from "@/services/exception-service";
import { format } from "date-fns";

const severityConfig: Record<ExceptionSeverity, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-warning/15 text-warning border-warning/30",
  high: "bg-destructive/15 text-destructive border-destructive/30",
  critical: "bg-destructive text-destructive-foreground",
};

const statusConfig: Record<ExceptionStatus, string> = {
  open: "bg-accent/15 text-accent-foreground border-accent/30",
  in_progress: "bg-warning/15 text-warning border-warning/30",
  resolved: "bg-success/15 text-success border-success/30",
  escalated: "bg-destructive/15 text-destructive border-destructive/30",
};

export default function Exceptions() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");

  const { data: exceptions, isLoading: exceptionsLoading, isError, error, refetch } = useQuery({
    queryKey: ['exceptions', statusFilter, severityFilter, searchQuery],
    queryFn: () => exceptionService.getExceptions({
      status: statusFilter !== "all" ? [statusFilter as ExceptionStatus] : undefined,
      severity: severityFilter !== "all" ? [severityFilter as ExceptionSeverity] : undefined,
      search: searchQuery || undefined,
    }),
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['exception-stats'],
    queryFn: () => exceptionService.getExceptionStats(),
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount);
  };

  return (
    <AppLayout>
      <div className="p-6 space-y-6 animate-fade-up">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Exceptions</h1>
            <p className="text-muted-foreground mt-1">
              Review and resolve data exceptions and mismatches.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-5">
          {statsLoading ? (
            <>
              {[1, 2, 3, 4, 5].map((i) => (
                <Card key={i}>
                  <CardHeader className="pb-2">
                    <Skeleton className="h-4 w-16" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-8 w-12" />
                  </CardContent>
                </Card>
              ))}
            </>
          ) : stats ? (
            <>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Open</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-accent-foreground">{stats.open}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-warning">{stats.inProgress}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Escalated</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-destructive">{stats.escalated}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Resolved</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-success">{stats.resolved}</p>
                </CardContent>
              </Card>
            </>
          ) : null}
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search exceptions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="escalated">Escalated</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Exceptions Table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Exception Queue
              {exceptions && (
                <Badge variant="outline" className="ml-2">
                  {exceptions.length} exceptions
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {exceptionsLoading ? (
              <TableSkeleton rows={5} columns={8} />
            ) : isError ? (
              <ErrorState 
                variant="card"
                title="Failed to load exceptions"
                message={error instanceof Error ? error.message : 'An unexpected error occurred'}
                onRetry={() => refetch()}
              />
            ) : !exceptions || exceptions.length === 0 ? (
              <EmptyState
                variant={searchQuery || statusFilter !== "all" || severityFilter !== "all" ? "search" : "inbox"}
                title={searchQuery || statusFilter !== "all" || severityFilter !== "all" 
                  ? "No matching exceptions" 
                  : "No exceptions to review"
                }
                description={searchQuery || statusFilter !== "all" || severityFilter !== "all"
                  ? "Try adjusting your search or filters."
                  : "All exceptions have been resolved. Great job!"
                }
                action={searchQuery || statusFilter !== "all" || severityFilter !== "all" ? {
                  label: "Clear Filters",
                  onClick: () => { setSearchQuery(""); setStatusFilter("all"); setSeverityFilter("all"); }
                } : undefined}
              />
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Severity</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Owner</TableHead>
                      <TableHead>Due Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {exceptions.map((exc) => (
                      <TableRow 
                        key={exc.id} 
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => navigate(`/exceptions/${exc.id}`)}
                      >
                        <TableCell>
                          <div>
                            <p className="font-mono text-sm font-medium">{exc.reference}</p>
                            <p className="text-xs text-muted-foreground truncate max-w-xs">
                              {exc.reconciliationName}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{exc.source}</TableCell>
                        <TableCell>
                          <span className="text-sm">{exceptionTypeLabels[exc.type]}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={severityConfig[exc.severity]}>
                            {exceptionSeverityLabels[exc.severity]}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(exc.amount)}
                          {exc.varianceAmount && (
                            <span className="block text-xs text-muted-foreground">
                              Var: {formatCurrency(exc.varianceAmount)}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={statusConfig[exc.status]}>
                            {exceptionStatusLabels[exc.status]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {exc.owner ? (
                            <div className="flex items-center gap-1 text-sm">
                              <User className="h-3 w-3 text-muted-foreground" />
                              {exc.owner}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">Unassigned</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {exc.dueDate ? (
                            <div className="flex items-center gap-1 text-sm">
                              <Clock className="h-3 w-3 text-muted-foreground" />
                              {format(new Date(exc.dueDate), "MMM d")}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
