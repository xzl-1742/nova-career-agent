import Image from "next/image";
import { cn } from "@/lib/utils";

type NovaPortraitProps = {
  active?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
};

const sizeClasses = {
  sm: "h-14 w-14",
  md: "h-24 w-24",
  lg: "h-36 w-36",
};

export function NovaPortrait({ active = false, className, size = "md" }: NovaPortraitProps) {
  return (
    <div className={cn("nova-portrait", sizeClasses[size], active && "is-active", className)}>
      <Image
        src="/assets/nova-character.png"
        alt="NOVA AI 职业导航员"
        fill
        sizes={size === "lg" ? "144px" : size === "md" ? "96px" : "56px"}
        className="object-cover [object-position:18%_48%]"
        priority={size === "lg"}
      />
    </div>
  );
}
