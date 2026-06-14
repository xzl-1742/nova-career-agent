import {
  ArrowRight,
  Bot,
  BrainCircuit,
  CheckCircle2,
  FileText,
  LineChart,
  Route,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { NovaLogo } from "@/components/brand/nova-logo";
import { AgentDemoPanel } from "@/components/home/agent-demo-panel";
import { NovaPortrait } from "@/components/nova/nova-portrait";
import { Button } from "@/components/ui/button";

const capabilityCards = [
  {
    title: "简历自动识别",
    description: "直接粘贴或拖入简介，快速提取学校、技能、项目与实习经历。",
    icon: UploadCloud,
  },
  {
    title: "职业方向推理",
    description: "根据真实画像生成优先推荐方向，而不是用分数做测评包装。",
    icon: BrainCircuit,
  },
  {
    title: "求职材料优化",
    description: "把项目和实习经历转成简历关键词、亮点和风险提醒。",
    icon: FileText,
  },
  {
    title: "四周行动路径",
    description: "输出练习项目、作品集、投递和面试准备的连续计划。",
    icon: Route,
  },
];

const dashboardMetrics = [
  { label: "优先方向", value: "AI 应用开发" },
  { label: "补强重点", value: "工程化表达" },
  { label: "下一动作", value: "优化项目描述" },
];

export function HomePage() {
  return (
    <main className="min-h-screen flex-1 bg-[#070706] text-[#f8f1df]">
      <HeroSection />
      <ProductPreviewSection />
      <CapabilitySection />
    </main>
  );
}

function HeroSection() {
  return (
    <section className="relative overflow-hidden px-6 pb-14 pt-12 md:pt-16">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_18%,rgba(212,175,55,0.24),transparent_31%),radial-gradient(circle_at_74%_28%,rgba(140,112,38,0.18),transparent_34%),linear-gradient(180deg,#080807,#12100c_48%,#070706)]" />
      <div className="absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(212,175,55,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(212,175,55,0.1)_1px,transparent_1px)] [background-size:48px_48px]" />

      <div className="relative mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-3 py-1 text-sm text-[#f7d778]">
            <Sparkles className="h-4 w-4" />
            智能求职规划
          </div>
          <div className="mt-7">
            <NovaLogo size="lg" showSubtitle={false} />
            <h1 className="sr-only">NOVA</h1>
          </div>
          <p className="brand-display mt-5 text-2xl font-semibold text-[#f5deb3] md:text-3xl">
            大学生职业成长智能体
          </p>
          <p className="mt-6 max-w-xl text-base leading-8 text-[#cfc3a3]">
            上传简历或填写经历，NOVA 会为你规划一条从岗位方向、能力补强到投递行动的求职路径。
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Button href="/profile" className="gap-2 bg-[#d4af37] text-[#16120a] hover:bg-[#f2d675]">
              开始生成方案
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              href="/dashboard"
              variant="secondary"
              className="gap-2 border-[#d4af37]/25 bg-white/[0.06] text-[#f8f1df] hover:bg-white/[0.1]"
            >
              查看历史记录
              <LineChart className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {dashboardMetrics.map((metric) => (
              <div key={metric.label} className="rounded-lg border border-[#d4af37]/18 bg-white/[0.055] p-4">
                <p className="text-xs font-semibold text-[#a9904a]">{metric.label}</p>
                <p className="brand-display mt-2 text-sm font-semibold text-[#f8f1df]">{metric.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-5 rounded-[28px] bg-[#d4af37]/12 blur-2xl" />
          <div className="absolute -right-3 -top-5 z-10 rounded-full border border-[#d4af37]/28 bg-[#090806]/82 p-2 shadow-[0_18px_50px_rgba(0,0,0,0.42)] backdrop-blur-xl md:-right-5">
            <NovaPortrait size="md" active />
          </div>
          <AgentDemoPanel />
        </div>
      </div>
    </section>
  );
}

function ProductPreviewSection() {
  return (
    <section className="relative mx-auto w-full max-w-6xl px-6 pb-12">
      <div className="overflow-hidden rounded-lg border border-[#d4af37]/20 bg-[#0f0d09] shadow-2xl shadow-black/40">
        <div className="flex items-center justify-between border-b border-[#d4af37]/15 bg-white/[0.035] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#d4af37] text-[#141007]">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <p className="brand-display text-sm font-semibold text-[#f8f1df]">职业成长工作台</p>
              <p className="mt-1 text-xs text-[#8d7a45]">画像、分析、建议与路径集中展示</p>
            </div>
          </div>
        </div>

        <div className="grid gap-0 lg:grid-cols-[0.72fr_1.28fr]">
          <div className="border-b border-[#d4af37]/15 p-5 lg:border-b-0 lg:border-r">
            <p className="text-xs font-semibold text-[#a9904a]">学生画像</p>
            <h2 className="mt-3 text-2xl font-semibold text-[#f8f1df]">从简历生成画像</h2>
            <div className="mt-5 grid gap-3">
              {["软件工程 / 大三", "Python · React · LangChain", "AI 产品开发实践", "深圳实习"].map((item) => (
                <div key={item} className="flex items-center gap-2 rounded-md border border-[#d4af37]/14 bg-white/[0.045] px-3 py-3 text-sm text-[#d9cfb2]">
                  <CheckCircle2 className="h-4 w-4 text-[#d4af37]" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 p-5 md:grid-cols-3">
            <PreviewColumn title="推荐方向" items={["AI 应用开发", "前端开发", "数据分析"]} />
            <PreviewColumn title="重点补强" items={["工程化能力", "项目展示能力", "简历量化表达"]} />
            <PreviewColumn title="行动计划" items={["重写项目经历", "完成作品集", "准备面试问答"]} />
          </div>
        </div>
      </div>
    </section>
  );
}

function PreviewColumn({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-lg border border-[#d4af37]/14 bg-black/20 p-4">
      <p className="font-mono text-xs text-[#a9904a]">{title}</p>
      <div className="mt-4 grid gap-3">
        {items.map((item) => (
          <div key={item} className="rounded-md bg-white/[0.055] px-3 py-3 text-sm text-[#f1e7c8]">
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

function CapabilitySection() {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 pb-16">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm text-[#d4af37]">你可以得到什么</p>
          <h2 className="mt-3 text-3xl font-semibold text-[#f8f1df]">
            从不确定方向，到知道下一步怎么做
          </h2>
        </div>
        <p className="max-w-2xl text-sm leading-6 text-[#cfc3a3]">
          NOVA 会把你的背景、技能和经历整理成清晰的求职计划，帮助你更快准备实习和校招。
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {capabilityCards.map((item) => {
          const Icon = item.icon;

          return (
            <article key={item.title} className="spotlight-card rounded-lg border border-[#d4af37]/16 bg-white/[0.045] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#d4af37] text-[#141007]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-base font-semibold text-[#f8f1df]">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-[#beb290]">{item.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
