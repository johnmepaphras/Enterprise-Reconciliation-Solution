import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { Link } from "react-router-dom";
import { Clock, ArrowRight } from "lucide-react";

interface PendingApproval {
  id: string;
  exceptionId: string;
  type: string;
  amount: number;
  requestedBy: string;
  requestedAt: string;
}

interface PendingApprovalsProps {
  approvals: PendingApproval[];
  isLoading?: boolean;
}

export function PendingApprovals({
  approvals,
  isLoading = false,
}: PendingApprovalsProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-medium">Pending Approvals</CardTitle>
          <Link 
            to="/approvals" 
            className="text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            View all →
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg border">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-6 w-16" />
              </div>
            ))}
          </div>
        ) : approvals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="rounded-full bg-muted p-3 mb-3">
              <Clock className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">No pending approvals</p>
            <p className="text-xs text-muted-foreground">All caught up!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {approvals.map((approval) => (
              <Link
                key={approval.id}
                to={`/exceptions/${approval.exceptionId}`}
                className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors group"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium truncate">
                      {approval.exceptionId}
                    </span>
                    <Badge variant="outline" className="text-xs shrink-0">
                      {approval.type}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>By {approval.requestedBy}</span>
                    <span>•</span>
                    <span>{formatDistanceToNow(new Date(approval.requestedAt), { addSuffix: true })}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold">
                    {formatCurrency(approval.amount)}
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </Link>
            ))}
          </div>
        )}

        {!isLoading && approvals.length > 0 && (
          <div className="mt-4 pt-3 border-t">
            <Button variant="outline" className="w-full" asChild>
              <Link to="/approvals">
                Review All Approvals ({approvals.length})
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
