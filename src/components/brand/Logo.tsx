import { cn } from "@/lib/utils";
import { brandConfig } from "@/config/brand";

interface LogoProps {
  variant?: "full" | "icon" | "wordmark";
  size?: "sm" | "md" | "lg";
  theme?: "light" | "dark" | "auto";
  className?: string;
}

const sizeClasses = {
  sm: { icon: "w-6 h-6", text: "text-lg" },
  md: { icon: "w-8 h-8", text: "text-xl" },
  lg: { icon: "w-10 h-10", text: "text-2xl" },
};

// Geometric icon representing data convergence/reconciliation
// Two overlapping diamond shapes forming an abstract "alignment" symbol
function LogoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Primary diamond - represents source data */}
      <path
        d="M20 4L32 16L20 28L8 16L20 4Z"
        className="fill-primary"
        opacity="0.9"
      />
      {/* Secondary diamond - represents target data, offset for convergence */}
      <path
        d="M20 12L28 20L20 28L12 20L20 12Z"
        className="fill-accent"
      />
      {/* Center point - represents reconciled/matched state */}
      <circle
        cx="20"
        cy="20"
        r="3"
        className="fill-primary-foreground dark:fill-background"
      />
    </svg>
  );
}

function LogoWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-semibold tracking-tight", className)}>
      {brandConfig.name}
    </span>
  );
}

export function Logo({ variant = "full", size = "md", theme = "auto", className }: LogoProps) {
  const sizes = sizeClasses[size];
  
  // Theme-based text color
  const textColor = theme === "dark" 
    ? "text-sidebar-foreground" 
    : theme === "light" 
      ? "text-foreground" 
      : "text-foreground";

  if (variant === "icon") {
    return <LogoIcon className={cn(sizes.icon, className)} />;
  }

  if (variant === "wordmark") {
    return <LogoWordmark className={cn(sizes.text, textColor, className)} />;
  }

  // Full variant: icon + wordmark
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <LogoIcon className={sizes.icon} />
      <LogoWordmark className={cn(sizes.text, textColor)} />
    </div>
  );
}
