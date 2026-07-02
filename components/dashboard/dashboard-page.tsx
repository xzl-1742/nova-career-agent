"use client";

import {
  AlertCircle,
  ArrowRight,
  Clock3,
  Cloud,
  FileClock,
  HardDrive,
  RefreshCw,
  Sparkles,
  Target,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { loadAnalysisHistory } from "@/lib/data/analysis";
import { getVisitorId } from "@/lib/storage/analysis";
import type { AnalysisHistoryItem } from "@/lib/supabase/analysis";

export function DashboardPage() {
  const [history, setHistory] = useState<AnalysisHistoryItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      const currentVisitorId = getVisitorId();
      const items = await loadAnalysisHistory(currentVisitorId);

      if (active) {
        setHistory(items);
        setLoaded(true);
      }
    }

    void loadHistory();

    return () => {
      active = false;
    };
  }, []);

  if (!loaded) {
    return <DashboardLoading />;
  }

  return (
    <main className="flex-1">
      <section className="mx-auto w-full max-w-6xl px-6 py-10 md:py-12">
        <div className="tech-panel tech-grid rounded-lg p-6 text-white md:p-8">
          <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-sm text-cyan-50">
                <span className="signal-dot" />
                <FileClock className="h-4 w-4" />
                历史记录
              </div>
              <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-normal md:text-4xl">
                历史记录
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300 md:text-base">
                回看你生成过的职业成长方案，方便持续调整求职方向、简历表达和学习计划。
              </p>
              <div className="data-strip mt-6 h-2 max-w-xl rounded-full bg-white/10" />
            </div>

            <div className="rounded-lg border border-cyan-300/20 bg-cyan-300/10 p-5">
              <p className="font-mono text-xs text-cyan-100">历史方案</p>
              <p className="mt-3 text-2xl font-semibold text-slate-100">{history.length} 份</p>
              <div className="mt-5 flex items-center gap-2 text-sm text-slate-300">
                <Clock3 className="h-4 w-4" />
                最近一次生成后会自动出现在这里
              </div>
            </div>
          </div>
        </div>

        {history.length > 0 ? <HistoryList items={history} /> : <DashboardEmpty />}
      </section>
    </main>
  );
}

function DashboardLoading() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="flex items-center gap-3 rounded-lg border border-border bg-surface px-5 py-4 text-sm text-muted shadow-sm">
        <RefreshCw className="h-4 w-4 animate-spin text-primary" />
        正在读取历史记录
      </div>
    </main>
  );
}

function DashboardEmpty() {
  return (
    <section className="surface-lift mt-6 rounded-lg p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-[#d4af37]/22 bg-[#d4af37]/10 text-primary">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h2 className="mt-5 text-2xl font-semibold text-foreground">还没有历史记录</h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted">
        请先填写学生画像并生成一次职业成长方案。之后你可以在这里回看和复盘。
      </p>
      <div className="mt-6">
        <Button href="/profile" className="gap-2">
          前往画像填写
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </section>
  );
}

function HistoryList({ items }: { items: AnalysisHistoryItem[] }) {
  return (
    <section className="surface-lift mt-6 rounded-lg p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">方案列表</h2>
          <p className="mt-1 text-sm text-muted">点击任意记录可以回看对应分析结果。</p>
        </div>
        <Button href="/profile" variant="secondary" className="gap-2">
          新建画像
          <Sparkles className="h-4 w-4" />
        </Button>
      </div>

      <div className="mt-5 grid gap-3">
        {items.map((item) => (
          <article key={item.id} className="rounded-lg border border-border bg-surface-soft p-4 shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#d4af37]/24 bg-[#d4af37]/10 px-3 py-1 text-xs font-semibold text-[#f2d675]">
                    职业方案
                  </span>
                  <StorageBadge storage={item.storage} />
                  <span className="rounded-full border border-border bg-black/15 px-3 py-1 text-xs font-medium text-muted">
                    {item.source === "deepseek" ? "DeepSeek 分析" : "演示兜底"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-muted">
                    <Clock3 className="h-3.5 w-3.5" />
                    {formatDateTime(item.createdAt)}
                  </span>
                </div>
                <h3 className="mt-3 truncate text-base font-semibold text-foreground">{item.headline}</h3>
                <div className="mt-2 flex flex-wrap gap-2 text-sm text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Target className="h-4 w-4 text-primary" />
                    {item.topDirection}
                  </span>
                  <span>{item.targetSummary}</span>
                </div>
              </div>
              <Button href={`/result?id=${item.id}`} className="shrink-0 gap-2">
                查看结果
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function StorageBadge({ storage }: { storage: AnalysisHistoryItem["storage"] }) {
  const isCloud = storage === "cloud";
  const Icon = isCloud ? Cloud : HardDrive;

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-cyan-300/18 bg-cyan-300/10 px-3 py-1 text-xs font-medium text-cyan-100">
      <Icon className="h-3.5 w-3.5" />
      {isCloud ? "云端已保存" : "本地兜底"}
    </span>
  );
}

function formatDateTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
