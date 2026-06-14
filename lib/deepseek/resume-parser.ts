import { resumeProfileDraftSchema } from "@/lib/schemas/profile";
import type { StudentProfileFormValues } from "@/lib/types/profile";

const DEEPSEEK_BASE_URL = process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com";
const DEFAULT_MODEL = "deepseek-v4-flash";

type ResumeParseSource = "deepseek" | "mock";

type ResumeParseResult = {
  profile: StudentProfileFormValues;
  source: ResumeParseSource;
  fallbackUsed: boolean;
  fallbackReason?: string;
};

type DeepSeekChatResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

const directionRules = [
  {
    role: "AI应用开发",
    keywords: ["python", "openai", "deepseek", "langchain", "rag", "agent", "prompt", "fastapi", "大模型", "向量"],
  },
  {
    role: "前端开发",
    keywords: ["html", "css", "javascript", "typescript", "react", "vue", "next.js", "tailwind", "前端"],
  },
  {
    role: "数据分析",
    keywords: ["sql", "excel", "pandas", "numpy", "tableau", "power bi", "数据分析", "可视化"],
  },
  {
    role: "后端开发",
    keywords: ["java", "node.js", "spring boot", "express", "mysql", "postgresql", "redis", "restful"],
  },
  {
    role: "产品经理",
    keywords: ["prd", "需求分析", "用户调研", "竞品分析", "figma", "原型"],
  },
  {
    role: "测试开发",
    keywords: ["postman", "jmeter", "playwright", "selenium", "自动化测试", "测试"],
  },
];

const skillKeywords = [
  "HTML",
  "CSS",
  "JavaScript",
  "TypeScript",
  "React",
  "Vue",
  "Next.js",
  "Tailwind CSS",
  "Java",
  "Python",
  "Node.js",
  "Spring Boot",
  "Express",
  "MySQL",
  "PostgreSQL",
  "Redis",
  "RESTful API",
  "OpenAI API",
  "DeepSeek API",
  "Prompt Engineering",
  "LangChain",
  "RAG",
  "Agent",
  "FastAPI",
  "SQL",
  "Pandas",
  "NumPy",
  "Tableau",
  "Power BI",
  "Excel",
  "Figma",
  "Postman",
  "JMeter",
  "Playwright",
  "Selenium",
];

const toolKeywords = ["Git", "GitHub", "Vercel", "Supabase", "Figma", "Notion", "Postman", "Docker", "Linux"];
const cityKeywords = ["深圳", "广州", "上海", "北京", "杭州", "成都", "武汉", "南京", "苏州", "西安"];
const gradeKeywords = ["大一", "大二", "大三", "大四", "研一", "研二", "研三"];

export async function parseResumeToProfile(resumeText: string): Promise<ResumeParseResult> {
  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    return {
      profile: createFallbackProfile(resumeText),
      source: "mock",
      fallbackUsed: true,
      fallbackReason: "DEEPSEEK_API_KEY is not configured.",
    };
  }

  try {
    const rawDraft = await requestResumeDraft(resumeText, apiKey);
    const parsedDraft = resumeProfileDraftSchema.parse(rawDraft);

    return {
      profile: completeProfileDraft(parsedDraft, resumeText),
      source: "deepseek",
      fallbackUsed: false,
    };
  } catch (error) {
    return {
      profile: createFallbackProfile(resumeText),
      source: "mock",
      fallbackUsed: true,
      fallbackReason: error instanceof Error ? error.message : "DeepSeek resume parsing failed.",
    };
  }
}

async function requestResumeDraft(resumeText: string, apiKey: string) {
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
              "你是 NOVA 的简历信息抽取 Agent。只返回严格 JSON object，不输出 Markdown。请把大学生简历/个人简介转换为画像表单字段；无法确认的字段用空字符串。",
          },
          {
            role: "user",
            content: buildResumePrompt(resumeText),
          },
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
        max_tokens: 1800,
        thinking: { type: "disabled" },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`DeepSeek resume parsing failed: ${response.status}`);
    }

    const payload = (await response.json()) as DeepSeekChatResponse;
    const rawContent = payload.choices?.[0]?.message?.content;

    if (!rawContent) {
      throw new Error("DeepSeek resume parsing response is empty.");
    }

    return parseJsonContent(rawContent);
  } finally {
    clearTimeout(timeout);
  }
}

