import { cn } from "@/lib/utils";
import { ApprovalStep } from "@/services/approval-service";
import { 
  CheckCircle2, 
  Clock, 
  XCircle, 
  ArrowUpRight,
  User,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ApprovalStepsProps {
  steps: ApprovalStep[];
  currentStep: number;
}

const levelLabels = {
  analyst: 'Analyst Review',
  manager: 'Manager Approval',
  admin: 'Admin Approval',
  finance: 'Finance Approval',
};

const statusConfig = {
  pending: { 
    icon: Clock, 
    className: 'text-muted-foreground bg-muted',
    lineClassName: 'bg-muted',
  },
  approved: { 
    icon: CheckCircle2, 
    className: 'text-success bg-success/10',
    lineClassName: 'bg-success',
  },
  rejected: { 
    icon: XCircle, 
    className: 'text-destructive bg-destructive/10',
    lineClassName: 'bg-destructive',
  },
  escalated: { 
    icon: ArrowUpRight, 
    className: 'text-primary bg-primary/10',
    lineClassName: 'bg-primary',
  },
};

export function ApprovalSteps({ steps, currentStep }: ApprovalStepsProps) {
  return (
    <div className="space-y-0">
      {steps.map((step, index) => {
        const config = statusConfig[step.status];
        const Icon = config.icon;
        const isLast = index === steps.length - 1;
        const isCurrent = index === currentStep;

        return (
          <div key={step.id} className="relative flex gap-4">
            {/* Vertical line */}
            {!isLast && (
              <div className="absolute left-[18px] top-10 w-0.5 h-[calc(100%-24px)]">
                <div className={cn(
                  "w-full h-full",
                  step.status === 'approved' ? config.lineClassName : 'bg-border'
                )} />
              </div>
            )}

            {/* Step icon */}
            <div className={cn(
              "relative z-10 flex items-center justify-center h-9 w-9 rounded-full shrink-0",
              config.className,
              isCurrent && step.status === 'pending' && "ring-2 ring-primary ring-offset-2 ring-offset-background"
            )}>
              <Icon className="h-4 w-4" />
            </div>

            {/* Step content */}
            <div className={cn(
              "flex-1 pb-6",
              isLast && "pb-0"
            )}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className={cn(
                    "font-medium text-sm",
                    step.status === 'pending' && !isCurrent && "text-muted-foreground"
                  )}>
                    {levelLabels[step.level]}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <User className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      {step.approverName}
                    </span>
                    <span className="text-xs text-muted-foreground/50">•</span>
                    <span className="text-xs text-muted-foreground">
                      {step.approverRole}
                    </span>
                  </div>
                </div>
                
                {step.actionDate && (
                  <span className="text-xs text-muted-foreground shrink-0">
                    {formatDistanceToNow(new Date(step.actionDate), { addSuffix: true })}
                  </span>
                )}
              </div>

              {step.comments && (
                <div className="mt-2 p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground">
                  "{step.comments}"
                </div>
              )}
              
              {isCurrent && step.status === 'pending' && (
                <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                  <Clock className="h-3 w-3" />
                  Awaiting action
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
