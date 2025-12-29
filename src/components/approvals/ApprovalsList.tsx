import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { ApprovalRequest } from "@/services/approval-service";
import { 
  AlertTriangle, 
  Clock, 
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  ChevronRight,
} from "lucide-react";

interface ApprovalsListProps {
  approvals: ApprovalRequest[];
  selectedId?: string;
  onSelect: (approval: ApprovalRequest) => void;
  isLoading?: boolean;
}

const priorityConfig = {
  critical: { label: 'Critical', className: 'bg-destructive/10 text-destructive border-destructive/30' },
  high: { label: 'High', className: 'bg-warning/10 text-warning border-warning/30' },
  medium: { label: 'Medium', className: 'bg-accent/10 text-accent-foreground border-accent/30' },
  low: { label: 'Low', className: 'bg-muted text-muted-foreground border-muted' },
};

const statusConfig = {
  pending: { label: 'Pending', icon: Clock, className: 'text-warning' },
  approved: { label: 'Approved', icon: CheckCircle2, className: 'text-success' },
  rejected: { label: 'Rejected', icon: XCircle, className: 'text-destructive' },
  escalated: { label: 'Escalated', icon: ArrowUpRight, className: 'text-primary' },
};

export function ApprovalsList({ 
  approvals, 
  selectedId, 
  onSelect,
  isLoading = false,
}: ApprovalsListProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-6 w-16" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (approvals.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <div className="rounded-full bg-muted p-3 mb-3">
            <CheckCircle2 className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="font-medium">No pending approvals</p>
          <p className="text-sm text-muted-foreground">All caught up!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      {approvals.map((approval) => {
        const priority = priorityConfig[approval.priority];
        const status = statusConfig[approval.status];
        const StatusIcon = status.icon;
        const isSelected = approval.id === selectedId;
        const pendingSteps = approval.steps.filter(s => s.status === 'pending').length;
        const completedSteps = approval.steps.filter(s => s.status === 'approved').length;

        return (
          <Card
            key={approval.id}
            className={cn(
              "cursor-pointer transition-all duration-200 hover:shadow-md",
              isSelected && "ring-2 ring-primary border-primary"
            )}
            onClick={() => onSelect(approval)}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold">{approval.id}</span>
                    <Badge variant="outline" className={priority.className}>
                      {priority.label}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {approval.exceptionType}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {approval.description}
                  </p>
                  
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <StatusIcon className={cn("h-3.5 w-3.5", status.className)} />
                      {status.label}
                    </span>
                    <span>•</span>
                    <span>{approval.reconciliationType}</span>
                    <span>•</span>
                    <span>{formatDistanceToNow(new Date(approval.requestedAt), { addSuffix: true })}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-1">
                      {approval.steps.map((step, idx) => (
                        <div
                          key={step.id}
                          className={cn(
                            "h-5 w-5 rounded-full border-2 border-background flex items-center justify-center text-[10px] font-medium",
                            step.status === 'approved' && "bg-success text-success-foreground",
                            step.status === 'pending' && "bg-muted text-muted-foreground",
                            step.status === 'rejected' && "bg-destructive text-destructive-foreground",
                            step.status === 'escalated' && "bg-primary text-primary-foreground",
                          )}
                        >
                          {idx + 1}
                        </div>
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {completedSteps}/{approval.steps.length} steps completed
                    </span>
                  </div>
                </div>
                
                <div className="text-right shrink-0 flex flex-col items-end gap-2">
                  <span className="text-lg font-semibold">
                    {formatCurrency(approval.amount)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    by {approval.requestedBy}
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
