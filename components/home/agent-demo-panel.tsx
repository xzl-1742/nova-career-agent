"use client";

import {
  Bot,
  BrainCircuit,
  CheckCircle2,
  ClipboardList,
  FileSearch,
  Route,
  ScanLine,
  UploadCloud,
} from "lucide-react";
import { useEffect, useState } from "react";

const stages = [
  {
    title: "简历导入",
    subtitle: "读取文本简历 / 个人简介",
    command: "读取简历内容",
    output: "识别学校、专业、技能、项目与实习经历",
    icon: UploadCloud,
  },
  {
    title: "画像建模",
    subtitle: "生成结构化职业画像",
    command: "整理学生画像",
    output: "形成可用于岗位方向判断的学生画像",
    icon: ClipboardList,
  },
  {
    title: "方向推理",
    subtitle: "综合技能、项目和实习证据",
    command: "判断发展方向",
    output: "优先推荐 AI 应用开发，可探索前端开发",
    icon: BrainCircuit,
  },
  {
    title: "行动路线",
    subtitle: "输出简历建议与 4 周计划",
    command: "生成行动计划",
    output: "生成作品集、投递和面试准备计划",
    icon: Route,
  },
];

export function AgentDemoPanel() {
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveStage((current) => (current + 1) % stages.length);
    }, 3200);

    return () => window.clearInterval(timer);
  }, []);

  const active = stages[activeStage];
  const ActiveIcon = active.icon;

  return (
    <div className="rounded-lg border border-[#d4af37]/25 bg-[#d4af37]/10 p-px shadow-2xl shadow-black/40">
      <div className="relative overflow-hidden rounded-lg bg-[#0d0b08]/95 p-4 backdrop-blur">
        <div className="moving-beam top-0" />
        <div className="flex items-center justify-between border-b border-[#d4af37]/15 pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#d4af37] text-[#141007]">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#f8f1df]">NOVA 智能体</p>
              <p className="mt-1 text-xs text-[#8d7a45]">简历识别与职业方案生成</p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-[0.82fr_1.18fr]">
          <div className="grid gap-2">
            {stages.map((stage, index) => {
              const Icon = stage.icon;
              const selected = activeStage === index;

              return (
                <button
                  key={stage.title}
                  type="button"
                  onClick={() => setActiveStage(index)}
                  className={
                    selected
                      ? "spotlight-card rounded-md border border-[#d4af37]/35 bg-[#d4af37]/12 px-3 py-3 text-left text-[#f8f1df]"
                      : "spotlight-card rounded-md border border-[#d4af37]/12 bg-white/[0.045] px-3 py-3 text-left text-[#cfc3a3] transition hover:border-[#d4af37]/28 hover:bg-white/[0.075]"
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className={selected ? "h-4 w-4 text-[#f2d675]" : "h-4 w-4 text-[#8d7a45]"} />
                    <div>
                      <p className="text-sm font-semibold">{stage.title}</p>
                      <p className="mt-1 text-xs text-[#8d7a45]">{stage.subtitle}</p>
                    </div>
                    {selected ? <CheckCircle2 className="ml-auto h-4 w-4 text-[#d4af37]" /> : null}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-md border border-[#d4af37]/14 bg-black/25 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-md bg-[#f2d675] text-[#141007]">
                <ActiveIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#f8f1df]">{active.title}</p>
                <p className="mt-1 font-mono text-xs text-[#d4af37]">{active.command}</p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 font-mono text-xs">
              <AgentFeedLine index={0} icon={FileSearch} text="读取简历中的关键信息" active={activeStage >= 0} />
              <AgentFeedLine index={1} icon={ScanLine} text={active.output} active />
              <AgentFeedLine index={2} icon={BrainCircuit} text="结合项目与实习经历判断方向" active={activeStage >= 2} />
              <AgentFeedLine index={3} icon={CheckCircle2} text="整理为可执行的求职方案" active={activeStage === 3} />
            </div>

            <div className="mt-5 rounded-md border border-[#d4af37]/22 bg-[#d4af37]/10 p-4">
              <p className="text-xs text-[#d4af37]">方案内容</p>
              <p className="caret mt-2 text-sm leading-6 text-[#f8f1df]">{active.output}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AgentFeedLine({
  icon: Icon,
  text,
  active,
  index,
}: {
  icon: typeof FileSearch;
  text: string;
  active: boolean;
  index: number;
}) {
  return (
    <div
      className={active ? "feed-item flex items-center gap-2 text-[#d9cfb2]" : "flex items-center gap-2 text-[#5e5130]"}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <Icon className={active ? "h-4 w-4 text-[#d4af37]" : "h-4 w-4 text-[#5e5130]"} />
      <span>{text}</span>
    </div>
  );
}
