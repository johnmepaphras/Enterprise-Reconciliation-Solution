import { ReconciliationJob } from "@/types/reconciliation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  X, 
  Play, 
  FileText, 
  Database,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";

interface ReconciliationDetailPanelProps {
  job: ReconciliationJob;
  onClose: () => void;
  onRunJob: (jobId: string) => void;
  onViewResults: (jobId: string) => void;
  isRunning?: boolean;
}

export function ReconciliationDetailPanel({
  job,
  onClose,
  onRunJob,
  onViewResults,
  isRunning,
}: ReconciliationDetailPanelProps) {
  const matchedPercent = job.matchRate || 0;
  const exceptionsPercent = 100 - matchedPercent;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle2 className="h-3 w-3 text-success" />;
      case "partial":
        return <AlertTriangle className="h-3 w-3 text-warning" />;
      case "failed":
        return <XCircle className="h-3 w-3 text-destructive" />;
      default:
        return null;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "success":
        return "Completed Successfully";
      case "partial":
        return "Completed with Exceptions";
      case "failed":
        return "Failed";
      default:
        return status;
    }
  };

  return (
    <div className="w-[400px] border-l border-border bg-card flex flex-col h-full">
      <ScrollArea className="flex-1">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-success uppercase tracking-wide">
                Active Selection
              </p>
              <h2 className="text-xl font-semibold">{job.name}</h2>
              <p className="text-sm text-muted-foreground">
                ID: {job.id.toUpperCase()} • Last run: {job.lastRunAt ? new Date(job.lastRunAt).toLocaleString('en-US', { 
                  month: 'short', 
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true 
                }) : 'Never'}
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="shrink-0">
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button 
              className="flex-1 bg-success hover:bg-success/90 text-success-foreground" 
              onClick={() => onRunJob(job.id)}
              disabled={job.status === "running" || isRunning}
            >
              <Play className="h-4 w-4 mr-2" />
              Re-Run Job
            </Button>
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => onViewResults(job.id)}
              disabled={job.status === "draft" || job.status === "running"}
            >
              <FileText className="h-4 w-4 mr-2" />
              Audit Report
            </Button>
          </div>

          {/* Reconciliation Summary */}
          <div className="space-y-4">
            <h3 className="font-medium">Reconciliation Summary</h3>
            
            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-success">{matchedPercent}% Auto-Matched</span>
                <span className="text-destructive">{exceptionsPercent.toFixed(0)}% Exceptions</span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden flex">
                <div 
                  className="bg-success transition-all"
                  style={{ width: `${matchedPercent}%` }}
                />
                <div 
                  className="bg-destructive transition-all"
                  style={{ width: `${exceptionsPercent}%` }}
                />
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-lg bg-muted/50 border border-border">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                  <Database className="h-3 w-3" />
                  SOURCE A ({job.sourcePrimary.name.toUpperCase()})
                </div>
                <p className="text-2xl font-semibold">
                  {(job.sourceACount || job.totalRecords || 0).toLocaleString()}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50 border border-border">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                  <Database className="h-3 w-3" />
                  SOURCE B ({job.sourceSecondary.name.toUpperCase()})
                </div>
                <p className="text-2xl font-semibold">
                  {(job.sourceBCount || job.totalRecords || 0).toLocaleString()}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-success/10 border border-success/20">
                <div className="flex items-center gap-2 text-xs text-success mb-1">
                  <CheckCircle2 className="h-3 w-3" />
                  MATCHED RECORDS
                </div>
                <p className="text-2xl font-semibold">
                  {(job.matchedRecords || 0).toLocaleString()}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                <div className="flex items-center gap-2 text-xs text-destructive mb-1">
                  <AlertTriangle className="h-3 w-3" />
                  EXCEPTIONS
                </div>
                <p className="text-2xl font-semibold">
                  {(job.unmatchedRecords || 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Exception Analysis */}
          {job.exceptions && job.exceptions.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">Exception Analysis</h3>
                <Button variant="link" className="text-xs h-auto p-0 text-accent">
                  View All
                </Button>
              </div>
              <div className="space-y-3">
                {job.exceptions.map((exception, index) => (
                  <div key={exception.type} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span 
                          className={`h-2 w-2 rounded-full ${
                            index === 0 ? 'bg-warning' : 
                            index === 1 ? 'bg-destructive' : 
                            'bg-warning'
                          }`}
                        />
                        <span className="text-sm font-medium">{exception.label}</span>
                      </div>
                      <Badge 
                        variant="secondary" 
                        className="bg-destructive/15 text-destructive border-destructive/30"
                      >
                        {exception.count.toLocaleString()} Records
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground pl-4">
                      {exception.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Configuration */}
          {job.configuration && (
            <div className="space-y-3">
              <h3 className="font-medium">Configuration</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Frequency</span>
                  <span>{job.configuration.frequency}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Match Tolerance</span>
                  <span>{job.configuration.matchTolerance}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Auto-Approve</span>
                  <span>{job.configuration.autoApprove}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Owner</span>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs bg-accent text-accent-foreground">
                        {job.configuration.owner.initials}
                      </AvatarFallback>
                    </Avatar>
                    <span>{job.configuration.owner.name}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Run History */}
          {job.runHistory && job.runHistory.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-medium">Run History</h3>
              <div className="space-y-2">
                {job.runHistory.map((run) => (
                  <div 
                    key={run.id} 
                    className="flex items-center justify-between py-2 border-b border-border last:border-0"
                  >
                    <div className="flex items-center gap-2">
                      {getStatusIcon(run.status)}
                      <span className="text-sm">{getStatusLabel(run.status)}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-muted-foreground">#{run.runNumber}</span>
                      <p className="text-xs text-muted-foreground">{run.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
