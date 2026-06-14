"use client";

import { Bot, CheckCircle2, ClipboardList, FileText, Loader2, Send, Sparkles, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { StudentProfileFormValues } from "@/lib/types/profile";

type ResumeParseApiResponse = {
  profile: StudentProfileFormValues;
  source: "deepseek" | "mock";
  fallbackUsed: boolean;
  fallbackReason?: string;
};

type ResumeExtractApiResponse = {
  resumeText: string;
  fileName: string;
  characterCount: number;
  message?: string;
};

type ResumeImportPanelProps = {
  disabled?: boolean;
  onApply: (profile: StudentProfileFormValues) => void;
  onGenerate: (profile: StudentProfileFormValues) => Promise<void>;
};

type ParseMode = "apply" | "generate";

const documentFileExtensions = [".pdf", ".doc", ".docx"];

export function ResumeImportPanel({ disabled, onApply, onGenerate }: ResumeImportPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [resumeText, setResumeText] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [loadingMode, setLoadingMode] = useState<ParseMode | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file?: File) {
    if (!file) {
      return;
    }

    const fileName = file.name.toLowerCase();
    const isSupportedDocument = documentFileExtensions.some((extension) => fileName.endsWith(extension));

    if (!isSupportedDocument) {
      setError("请上传 PDF 或 Word 简历，也可以直接粘贴简历文字。");
      setMessage(null);
      return;
    }

    setIsExtracting(true);
    setError(null);
    setMessage(null);

    try {
      const text = await extractResumeTextFromFile(file);
      setResumeText(text);
      setError(null);
      setMessage(`已读取 ${file.name}，可以开始识别。`);
    } catch (error) {
      setError(error instanceof Error ? error.message : "文件读取失败，请换一个 PDF / Word 文件，或直接粘贴简历文字。");
      setMessage(null);
    } finally {
      setIsExtracting(false);
    }
  }

  async function parseResume(mode: ParseMode) {
    const text = resumeText.trim();

    if (text.length < 20) {
      setError("请先粘贴或上传至少 20 个字的简历/个人简介。");
      setMessage(null);
      return;
    }

    setLoadingMode(mode);
    setError(null);
    setMessage(null);

    try {
      const response = await fetch("/api/resume/parse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ resumeText: text }),
      });

      if (!response.ok) {
        throw new Error(`Resume parse API failed: ${response.status}`);
      }

      const payload = (await response.json()) as ResumeParseApiResponse;
      onApply(payload.profile);

      if (mode === "generate") {
        await onGenerate(payload.profile);
        return;
      }

      setMessage("已识别简历并填入画像。");
    } catch {
      setError("简历识别失败，请稍后重试或先手动填写关键字段。");
    } finally {
      setLoadingMode(null);
    }
  }

  const isLoading = loadingMode !== null || isExtracting || disabled;

  return (
    <section className="surface-lift rounded-lg p-5 md:p-6">
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#d4af37] text-[#151006] shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">已有简历？让 NOVA 先读一遍</h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              上传 PDF 或 Word 简历后，可自动提取基本信息、技能、项目经历和实习经历。
            </p>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#d4af37]/18 bg-[#d4af37]/10 px-3 py-1 text-xs font-medium text-[#f2d675]">
          <FileText className="h-3.5 w-3.5" />
          简历识别
        </span>
      </div>

      <ParserPipeline />

      <div
        onDragEnter={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          void handleFile(event.dataTransfer.files[0]);
        }}
        className={cn(
          "relative flex min-h-28 flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed bg-[#0d0b08] px-4 py-5 text-center text-[#f8f1df] transition",
          isDragging ? "border-[#d4af37] bg-[#151006]" : "border-[#d4af37]/35",
        )}
      >
        <div className="tech-grid absolute inset-0 opacity-45" />
        <UploadCloud className="relative h-7 w-7 text-[#d4af37]" />
        <p className="relative mt-3 text-sm font-semibold">拖入 PDF / Word 简历</p>
        <p className="relative mt-1 text-xs leading-5 text-slate-300">支持 .pdf、.doc、.docx；也可以直接粘贴简历文字。</p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="relative mt-3 rounded-md border border-[#d4af37]/25 bg-[#d4af37]/10 px-3 py-2 text-xs font-medium text-[#f8f1df] transition hover:bg-[#d4af37]/16"
          disabled={isLoading}
        >
          {isExtracting ? "正在读取文件..." : "选择 PDF / Word 简历"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          onChange={(event) => void handleFile(event.target.files?.[0])}
        />
      </div>

      <label className="mt-4 block">
        <span className="text-sm font-medium text-foreground">简历 / 个人简介内容</span>
        <textarea
          value={resumeText}
          onChange={(event) => {
            setResumeText(event.target.value);
            setError(null);
            setMessage(null);
          }}
          className="mt-2 min-h-36 w-full resize-y rounded-md border border-border bg-black/25 px-3 py-3 text-sm leading-6 text-foreground outline-none transition placeholder:text-[#6f6341] focus:border-primary focus:ring-2 focus:ring-[#d4af37]/20"
          placeholder="上传 PDF / Word 后会自动填入，也可以直接粘贴简历、个人简介、实习经历或项目经历..."
        />
      </label>

      <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="text-xs leading-5 text-muted">
          {isExtracting
            ? "正在读取简历文件..."
            : resumeText.trim().length > 0
              ? `已输入 ${resumeText.trim().length} 个字`
              : "识别结果会覆盖表单中的对应字段，提交前仍可手动调整。"}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            className="gap-2"
            disabled={isLoading}
            onClick={() => void parseResume("apply")}
          >
            {loadingMode === "apply" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            识别并填入画像
          </Button>
          <Button
            type="button"
            className="gap-2"
            disabled={isLoading}
            onClick={() => void parseResume("generate")}
          >
            {loadingMode === "generate" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            识别并直接生成报告
          </Button>
        </div>
      </div>

      {message ? (
        <div className="mt-4 rounded-md border border-[#d4af37]/22 bg-[#d4af37]/10 px-4 py-3 text-sm text-[#f2d675]">
          {message}
        </div>
      ) : null}

      {error ? (
        <div className="mt-4 rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      ) : null}
    </section>
  );
}

function ParserPipeline() {
  const steps = [
    { label: "读取文件", icon: FileText },
    { label: "抽取画像", icon: Bot },
    { label: "写入表单", icon: ClipboardList },
    { label: "生成报告", icon: CheckCircle2 },
  ];

  return (
    <div className="mb-4 rounded-lg border border-[#d4af37]/16 bg-black/20 p-4">
      <div className="grid gap-3 md:grid-cols-4">
        {steps.map((step, index) => {
          const Icon = step.icon;

          return (
            <div key={step.label} className="relative rounded-md border border-[#d4af37]/16 bg-white/[0.045] px-3 py-3 shadow-sm">
              {index < steps.length - 1 ? <div className="moving-beam top-1/2 hidden md:block" /> : null}
              <div className="relative flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded bg-[#d4af37] text-[#151006]">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-xs font-semibold text-foreground">{step.label}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

async function extractResumeTextFromFile(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/resume/extract", {
    method: "POST",
    body: formData,
  });

  const payload = (await response.json().catch(() => null)) as ResumeExtractApiResponse | null;

  if (!response.ok || !payload?.resumeText) {
    throw new Error(payload?.message ?? "Resume extract failed.");
  }

  return payload.resumeText;
}