function buildResumePrompt(resumeText: string) {
  return `请从以下简历或个人简介中抽取学生画像字段。

返回 JSON 字段必须完全一致：
{
  "displayName": "称呼或姓名",
  "school": "学校",
  "major": "专业",
  "grade": "大一/大二/大三/大四/研一/研二/研三",
  "targetCity": "目标城市",
  "jobType": "实习或校招",
  "targetRoles": "目标岗位方向，用顿号连接",
  "targetIndustry": "目标行业",
  "programmingSkills": "编程/专业技能，用顿号连接",
  "toolsSkills": "工具/平台能力，用顿号连接",
  "softSkills": "软技能，用顿号连接",
  "projectName": "代表项目名称",
  "projectDescription": "代表项目描述",
  "projectRole": "项目中个人职责",
  "projectTechStack": "项目技术栈，用顿号连接",
  "projectOutcome": "项目结果",
  "internshipCompany": "实习公司或实践组织",
  "internshipRole": "实习岗位/角色",
  "internshipDescription": "实习工作内容",
  "internshipTechStack": "实习使用的技术/工具，用顿号连接",
  "internshipOutcome": "实习成果",
  "resumeStatus": "当前简历状态或主要问题",
  "weeklyStudyHours": "每周可投入学习时间，只填数字"
}

抽取规则：
- 如果没有明确目标城市，可根据学校/经历推测一个常见求职城市。
- 如果技能更偏 React/Next.js/TypeScript，targetRoles 优先包含前端开发。
- 如果技能更偏 Python/大模型/LangChain/RAG/Agent，targetRoles 优先包含 AI应用开发。
- 如果技能更偏 SQL/Excel/Power BI/Pandas，targetRoles 优先包含数据分析。
- 如果有实习经历，必须尽量填充 internship* 字段。
- 不要编造过于具体的公司名称；不确定时留空。

简历/简介原文：
${resumeText.slice(0, 16000)}`;
}

function completeProfileDraft(draft: StudentProfileFormValues, resumeText: string): StudentProfileFormValues {
  const fallback = createFallbackProfile(resumeText);
  const merged = {
    displayName: draft.displayName || fallback.displayName,
    school: draft.school || fallback.school,
    major: draft.major || fallback.major,
    grade: normalizeGrade(draft.grade) || fallback.grade,
    targetCity: draft.targetCity || fallback.targetCity,
    jobType: draft.jobType === "校招" ? "校招" : fallback.jobType,
    targetRoles: draft.targetRoles || fallback.targetRoles,
    targetIndustry: draft.targetIndustry || fallback.targetIndustry,
    programmingSkills: draft.programmingSkills || fallback.programmingSkills,
    toolsSkills: draft.toolsSkills || fallback.toolsSkills,
    softSkills: draft.softSkills || fallback.softSkills,
    projectName: draft.projectName || fallback.projectName,
    projectDescription: draft.projectDescription || fallback.projectDescription,
    projectRole: draft.projectRole || fallback.projectRole,
    projectTechStack: draft.projectTechStack || fallback.projectTechStack,
    projectOutcome: draft.projectOutcome || fallback.projectOutcome,
    internshipCompany: draft.internshipCompany || fallback.internshipCompany,
    internshipRole: draft.internshipRole || fallback.internshipRole,
    internshipDescription: draft.internshipDescription || fallback.internshipDescription,
    internshipTechStack: draft.internshipTechStack || fallback.internshipTechStack,
    internshipOutcome: draft.internshipOutcome || fallback.internshipOutcome,
    resumeStatus: draft.resumeStatus || fallback.resumeStatus,
    weeklyStudyHours: normalizeHours(draft.weeklyStudyHours) || fallback.weeklyStudyHours,
  };

  return studentProfileFormValues(merged);
}

