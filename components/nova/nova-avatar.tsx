import { cn } from "@/lib/utils";

type NovaAvatarProps = {
  active?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
};

const sizeClasses = {
  sm: "h-11 w-11",
  md: "h-16 w-16",
  lg: "h-24 w-24",
};

export function NovaAvatar({ active = false, className, size = "md" }: NovaAvatarProps) {
  return (
    <div className={cn("nova-avatar", sizeClasses[size], active && "is-active", className)} aria-hidden="true">
      <span className="nova-avatar-ring nova-avatar-ring-a" />
      <span className="nova-avatar-ring nova-avatar-ring-b" />
      <span className="nova-avatar-node nova-avatar-node-a" />
      <span className="nova-avatar-node nova-avatar-node-b" />
      <span className="nova-avatar-shell">
        <span className="nova-avatar-visor" />
        <span className="nova-avatar-core" />
      </span>
    </div>
  );
}
