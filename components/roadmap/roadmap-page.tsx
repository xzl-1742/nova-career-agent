"use client";

import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  FileText,
  Flag,
  ListChecks,
  RefreshCw,
  Rocket,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { loadAnalysisResult } from "@/lib/data/analysis";
import type { AnalysisResult, RoadmapWeek } from "@/lib/types/analysis";

const weekLabels = ["第 1 周", "第 2 周", "第 3 周", "第 4 周"];

export function RoadmapPage() {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadResult() {
      const params = new URLSearchParams(window.location.search);
      const id = params.get("id");
      const result = await loadAnalysisResult(id);

      if (active) {
        setAnalysis(result);
        setLoaded(true);
      }
    }

    void loadResult();

    return () => {
      active = false;
    };
  }, []);

  if (!loaded) {
    return <RoadmapLoading />;
  }

  if (!analysis) {
    return <RoadmapEmpty />;
  }

  const topDirection = analysis.jobMatches[0]?.title ?? "目标方向";
  const weeks = [analysis.roadmap.week1, analysis.roadmap.week2, analysis.roadmap.week3, analysis.roadmap.week4];
  const analysisQuery = `?id=${encodeURIComponent(analysis.id)}`;

  return (
    <main className="flex-1">
      <section className="mx-auto w-full max-w-6xl px-6 py-10 md:py-12">
        <div className="tech-panel tech-grid rounded-lg p-6 text-white md:p-8">
          <div className="relative grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-sm text-cyan-50">
                <span className="signal-dot" />
                <CalendarDays className="h-4 w-4" />
                四周成长计划
              </div>
              <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-normal md:text-4xl">
                4 周学习路径
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300 md:text-base">
                围绕“{topDirection}”方向，把能力补强、作品集展示和投递动作压缩成一条可以执行的 4 周路径。
              </p>
              <div className="data-strip mt-6 h-2 max-w-xl rounded-full bg-white/10" />
              <div className="mt-6 flex flex-wrap gap-2">
                <span className="mono-chip rounded-full px-3 py-1 text-xs text-slate-200">
                  每周 {analysis.profile.weeklyStudyHours} 小时
                </span>
                <span className="mono-chip rounded-full px-3 py-1 text-xs text-slate-200">
                  {analysis.profile.jobType}
                </span>
                <span className="mono-chip rounded-full px-3 py-1 text-xs text-slate-200">
                  {analysis.profile.targetCity}
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-[#d4af37]/24 bg-[#d4af37]/10 p-5">
              <p className="text-xs font-semibold text-[#f2d675]">路径目标</p>
              <h2 className="mt-4 text-2xl font-semibold tracking-normal">从画像到投递闭环</h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                每周都要产出可展示材料，避免只学习不沉淀。
              </p>
            </div>
          </div>
        </div>

        <section className="mt-6 grid gap-4 lg:grid-cols-4">
          {weeks.map((week, index) => (
            <WeekCard key={`${weekLabels[index]}-${week.title}`} label={weekLabels[index]} week={week} />
          ))}
        </section>

        <section className="mt-6 grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
          <ActionList
            icon={Rocket}
            title="推荐练习项目"
            description="用于补强作品集和真实投递材料的实践任务。"
            items={analysis.roadmap.practiceProjects}
          />
          <ActionList
            icon={Flag}
            title="投递建议"
            description="把学习产出转化成真实求职动作。"
            items={analysis.roadmap.applicationSuggestions}
          />
        </section>

        <section className="mt-6 grid gap-5 lg:grid-cols-2">
          <ActionList
            icon={ListChecks}
            title="下一步行动"
            description="今天就可以开始做的任务。"
            items={analysis.actionPlan.nextActions}
          />
          <ActionList
            icon={BookOpenCheck}
            title="面试准备"
            description="围绕项目和短板提前准备面试材料。"
            items={analysis.actionPlan.interviewPreparation}
          />
        </section>

        <section className="surface-lift mt-6 rounded-lg p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-lg font-semibold text-foreground">继续完善你的求职准备</p>
              <p className="mt-1 text-sm text-muted">可以返回结果页复盘方向，也可以继续查看简历建议。</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button href={`/resume${analysisQuery}`} variant="secondary" className="gap-2">
                简历建议
                <FileText className="h-4 w-4" />
              </Button>
              <Button href={`/result${analysisQuery}`} className="gap-2">
                返回结果
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}

function RoadmapLoading() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="flex items-center gap-3 rounded-lg border border-border bg-surface px-5 py-4 text-sm text-muted shadow-sm">
        <RefreshCw className="h-4 w-4 animate-spin text-primary" />
        正在读取 4 周学习路径
      </div>
    </main>
  );
}

function RoadmapEmpty() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="w-full max-w-xl rounded-lg border border-border bg-surface p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-[#d4af37]/22 bg-[#d4af37]/10 text-primary">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-foreground">还没有可展示的学习路径</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          请先填写学生画像并生成职业成长方案，系统会基于分析结果给出 4 周学习路径。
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

function WeekCard({ label, week }: { label: string; week: RoadmapWeek }) {
  return (
    <article className="surface-lift rounded-lg p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-full border border-[#d4af37]/24 bg-[#d4af37]/10 px-3 py-1 text-xs font-semibold text-[#f2d675]">
          {label}
        </span>
        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
      </div>
      <h2 className="mt-4 text-base font-semibold leading-6 text-foreground">{week.title}</h2>
      <TaskGroup title="目标" items={week.goals} />
      <TaskGroup title="产出" items={week.deliverables} />
    </article>
  );
}

function TaskGroup({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="mt-4">
      <p className="text-xs font-semibold text-slate-500">{title}</p>
      <ul className="mt-2 grid gap-2">
        {items.map((item, index) => (
          <li key={`${title}-${index}-${item}`} className="text-sm leading-6 text-muted">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ActionList({
  icon: Icon,
  title,
  description,
  items,
}: {
  icon: typeof Sparkles;
  title: string;
  description: string;
  items: string[];
}) {
  return (
    <section className="surface-lift rounded-lg p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-ink text-cyan">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
        </div>
      </div>
      <ul className="mt-5 grid gap-3">
        {items.map((item, index) => (
          <li key={`${title}-${index}-${item}`} className="rounded-md bg-surface-soft px-4 py-3 text-sm leading-6 text-muted">
            <BadgeCheck className="mr-2 inline h-4 w-4 text-cyan" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
