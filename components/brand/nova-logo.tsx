import { cn } from "@/lib/utils";

type NovaLogoProps = {
  className?: string;
  markClassName?: string;
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
};

const sizeClass = {
  sm: {
    mark: "h-9 w-9",
    title: "text-base",
    subtitle: "text-[11px]",
  },
  md: {
    mark: "h-12 w-12",
    title: "text-xl",
    subtitle: "text-xs",
  },
  lg: {
    mark: "h-20 w-20",
    title: "text-5xl md:text-7xl",
    subtitle: "text-sm md:text-base",
  },
};

export function NovaLogo({
  className,
  markClassName,
  size = "md",
  showSubtitle = true,
}: NovaLogoProps) {
  const sizing = sizeClass[size];

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className={cn("nova-logo-mark shrink-0", sizing.mark, markClassName)} aria-hidden="true">
        <svg viewBox="0 0 64 64" role="img">
          <defs>
            <linearGradient id="nova-logo-gold" x1="14" x2="52" y1="10" y2="54">
              <stop offset="0%" stopColor="#fff0b8" />
              <stop offset="48%" stopColor="#d4af37" />
              <stop offset="100%" stopColor="#7c5b16" />
            </linearGradient>
            <linearGradient id="nova-logo-line" x1="8" x2="56" y1="44" y2="14">
              <stop offset="0%" stopColor="#7c5b16" />
              <stop offset="55%" stopColor="#f2d675" />
              <stop offset="100%" stopColor="#fff6d7" />
            </linearGradient>
          </defs>
          <path
            className="nova-logo-mark-core"
            d="M32 7.5 51.5 52 32 43.8 12.5 52 32 7.5Z"
            fill="url(#nova-logo-gold)"
          />
          <path d="M32 16.5 40.8 42.2 32 38.5 23.2 42.2 32 16.5Z" fill="#080706" opacity="0.86" />
          <path className="nova-logo-route" d="M12 39.5C21.5 28.5 34.5 21 52 16" fill="none" stroke="url(#nova-logo-line)" strokeLinecap="round" strokeWidth="3.2" />
          <circle cx="52" cy="16" r="3.2" fill="#fff0b8" />
          <circle cx="12" cy="39.5" r="2.4" fill="#d4af37" />
        </svg>
      </div>
      <div className="leading-none">
        <div className={cn("brand-display font-semibold text-[#f8f1df]", sizing.title)}>NOVA</div>
        {showSubtitle ? (
          <div className={cn("mt-1 text-[#bda762]", sizing.subtitle)}>大学生职业成长智能体</div>
        ) : null}
      </div>
    </div>
  );
}
