import { cn } from "@/lib/utils";
import { brandConfig } from "@/config/brand";
import ixigoLogo from "@/assets/ixigo-logo.webp";

interface LogoProps {
  variant?: "full" | "icon" | "wordmark";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeClasses = {
  sm: { logo: "h-8", text: "text-lg" },
  md: { logo: "h-10", text: "text-xl" },
  lg: { logo: "h-12", text: "text-2xl" },
  xl: { logo: "h-16", text: "text-3xl" },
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

  // Full variant: logo image
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <LogoImage className={sizes.logo} />
    </div>
  );
}
