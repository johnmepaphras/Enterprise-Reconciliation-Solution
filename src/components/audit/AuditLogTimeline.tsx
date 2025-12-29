import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AuditLogEntry, AuditAction, AuditCategory } from "@/services/audit-log-service";
import { format, formatDistanceToNow, isToday, isYesterday } from "date-fns";
import { cn } from "@/lib/utils";
import {
  LogIn,
  LogOut,
  Eye,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  UserPlus,
  ArrowUpRight,
  Download,
  Upload,
  Settings,
  Play,
  AlertCircle,
  User,
  Clock,
  Monitor,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface AuditLogTimelineProps {
  logs: AuditLogEntry[];
  isLoading?: boolean;
}

const actionConfig: Record<AuditAction, { icon: React.ElementType; color: string }> = {
  login: { icon: LogIn, color: 'text-success' },
  logout: { icon: LogOut, color: 'text-muted-foreground' },
  view: { icon: Eye, color: 'text-primary' },
  create: { icon: Plus, color: 'text-success' },
  update: { icon: Pencil, color: 'text-warning' },
  delete: { icon: Trash2, color: 'text-destructive' },
  approve: { icon: CheckCircle2, color: 'text-success' },
  reject: { icon: XCircle, color: 'text-destructive' },
  assign: { icon: UserPlus, color: 'text-primary' },
  escalate: { icon: ArrowUpRight, color: 'text-warning' },
  export: { icon: Download, color: 'text-primary' },
  import: { icon: Upload, color: 'text-primary' },
  configure: { icon: Settings, color: 'text-warning' },
  run: { icon: Play, color: 'text-success' },
};

const categoryColors: Record<AuditCategory, string> = {
  authentication: 'bg-success/10 text-success border-success/30',
  reconciliation: 'bg-primary/10 text-primary border-primary/30',
  exception: 'bg-warning/10 text-warning border-warning/30',
  approval: 'bg-accent/10 text-accent-foreground border-accent/30',
  configuration: 'bg-destructive/10 text-destructive border-destructive/30',
  report: 'bg-muted text-muted-foreground border-muted',
  user_management: 'bg-primary/10 text-primary border-primary/30',
};

const categoryLabels: Record<AuditCategory, string> = {
  authentication: 'Auth',
  reconciliation: 'Recon',
  exception: 'Exception',
  approval: 'Approval',
  configuration: 'Config',
  report: 'Report',
  user_management: 'User',
};

function groupLogsByDate(logs: AuditLogEntry[]): Record<string, AuditLogEntry[]> {
  const groups: Record<string, AuditLogEntry[]> = {};
  
  logs.forEach((log) => {
    const date = new Date(log.timestamp);
    let key: string;
    
    if (isToday(date)) {
      key = 'Today';
    } else if (isYesterday(date)) {
      key = 'Yesterday';
    } else {
      key = format(date, 'EEEE, MMMM d, yyyy');
    }
    
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(log);
  });
  
  return groups;
}

export function AuditLogTimeline({ logs, isLoading = false }: AuditLogTimelineProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((group) => (
          <div key={group} className="space-y-3">
            <Skeleton className="h-5 w-32" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="h-8 w-8 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <p className="font-medium">No audit logs found</p>
          <p className="text-sm text-muted-foreground">
            Try adjusting your filters to see more results
          </p>
        </CardContent>
      </Card>
    );
  }

  const groupedLogs = groupLogsByDate(logs);

  return (
    <div className="space-y-8">
      {Object.entries(groupedLogs).map(([date, dateLogs]) => (
        <div key={date}>
          {/* Date header */}
          <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm py-2 mb-4">
            <h3 className="text-sm font-semibold text-muted-foreground">{date}</h3>
          </div>

          {/* Logs for this date */}
          <div className="space-y-1">
            {dateLogs.map((log, index) => {
              const config = actionConfig[log.action];
              const Icon = config.icon;
              const isLast = index === dateLogs.length - 1;

              return (
                <div
                  key={log.id}
                  className="relative flex gap-4 py-3 px-4 rounded-lg hover:bg-muted/50 transition-colors group"
                >
                  {/* Timeline line */}
                  {!isLast && (
                    <div className="absolute left-8 top-12 w-0.5 h-[calc(100%-24px)] bg-border" />
                  )}

                  {/* Icon */}
                  <div className={cn(
                    "relative z-10 flex items-center justify-center h-8 w-8 rounded-full shrink-0 bg-background border-2 border-border",
                    log.status === 'failure' && "border-destructive/50"
                  )}>
                    <Icon className={cn(
                      "h-4 w-4",
                      log.status === 'failure' ? 'text-destructive' : config.color
                    )} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        {/* Description */}
                        <p className="text-sm font-medium">
                          {log.description}
                          {log.status === 'failure' && (
                            <Badge variant="destructive" className="ml-2 text-xs">
                              Failed
                            </Badge>
                          )}
                        </p>

                        {/* User and meta info */}
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="flex items-center gap-1 cursor-help">
                                <User className="h-3 w-3" />
                                {log.userName}
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>
                              <div className="space-y-1">
                                <p className="font-medium">{log.userName}</p>
                                <p className="text-xs text-muted-foreground">{log.userEmail}</p>
                                <p className="text-xs">{log.userRole}</p>
                              </div>
                            </TooltipContent>
                          </Tooltip>

                          <span>•</span>

                          <Badge variant="outline" className={cn("text-xs", categoryColors[log.category])}>
                            {categoryLabels[log.category]}
                          </Badge>

                          {log.resourceId && (
                            <>
                              <span>•</span>
                              <span className="font-mono">{log.resourceId}</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Timestamp */}
                      <div className="text-right shrink-0">
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(log.timestamp), 'h:mm a')}
                        </p>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <p className="text-xs text-muted-foreground/60 cursor-help">
                              {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}
                            </p>
                          </TooltipTrigger>
                          <TooltipContent side="left">
                            <div className="space-y-1 text-xs">
                              <div className="flex items-center gap-2">
                                <Monitor className="h-3 w-3" />
                                <span>{log.ipAddress}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="h-3 w-3" />
                                <span>{format(new Date(log.timestamp), 'PPpp')}</span>
                              </div>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </div>

                    {/* Details (if present) */}
                    {log.details && (
                      <div className="mt-2 p-2 bg-muted/50 rounded text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                        <pre className="text-muted-foreground">
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
