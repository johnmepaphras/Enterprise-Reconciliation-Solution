import { cn } from "@/lib/utils";
import { ApprovalRequest } from "@/services/approval-service";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Clock, ChevronRight } from "lucide-react";

interface ApprovalListItemProps {
  approval: ApprovalRequest;
  isSelected: boolean;
  onClick: () => void;
}

const priorityConfig = {
  low: { label: "Low", className: "bg-muted text-muted-foreground border-muted" },
  medium: { label: "Medium", className: "bg-primary/15 text-primary border-primary/30" },
  high: { label: "High", className: "bg-warning/15 text-warning border-warning/30" },
  critical: { label: "Critical", className: "bg-destructive/15 text-destructive border-destructive/30" },
};

export function ApprovalListItem({ approval, isSelected, onClick }: ApprovalListItemProps) {
  const formatCurrency = (amount: number, currency: string = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const priorityConf = priorityConfig[approval.priority];
  const completedSteps = approval.steps.filter(s => s.status === 'approved').length;
  const totalSteps = approval.steps.length;

  return (
    <div
      onClick={onClick}
      className={cn(
        "p-4 cursor-pointer transition-all hover:bg-muted/50 border-2",
        isSelected 
          ? "bg-card border-foreground/20 shadow-sm" 
          : "bg-card border-transparent",
      )}
    >
      <div className="space-y-3">
        {/* Header Row: ID + Badges + Amount */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-foreground">
              {approval.id}
            </span>
            <Badge variant="outline" className={cn("text-xs", priorityConf.className)}>
              {priorityConf.label}
            </Badge>
            <Badge variant="outline" className="text-xs bg-background">
              {approval.exceptionType}
            </Badge>
          </div>
          <div className="text-right shrink-0">
            <span className="text-lg font-bold">
              {formatCurrency(approval.amount, approval.currency)}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-2">
          {approval.description}
        </p>

        {/* Footer: Status, Type, Time, User */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{approval.status === 'escalated' ? 'Escalated' : 'Pending'}</span>
            </div>
            <span>·</span>
            <span>{approval.reconciliationType}</span>
            <span>·</span>
            <span>{formatDistanceToNow(new Date(approval.requestedAt), { addSuffix: false })} ago</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">by {approval.requestedBy}</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>

        {/* Step Progress */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            {approval.steps.map((step, idx) => (
              <div
                key={step.id}
                className={cn(
                  "h-5 w-5 rounded-full flex items-center justify-center text-xs font-medium",
                  step.status === 'approved' 
                    ? "bg-success text-success-foreground" 
                    : "bg-muted text-muted-foreground"
                )}
              >
                {idx + 1}
              </div>
            ))}
          </div>
          <span className="text-xs text-muted-foreground">
            {completedSteps}/{totalSteps} steps completed
          </span>
        </div>
      </div>
    </div>
  );
}
