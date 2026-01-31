import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

interface SangamLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

export const SangamLogo = ({ className, size = "md", showText = true }: SangamLogoProps) => {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-14 h-14",
  };

  const textSizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  return (
    <div className={cn("flex items-center gap-3", className)}>
      {/* Indian Flag-inspired Shield Emblem */}
      <div className={cn("relative emblem-glow", sizeClasses[size])}>
        <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          {/* Shield base */}
          <path
            d="M20 2L36 10V22C36 30 28 36 20 38C12 36 4 30 4 22V10L20 2Z"
            fill="url(#shieldGradient)"
            stroke="url(#borderGradient)"
            strokeWidth="1.5"
          />
          {/* Inner design - Abstract node network */}
          <circle cx="20" cy="16" r="3" fill="hsl(30, 100%, 50%)" />
          <circle cx="12" cy="24" r="2" fill="hsl(0, 0%, 100%)" opacity="0.8" />
          <circle cx="28" cy="24" r="2" fill="hsl(140, 50%, 35%)" />
          <line x1="20" y1="16" x2="12" y2="24" stroke="hsl(0, 0%, 100%)" strokeWidth="1" opacity="0.6" />
          <line x1="20" y1="16" x2="28" y2="24" stroke="hsl(0, 0%, 100%)" strokeWidth="1" opacity="0.6" />
          <line x1="12" y1="24" x2="28" y2="24" stroke="hsl(0, 0%, 100%)" strokeWidth="1" opacity="0.4" />
          
          <defs>
            <linearGradient id="shieldGradient" x1="20" y1="2" x2="20" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="hsl(30, 100%, 50%)" stopOpacity="0.2" />
              <stop offset="50%" stopColor="hsl(220, 30%, 12%)" />
              <stop offset="100%" stopColor="hsl(140, 50%, 35%)" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="borderGradient" x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="hsl(30, 100%, 50%)" />
              <stop offset="50%" stopColor="hsl(0, 0%, 60%)" />
              <stop offset="100%" stopColor="hsl(140, 50%, 35%)" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      
      {showText && (
        <span className={cn("font-bold tracking-wider", textSizeClasses[size])}>
          <span className="text-sangam-saffron">SAN</span>
          <span className="text-foreground">GAM</span>
        </span>
      )}
    </div>
  );
};

export default SangamLogo;
