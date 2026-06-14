import { NextResponse } from "next/server";
import { runDeepSeekCareerAgent } from "@/lib/deepseek/analyze";
import { generateMockAnalysis } from "@/lib/mock/analyze";
import { studentProfileInputSchema } from "@/lib/schemas/profile";
import { saveAnalysisToSupabase } from "@/lib/supabase/analysis";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedProfile = studentProfileInputSchema.safeParse(body.profile);
    const visitorId = typeof body.visitorId === "string" && body.visitorId.trim() ? body.visitorId.trim() : "";

    if (!parsedProfile.success || !visitorId) {
      return NextResponse.json(
        {
          error: "INVALID_INPUT",
          message: "学生画像或 visitor_id 无效。",
        },
        { status: 400 },
      );
    }

    const profile = parsedProfile.data;
    let fallbackUsed = false;
    let fallbackReason: string | undefined;
    let analysisResult;

    try {
      analysisResult = await runDeepSeekCareerAgent(profile, visitorId);
    } catch (error) {
      fallbackUsed = true;
      fallbackReason = error instanceof Error ? error.message : "DeepSeek 分析失败";
      analysisResult = generateMockAnalysis(profile, visitorId);
    }

    let persisted = false;

    try {
      const remoteResult = await saveAnalysisToSupabase(profile, analysisResult);

      if (remoteResult) {
        analysisResult = remoteResult;
        persisted = true;
      }
    } catch (error) {
      console.warn("Supabase save failed in /api/analyze.", error);
    }

    return NextResponse.json({
      result: analysisResult,
      analysisResultId: analysisResult.id,
      source: analysisResult.source,
      fallbackUsed,
      fallbackReason,
      persisted,
    });
  } catch {
    return NextResponse.json(
      {
        error: "ANALYZE_FAILED",
        message: "职业成长方案生成失败。",
      },
      { status: 500 },
    );
  }
}
