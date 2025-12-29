import { cn } from "@/lib/utils";
import { ApprovalRequest } from "@/services/approval-service";
import { formatDistanceToNow } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface ApprovalListItemProps {
  approval: ApprovalRequest;
  isSelected: boolean;
  onClick: () => void;
}

export function ApprovalListItem({ approval, isSelected, onClick }: ApprovalListItemProps) {
  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const isPending = approval.status === 'pending';

  return (
    <div
      onClick={onClick}
      className={cn(
        "p-4 border-l-2 cursor-pointer transition-all hover:bg-muted/50",
        isSelected 
          ? "bg-muted/70 border-l-primary" 
          : "border-l-transparent",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {approval.id}
            </span>
            {isPending && (
              <span className="h-2 w-2 rounded-full bg-warning animate-pulse" />
            )}
            <span className="text-xs text-muted-foreground ml-auto">
              {formatDistanceToNow(new Date(approval.requestedAt), { addSuffix: false })} ago
            </span>
          </div>
          <h4 className="font-medium mt-1 truncate">{approval.title}</h4>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs text-muted-foreground uppercase">Initiator</span>
            <div className="flex items-center gap-1.5">
              <Avatar className="h-5 w-5">
                <AvatarFallback className="text-[10px] bg-muted">
                  {getInitials(approval.requestedBy)}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm">{approval.requestedBy}</span>
            </div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <span className="text-lg font-bold">
            {formatCurrency(approval.amount, approval.currency)}
          </span>
        </div>
      </div>
    </div>
  );
}
