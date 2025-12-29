import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { Link } from "react-router-dom";
import { 
  FileCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Clock,
  XCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { RecentActivity as RecentActivityType } from "@/services/dashboard-service";

interface RecentActivityProps {
  activities: RecentActivityType[];
  isLoading?: boolean;
}

const typeConfig = {
  reconciliation: {
    icon: FileCheck,
    label: 'Reconciliation',
    color: 'text-primary',
    bgColor: 'bg-primary/10',
  },
  exception: {
    icon: AlertTriangle,
    label: 'Exception',
    color: 'text-warning',
    bgColor: 'bg-warning/10',
  },
  approval: {
    icon: CheckCircle2,
    label: 'Approval',
    color: 'text-success',
    bgColor: 'bg-success/10',
  },
};

const statusConfig = {
  completed: {
    icon: CheckCircle2,
    label: 'Completed',
    variant: 'success' as const,
  },
  pending: {
    icon: Clock,
    label: 'Pending',
    variant: 'warning' as const,
  },
  failed: {
    icon: XCircle,
    label: 'Failed',
    variant: 'destructive' as const,
  },
  in_progress: {
    icon: Loader2,
    label: 'In Progress',
    variant: 'secondary' as const,
  },
};

export function RecentActivity({
  activities,
  isLoading = false,
}: RecentActivityProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-medium">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="h-9 w-9 rounded-lg shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="rounded-full bg-muted p-3 mb-3">
              <Clock className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">No recent activity</p>
            <p className="text-xs text-muted-foreground">Activity will appear here</p>
          </div>
        ) : (
          <div className="space-y-1">
            {activities.map((activity) => {
              const typeInfo = typeConfig[activity.type];
              const statusInfo = statusConfig[activity.status];
              const Icon = typeInfo.icon;
              const StatusIcon = statusInfo.icon;
              
              return (
                <Link
                  key={activity.id}
                  to={activity.link}
                  className="flex gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors group"
                >
                  <div className={cn(
                    "rounded-lg p-2 shrink-0 h-fit",
                    typeInfo.bgColor
                  )}>
                    <Icon className={cn("h-4 w-4", typeInfo.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">
                        {activity.title}
                      </p>
                      <Badge 
                        variant={statusInfo.variant === 'success' ? 'default' : statusInfo.variant === 'warning' ? 'secondary' : statusInfo.variant === 'destructive' ? 'destructive' : 'outline'}
                        className={cn(
                          "text-xs shrink-0",
                          statusInfo.variant === 'success' && 'bg-success/10 text-success border-success/30',
                          statusInfo.variant === 'warning' && 'bg-warning/10 text-warning border-warning/30',
                        )}
                      >
                        <StatusIcon className={cn(
                          "h-3 w-3 mr-1",
                          activity.status === 'in_progress' && 'animate-spin'
                        )} />
                        {statusInfo.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      {activity.description}
                    </p>
                    <p className="text-xs text-muted-foreground/70 mt-1">
                      {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
