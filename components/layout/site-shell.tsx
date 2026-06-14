import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { NovaDock } from "@/components/nova/nova-dock";

type SiteShellProps = {
  children: ReactNode;
};

export function SiteShell({ children }: SiteShellProps) {
  return (
    <div className="site-shell-flow flex min-h-screen flex-col">
      <div className="ambient-flow" aria-hidden="true" />
      <SiteHeader />
      {children}
      <NovaDock />
    </div>
  );
}
