"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { ChevronRight, Loader2, MessageCircle, PenLine, Send, Sparkles, X } from "lucide-react";
import { NovaPortrait } from "@/components/nova/nova-portrait";
import { Button } from "@/components/ui/button";
import { loadAnalysisResult } from "@/lib/data/analysis";
import type { AnalysisResult } from "@/lib/types/analysis";

type AssistantAction = {
  label: string;
  href: string;
};

type NovaMessage = {
  role: "assistant" | "user";
  content: string;
  actions?: AssistantAction[];
};

type AssistantApiResponse = {
  reply: string;
  actions: AssistantAction[];
  source: "deepseek" | "mock";
};

const starterPrompts = ["我适合什么方向？", "简历怎么优化？", "下一步做什么？"];

const dockStyle = {
  top: 96,
  right: 28,
  bottom: "auto",
  left: "auto",
} as const;

export function NovaDock() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [messages, setMessages] = useState<NovaMessage[]>([
    {
      role: "assistant",
      content: "我是 NOVA。你可以直接问我求职方向、简历优化或下一步行动。",
      actions: [{ label: "填写画像", href: "/profile" }],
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

    if (open) {
      void loadCurrentAnalysis();
    }

    return () => {
      active = false;
    };
  }, [open, pathname]);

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
        },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: "我这边先给你一个稳妥建议：先完善画像，再看职业报告、简历建议和成长路线。",
          actions: [
            { label: "填写画像", href: "/profile" },
            { label: "查看报告", href: analysis ? `/result?id=${analysis.id}` : "/result" },
          ],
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
        content: "我已填入一份适合面试演示的学生画像。你可以检查后生成职业成长方案。",
      },
    ]);
  }

  function generateDemoReport() {
    window.dispatchEvent(new CustomEvent("nova:generate-demo-profile"));
    setMessages((current) => [
      ...current,
      {
        role: "assistant",
        content: "我正在用示例画像生成一份职业成长方案，稍后会自动进入结果页。",
      },
    ]);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed z-40 inline-flex min-h-12 items-center gap-2 rounded-lg border border-[#d4af37]/36 bg-[#0d0b08]/92 px-2 py-2 pr-3 text-sm font-semibold text-[#f8f1df] shadow-[0_20px_60px_rgba(0,0,0,0.48)] backdrop-blur-xl transition hover:border-[#f2d675]/70 hover:bg-[#151006]"
        style={dockStyle}
      >
        <NovaPortrait size="sm" active={loading} />
        <span className="flex flex-col items-start leading-tight">
          <span className="brand-display text-[13px] text-[#f2d675]">NOVA</span>
          <span className="text-[11px] font-medium text-[#b8aa87]">AI 助手</span>
        </span>
      </button>

      {open ? (
        <aside
          className="fixed z-50 flex h-[min(460px,calc(100vh-120px))] w-[min(340px,calc(100vw-24px))] flex-col overflow-hidden rounded-lg border border-[#d4af37]/24 bg-[#0b0907]/96 shadow-[0_28px_90px_rgba(0,0,0,0.64)] backdrop-blur-xl"
          style={dockStyle}
        >
          <div className="relative border-b border-[#d4af37]/16 px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <NovaPortrait size="sm" active={loading} />
                <div className="min-w-0">
                  <p className="brand-display text-base font-semibold text-[#f8f1df]">NOVA</p>
                  <p className="text-xs text-[#cfc3a3]">职业成长智能伙伴</p>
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
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-3">
            {pathname === "/profile" ? (
              <div className="mb-3 rounded-lg border border-[#d4af37]/18 bg-[#d4af37]/10 p-3">
                <p className="text-xs font-semibold text-[#f2d675]">面试演示</p>
                <div className="mt-3 grid gap-2">
                  <button
                    type="button"
                    onClick={fillDemoProfile}
                    className="inline-flex min-h-9 items-center justify-center gap-2 rounded-md border border-[#d4af37]/22 bg-black/20 px-3 py-2 text-xs font-medium text-[#f8f1df] transition hover:bg-[#d4af37]/12"
                  >
                    <PenLine className="h-3.5 w-3.5" />
                    填入示例画像
                  </button>
                  <button
                    type="button"
                    onClick={generateDemoReport}
                    className="inline-flex min-h-9 items-center justify-center gap-2 rounded-md bg-[#d4af37] px-3 py-2 text-xs font-semibold text-[#151006] transition hover:bg-[#f2d675]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    直接生成示例报告
                  </button>
                </div>
              </div>
            ) : null}

            <div className="grid gap-2.5">
              {messages.map((message, index) => (
                <div key={`${message.role}-${index}`} className={message.role === "user" ? "ml-8" : "mr-6"}>
                  <div
                    className={
                      message.role === "user"
                        ? "rounded-lg bg-[#d4af37] px-3 py-2 text-sm leading-6 text-[#151006]"
                        : "rounded-lg border border-[#d4af37]/16 bg-[#14100b] px-3 py-2 text-sm leading-6 text-[#d9cfb2]"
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
                          className="inline-flex min-h-8 items-center gap-1 rounded-md border border-[#d4af37]/20 bg-white/[0.045] px-2.5 py-1.5 text-xs font-medium text-[#f8f1df] transition hover:bg-[#d4af37]/10"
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

            <div className="mt-3 flex flex-wrap gap-2">
              {starterPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void handleSubmit(undefined, prompt)}
                  disabled={loading}
                  className="rounded-full border border-[#d4af37]/18 bg-white/[0.045] px-2.5 py-1.5 text-xs font-medium text-[#b8aa87] transition hover:border-[#d4af37]/40 hover:text-[#f2d675] disabled:pointer-events-none disabled:opacity-60"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={(event) => void handleSubmit(event)} className="border-t border-[#d4af37]/14 px-3 py-3">
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="问 NOVA..."
                className="min-h-10 min-w-0 flex-1 rounded-md border border-[#d4af37]/18 bg-black/25 px-3 py-2 text-sm text-[#f8f1df] outline-none transition placeholder:text-[#6f6341] focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/18"
                disabled={loading}
              />
              <Button type="submit" className="h-10 w-10 shrink-0 px-0" disabled={loading || !input.trim()}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-[#8d7a45]">
              <MessageCircle className="h-3.5 w-3.5" />
              小助手只负责对话，不遮挡主页面。
            </div>
          </form>
        </aside>
      ) : null}
    </>
  );
}
