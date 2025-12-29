import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import { LoadingState, TableSkeleton } from "@/components/ui/loading-state";
import { 
  Search, 
  Play, 
  Eye, 
  FileBarChart, 
  Loader2,
  Database,
  Clock,
  RefreshCw,
} from "lucide-react";
import { ReconciliationJob, ReconciliationStatus } from "@/types/reconciliation";
import { reconciliationService } from "@/services/reconciliation-service";
import { toast } from "sonner";
import { format } from "date-fns";

const statusConfig: Record<ReconciliationStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-muted text-muted-foreground" },
  running: { label: "Running", className: "bg-warning/15 text-warning border-warning/30" },
  completed: { label: "Completed", className: "bg-success/15 text-success border-success/30" },
  failed: { label: "Failed", className: "bg-destructive/15 text-destructive border-destructive/30" },
};

export default function Reconciliations() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: jobs, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['reconciliation-jobs', statusFilter, searchQuery],
    queryFn: () => reconciliationService.getJobs({
      status: statusFilter !== "all" ? [statusFilter as ReconciliationStatus] : undefined,
      search: searchQuery || undefined,
    }),
  });

  const runJobMutation = useMutation({
    mutationFn: (jobId: string) => reconciliationService.runJob(jobId),
    onSuccess: (result) => {
      if (result.success) {
        toast.success(result.message);
        queryClient.invalidateQueries({ queryKey: ['reconciliation-jobs'] });
      } else {
        toast.error(result.message);
      }
    },
    onError: () => {
      toast.error("Failed to start job");
    },
  });

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "—";
    return format(new Date(dateString), "MMM d, yyyy HH:mm");
  };

  return (
    <AppLayout>
      <div className="p-6 space-y-6 animate-fade-up">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Reconciliations</h1>
            <p className="text-muted-foreground mt-1">
              Manage and monitor your reconciliation processes.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button className="w-fit">
              <Database className="h-4 w-4 mr-2" />
              New Reconciliation
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search reconciliations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="running">Running</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Jobs Table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Reconciliation Jobs
              {jobs && (
                <Badge variant="outline" className="ml-2">
                  {jobs.length} jobs
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <TableSkeleton rows={5} columns={6} />
            ) : isError ? (
              <ErrorState 
                variant="card"
                title="Failed to load reconciliation jobs"
                message={error instanceof Error ? error.message : 'An unexpected error occurred'}
                onRetry={() => refetch()}
              />
            ) : !jobs || jobs.length === 0 ? (
              <EmptyState
                variant={searchQuery || statusFilter !== "all" ? "search" : "default"}
                title={searchQuery || statusFilter !== "all" ? "No matching jobs found" : "No reconciliation jobs"}
                description={searchQuery || statusFilter !== "all" 
                  ? "Try adjusting your search or filters to find what you're looking for."
                  : "Get started by creating your first reconciliation job."
                }
                action={searchQuery || statusFilter !== "all" ? {
                  label: "Clear Filters",
                  onClick: () => { setSearchQuery(""); setStatusFilter("all"); }
                } : undefined}
              />
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Data Sources</TableHead>
                      <TableHead>Match Rate</TableHead>
                      <TableHead>Last Run</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {jobs.map((job) => (
                      <TableRow key={job.id} className="cursor-pointer hover:bg-muted/50">
                        <TableCell>
                          <div>
                            <p className="font-medium">{job.name}</p>
                            <p className="text-sm text-muted-foreground truncate max-w-xs">
                              {job.description}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={statusConfig[job.status].className}>
                            {job.status === "running" && (
                              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                            )}
                            {statusConfig[job.status].label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <p>{job.sourcePrimary.name}</p>
                            <p className="text-muted-foreground">↔ {job.sourceSecondary.name}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          {job.matchRate !== null ? (
                            <span className={job.matchRate >= 95 ? "text-success" : job.matchRate >= 90 ? "text-warning" : "text-destructive"}>
                              {job.matchRate.toFixed(1)}%
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {formatDate(job.lastRunAt)}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/reconciliations/${job.id}`)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => runJobMutation.mutate(job.id)}
                              disabled={job.status === "running" || runJobMutation.isPending}
                            >
                              {runJobMutation.isPending && runJobMutation.variables === job.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Play className="h-4 w-4" />
                              )}
                            </Button>
                            {job.status === "completed" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => navigate(`/reconciliations/${job.id}/results`)}
                              >
                                <FileBarChart className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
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
