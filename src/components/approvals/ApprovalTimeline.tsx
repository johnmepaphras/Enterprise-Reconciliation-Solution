import { cn } from "@/lib/utils";
import { ApprovalHistoryItem } from "@/services/approval-service";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { 
  Send, 
  CheckCircle2, 
  XCircle, 
  ArrowUpRight,
  MessageSquare,
  UserPlus,
} from "lucide-react";

interface ApprovalTimelineProps {
  history: ApprovalHistoryItem[];
  isLoading?: boolean;
}

const actionConfig = {
  submitted: { 
    icon: Send, 
    label: 'Submitted for approval',
    className: 'text-primary bg-primary/10',
  },
  approved: { 
    icon: CheckCircle2, 
    label: 'Approved',
    className: 'text-success bg-success/10',
  },
  rejected: { 
    icon: XCircle, 
    label: 'Rejected',
    className: 'text-destructive bg-destructive/10',
  },
  escalated: { 
    icon: ArrowUpRight, 
    label: 'Escalated',
    className: 'text-warning bg-warning/10',
  },
  commented: { 
    icon: MessageSquare, 
    label: 'Added comment',
    className: 'text-muted-foreground bg-muted',
  },
  reassigned: { 
    icon: UserPlus, 
    label: 'Reassigned',
    className: 'text-accent-foreground bg-accent/10',
  },
};

export function ApprovalTimeline({ history, isLoading = false }: ApprovalTimelineProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="h-8 w-8 rounded-full shrink-0" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No history available</p>
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {history.map((item, index) => {
        const config = actionConfig[item.action];
        const Icon = config.icon;
        const isLast = index === history.length - 1;

        return (
          <div key={item.id} className="relative flex gap-3">
            {/* Vertical line */}
            {!isLast && (
              <div className="absolute left-4 top-9 w-0.5 h-[calc(100%-20px)] bg-border" />
            )}

            {/* Icon */}
            <div className={cn(
              "relative z-10 flex items-center justify-center h-8 w-8 rounded-full shrink-0",
              config.className
            )}>
              <Icon className="h-4 w-4" />
            </div>

            {/* Content */}
            <div className={cn("flex-1 pb-4", isLast && "pb-0")}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium">
                    {config.label}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    by {item.performedBy} • {item.performedByRole}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">
                  {format(new Date(item.timestamp), 'MMM d, h:mm a')}
                </span>
              </div>

              {item.comments && (
                <div className="mt-2 p-2.5 bg-muted/50 rounded-lg text-sm text-muted-foreground">
                  {item.comments}
                </div>
              )}

              {item.previousStep && item.newStep && (
                <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="px-2 py-0.5 bg-muted rounded">{item.previousStep}</span>
                  <span>→</span>
                  <span className="px-2 py-0.5 bg-primary/10 text-primary rounded">{item.newStep}</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
