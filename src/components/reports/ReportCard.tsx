import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ReportTemplate, ReportFormat } from "@/services/report-service";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { 
  FileText, 
  FileSpreadsheet, 
  Table2, 
  Clock, 
  CalendarDays,
  Play,
} from "lucide-react";

interface ReportCardProps {
  report: ReportTemplate;
  onGenerate: (report: ReportTemplate) => void;
  isGenerating?: boolean;
}

const categoryConfig = {
  reconciliation: { label: 'Reconciliation', className: 'bg-primary/10 text-primary border-primary/30' },
  exception: { label: 'Exception', className: 'bg-warning/10 text-warning border-warning/30' },
  compliance: { label: 'Compliance', className: 'bg-success/10 text-success border-success/30' },
  performance: { label: 'Performance', className: 'bg-accent/10 text-accent-foreground border-accent/30' },
  financial: { label: 'Financial', className: 'bg-destructive/10 text-destructive border-destructive/30' },
};

const frequencyConfig = {
  daily: { label: 'Daily', icon: CalendarDays },
  weekly: { label: 'Weekly', icon: CalendarDays },
  monthly: { label: 'Monthly', icon: CalendarDays },
  'on-demand': { label: 'On-demand', icon: Play },
};

const formatIcons: Record<ReportFormat, React.ElementType> = {
  pdf: FileText,
  excel: FileSpreadsheet,
  csv: Table2,
};

export function ReportCard({ report, onGenerate, isGenerating = false }: ReportCardProps) {
  const category = categoryConfig[report.category];
  const frequency = frequencyConfig[report.frequency];
  const FrequencyIcon = frequency.icon;

  return (
    <Card className="hover:shadow-md transition-all duration-200 group">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <CardTitle className="text-base">{report.name}</CardTitle>
              <Badge variant="outline" className={cn("text-xs", category.className)}>
                {category.label}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {report.description}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Meta info */}
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <FrequencyIcon className="h-3.5 w-3.5" />
            <span>{frequency.label}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            <span>{report.estimatedTime}</span>
          </div>
        </div>

        {/* Available formats */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Formats:</span>
          <div className="flex gap-1">
            {report.formats.map(format => {
              const Icon = formatIcons[format];
              return (
                <div
                  key={format}
                  className="flex items-center gap-1 px-2 py-1 bg-muted rounded text-xs"
                  title={format.toUpperCase()}
                >
                  <Icon className="h-3 w-3" />
                  <span className="uppercase">{format}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Last generated */}
        {report.lastGenerated && (
          <p className="text-xs text-muted-foreground">
            Last generated {formatDistanceToNow(new Date(report.lastGenerated), { addSuffix: true })}
          </p>
        )}

        {/* Generate button */}
        <Button 
          className="w-full"
          onClick={() => onGenerate(report)}
          disabled={isGenerating}
        >
          <Play className="h-4 w-4 mr-2" />
          Generate Report
        </Button>
      </CardContent>
    </Card>
  );
}

export function ReportCardSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-5 w-20" />
          </div>
          <Skeleton className="h-4 w-full" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-4">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Skeleton className="h-9 w-full" />
      </CardContent>
    </Card>
  );
}
