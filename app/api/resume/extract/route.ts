import { NextResponse } from "next/server";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import WordExtractor from "word-extractor";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_FILE_SIZE = 4 * 1024 * 1024;
const PDF_WORKER_PATH = pathToFileURL(
  join(process.cwd(), "node_modules", "pdf-parse", "dist", "pdf-parse", "esm", "pdf.worker.mjs"),
).href;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          error: "INVALID_FILE",
          message: "请上传 PDF 或 Word 简历。",
        },
        { status: 400 },
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error: "FILE_TOO_LARGE",
          message: "文件不能超过 4MB，请压缩后再上传。",
        },
        { status: 413 },
      );
    }

    const fileName = file.name || "resume";
    const buffer = Buffer.from(await file.arrayBuffer());
    const text = await extractResumeText(buffer, fileName, file.type);
    const normalizedText = normalizeExtractedText(text);

    if (normalizedText.length < 20) {
      return NextResponse.json(
        {
          error: "EMPTY_RESUME_TEXT",
          message: "没有从文件中读取到足够内容，请换一个文件或直接粘贴简历文字。",
        },
        { status: 422 },
      );
    }

    return NextResponse.json({
      resumeText: normalizedText.slice(0, 20000),
      fileName,
      characterCount: normalizedText.length,
    });
  } catch (error) {
    console.error("Resume file extraction failed.", error);

    const detail = error instanceof Error ? error.message : "";
    const message =
      detail === "LEGACY_DOC_NOT_SUPPORTED"
        ? "Word 文件读取失败，请另存为 .docx 后上传，或直接粘贴简历文字。"
        : "文件读取失败，请换一个 PDF / Word 文件，或直接粘贴简历文字。";

    return NextResponse.json(
      {
        error: "RESUME_EXTRACT_FAILED",
        message,
        detail: process.env.NODE_ENV === "development" ? detail : undefined,
      },
      { status: 500 },
    );
  }
}

async function extractResumeText(buffer: Buffer, fileName: string, mimeType: string) {
  const normalizedName = fileName.toLowerCase();

  if (mimeType === "application/pdf" || normalizedName.endsWith(".pdf")) {
    PDFParse.setWorker(PDF_WORKER_PATH);
    const parser = new PDFParse({ data: buffer });

    try {
      const result = await parser.getText();
      return result.text;
    } finally {
      await parser.destroy();
    }
  }

  if (
    mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    normalizedName.endsWith(".docx")
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  if (mimeType === "application/msword" || normalizedName.endsWith(".doc")) {
    const extractor = new WordExtractor();
    const document = await extractor.extract(buffer);
    return document.getBody();
  }

  if (mimeType.startsWith("text/") || /\.(txt|md|markdown)$/i.test(normalizedName)) {
    return buffer.toString("utf8");
  }

  throw new Error("UNSUPPORTED_FILE_TYPE");
}

function normalizeExtractedText(text: string) {
  return text
    .replace(/\u0000/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
