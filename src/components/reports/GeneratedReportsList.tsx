import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { GeneratedReport } from "@/services/report-service";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { 
  FileText, 
  FileSpreadsheet, 
  Table2, 
  Download, 
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";

interface GeneratedReportsListProps {
  reports: GeneratedReport[];
  isLoading?: boolean;
  onDownload: (reportId: string) => void;
}

const formatIcons = {
  pdf: FileText,
  excel: FileSpreadsheet,
  csv: Table2,
};

const statusConfig = {
  completed: { label: 'Completed', icon: CheckCircle2, className: 'text-success' },
  generating: { label: 'Generating', icon: Loader2, className: 'text-warning animate-spin' },
  failed: { label: 'Failed', icon: XCircle, className: 'text-destructive' },
};

export function GeneratedReportsList({ reports, isLoading = false, onDownload }: GeneratedReportsListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <Skeleton className="h-9 w-24" />
          </div>
        ))}
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <FileText className="h-12 w-12 text-muted-foreground/50 mb-4" />
        <p className="font-medium">No reports generated yet</p>
        <p className="text-sm text-muted-foreground">
          Generate your first report from the templates above
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {reports.map((report) => {
        const FormatIcon = formatIcons[report.format];
        const status = statusConfig[report.status];
        const StatusIcon = status.icon;

        return (
          <div
            key={report.id}
            className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-muted p-2">
                <FormatIcon className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{report.templateName}</span>
                  <Badge variant="outline" className="text-xs uppercase">
                    {report.format}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                  <StatusIcon className={cn("h-3.5 w-3.5", status.className)} />
                  <span>{status.label}</span>
                  <span>•</span>
                  <span>{formatDistanceToNow(new Date(report.generatedAt), { addSuffix: true })}</span>
                  {report.fileSize && (
                    <>
                      <span>•</span>
                      <span>{report.fileSize}</span>
                    </>
                  )}
                </div>
                {Object.entries(report.parameters).length > 0 && (
                  <p className="text-xs text-muted-foreground/70 mt-1">
                    {Object.entries(report.parameters).map(([key, value]) => value).join(' | ')}
                  </p>
                )}
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onDownload(report.id)}
              disabled={report.status !== 'completed'}
            >
              {report.status === 'generating' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </>
              )}
            </Button>
          </div>
        );
      })}
    </div>
  );
}
