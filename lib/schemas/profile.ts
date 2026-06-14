import { z } from "zod";
import type { StudentProfileFormValues, StudentProfileInput } from "@/lib/types/profile";

export const studentProfileInputSchema = z.object({
  displayName: z.string().trim().min(2),
  school: z.string().trim().min(2),
  major: z.string().trim().min(2),
  grade: z.string().trim().min(1),
  targetCity: z.string().trim().min(2),
  jobType: z.enum(["实习", "校招"]),
  targetRoles: z.array(z.string().trim().min(1)).min(1),
  targetIndustry: z.string().trim().min(2),
  skills: z.object({
    programming: z.array(z.string().trim().min(1)),
    tools: z.array(z.string().trim().min(1)),
    softSkills: z.array(z.string().trim().min(1)),
  }),
  projects: z
    .array(
      z.object({
        name: z.string().trim().min(2),
        description: z.string().trim().min(4),
        role: z.string().trim().min(2),
        techStack: z.array(z.string().trim().min(1)),
        outcome: z.string().trim().optional(),
      }),
    )
    .min(1),
  internships: z
    .array(
      z.object({
        company: z.string().trim().min(1),
        role: z.string().trim().min(1),
        description: z.string().trim().min(1),
        techStack: z.array(z.string().trim().min(1)),
        outcome: z.string().trim().optional(),
      }),
    )
    .optional()
    .default([]),
  resumeStatus: z.string().trim().min(4),
  weeklyStudyHours: z.number().int().min(1).max(60),
});

export const studentProfileFormSchema = z.object({
  displayName: z.string().trim().min(2, "请填写至少 2 个字的称呼"),
  school: z.string().trim().min(2, "请填写学校名称"),
  major: z.string().trim().min(2, "请填写专业"),
  grade: z.string().trim().min(1, "请选择年级"),
  targetCity: z.string().trim().min(2, "请填写目标城市"),
  jobType: z.enum(["实习", "校招"]),
  targetRoles: z.string().trim().min(2, "请填写至少一个目标岗位方向"),
  targetIndustry: z.string().trim().min(2, "请填写目标行业"),
  programmingSkills: z.string().trim().min(2, "请填写技能能力"),
  toolsSkills: z.string().trim().optional().default(""),
  softSkills: z.string().trim().optional().default(""),
  projectName: z.string().trim().min(2, "请填写项目名称"),
  projectDescription: z.string().trim().min(10, "请用至少 10 个字描述项目"),
  projectRole: z.string().trim().min(4, "请描述你在项目中的职责"),
  projectTechStack: z.string().trim().min(2, "请填写项目技术栈"),
  projectOutcome: z.string().trim().optional().default(""),
  internshipCompany: z.string().trim().optional().default(""),
  internshipRole: z.string().trim().optional().default(""),
  internshipDescription: z.string().trim().optional().default(""),
  internshipTechStack: z.string().trim().optional().default(""),
  internshipOutcome: z.string().trim().optional().default(""),
  resumeStatus: z.string().trim().min(10, "请用至少 10 个字描述当前简历情况"),
  weeklyStudyHours: z
    .string()
    .trim()
    .regex(/^\d+$/, "请填写数字")
    .refine((value) => {
      const hours = Number(value);
      return hours >= 1 && hours <= 60;
    }, "每周学习时间建议填写 1 到 60 小时"),
});

const resumeDraftText = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((value) => {
    if (typeof value === "number") {
      return String(value);
    }

    if (typeof value === "string") {
      return value.trim();
    }

    return "";
  });

export const resumeProfileDraftSchema = z.object({
  displayName: resumeDraftText,
  school: resumeDraftText,
  major: resumeDraftText,
  grade: resumeDraftText,
  targetCity: resumeDraftText,
  jobType: z
    .union([z.literal("实习"), z.literal("校招"), z.string()])
    .optional()
    .transform((value) => (value === "校招" ? "校招" : "实习")),
  targetRoles: resumeDraftText,
  targetIndustry: resumeDraftText,
  programmingSkills: resumeDraftText,
  toolsSkills: resumeDraftText,
  softSkills: resumeDraftText,
  projectName: resumeDraftText,
  projectDescription: resumeDraftText,
  projectRole: resumeDraftText,
  projectTechStack: resumeDraftText,
  projectOutcome: resumeDraftText,
  internshipCompany: resumeDraftText,
  internshipRole: resumeDraftText,
  internshipDescription: resumeDraftText,
  internshipTechStack: resumeDraftText,
  internshipOutcome: resumeDraftText,
  resumeStatus: resumeDraftText,
  weeklyStudyHours: resumeDraftText,
});

export function normalizeProfileForm(values: StudentProfileFormValues): StudentProfileInput {
  return {
    displayName: values.displayName.trim(),
    school: values.school.trim(),
    major: values.major.trim(),
    grade: values.grade.trim(),
    targetCity: values.targetCity.trim(),
    jobType: values.jobType,
    targetRoles: splitList(values.targetRoles),
    targetIndustry: values.targetIndustry.trim(),
    skills: {
      programming: splitList(values.programmingSkills),
      tools: splitList(values.toolsSkills),
      softSkills: splitList(values.softSkills),
    },
    projects: [
      {
        name: values.projectName.trim(),
        description: values.projectDescription.trim(),
        role: values.projectRole.trim(),
        techStack: splitList(values.projectTechStack),
        outcome: values.projectOutcome.trim() || undefined,
      },
    ],
    internships: buildInternships(values),
    resumeStatus: values.resumeStatus.trim(),
    weeklyStudyHours: Number(values.weeklyStudyHours),
  };
}

function buildInternships(values: StudentProfileFormValues) {
  const company = values.internshipCompany.trim();
  const role = values.internshipRole.trim();
  const description = values.internshipDescription.trim();
  const techStack = splitList(values.internshipTechStack);
  const outcome = values.internshipOutcome.trim();

  if (!company && !role && !description && !techStack.length && !outcome) {
    return [];
  }

  return [
    {
      company: company || "未填写公司/组织",
      role: role || "实习/实践角色",
      description: description || "简历中提到的实习或实践经历，建议后续补充职责和业务背景。",
      techStack,
      outcome: outcome || undefined,
    },
  ];
}

function splitList(value: string) {
  return value
    .split(/[,，、\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}
