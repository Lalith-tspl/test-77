import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  variant?: "default" | "icon-only";
}

export function Logo({ className, variant = "default" }: LogoProps) {
  if (variant === "icon-only") {
    return (
      <div className={cn("flex items-center justify-center", className)}>
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Medical Cross with DNA Helix */}
          <g>
            {/* Background Circle */}
            <circle cx="16" cy="16" r="15" className="fill-primary/10" />
            
            {/* Medical Cross */}
            <path
              d="M16 6V26M10 16H22"
              className="stroke-primary"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            
            {/* DNA Helix Strands */}
            <path
              d="M12 10C13 11 15 11 16 10C17 11 19 11 20 10"
              className="stroke-primary"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.7"
            />
            <path
              d="M12 22C13 21 15 21 16 22C17 21 19 21 20 22"
              className="stroke-primary"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.7"
            />
            
            {/* Connecting Lines */}
            <line
              x1="13"
              y1="13"
              x2="19"
              y2="13"
              className="stroke-primary"
              strokeWidth="1"
              opacity="0.5"
            />
            <line
              x1="13"
              y1="19"
              x2="19"
              y2="19"
              className="stroke-primary"
              strokeWidth="1"
              opacity="0.5"
            />
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {/* Icon */}
      <div className="flex items-center justify-center">
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Background Circle */}
          <circle cx="16" cy="16" r="15" className="fill-primary/10" />
          
          {/* Medical Cross */}
          <path
            d="M16 6V26M10 16H22"
            className="stroke-primary"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          
          {/* DNA Helix Strands */}
          <path
            d="M12 10C13 11 15 11 16 10C17 11 19 11 20 10"
            className="stroke-primary"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M12 22C13 21 15 21 16 22C17 21 19 21 20 22"
            className="stroke-primary"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.7"
          />
          
          {/* Connecting Lines */}
          <line
            x1="13"
            y1="13"
            x2="19"
            y2="13"
            className="stroke-primary"
            strokeWidth="1"
            opacity="0.5"
          />
          <line
            x1="13"
            y1="19"
            x2="19"
            y2="19"
            className="stroke-primary"
            strokeWidth="1"
            opacity="0.5"
          />
        </svg>
      </div>
      
      {/* Text */}
      <div className="flex flex-col">
        <span className="text-lg font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
          BioDocsAI
        </span>
        <span className="text-[10px] text-muted-foreground -mt-1">
          Medical Intelligence
        </span>
      </div>
    </div>
  );
}
