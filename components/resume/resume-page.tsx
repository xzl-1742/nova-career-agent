"use client";

import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  FileText,
  Lightbulb,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Tags,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { loadAnalysisResult } from "@/lib/data/analysis";
import type { AnalysisResult } from "@/lib/types/analysis";

export function ResumePage() {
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
    return <ResumeLoading />;
  }

  if (!analysis) {
    return <ResumeEmpty />;
  }

  const topDirection = analysis.jobMatches[0]?.title ?? "目标方向";
  const advice = analysis.resumeAdvice;
  const analysisQuery = `?id=${encodeURIComponent(analysis.id)}`;

  return (
    <main className="flex-1">
      <section className="mx-auto w-full max-w-6xl px-6 py-10 md:py-12">
        <div className="tech-panel tech-grid rounded-lg p-6 text-white md:p-8">
          <div className="relative grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-sm text-cyan-50">
                <span className="signal-dot" />
                <FileText className="h-4 w-4" />
                简历优化
              </div>
              <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-normal md:text-4xl">
                简历优化建议
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300 md:text-base">
                围绕“{topDirection}”方向，把项目经历、技能关键词和成果表达打磨成更适合投递的简历证据。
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

            <div className="rounded-lg border border-[#d4af37]/24 bg-[#d4af37]/10 p-5">
              <p className="text-xs font-semibold text-[#f2d675]">建议聚焦</p>
              <h2 className="mt-4 text-2xl font-semibold tracking-normal">{topDirection}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                简历不需要堆满所有技能，优先把最相关的项目、技术动作和结果讲清楚。
              </p>
            </div>
          </div>
        </div>

        <section className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <AdvicePanel
            icon={Sparkles}
            title="经历改写建议"
            description="把项目从“做过什么”改成“解决什么问题、怎么做、带来什么结果”。"
            items={advice.experienceRewriteSuggestions}
          />
          <KeywordPanel keywords={advice.skillKeywords} />
        </section>

        <section className="mt-6 grid gap-5 lg:grid-cols-2">
          <AdvicePanel
            icon={BadgeCheck}
            title="项目亮点"
            description="投递和面试时最值得展开的项目证据。"
            items={advice.projectHighlights}
            tone="positive"
          />
          <AdvicePanel
            icon={ShieldAlert}
            title="风险提醒"
            description="这些问题会削弱简历可信度，需要在投递前修掉。"
            items={advice.riskWarnings}
            tone="warning"
          />
        </section>

        <section className="surface-lift mt-6 rounded-lg p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-lg font-semibold text-foreground">继续查看学习路径</p>
              <p className="mt-1 text-sm text-muted">下一步把简历建议转化成 4 周可执行成长计划。</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button href={`/result${analysisQuery}`} variant="secondary" className="gap-2">
                返回结果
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

function ResumeLoading() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="flex items-center gap-3 rounded-lg border border-border bg-surface px-5 py-4 text-sm text-muted shadow-sm">
        <RefreshCw className="h-4 w-4 animate-spin text-primary" />
        正在读取简历优化建议
      </div>
    </main>
  );
}

function ResumeEmpty() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="w-full max-w-xl rounded-lg border border-border bg-surface p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-[#d4af37]/22 bg-[#d4af37]/10 text-primary">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-foreground">还没有可展示的简历建议</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          请先填写学生画像并生成职业成长方案，系统会基于分析结果给出简历优化建议。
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

function AdvicePanel({
  icon: Icon,
  title,
  description,
  items,
  tone = "default",
}: {
  icon: typeof Sparkles;
  title: string;
  description: string;
  items: string[];
  tone?: "default" | "positive" | "warning";
}) {
  const toneClass =
    tone === "positive" ? "text-emerald-600" : tone === "warning" ? "text-amber-600" : "text-primary";

  return (
    <section className="surface-lift rounded-lg p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-ink text-cyan">
          <Icon className={`h-5 w-5 ${toneClass}`} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
        </div>
      </div>
      <ul className="mt-5 grid gap-3">
        {items.map((item, index) => (
          <li key={`${title}-${index}-${item}`} className="rounded-md bg-surface-soft px-4 py-3 text-sm leading-6 text-muted">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function KeywordPanel({ keywords }: { keywords: string[] }) {
  return (
    <section className="surface-lift rounded-lg p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-ink text-cyan">
          <Tags className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">技能关键词</h2>
          <p className="mt-1 text-sm leading-6 text-muted">适合放进简历技能栏、项目描述和投递关键词中的高相关词。</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {keywords.length ? (
          keywords.map((keyword, index) => (
            <span key={`${keyword}-${index}`} className="rounded-full border border-[#d4af37]/24 bg-[#d4af37]/10 px-3 py-1.5 text-sm font-medium text-[#f2d675]">
              {keyword}
            </span>
          ))
        ) : (
          <span className="rounded-md bg-surface-soft px-4 py-3 text-sm text-muted">暂无关键词，请先补充技能和项目技术栈。</span>
        )}
      </div>
      <div className="mt-5 rounded-md border border-[#d4af37]/24 bg-[#d4af37]/10 px-4 py-3 text-sm leading-6 text-[#d9cfb2]">
        <Lightbulb className="mr-2 inline h-4 w-4 text-[#f2d675]" />
        关键词不要只堆在技能栏，最好自然嵌入项目描述中。
      </div>
    </section>
  );
}
