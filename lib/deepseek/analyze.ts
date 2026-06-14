import { analysisContentSchema } from "@/lib/schemas/analysis";
import type { AnalysisResult } from "@/lib/types/analysis";
import type { StudentProfileInput } from "@/lib/types/profile";

const DEEPSEEK_BASE_URL = process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com";
const DEFAULT_MODEL = "deepseek-v4-flash";

type DeepSeekChatResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

export async function runDeepSeekCareerAgent(
  profile: StudentProfileInput,
  visitorId: string,
  id = createServerAnalysisId(),
): Promise<AnalysisResult> {
  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    throw new Error("DEEPSEEK_API_KEY is not configured.");
  }

  const content = await requestStructuredAnalysis(profile, apiKey);
  const parsed = analysisContentSchema.parse(content);

  return {
    id,
    visitorId,
    source: "deepseek",
    createdAt: new Date().toISOString(),
    profile,
    ...parsed,
  };
}

async function requestStructuredAnalysis(profile: StudentProfileInput, apiKey: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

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
              "你是 NOVA 的职业成长分析 Agent。你只输出严格 JSON，不输出 Markdown，不输出解释文字。必须根据用户画像动态推荐方向，并综合项目经历、实习经历和技能证据，不要使用匹配分数。",
          },
          {
            role: "user",
            content: buildPrompt(profile),
          },
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
        max_tokens: 2600,
        thinking: { type: "disabled" },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`DeepSeek request failed: ${response.status}`);
    }

    const payload = (await response.json()) as DeepSeekChatResponse;
    const rawContent = payload.choices?.[0]?.message?.content;

    if (!rawContent) {
      throw new Error("DeepSeek response is empty.");
    }

    return parseJsonContent(rawContent);
  } finally {
    clearTimeout(timeout);
  }
}

function buildPrompt(profile: StudentProfileInput) {
  return `请基于以下大学生画像生成职业成长分析 JSON。

必须遵守：
- 只返回 JSON object
- 不要出现匹配分数、百分比、评分
- 推荐方向必须是职业成长方向，不是考试测评结果
- jobMatches 必须正好 3 个
- 第 1 个 jobMatches 是“优先推荐方向”
- 第 2、3 个 jobMatches 是“可探索方向”
- 如果技能包含 React、Next.js、TypeScript，优先考虑前端开发
- 如果技能包含 Python、OpenAI、LangChain、RAG、Agent，优先考虑 AI应用开发
- 如果技能包含 SQL、Excel、Power BI、Pandas，优先考虑数据分析
- 如果画像包含 internships，请把实习经历作为优势证据、简历建议和行动计划的重要输入

返回 JSON schema 结构：
{
  "profileSummary": {
    "headline": "string",
    "summary": "string",
    "tags": ["string"]
  },
  "jobMatches": [
    {
      "id": "job_1",
      "title": "AI应用开发 | 前端开发 | 数据分析 | 后端开发 | 产品经理 | 测试开发 等",
      "reason": "string",
      "strengths": ["string"],
      "weaknesses": ["string"],
      "improvementSuggestions": ["string"]
    }
  ],
  "gapAnalysis": {
    "coreSkillsReady": ["string"],
    "missingSkills": ["string"],
    "priorityGaps": ["string"],
    "riskLevel": "低 | 中 | 高",
    "summary": "string"
  },
  "resumeAdvice": {
    "experienceRewriteSuggestions": ["string"],
    "skillKeywords": ["string"],
    "projectHighlights": ["string"],
    "riskWarnings": ["string"]
  },
  "roadmap": {
    "week1": { "title": "string", "goals": ["string"], "deliverables": ["string"] },
    "week2": { "title": "string", "goals": ["string"], "deliverables": ["string"] },
    "week3": { "title": "string", "goals": ["string"], "deliverables": ["string"] },
    "week4": { "title": "string", "goals": ["string"], "deliverables": ["string"] },
    "practiceProjects": ["string"],
    "applicationSuggestions": ["string"]
  },
  "actionPlan": {
    "nextActions": ["string"],
    "deliveryPlan": ["string"],
    "interviewPreparation": ["string"],
    "portfolioSuggestions": ["string"]
  }
}

学生画像 JSON：
${JSON.stringify(profile, null, 2)}`;
}

function parseJsonContent(content: string) {
  try {
    return JSON.parse(content);
  } catch {
    const match = content.match(/\{[\s\S]*\}/);

    if (!match) {
      throw new Error("DeepSeek response is not valid JSON.");
    }

    return JSON.parse(match[0]);
  }
}

function createServerAnalysisId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `analysis_${crypto.randomUUID()}`;
  }

  return `analysis_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}
