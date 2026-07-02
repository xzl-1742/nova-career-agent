"use client";

import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
  Bot,
  BriefcaseBusiness,
  Cloud,
  FileText,
  HardDrive,
  Lightbulb,
  ListChecks,
  Radar,
  RefreshCw,
  ScanLine,
  Sparkles,
  Target,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { loadAnalysisResult } from "@/lib/data/analysis";
import { getAnalysisStorageStatus, type AnalysisStorageStatus } from "@/lib/storage/analysis";
import type { AnalysisResult, JobMatch } from "@/lib/types/analysis";

export function ResultPage() {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [activeLens, setActiveLens] = useState<InsightLens>("strengths");
  const [storageStatus, setStorageStatus] = useState<AnalysisStorageStatus | null>(null);

  useEffect(() => {
    let active = true;

    async function loadResult() {
      const params = new URLSearchParams(window.location.search);
      const id = params.get("id");
      const result = await loadAnalysisResult(id);

      if (active) {
        setAnalysis(result);
        setStorageStatus(resolveStorageStatus(result));
        setLoaded(true);
      }
    }

    void loadResult();

    return () => {
      active = false;
    };
  }, []);

  if (!loaded) {
    return <ResultLoading />;
  }

  if (!analysis) {
    return <ResultEmpty />;
  }

  const topMatch = analysis.jobMatches[0];
  const explorationMatches = analysis.jobMatches.slice(1, 3);
  const analysisQuery = `?id=${encodeURIComponent(analysis.id)}`;

  return (
    <main className="flex-1">
      <section className="mx-auto w-full max-w-6xl px-6 py-10 md:py-12">
        <div className="tech-panel tech-grid rounded-lg p-6 text-white md:p-8">
          <div className="relative grid gap-8 lg:grid-cols-[1.16fr_0.84fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-sm text-cyan-50">
                <span className="signal-dot" />
                <Bot className="h-4 w-4" />
                职业成长方案
              </div>
              <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-normal md:text-4xl">
                {analysis.profileSummary.headline}
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300 md:text-base">
                {analysis.profileSummary.summary}
              </p>
              <div className="data-strip mt-6 h-2 max-w-xl rounded-full bg-white/10" />
              <div className="mt-6 flex flex-wrap gap-2">
                {analysis.profileSummary.tags.map((tag, index) => (
                  <span key={`${tag}-${index}`} className="mono-chip rounded-full px-3 py-1 text-xs text-slate-200">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <PriorityDirectionPanel match={topMatch} />
          </div>
        </div>

        <StorageStatusBanner status={storageStatus} />

        <section className="surface-lift mt-6 rounded-lg p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-cyan">
              <BriefcaseBusiness className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">可探索方向</h2>
              <p className="text-sm text-muted">作为主方向之外的补充选择，便于扩展投递面。</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {explorationMatches.map((match) => (
              <ExplorationDirectionCard key={match.id} match={match} />
            ))}
          </div>
        </section>

        <InsightLensPanel analysis={analysis} activeLens={activeLens} onChange={setActiveLens} />

        <section className="mt-6 grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
          <GrowthFocusPanel analysis={analysis} />
          <ActionPanel analysis={analysis} />
        </section>

        <section className="surface-lift mt-6 rounded-lg p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-lg font-semibold text-foreground">继续查看成长方案</p>
              <p className="mt-1 text-sm text-muted">下一步可以查看简历优化建议和 4 周学习路径。</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button href={`/resume${analysisQuery}`} variant="secondary" className="gap-2">
                简历建议
                <FileText className="h-4 w-4" />
              </Button>
              <Button href={`/roadmap${analysisQuery}`} className="gap-2">
                学习路径
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}

function StorageStatusBanner({ status }: { status: AnalysisStorageStatus | null }) {
  const isCloud = status === "cloud";
  const Icon = isCloud ? Cloud : HardDrive;

  return (
    <section className="mt-4 rounded-lg border border-[#d4af37]/20 bg-[#0d0b08]/72 px-4 py-3 text-sm text-[#d9cfb2] shadow-sm">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-[#f2d675]" />
          <span className="font-semibold text-[#f8f1df]">
            {isCloud ? "云端已保存" : "本地兜底保存"}
          </span>
        </div>
        <p className="leading-6">
          {isCloud
            ? "本次方案已通过匿名会话写入 Supabase，刷新后仍可在历史记录查看。"
            : "当前使用浏览器本地历史记录兜底；配置 Supabase 后会自动切换到云端保存。"}
        </p>
      </div>
    </section>
  );
}

function ResultLoading() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="flex items-center gap-3 rounded-lg border border-border bg-surface px-5 py-4 text-sm text-muted shadow-sm">
        <RefreshCw className="h-4 w-4 animate-spin text-primary" />
        正在读取最近一次职业成长方案
      </div>
    </main>
  );
}

function resolveStorageStatus(result: AnalysisResult | null): AnalysisStorageStatus | null {
  if (!result) {
    return null;
  }

  const savedStatus = getAnalysisStorageStatus(result.id)?.status;

  if (savedStatus) {
    return savedStatus;
  }

  return result.id.startsWith("analysis_") ? "local" : "cloud";
}

function ResultEmpty() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="w-full max-w-xl rounded-lg border border-border bg-surface p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-[#d4af37]/22 bg-[#d4af37]/10 text-primary">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-foreground">还没有可展示的匹配结果</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          请先填写学生画像，系统会生成岗位方向、能力差距和行动建议。
        </p>
        <div className="mt-6">
          <Button href="/profile" className="gap-2">
            前往画像填写
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </main>
  );
}

function PriorityDirectionPanel({ match }: { match: JobMatch }) {
  return (
    <div className="rounded-lg border border-[#d4af37]/24 bg-[#d4af37]/10 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-[#f2d675]">优先推荐方向</p>
        <Radar className="h-5 w-5 text-[#f2d675]" />
      </div>
      <h2 className="mt-4 text-3xl font-semibold tracking-normal">{match.title}</h2>
      <p className="mt-4 text-sm font-semibold text-[#f2d675]">推荐原因：</p>
      <ul className="mt-3 grid gap-2">
        {match.strengths.map((item, index) => (
          <li key={`priority-${index}-${item}`} className="flex items-start gap-2 rounded-md bg-white/[0.08] px-3 py-2 text-sm leading-6 text-slate-200">
            <ScanLine className="mt-1 h-4 w-4 shrink-0 text-[#f2d675]" />
            {item}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm leading-6 text-slate-300">{match.reason}</p>
    </div>
  );
}

function ExplorationDirectionCard({ match }: { match: JobMatch }) {
  return (
    <article className="rounded-lg border border-border bg-surface-soft p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#d4af37]/22 bg-[#d4af37]/10 text-primary shadow-sm">
          <Lightbulb className="h-5 w-5" />
        </div>
        <h3 className="text-base font-semibold text-foreground">{match.title}</h3>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted">适合原因：{match.strengths[0] ?? match.reason}</p>
    </article>
  );
}

type InsightLens = "strengths" | "gaps" | "actions";

function InsightLensPanel({
  analysis,
  activeLens,
  onChange,
}: {
  analysis: AnalysisResult;
  activeLens: InsightLens;
  onChange: (lens: InsightLens) => void;
}) {
  const panels = {
    strengths: {
      title: "优势证据",
      label: "优势",
      icon: BadgeCheck,
      items: analysis.gapAnalysis.coreSkillsReady,
      summary: "这些内容适合在简历、面试自我介绍和项目讲解里优先展开。",
    },
    gaps: {
      title: "补强雷达",
      label: "补强",
      icon: Target,
      items: analysis.gapAnalysis.priorityGaps,
      summary: "这些短板会影响投递和面试表现，应该优先转化为练习任务。",
    },
    actions: {
      title: "行动指令",
      label: "行动",
      icon: ListChecks,
      items: analysis.actionPlan.nextActions,
      summary: "从今天开始推进的动作，帮助你把建议真正落实到简历、作品集和投递中。",
    },
  } satisfies Record<InsightLens, { title: string; label: string; icon: typeof BadgeCheck; items: string[]; summary: string }>;

  const activePanel = panels[activeLens];
  const ActiveIcon = activePanel.icon;

  return (
    <section className="tech-panel tech-grid mt-6 rounded-lg p-5 text-white">
      <div className="relative grid gap-5 lg:grid-cols-[0.76fr_1.24fr]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-xs text-cyan-50">
            <span className="signal-dot" />
            分析视图
          </div>
          <h2 className="mt-4 text-2xl font-semibold">报告分析面板</h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            切换不同维度，快速理解当前方向、已有优势和下一步行动。
          </p>
          <div className="mt-5 grid gap-2">
            {(Object.keys(panels) as InsightLens[]).map((lens) => {
              const panel = panels[lens];
              const Icon = panel.icon;
              const selected = activeLens === lens;

              return (
                <button
                  key={lens}
                  type="button"
                  onClick={() => onChange(lens)}
                  className={
                    selected
                      ? "spotlight-card rounded-md border border-[#d4af37]/30 bg-[#d4af37]/[0.12] px-3 py-3 text-left"
                      : "spotlight-card rounded-md border border-white/10 bg-white/[0.06] px-3 py-3 text-left text-slate-300 transition hover:border-[#d4af37]/30 hover:bg-white/[0.09]"
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className={selected ? "h-4 w-4 text-[#f2d675]" : "h-4 w-4 text-slate-400"} />
                    <span className="text-sm font-semibold">{panel.title}</span>
                    <span className="ml-auto text-xs text-slate-400">{panel.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="beam-border rounded-lg p-px">
          <div className="rounded-lg bg-slate-950/95 p-5">
            <div className="moving-beam top-0" />
            <div className="relative flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-md border border-[#d4af37]/22 bg-[#d4af37]/10 text-primary">
                <ActiveIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-cyan-100">{activePanel.label}</p>
                <h3 className="mt-1 text-xl font-semibold">{activePanel.title}</h3>
              </div>
            </div>
            <p className="relative mt-4 text-sm leading-6 text-slate-300">{activePanel.summary}</p>
            <div className="relative mt-5 grid gap-3">
              {activePanel.items.map((item, index) => (
                <div
                  key={`${activeLens}-${index}-${item}`}
                  className="feed-item rounded-md border border-white/10 bg-white/[0.07] px-4 py-3 text-sm leading-6 text-slate-200"
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <span className="mr-2 text-xs font-semibold text-[#f2d675]">0{index + 1}</span>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function GrowthFocusPanel({ analysis }: { analysis: AnalysisResult }) {
  return (
    <section className="surface-lift rounded-lg p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-cyan">
          <Target className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">成长重点</h2>
          <p className="text-sm text-muted">从已有优势出发，确定下一阶段最该补强的内容。</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-muted">{analysis.gapAnalysis.summary}</p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <InfoList icon={BadgeCheck} title="当前优势" items={analysis.gapAnalysis.coreSkillsReady} tone="positive" />
        <InfoList icon={Target} title="重点补强" items={analysis.gapAnalysis.priorityGaps} tone="warning" />
      </div>
    </section>
  );
}

function ActionPanel({ analysis }: { analysis: AnalysisResult }) {
  return (
    <section className="surface-lift rounded-lg p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-cyan">
          <ListChecks className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">求职行动计划</h2>
          <p className="text-sm text-muted">从今天开始能执行的下一步</p>
        </div>
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <InfoList icon={Sparkles} title="下一步行动" items={analysis.actionPlan.nextActions} />
        <InfoList icon={BookOpenCheck} title="作品集建议" items={analysis.actionPlan.portfolioSuggestions} />
      </div>
    </section>
  );
}

function InfoList({
  icon: Icon,
  title,
  items,
  tone = "default",
  className,
}: {
  icon: typeof BadgeCheck;
  title: string;
  items: string[];
  tone?: "default" | "positive" | "warning";
  className?: string;
}) {
  const toneClass =
    tone === "positive" ? "text-emerald-600" : tone === "warning" ? "text-amber-600" : "text-primary";

  return (
    <div className={className}>
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Icon className={`h-4 w-4 ${toneClass}`} />
        {title}
      </div>
      <ul className="mt-3 grid gap-2">
        {items.map((item, index) => (
          <li key={`${title}-${index}-${item}`} className="rounded-md bg-surface-soft px-3 py-2 text-sm leading-6 text-muted">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
