import { z } from "zod";

const nonEmptyStringArraySchema = z.array(z.string().trim().min(1)).min(1).max(8);

export const jobMatchSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(2),
  reason: z.string().trim().min(8),
  strengths: nonEmptyStringArraySchema,
  weaknesses: nonEmptyStringArraySchema,
  improvementSuggestions: nonEmptyStringArraySchema,
});

export const analysisContentSchema = z.object({
  profileSummary: z.object({
    headline: z.string().trim().min(4),
    summary: z.string().trim().min(20),
    tags: z.array(z.string().trim().min(1)).min(1).max(10),
  }),
  jobMatches: z.array(jobMatchSchema).length(3),
  gapAnalysis: z.object({
    coreSkillsReady: nonEmptyStringArraySchema,
    missingSkills: nonEmptyStringArraySchema,
    priorityGaps: nonEmptyStringArraySchema,
    riskLevel: z.enum(["低", "中", "高"]),
    summary: z.string().trim().min(20),
  }),
  resumeAdvice: z.object({
    experienceRewriteSuggestions: nonEmptyStringArraySchema,
    skillKeywords: z.array(z.string().trim().min(1)).min(1).max(12),
    projectHighlights: nonEmptyStringArraySchema,
    riskWarnings: nonEmptyStringArraySchema,
  }),
  roadmap: z.object({
    week1: createRoadmapWeekSchema(),
    week2: createRoadmapWeekSchema(),
    week3: createRoadmapWeekSchema(),
    week4: createRoadmapWeekSchema(),
    practiceProjects: nonEmptyStringArraySchema,
    applicationSuggestions: nonEmptyStringArraySchema,
  }),
  actionPlan: z.object({
    nextActions: nonEmptyStringArraySchema,
    deliveryPlan: nonEmptyStringArraySchema,
    interviewPreparation: nonEmptyStringArraySchema,
    portfolioSuggestions: nonEmptyStringArraySchema,
  }),
});

function createRoadmapWeekSchema() {
  return z.object({
    title: z.string().trim().min(4),
    goals: nonEmptyStringArraySchema,
    deliverables: nonEmptyStringArraySchema,
  });
}
