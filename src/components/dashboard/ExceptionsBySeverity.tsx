import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";
import { AlertTriangle, AlertCircle, Info, XCircle } from "lucide-react";

interface ExceptionsBySeverityProps {
  critical: number;
  high: number;
  medium: number;
  low: number;
  isLoading?: boolean;
}

const severityConfig = [
  { 
    key: 'critical', 
    label: 'Critical', 
    icon: XCircle,
    bgColor: 'bg-destructive/10',
    textColor: 'text-destructive',
    borderColor: 'border-destructive/30',
  },
  { 
    key: 'high', 
    label: 'High', 
    icon: AlertTriangle,
    bgColor: 'bg-warning/10',
    textColor: 'text-warning',
    borderColor: 'border-warning/30',
  },
  { 
    key: 'medium', 
    label: 'Medium', 
    icon: AlertCircle,
    bgColor: 'bg-accent/10',
    textColor: 'text-accent-foreground',
    borderColor: 'border-accent/30',
  },
  { 
    key: 'low', 
    label: 'Low', 
    icon: Info,
    bgColor: 'bg-muted',
    textColor: 'text-muted-foreground',
    borderColor: 'border-muted',
  },
];

export function ExceptionsBySeverity({
  critical,
  high,
  medium,
  low,
  isLoading = false,
}: ExceptionsBySeverityProps) {
  const values = { critical, high, medium, low };
  const total = critical + high + medium + low;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-medium">Exceptions by Severity</CardTitle>
          <Link 
            to="/exceptions" 
            className="text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            View all →
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-16 mb-1" />
                  <Skeleton className="h-2 w-full rounded-full" />
                </div>
                <Skeleton className="h-6 w-8" />
              </div>
            ))}
          </>
        ) : (
          <>
            {severityConfig.map((severity) => {
              const count = values[severity.key as keyof typeof values];
              const percentage = total > 0 ? (count / total) * 100 : 0;
              const Icon = severity.icon;
              
              return (
                <Link
                  key={severity.key}
                  to={`/exceptions?severity=${severity.key}`}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors group"
                >
                  <div className={cn(
                    "rounded-lg p-2",
                    severity.bgColor
                  )}>
                    <Icon className={cn("h-4 w-4", severity.textColor)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{severity.label}</span>
                      <span className={cn(
                        "text-sm font-semibold",
                        severity.textColor
                      )}>
                        {count}
                      </span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          severity.key === 'critical' && 'bg-destructive',
                          severity.key === 'high' && 'bg-warning',
                          severity.key === 'medium' && 'bg-accent',
                          severity.key === 'low' && 'bg-muted-foreground/30',
                        )}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </>
        )}
      </CardContent>
    </Card>
  );
}
