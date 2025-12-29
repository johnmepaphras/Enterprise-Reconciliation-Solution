import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState, TableSkeleton } from "@/components/ui/loading-state";
import { 
  ArrowLeft, 
  Play, 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  TrendingUp,
  TrendingDown,
  RefreshCw,
  FileQuestion,
} from "lucide-react";
import { ReconciliationStatus } from "@/types/reconciliation";
import { reconciliationService } from "@/services/reconciliation-service";
import { toast } from "sonner";
import { format } from "date-fns";

const statusConfig: Record<ReconciliationStatus, { label: string; className: string; icon: React.ReactNode }> = {
  draft: { label: "Draft", className: "bg-muted text-muted-foreground", icon: null },
  running: { label: "Running", className: "bg-warning/15 text-warning", icon: <Loader2 className="h-4 w-4 animate-spin" /> },
  completed: { label: "Completed", className: "bg-success/15 text-success", icon: <CheckCircle2 className="h-4 w-4" /> },
  failed: { label: "Failed", className: "bg-destructive/15 text-destructive", icon: <XCircle className="h-4 w-4" /> },
};

export default function ReconciliationDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: job, isLoading: jobLoading, isError, error, refetch: refetchJob } = useQuery({
    queryKey: ['reconciliation-job', id],
    queryFn: () => reconciliationService.getJobById(id!),
    enabled: !!id,
  });

  const { data: result, isLoading: resultLoading } = useQuery({
    queryKey: ['reconciliation-result', id],
    queryFn: () => reconciliationService.getJobResult(id!),
    enabled: !!id && !!job,
  });

  const { data: matchedRecords, isLoading: matchedLoading } = useQuery({
    queryKey: ['matched-records', id],
    queryFn: () => reconciliationService.getMatchedRecords(id!),
    enabled: !!id && !!job,
  });

  const { data: unmatchedRecords, isLoading: unmatchedLoading } = useQuery({
    queryKey: ['unmatched-records', id],
    queryFn: () => reconciliationService.getUnmatchedRecords(id!),
    enabled: !!id && !!job,
  });

  const { data: varianceRecords, isLoading: varianceLoading } = useQuery({
    queryKey: ['variance-records', id],
    queryFn: () => reconciliationService.getVarianceRecords(id!),
    enabled: !!id && !!job,
  });

  const runJobMutation = useMutation({
    mutationFn: () => reconciliationService.runJob(job!.id),
    onSuccess: (result) => {
      toast.success(result.message);
      queryClient.invalidateQueries({ queryKey: ['reconciliation-job', id] });
    },
    onError: () => {
      toast.error("Failed to run job");
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount);
  };

  if (jobLoading) {
    return (
      <AppLayout>
        <div className="p-6">
          <LoadingState size="lg" text="Loading reconciliation details..." />
        </div>
      </AppLayout>
    );
  }

  if (isError) {
    return (
      <AppLayout>
        <div className="p-6">
          <Button variant="ghost" onClick={() => navigate("/reconciliations")} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <ErrorState 
            variant="fullpage"
            title="Failed to load reconciliation"
            message={error instanceof Error ? error.message : 'An unexpected error occurred'}
            onRetry={() => refetchJob()}
          />
        </div>
      </AppLayout>
    );
  }

  if (!job) {
    return (
      <AppLayout>
        <div className="p-6">
          <Button variant="ghost" onClick={() => navigate("/reconciliations")} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <EmptyState
            icon={FileQuestion}
            title="Reconciliation not found"
            description="The reconciliation job you're looking for doesn't exist or has been removed."
            action={{
              label: "View All Reconciliations",
              onClick: () => navigate("/reconciliations"),
            }}
          />
        </div>
      </AppLayout>
    );
  }

  const config = statusConfig[job.status];

  return (
    <AppLayout>
      <div className="p-6 space-y-6 animate-fade-up">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <Button variant="ghost" size="sm" onClick={() => navigate("/reconciliations")} className="-ml-2 mb-2">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Reconciliations
            </Button>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-semibold tracking-tight">{job.name}</h1>
              <Badge variant="outline" className={config.className}>
                {config.icon}
                <span className="ml-1">{config.label}</span>
              </Badge>
            </div>
            <p className="text-muted-foreground">{job.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline"
              onClick={() => queryClient.invalidateQueries({ queryKey: ['reconciliation-job', id] })}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button 
              onClick={() => runJobMutation.mutate()} 
              disabled={job.status === "running" || runJobMutation.isPending}
            >
              {runJobMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Play className="h-4 w-4 mr-2" />
              )}
              Run Now
            </Button>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Records</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{result?.totalSourceRecords.toLocaleString() ?? "—"}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Match Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-2xl font-bold ${job.matchRate && job.matchRate >= 95 ? "text-success" : job.matchRate && job.matchRate >= 90 ? "text-warning" : ""}`}>
                {job.matchRate !== null ? `${job.matchRate.toFixed(1)}%` : "—"}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Unmatched</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-destructive">
                {result ? (result.unmatchedSource + result.unmatchedTarget).toLocaleString() : "—"}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Variance</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {result?.totalVarianceAmount !== undefined ? formatCurrency(result.totalVarianceAmount) : "—"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Data Sources */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Data Sources</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="p-4 rounded-lg bg-muted/50 border">
                <p className="text-sm text-muted-foreground mb-1">Primary Source</p>
                <p className="font-medium">{job.sourcePrimary.name}</p>
                <Badge variant="outline" className="mt-2 text-xs">{job.sourcePrimary.type}</Badge>
              </div>
              <div className="p-4 rounded-lg bg-muted/50 border">
                <p className="text-sm text-muted-foreground mb-1">Secondary Source</p>
                <p className="font-medium">{job.sourceSecondary.name}</p>
                <Badge variant="outline" className="mt-2 text-xs">{job.sourceSecondary.type}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results Tabs */}
        {result && (
          <Tabs defaultValue="matched" className="space-y-4">
            <TabsList>
              <TabsTrigger value="matched">
                Matched ({result.matchedRecords.toLocaleString()})
              </TabsTrigger>
              <TabsTrigger value="unmatched">
                Unmatched ({(result.unmatchedSource + result.unmatchedTarget).toLocaleString()})
              </TabsTrigger>
              <TabsTrigger value="variances">
                Variances ({result.varianceRecords.toLocaleString()})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="matched">
              <Card>
                <CardContent className="pt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Source ID</TableHead>
                        <TableHead>Target ID</TableHead>
                        <TableHead className="text-right">Source Amount</TableHead>
                        <TableHead className="text-right">Target Amount</TableHead>
                        <TableHead>Match Type</TableHead>
                        <TableHead>Matched At</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {matchedRecords?.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell className="font-mono text-sm">{record.sourceId}</TableCell>
                          <TableCell className="font-mono text-sm">{record.targetId}</TableCell>
                          <TableCell className="text-right">{formatCurrency(record.sourceAmount)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(record.targetAmount)}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={record.matchType === "exact" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}>
                              {record.matchType}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {format(new Date(record.matchedAt), "MMM d, HH:mm")}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="unmatched">
              <Card>
                <CardContent className="pt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Record ID</TableHead>
                        <TableHead>Source</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Reference</TableHead>
                        <TableHead>Reason</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {unmatchedRecords?.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell className="font-mono text-sm">{record.recordId}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{record.source}</Badge>
                          </TableCell>
                          <TableCell className="text-right">{formatCurrency(record.amount)}</TableCell>
                          <TableCell>{record.date}</TableCell>
                          <TableCell className="font-mono text-sm">{record.reference}</TableCell>
                          <TableCell className="text-muted-foreground max-w-xs truncate">{record.reason}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="variances">
              <Card>
                <CardContent className="pt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Source ID</TableHead>
                        <TableHead>Target ID</TableHead>
                        <TableHead className="text-right">Source Amount</TableHead>
                        <TableHead className="text-right">Target Amount</TableHead>
                        <TableHead className="text-right">Variance</TableHead>
                        <TableHead className="text-right">Variance %</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {varianceRecords?.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell className="font-mono text-sm">{record.sourceId}</TableCell>
                          <TableCell className="font-mono text-sm">{record.targetId}</TableCell>
                          <TableCell className="text-right">{formatCurrency(record.sourceAmount)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(record.targetAmount)}</TableCell>
                          <TableCell className="text-right">
                            <span className={record.varianceAmount > 0 ? "text-destructive" : "text-success"}>
                              {record.varianceAmount > 0 ? "+" : ""}{formatCurrency(record.varianceAmount)}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              {record.variancePercent > 0 ? (
                                <TrendingUp className="h-3 w-3 text-destructive" />
                              ) : (
                                <TrendingDown className="h-3 w-3 text-success" />
                              )}
                              {Math.abs(record.variancePercent).toFixed(2)}%
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}

        {/* Job Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Job Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">Created By</p>
                <p className="font-medium">{job.createdBy}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Created At</p>
                <p className="font-medium">{format(new Date(job.createdAt), "MMM d, yyyy HH:mm")}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Last Run</p>
                <p className="font-medium">
                  {job.lastRunAt ? format(new Date(job.lastRunAt), "MMM d, yyyy HH:mm") : "Never"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
