import { cn } from "@/lib/utils";
import { brandConfig } from "@/config/brand";
import reconiqIcon from "@/assets/reconiq-icon.png";

interface LogoProps {
  variant?: "full" | "icon" | "wordmark";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeClasses = {
  sm: { icon: "h-7 w-7", text: "text-lg", gap: "gap-2" },
  md: { icon: "h-8 w-8", text: "text-xl", gap: "gap-2" },
  lg: { icon: "h-10 w-10", text: "text-2xl", gap: "gap-3" },
  xl: { icon: "h-12 w-12", text: "text-3xl", gap: "gap-3" },
};

function LogoIcon({ className }: { className?: string }) {
  return (
    <img
      src={reconiqIcon}
      alt={brandConfig.name}
      className={cn("object-contain", className)}
    />
  );
}

function LogoWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-bold tracking-tight", className)}>
      <span className="text-foreground">Recon</span>
      <span className="text-primary">IQ</span>
    </span>
  );
}

export function Logo({ variant = "full", size = "md", className }: LogoProps) {
  const sizes = sizeClasses[size];

  if (variant === "icon") {
    return <LogoIcon className={cn(sizes.icon, className)} />;
  }

  if (variant === "wordmark") {
    return <LogoWordmark className={cn(sizes.text, className)} />;
  }

  // Full variant: icon + wordmark
  return (
    <div className={cn("flex items-center", sizes.gap, className)}>
      <LogoIcon className={sizes.icon} />
      <LogoWordmark className={sizes.text} />
    </div>
  );
}
