"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  Loader2,
  MessageCircle,
  Navigation,
  PenLine,
  Radar,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { loadAnalysisResult } from "@/lib/data/analysis";
import type { AnalysisResult } from "@/lib/types/analysis";

type AssistantAction = {
  label: string;
  href: string;
};

type AssistantMessage = {
  role: "assistant" | "user";
  content: string;
  actions?: AssistantAction[];
  source?: "deepseek" | "mock";
};

type AssistantApiResponse = {
  reply: string;
  actions: AssistantAction[];
  source: "deepseek" | "mock";
};

const starterMessages = [
  "我现在应该先看哪里？",
  "帮我解释推荐方向",
  "下一步怎么做？",
];

export function CareerAssistant() {
  const pathname = usePathname();
  const pageLabel = getPageLabel(pathname);
  const [open, setOpen] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      role: "assistant",
      content: "我是 NOVA。你可以问我该填什么、该看哪一页，或者让我解释当前职业成长报告。",
      actions: [{ label: "去填写画像", href: "/profile" }],
      source: "mock",
    },
  ]);

  useEffect(() => {
    let active = true;

    async function loadCurrentAnalysis() {
      const result = await loadAnalysisResult();

      if (active) {
        setAnalysis(result);
      }
    }

    void loadCurrentAnalysis();

    return () => {
      active = false;
    };
  }, [pathname, open]);

  async function handleSubmit(event?: FormEvent<HTMLFormElement>, preset?: string) {
    event?.preventDefault();
    const message = (preset ?? input).trim();

    if (!message || loading) {
      return;
    }

    setInput("");
    setLoading(true);
    setMessages((current) => [...current, { role: "user", content: message }]);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          pathname,
          analysis,
        }),
      });

      if (!response.ok) {
        throw new Error(`Assistant API failed: ${response.status}`);
      }

      const payload = (await response.json()) as AssistantApiResponse;

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: payload.reply,
          actions: payload.actions,
          source: payload.source,
        },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: "我这边响应有点慢。你可以先填写画像，再查看结果、简历建议和学习路径。",
          actions: [
            { label: "去填写画像", href: "/profile" },
            { label: "看结果", href: analysis ? `/result?id=${analysis.id}` : "/result" },
          ],
          source: "mock",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function fillDemoProfile() {
    window.dispatchEvent(new CustomEvent("nova:fill-demo-profile"));
    setMessages((current) => [
      ...current,
      {
        role: "assistant",
        content: "我已填入一份示例学生画像。你可以检查一下，然后点击生成职业成长方案。",
        actions: [{ label: "生成后看结果", href: "/result" }],
        source: "mock",
      },
    ]);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 inline-flex min-h-12 items-center gap-2 rounded-full border border-[#d4af37]/28 bg-[#0d0b08] px-4 py-2 text-sm font-semibold text-[#f8f1df] shadow-2xl transition hover:bg-[#171107]"
      >
        <span className="signal-dot" />
        <MessageCircle className="h-5 w-5 text-[#d4af37]" />
        NOVA
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 bg-slate-950/20 px-4 py-4 backdrop-blur-sm md:flex md:items-end md:justify-end">
          <aside className="ml-auto flex h-[min(760px,calc(100vh-32px))] w-full max-w-md flex-col overflow-hidden rounded-lg border border-[#d4af37]/20 bg-surface shadow-2xl">
            <div className="relative border-b border-[#d4af37]/15 bg-[#0d0b08] px-4 py-3 text-[#f8f1df]">
              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#d4af37] text-[#151006]">
                    <Radar className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">NOVA</p>
                    <p className="text-xs text-slate-300">填写建议 · 报告解释 · 下一步规划</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-md p-2 text-[#cfc3a3] transition hover:bg-[#d4af37]/10 hover:text-[#f8f1df]"
                  aria-label="关闭 NOVA"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="data-strip relative mt-3 h-1.5 rounded-full bg-white/10" />
            </div>

            <div className="border-b border-border bg-surface-soft px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-muted">
                <Navigation className="h-4 w-4 text-[#d4af37]" />
                当前页面：{pageLabel}
              </div>
              {pathname === "/profile" ? (
                <button
                  type="button"
                  onClick={fillDemoProfile}
                  className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-md border border-[#d4af37]/22 bg-[#d4af37]/10 px-3 py-2 text-sm font-medium text-[#f2d675] transition hover:bg-[#d4af37]/16"
                >
                  <PenLine className="h-4 w-4" />
                  填入示例画像
                </button>
              ) : null}
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              <div className="grid gap-3">
                {messages.map((message, index) => (
                  <div key={`${message.role}-${index}`} className={message.role === "user" ? "ml-10" : "mr-8"}>
                    <div
                      className={
                        message.role === "user"
                          ? "rounded-lg bg-primary px-4 py-3 text-sm leading-6 text-primary-foreground"
                          : "rounded-lg border border-border bg-surface-soft px-4 py-3 text-sm leading-6 text-muted shadow-sm"
                      }
                    >
                      {message.content}
                    </div>
                    {message.actions?.length ? (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {message.actions.map((action) => (
                          <Link
                            key={`${action.label}-${action.href}`}
                            href={action.href}
                            onClick={() => setOpen(false)}
                            className="inline-flex min-h-8 items-center gap-1 rounded-md border border-border bg-white/[0.045] px-3 py-1.5 text-xs font-medium text-foreground shadow-sm transition hover:bg-[#d4af37]/10"
                          >
                            {action.label}
                            <ChevronRight className="h-3.5 w-3.5" />
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {starterMessages.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => void handleSubmit(undefined, starter)}
                    className="rounded-full border border-border bg-white/[0.045] px-3 py-1.5 text-xs font-medium text-muted shadow-sm transition hover:border-primary hover:text-foreground"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={(event) => void handleSubmit(event)} className="border-t border-border p-4">
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="问我：现在该做什么？"
                  className="min-h-10 min-w-0 flex-1 rounded-md border border-border bg-black/25 px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-[#6f6341] focus:border-primary focus:ring-2 focus:ring-[#d4af37]/20"
                />
                <Button type="submit" className="w-10 px-0" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
              <div className="mt-2 flex items-center gap-1 text-xs text-muted">
                <Sparkles className="h-3.5 w-3.5 text-[#d4af37]" />
                可以询问填写建议、报告解释或下一步安排。
              </div>
            </form>
          </aside>
        </div>
      ) : null}
    </>
  );
}

function getPageLabel(pathname: string) {
  const pageNames: Record<string, string> = {
    "/": "首页",
    "/profile": "画像填写",
    "/result": "职业报告",
    "/resume": "简历建议",
    "/roadmap": "学习路径",
    "/dashboard": "历史记录",
  };

  return pageNames[pathname] ?? "当前页面";
}
