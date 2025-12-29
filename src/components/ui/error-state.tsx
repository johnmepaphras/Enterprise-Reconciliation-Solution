import { cn } from "@/lib/utils";
import { AlertCircle, RefreshCw, WifiOff, ServerCrash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  variant?: 'inline' | 'card' | 'fullpage';
  errorType?: 'generic' | 'network' | 'server' | 'notfound';
  className?: string;
}

const errorConfig = {
  generic: {
    icon: AlertCircle,
    defaultTitle: 'Something went wrong',
    defaultMessage: 'An unexpected error occurred. Please try again.',
  },
  network: {
    icon: WifiOff,
    defaultTitle: 'Connection Error',
    defaultMessage: 'Unable to connect. Please check your internet connection.',
  },
  server: {
    icon: ServerCrash,
    defaultTitle: 'Server Error',
    defaultMessage: 'The server is temporarily unavailable. Please try again later.',
  },
  notfound: {
    icon: AlertCircle,
    defaultTitle: 'Not Found',
    defaultMessage: 'The requested resource could not be found.',
  },
};

export function ErrorState({
  title,
  message,
  onRetry,
  variant = 'inline',
  errorType = 'generic',
  className,
}: ErrorStateProps) {
  const config = errorConfig[errorType];
  const Icon = config.icon;
  const displayTitle = title || config.defaultTitle;
  const displayMessage = message || config.defaultMessage;

  if (variant === 'inline') {
    return (
      <Alert variant="destructive" className={cn("", className)}>
        <Icon className="h-4 w-4" />
        <AlertTitle>{displayTitle}</AlertTitle>
        <AlertDescription className="flex items-center justify-between">
          <span>{displayMessage}</span>
          {onRetry && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onRetry}
              className="ml-4 shrink-0"
            >
              <RefreshCw className="h-3 w-3 mr-2" />
              Retry
            </Button>
          )}
        </AlertDescription>
      </Alert>
    );
  }

  if (variant === 'card') {
    return (
      <div className={cn(
        "flex flex-col items-center justify-center py-12 px-4 text-center border rounded-lg bg-destructive/5",
        className
      )}>
        <div className="rounded-full bg-destructive/10 p-4 mb-4">
          <Icon className="h-8 w-8 text-destructive" />
        </div>
        <h3 className="text-lg font-medium mb-1">{displayTitle}</h3>
        <p className="text-sm text-muted-foreground max-w-sm mb-4">
          {displayMessage}
        </p>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Again
          </Button>
        )}
      </div>
    );
  }

  // fullpage variant
  return (
    <div className={cn(
      "flex flex-col items-center justify-center min-h-[50vh] px-4 text-center",
      className
    )}>
      <div className="rounded-full bg-destructive/10 p-6 mb-6">
        <Icon className="h-12 w-12 text-destructive" />
      </div>
      <h2 className="text-2xl font-semibold mb-2">{displayTitle}</h2>
      <p className="text-muted-foreground max-w-md mb-6">
        {displayMessage}
      </p>
      {onRetry && (
        <Button onClick={onRetry}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Try Again
        </Button>
      )}
    </div>
  );
}
