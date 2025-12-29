import { cn } from "@/lib/utils";
import { LucideIcon, FileQuestion, Inbox, SearchX, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  variant?: 'default' | 'search' | 'error' | 'inbox';
  className?: string;
}

const variantConfig = {
  default: {
    icon: FileQuestion,
    iconClass: 'text-muted-foreground',
  },
  search: {
    icon: SearchX,
    iconClass: 'text-muted-foreground',
  },
  error: {
    icon: AlertCircle,
    iconClass: 'text-destructive',
  },
  inbox: {
    icon: Inbox,
    iconClass: 'text-muted-foreground',
  },
};

export function EmptyState({
  icon: CustomIcon,
  title,
  description,
  action,
  variant = 'default',
  className,
}: EmptyStateProps) {
  const config = variantConfig[variant];
  const Icon = CustomIcon || config.icon;

  return (
    <div className={cn(
      "flex flex-col items-center justify-center py-12 px-4 text-center",
      className
    )}>
      <div className={cn(
        "rounded-full p-4 mb-4",
        variant === 'error' ? 'bg-destructive/10' : 'bg-muted'
      )}>
        <Icon className={cn("h-8 w-8", config.iconClass)} />
      </div>
      <h3 className="text-lg font-medium mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground max-w-sm mb-4">
          {description}
        </p>
      )}
      {action && (
        <Button 
          variant={variant === 'error' ? 'destructive' : 'outline'} 
          size="sm"
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      )}
    </div>
  );
}
