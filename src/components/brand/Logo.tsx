import { cn } from "@/lib/utils";
import { brandConfig } from "@/config/brand";
import ixigoLogo from "@/assets/ixigo-logo.png";

interface LogoProps {
  variant?: "full" | "icon" | "wordmark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: { logo: "h-6", text: "text-lg" },
  md: { logo: "h-8", text: "text-xl" },
  lg: { logo: "h-10", text: "text-2xl" },
};

function LogoImage({ className }: { className?: string }) {
  return (
    <img
      src={ixigoLogo}
      alt={brandConfig.name}
      className={cn("object-contain", className)}
    />
  );
}

function LogoWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-semibold tracking-tight text-foreground", className)}>
      {brandConfig.tagline}
    </span>
  );
}

export function Logo({ variant = "full", size = "md", className }: LogoProps) {
  const sizes = sizeClasses[size];

  if (variant === "icon") {
    return <LogoImage className={cn(sizes.logo, className)} />;
  }

  if (variant === "wordmark") {
    return <LogoWordmark className={cn(sizes.text, className)} />;
  }

  // Full variant: logo image + tagline
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <LogoImage className={sizes.logo} />
    </div>
  );
}
