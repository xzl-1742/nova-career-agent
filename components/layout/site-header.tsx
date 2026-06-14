"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, History, Map, Radar, UserRound } from "lucide-react";
import { NovaLogo } from "@/components/brand/nova-logo";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/profile", label: "NOVA 画像", shortLabel: "画像", icon: UserRound },
  { href: "/result", label: "职业报告", shortLabel: "报告", icon: Radar },
  { href: "/resume", label: "简历优化", shortLabel: "简历", icon: FileText },
  { href: "/roadmap", label: "成长路线", shortLabel: "路线", icon: Map },
  { href: "/dashboard", label: "历史航线", shortLabel: "历史", icon: History },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[#d4af37]/18 bg-[#070706]/86 backdrop-blur-2xl">
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#d4af37]/55 to-transparent" />
      <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-3 leading-none" aria-label="返回首页">
          <NovaLogo size="sm" />
        </Link>

        <nav
          aria-label="主导航"
          className="hidden items-center gap-1 rounded-lg border border-[#d4af37]/20 bg-[#0d0b08]/82 p-1 shadow-[0_18px_60px_rgba(0,0,0,0.28)] md:flex"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative inline-flex min-h-10 items-center gap-2 overflow-hidden rounded-md border px-3 py-2 text-sm font-medium transition",
                  active
                    ? "border-[#d4af37]/40 bg-[#d4af37]/14 text-[#f8f1df]"
                    : "border-transparent text-[#a99a70] hover:border-[#d4af37]/18 hover:bg-white/[0.045] hover:text-[#f2d675]",
                )}
              >
                <span
                  className={cn(
                    "absolute inset-x-3 bottom-0 h-px translate-y-px bg-gradient-to-r from-transparent via-[#f2d675] to-transparent opacity-0 transition",
                    active && "translate-y-0 opacity-100",
                  )}
                />
                <Icon className={cn("h-4 w-4", active ? "text-[#f2d675]" : "text-[#7f7350] group-hover:text-[#d4af37]")} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <nav aria-label="移动导航" className="grid grid-cols-5 gap-1 md:hidden">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-10 min-w-10 flex-col items-center justify-center rounded-md border px-2 py-1 text-[10px] font-medium transition",
                  active
                    ? "border-[#d4af37]/40 bg-[#d4af37]/14 text-[#f2d675]"
                    : "border-transparent text-[#a99a70] hover:bg-white/[0.045]",
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="mt-0.5 leading-3">{item.shortLabel}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
