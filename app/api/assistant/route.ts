import { NextResponse } from "next/server";
import { z } from "zod";
import { runDeepSeekAssistant } from "@/lib/deepseek/assistant";
import { analysisContentSchema } from "@/lib/schemas/analysis";
import { studentProfileInputSchema } from "@/lib/schemas/profile";
import type { AnalysisResult } from "@/lib/types/analysis";

export const runtime = "nodejs";
export const maxDuration = 30;

const assistantRequestSchema = z.object({
  message: z.string().trim().min(1).max(500),
  pathname: z.string().trim().min(1).max(120),
  analysis: z
    .object({
      id: z.string(),
      visitorId: z.string(),
      source: z.enum(["mock", "deepseek"]),
      createdAt: z.string(),
      profile: studentProfileInputSchema,
    })
    .merge(analysisContentSchema)
    .nullable(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = assistantRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "INVALID_INPUT",
          message: "助手请求无效。",
        },
        { status: 400 },
      );
    }

    const response = await runDeepSeekAssistant({
      message: parsed.data.message,
      pathname: parsed.data.pathname,
      analysis: parsed.data.analysis as AnalysisResult | null,
    });

    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      {
        error: "ASSISTANT_FAILED",
        message: "NOVA 暂时不可用。",
      },
      { status: 500 },
    );
  }
}