function createFallbackProfile(resumeText: string): StudentProfileFormValues {
  const text = normalizeSearchText(resumeText);
  const detectedSkills = detectKeywords(resumeText, skillKeywords);
  const detectedTools = detectKeywords(resumeText, toolKeywords);
  const targetRoles = resolveTargetRoles(text, detectedSkills);
  const projectLine = findLine(resumeText, ["项目", "project", "作品"]);
  const internshipLine = findLine(resumeText, ["实习", "intern", "工作经历", "实践经历"]);
  const projectTechStack = detectedSkills.length ? detectedSkills.join("、") : "待补充技术栈";
  const internshipTechStack = detectedTools.length ? detectedTools.join("、") : detectedSkills.slice(0, 4).join("、");

  return {
    displayName: pickName(resumeText),
    school: pickSchool(resumeText),
    major: pickMajor(resumeText),
    grade: pickGrade(resumeText),
    targetCity: pickCity(resumeText),
    jobType: text.includes("校招") || text.includes("应届") || text.includes("毕业") ? "校招" : "实习",
    targetRoles: targetRoles.join("、"),
    targetIndustry: resolveIndustry(text),
    programmingSkills: detectedSkills.length ? detectedSkills.join("、") : "Python、React、SQL",
    toolsSkills: detectedTools.length ? detectedTools.join("、") : "Git、Figma、Notion",
    softSkills: detectSoftSkills(resumeText).join("、"),
    projectName: pickProjectName(projectLine),
    projectDescription: projectLine || "简历中包含项目或实践经历，建议进一步补充业务背景、核心功能和个人贡献。",
    projectRole: inferRoleText(resumeText),
    projectTechStack,
    projectOutcome: pickOutcome(resumeText),
    internshipCompany: pickInternshipCompany(internshipLine),
    internshipRole: pickInternshipRole(internshipLine, targetRoles[0]),
    internshipDescription: internshipLine,
    internshipTechStack,
    internshipOutcome: pickOutcome(resumeText),
    resumeStatus: "已从简历/个人简介中识别出基础画像，建议继续补充量化结果、岗位关键词和项目/实习中的个人贡献。",
    weeklyStudyHours: "10",
  };
}

function studentProfileFormValues(values: StudentProfileFormValues): StudentProfileFormValues {
  return {
    ...values,
    displayName: ensureText(values.displayName, "同学"),
    school: ensureText(values.school, "待补充学校"),
    major: ensureText(values.major, "待补充专业"),
    grade: ensureText(normalizeGrade(values.grade), "大三"),
    targetCity: ensureText(values.targetCity, "深圳"),
    jobType: values.jobType === "校招" ? "校招" : "实习",
    targetRoles: ensureText(values.targetRoles, "AI应用开发、前端开发"),
    targetIndustry: ensureText(values.targetIndustry, "互联网 / AI 产品"),
    programmingSkills: ensureText(values.programmingSkills, "Python、React、SQL"),
    toolsSkills: values.toolsSkills || "Git、Figma、Notion",
    softSkills: values.softSkills || "沟通协作、需求拆解、复盘总结",
    projectName: ensureText(values.projectName, "简历代表项目"),
    projectDescription: ensureText(values.projectDescription, "基于简历内容整理出的代表项目，后续可继续补充业务背景、核心功能和个人贡献。"),
    projectRole: ensureText(values.projectRole, "负责项目中的核心功能实现、资料整理或协作推进。"),
    projectTechStack: ensureText(values.projectTechStack, values.programmingSkills || "待补充技术栈"),
    resumeStatus: ensureText(values.resumeStatus, "已从简历中识别基础信息，建议继续补充量化结果和岗位关键词。"),
    weeklyStudyHours: normalizeHours(values.weeklyStudyHours) || "10",
  };
}

function parseJsonContent(content: string) {
  try {
    return JSON.parse(content);
  } catch {
    const match = content.match(/\{[\s\S]*\}/);

    if (!match) {
      throw new Error("Resume parser response is not valid JSON.");
    }

    return JSON.parse(match[0]);
  }
}

function detectKeywords(source: string, keywords: string[]) {
  const normalized = normalizeSearchText(source);

  return keywords.filter((keyword) => normalized.includes(normalizeSearchText(keyword)));
}

function resolveTargetRoles(text: string, detectedSkills: string[]) {
  const combined = normalizeSearchText(`${text} ${detectedSkills.join(" ")}`);
  const ranked = directionRules
    .map((direction, index) => ({
      role: direction.role,
      score: direction.keywords.filter((keyword) => combined.includes(keyword)).length,
      index,
    }))
    .sort((left, right) => right.score - left.score || left.index - right.index);

  const roles = ranked.filter((direction) => direction.score > 0).map((direction) => direction.role);
  return (roles.length ? roles : ["AI应用开发", "前端开发"]).slice(0, 2);
}

