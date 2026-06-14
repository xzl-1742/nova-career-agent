import { NextResponse } from "next/server";
import { z } from "zod";
import { parseResumeToProfile } from "@/lib/deepseek/resume-parser";

export const runtime = "nodejs";
export const maxDuration = 30;

const requestSchema = z.object({
  resumeText: z.string().trim().min(20).max(20000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "INVALID_RESUME_TEXT",
          message: "请粘贴或上传至少 20 个字的文本简历/个人简介。",
        },
        { status: 400 },
      );
    }

    const result = await parseResumeToProfile(parsed.data.resumeText);

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      {
        error: "RESUME_PARSE_FAILED",
        message: "简历识别失败，请稍后重试或改为手动填写。",
      },
      { status: 500 },
    );
  }
}
