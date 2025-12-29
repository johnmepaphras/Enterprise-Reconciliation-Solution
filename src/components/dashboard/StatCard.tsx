import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  link?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'muted';
  isLoading?: boolean;
}

const variantStyles = {
  default: 'bg-card',
  success: 'bg-success/5 border-success/20',
  warning: 'bg-warning/5 border-warning/20',
  danger: 'bg-destructive/5 border-destructive/20',
  muted: 'bg-muted/50',
};

const iconVariantStyles = {
  default: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-destructive/10 text-destructive',
  muted: 'bg-muted text-muted-foreground',
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  link,
  variant = 'default',
  isLoading = false,
}: StatCardProps) {
  const content = (
    <Card className={cn(
      "transition-all duration-200",
      variantStyles[variant],
      link && "cursor-pointer hover:shadow-md hover:border-primary/30"
    )}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            {isLoading ? (
              <>
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-4 w-32" />
              </>
            ) : (
              <>
                <p className="text-3xl font-semibold tracking-tight">{value}</p>
                {(subtitle || trend) && (
                  <div className="flex items-center gap-2">
                    {trend && (
                      <span className={cn(
                        "text-xs font-medium",
                        trend.isPositive ? "text-success" : "text-destructive"
                      )}>
                        {trend.isPositive ? '+' : ''}{trend.value}%
                      </span>
                    )}
                    {subtitle && (
                      <span className="text-xs text-muted-foreground">{subtitle}</span>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
          {Icon && (
            <div className={cn(
              "rounded-lg p-3",
              iconVariantStyles[variant]
            )}>
              <Icon className="h-5 w-5" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  if (link) {
    return <Link to={link}>{content}</Link>;
  }

  return content;
}

export function StatCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-4 w-20" />
          </div>
          <Skeleton className="h-11 w-11 rounded-lg" />
        </div>
      </CardContent>
    </Card>
  );
}
