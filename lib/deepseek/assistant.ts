import type { AnalysisResult } from "@/lib/types/analysis";

const DEEPSEEK_BASE_URL = process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com";
const DEFAULT_MODEL = "deepseek-v4-flash";

export type AssistantAction = {
  label: string;
  href: string;
};

export type AssistantResponse = {
  reply: string;
  actions: AssistantAction[];
  source: "deepseek" | "mock";
};

type AssistantRequest = {
  message: string;
  pathname: string;
  analysis: AnalysisResult | null;
};

type DeepSeekChatResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

export async function runDeepSeekAssistant({ message, pathname, analysis }: AssistantRequest): Promise<AssistantResponse> {
  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    return createAssistantFallback(message, pathname, analysis);
  }

  try {
    const reply = await requestAssistantReply({ message, pathname, analysis, apiKey });

    return {
      reply,
      actions: resolveActions(pathname, analysis),
      source: "deepseek",
    };
  } catch {
    return createAssistantFallback(message, pathname, analysis);
  }
}

function createAssistantFallback(message: string, pathname: string, analysis: AnalysisResult | null): AssistantResponse {
  const lowerMessage = message.toLowerCase();
  const topDirection = analysis?.jobMatches[0]?.title;

  if (!analysis) {
    return {
      reply:
        "我现在还没有你的职业画像结果。先去画像页填写基本信息、目标方向、技能和项目经历，生成报告后我就能帮你解释推荐方向、简历建议和学习路径。",
      actions: [{ label: "去填写画像", href: "/profile" }],
      source: "mock",
    };
  }

  if (lowerMessage.includes("简历") || message.includes("改")) {
    return {
      reply: `你的简历优化重点是围绕“${topDirection}”补强项目证据。优先把项目经历写成“目标、动作、技术、结果”，再把关键词自然放进项目描述里。`,
      actions: [
        { label: "看简历建议", href: `/resume?id=${analysis.id}` },
        { label: "看学习路径", href: `/roadmap?id=${analysis.id}` },
      ],
      source: "mock",
    };
  }

  if (lowerMessage.includes("路径") || lowerMessage.includes("学习") || message.includes("下一步")) {
    return {
      reply: `下一步建议先看 4 周学习路径。你当前优先方向是“${topDirection}”，不要只补知识点，要每周产出可展示材料。`,
      actions: [
        { label: "看学习路径", href: `/roadmap?id=${analysis.id}` },
        { label: "回看结果", href: `/result?id=${analysis.id}` },
      ],
      source: "mock",
    };
  }

  return {
    reply: `我建议你先聚焦“${topDirection}”。当前报告已经给出优先方向、可探索方向、优势和补强项，你可以先看结果页，再进入简历建议和学习路径。`,
    actions: [
      { label: "看结果", href: `/result?id=${analysis.id}` },
      { label: "看简历建议", href: `/resume?id=${analysis.id}` },
      { label: "看学习路径", href: `/roadmap?id=${analysis.id}` },
    ],
    source: "mock",
  };
}

async function requestAssistantReply({
  message,
  pathname,
  analysis,
  apiKey,
}: AssistantRequest & { apiKey: string }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 18000);

  try {
    const response = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.DEEPSEEK_MODEL || DEFAULT_MODEL,
        messages: [
          {
            role: "system",
            content:
              "你是 NOVA 的页面导航与职业成长助手。回答要短，中文，最多 120 字。你可以解释当前职业报告，并引导用户去结果页、简历建议页、学习路径页或历史记录页。不要假装已经完成页面跳转。",
          },
          {
            role: "user",
            content: buildAssistantPrompt(message, pathname, analysis),
          },
        ],
        temperature: 0.4,
        max_tokens: 300,
        thinking: { type: "disabled" },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`DeepSeek assistant failed: ${response.status}`);
    }

    const payload = (await response.json()) as DeepSeekChatResponse;
    const content = payload.choices?.[0]?.message?.content?.trim();

    if (!content) {
      throw new Error("DeepSeek assistant returned empty content.");
    }

    return content;
  } finally {
    clearTimeout(timeout);
  }
}

function buildAssistantPrompt(message: string, pathname: string, analysis: AnalysisResult | null) {
  const compactAnalysis = analysis
    ? {
        headline: analysis.profileSummary.headline,
        topDirection: analysis.jobMatches[0]?.title,
        explorationDirections: analysis.jobMatches.slice(1).map((match) => match.title),
        strengths: analysis.gapAnalysis.coreSkillsReady,
        priorityGaps: analysis.gapAnalysis.priorityGaps,
        nextActions: analysis.actionPlan.nextActions,
      }
    : null;

  return JSON.stringify(
    {
      currentPage: pathname,
      userMessage: message,
      currentAnalysis: compactAnalysis,
    },
    null,
    2,
  );
}

function resolveActions(pathname: string, analysis: AnalysisResult | null): AssistantAction[] {
  if (!analysis) {
    return [{ label: "去填写画像", href: "/profile" }];
  }

  const idQuery = `?id=${encodeURIComponent(analysis.id)}`;

  if (pathname.startsWith("/resume")) {
    return [
      { label: "看学习路径", href: `/roadmap${idQuery}` },
      { label: "回看结果", href: `/result${idQuery}` },
    ];
  }

  if (pathname.startsWith("/roadmap")) {
    return [
      { label: "看简历建议", href: `/resume${idQuery}` },
      { label: "回看结果", href: `/result${idQuery}` },
    ];
  }

  if (pathname.startsWith("/dashboard")) {
    return [
      { label: "新建画像", href: "/profile" },
      { label: "查看最近结果", href: `/result${idQuery}` },
    ];
  }

  return [
    { label: "看结果", href: `/result${idQuery}` },
    { label: "看简历建议", href: `/resume${idQuery}` },
    { label: "看学习路径", href: `/roadmap${idQuery}` },
  ];
}
