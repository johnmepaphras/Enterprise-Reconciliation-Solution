import { ReconciliationJob } from "@/types/reconciliation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  ChevronDown,
  ChevronUp,
  Maximize2,
} from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { reconciliationService } from "@/services/reconciliation-service";
import { ReconciliationRecordsTable } from "./ReconciliationRecordsTable";
import { ReconciliationRecordsDialog } from "./ReconciliationRecordsDialog";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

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
  const [isRecordsExpanded, setIsRecordsExpanded] = useState(true);
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(true);
  const [isExceptionsExpanded, setIsExceptionsExpanded] = useState(true);
  const [isConfigExpanded, setIsConfigExpanded] = useState(false);
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
  const [isWorksheetOpen, setIsWorksheetOpen] = useState(false);

  const matchedPercent = job.matchRate || 0;
  const exceptionsPercent = 100 - matchedPercent;

  // Fetch type-specific records
  const { data: records, isLoading: isLoadingRecords } = useQuery({
    queryKey: ["reconciliation-records", job.id, job.reconciliationType],
    queryFn: () => reconciliationService.getTypeSpecificRecords(job.id, job.reconciliationType),
    enabled: job.status === "completed",
  });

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
    <div className="w-[480px] min-w-[480px] border-l border-border bg-card flex flex-col h-full">
      <ScrollArea className="flex-1">
        <div className="p-6 space-y-4">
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

          {/* Reconciliation Summary - Collapsible */}
          <Collapsible open={isSummaryExpanded} onOpenChange={setIsSummaryExpanded}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2 hover:bg-muted/50 rounded-md px-2 -mx-2">
              <h3 className="font-medium">Reconciliation Summary</h3>
              {isSummaryExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-4 pt-2">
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
                <div className="p-3 rounded-lg bg-muted/50 border border-border">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                    <Database className="h-3 w-3" />
                    SOURCE A ({job.sourcePrimary.name.toUpperCase()})
                  </div>
                  <p className="text-xl font-semibold">
                    {(job.sourceACount || job.totalRecords || 0).toLocaleString()}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50 border border-border">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                    <Database className="h-3 w-3" />
                    SOURCE B ({job.sourceSecondary.name.toUpperCase()})
                  </div>
                  <p className="text-xl font-semibold">
                    {(job.sourceBCount || job.totalRecords || 0).toLocaleString()}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-success/10 border border-success/20">
                  <div className="flex items-center gap-2 text-xs text-success mb-1">
                    <CheckCircle2 className="h-3 w-3" />
                    MATCHED RECORDS
                  </div>
                  <p className="text-xl font-semibold">
                    {(job.matchedRecords || 0).toLocaleString()}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                  <div className="flex items-center gap-2 text-xs text-destructive mb-1">
                    <AlertTriangle className="h-3 w-3" />
                    EXCEPTIONS
                  </div>
                  <p className="text-xl font-semibold">
                    {(job.unmatchedRecords || 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Detailed Records Table - NEW */}
          {job.status === "completed" && (
            <Collapsible open={isRecordsExpanded} onOpenChange={setIsRecordsExpanded}>
              <div className="flex items-center justify-between">
                <CollapsibleTrigger className="flex items-center justify-between flex-1 py-2 hover:bg-muted/50 rounded-md px-2 -mx-2">
                  <h3 className="font-medium">Detailed Records</h3>
                  {isRecordsExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </CollapsibleTrigger>
                {records && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="ml-2 text-xs"
                    onClick={() => setIsWorksheetOpen(true)}
                  >
                    <Maximize2 className="h-3 w-3 mr-1" />
                    Expand
                  </Button>
                )}
              </div>
              <CollapsibleContent className="pt-2">
                {isLoadingRecords ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                  </div>
                ) : records ? (
                  <ReconciliationRecordsTable 
                    reconciliationType={job.reconciliationType} 
                    records={records} 
                  />
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No records available
                  </div>
                )}
              </CollapsibleContent>
            </Collapsible>
          )}

          {/* Worksheet Dialog */}
          {records && (
            <ReconciliationRecordsDialog
              open={isWorksheetOpen}
              onOpenChange={setIsWorksheetOpen}
              job={job}
              records={records}
            />
          )}

          {/* Exception Analysis - Collapsible */}
          {job.exceptions && job.exceptions.length > 0 && (
            <Collapsible open={isExceptionsExpanded} onOpenChange={setIsExceptionsExpanded}>
              <CollapsibleTrigger className="flex items-center justify-between w-full py-2 hover:bg-muted/50 rounded-md px-2 -mx-2">
                <h3 className="font-medium">Exception Analysis</h3>
                {isExceptionsExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-3 pt-2">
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
              </CollapsibleContent>
            </Collapsible>
          )}

          {/* Configuration - Collapsible */}
          {job.configuration && (
            <Collapsible open={isConfigExpanded} onOpenChange={setIsConfigExpanded}>
              <CollapsibleTrigger className="flex items-center justify-between w-full py-2 hover:bg-muted/50 rounded-md px-2 -mx-2">
                <h3 className="font-medium">Configuration</h3>
                {isConfigExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-2 text-sm pt-2">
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
              </CollapsibleContent>
            </Collapsible>
          )}

          {/* Run History - Collapsible */}
          {job.runHistory && job.runHistory.length > 0 && (
            <Collapsible open={isHistoryExpanded} onOpenChange={setIsHistoryExpanded}>
              <CollapsibleTrigger className="flex items-center justify-between w-full py-2 hover:bg-muted/50 rounded-md px-2 -mx-2">
                <h3 className="font-medium">Run History</h3>
                {isHistoryExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-2 pt-2">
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
              </CollapsibleContent>
            </Collapsible>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