function resolveIndustry(text: string) {
  if (text.includes("金融")) {
    return "金融科技";
  }

  if (text.includes("教育")) {
    return "教育科技";
  }

  if (text.includes("电商")) {
    return "互联网 / 电商";
  }

  if (text.includes("ai") || text.includes("大模型") || text.includes("人工智能")) {
    return "互联网 / AI 产品";
  }

  return "互联网 / 科技行业";
}

function detectSoftSkills(source: string) {
  const detected = detectKeywords(source, ["沟通协作", "团队协作", "需求分析", "用户调研", "复盘总结", "英文阅读", "文档撰写"]);
  return detected.length ? detected : ["沟通协作", "需求拆解", "复盘总结"];
}

function pickName(source: string) {
  const explicit = matchFirst(source, /(?:姓名|称呼)[:：\s]*([\u4e00-\u9fa5A-Za-z]{2,12})/);

  if (explicit) {
    return explicit;
  }

  const firstLine = source
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => /^[\u4e00-\u9fa5A-Za-z]{2,12}$/.test(line));

  return firstLine || "同学";
}

function pickSchool(source: string) {
  return (
    matchFirst(source, /([\u4e00-\u9fa5A-Za-z]{2,30}(?:大学|学院|职业技术学院))/) ||
    matchFirst(source, /学校[:：\s]*([\u4e00-\u9fa5A-Za-z]{2,30})/) ||
    "待补充学校"
  );
}

function pickMajor(source: string) {
  return (
    matchFirst(source, /专业[:：\s]*([\u4e00-\u9fa5A-Za-z]{2,20})/) ||
    matchFirst(source, /(软件工程|计算机科学与技术|人工智能|数据科学与大数据技术|信息管理与信息系统|电子信息工程|网络工程)/) ||
    "待补充专业"
  );
}

function pickGrade(source: string) {
  const detected = gradeKeywords.find((grade) => source.includes(grade));
  return detected || "大三";
}

function pickCity(source: string) {
  const detected = cityKeywords.find((city) => source.includes(city));
  return detected || "深圳";
}

function pickProjectName(projectLine: string) {
  if (!projectLine) {
    return "简历代表项目";
  }

  const explicit = matchFirst(projectLine, /(?:项目名称|项目)[:：\s]*([^，。；;\n]{2,30})/);
  return explicit || projectLine.replace(/项目|经历|名称|[:：]/g, "").trim().slice(0, 24) || "简历代表项目";
}

function pickInternshipCompany(internshipLine: string) {
  if (!internshipLine) {
    return "";
  }

  const explicit = matchFirst(internshipLine, /([\u4e00-\u9fa5A-Za-z0-9]{2,30}(?:公司|科技|网络|信息|实验室|工作室|团队|中心))/);
  return explicit || "";
}

function pickInternshipRole(internshipLine: string, fallbackRole: string) {
  if (!internshipLine) {
    return "";
  }

  const explicit = matchFirst(internshipLine, /(前端开发|后端开发|AI应用开发|数据分析|产品经理|测试开发|运营|助理|实习生)/);
  return explicit || `${fallbackRole}实习生`;
}

function inferRoleText(source: string) {
  const responsibilityLine = findLine(source, ["负责", "职责", "实现", "参与"]);
  return responsibilityLine || "负责项目中的核心功能实现、需求拆解和结果整理。";
}

function pickOutcome(source: string) {
  const outcomeLine = findLine(source, ["上线", "部署", "获奖", "提升", "用户", "完成", "一等奖", "二等奖"]);
  return outcomeLine || "建议补充可量化结果，例如用户数、上线地址、效率提升或获奖情况。";
}

function findLine(source: string, keywords: string[]) {
  return (
    source
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find((line) => line.length >= 4 && keywords.some((keyword) => normalizeSearchText(line).includes(normalizeSearchText(keyword)))) ?? ""
  );
}

function matchFirst(source: string, pattern: RegExp) {
  return source.match(pattern)?.[1]?.trim() ?? "";
}

function normalizeGrade(value: string) {
  return gradeKeywords.find((grade) => value.includes(grade)) || "";
}

function normalizeHours(value: string) {
  const match = value.match(/\d+/);
  const hours = match ? Number(match[0]) : 0;

  if (!Number.isInteger(hours) || hours < 1 || hours > 60) {
    return "";
  }

  return String(hours);
}

function ensureText(value: string, fallback: string) {
  return value.trim() || fallback;
}

function normalizeSearchText(value: string) {
  return value.trim().toLowerCase();
}
