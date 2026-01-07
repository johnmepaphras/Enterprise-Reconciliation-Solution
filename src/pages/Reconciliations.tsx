import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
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
import { TableSkeleton } from "@/components/ui/loading-state";
import { ReconciliationDetailPanel } from "@/components/reconciliations/ReconciliationDetailPanel";
import { 
  Search, 
  Plus,
  Loader2,
  RefreshCw,
  Download,
} from "lucide-react";
import { ReconciliationJob, ReconciliationStatus } from "@/types/reconciliation";
import { reconciliationService } from "@/services/reconciliation-service";
import { toast } from "sonner";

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
  const [selectedJob, setSelectedJob] = useState<ReconciliationJob | null>(null);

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

  const handleRowClick = (job: ReconciliationJob) => {
    setSelectedJob(job);
  };

  const handleClosePanel = () => {
    setSelectedJob(null);
  };

  const handleViewResults = (jobId: string) => {
    navigate(`/reconciliations/${jobId}`);
  };

  return (
    <AppLayout>
      <div className="flex h-[calc(100vh-4rem)] w-full">
        {/* Main Content */}
        <div className={`flex-1 min-w-0 overflow-auto transition-all ${selectedJob ? 'max-w-[calc(100%-480px)]' : ''}`}>
          <div className="p-4 lg:p-6 space-y-6 animate-fade-up">
            {/* Header */}
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Home / Reconciliations</p>
                <h1 className="text-3xl font-semibold tracking-tight">Reconciliation Jobs</h1>
                <p className="text-muted-foreground mt-1">
                  Monitor reconciliation integrity across bookings, invoices, payments, and agent data.
                </p>
              </div>
              <Button className="w-fit shrink-0" onClick={() => navigate("/reconciliations/new")}>
                <Plus className="h-4 w-4 mr-2" />
                New Job
              </Button>
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search reconciliation type..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-muted/50 border-border"
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-32 bg-muted/50">
                    <SelectValue placeholder="Status: All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Status: All</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="running">Running</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                  </SelectContent>
                </Select>
                <Select defaultValue="all">
                  <SelectTrigger className="w-28 bg-muted/50">
                    <SelectValue placeholder="Type: All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Type: All</SelectItem>
                    <SelectItem value="booking">Booking</SelectItem>
                    <SelectItem value="payment">Payment</SelectItem>
                    <SelectItem value="agent">Agent</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="icon" onClick={() => refetch()}>
                  <RefreshCw className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon">
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Jobs Table */}
            <div className="rounded-lg border border-border bg-card overflow-hidden">
              {isLoading ? (
                <div className="p-4">
                  <TableSkeleton rows={6} columns={5} />
                </div>
              ) : isError ? (
                <div className="p-4">
                  <ErrorState 
                    variant="card"
                    title="Failed to load reconciliation jobs"
                    message={error instanceof Error ? error.message : 'An unexpected error occurred'}
                    onRetry={() => refetch()}
                  />
                </div>
              ) : !jobs || jobs.length === 0 ? (
                <div className="p-4">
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
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30 hover:bg-muted/30">
                        <TableHead className="font-semibold">RECONCILIATION TYPE</TableHead>
                        <TableHead className="font-semibold text-center">COUNTS<br/><span className="text-xs font-normal">(SRC A / SRC B)</span></TableHead>
                        <TableHead className="font-semibold text-center">MATCHED</TableHead>
                        <TableHead className="font-semibold text-center">EXCEPTIONS</TableHead>
                        <TableHead className="font-semibold text-center">AUTO %</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {jobs.map((job) => (
                        <TableRow 
                          key={job.id} 
                          className={`cursor-pointer transition-colors ${
                            selectedJob?.id === job.id 
                              ? 'bg-accent/10 border-l-2 border-l-accent' 
                              : 'hover:bg-muted/50'
                          }`}
                          onClick={() => handleRowClick(job)}
                        >
                          <TableCell>
                            <div className="space-y-1">
                              <p className="font-medium">{job.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {job.sourcePrimary.name} ↔ {job.sourceSecondary.name}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="text-muted-foreground">
                              {job.sourceACount?.toLocaleString() || '—'} /<br/>
                              {job.sourceBCount?.toLocaleString() || '—'}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            {job.matchedRecords !== null ? (
                              <span className="text-success font-medium">
                                {job.matchedRecords.toLocaleString()}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            {job.unmatchedRecords !== null ? (
                              <span className="text-destructive font-medium">
                                {job.unmatchedRecords.toLocaleString()}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            {job.matchRate !== null ? (
                              <span className={`font-medium ${
                                job.matchRate >= 95 ? "text-success" : 
                                job.matchRate >= 90 ? "text-foreground" : 
                                "text-warning"
                              }`}>
                                {job.matchRate.toFixed(1)}%
                              </span>
                            ) : (
                              <Badge variant="outline" className={statusConfig[job.status].className}>
                                {job.status === "running" && (
                                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                )}
                                {statusConfig[job.status].label}
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Detail Panel */}
        {selectedJob && (
          <ReconciliationDetailPanel
            job={selectedJob}
            onClose={handleClosePanel}
            onRunJob={(jobId) => runJobMutation.mutate(jobId)}
            onViewResults={handleViewResults}
            isRunning={runJobMutation.isPending}
          />
        )}
      </div>
    </AppLayout>
  );
}
