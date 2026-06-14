import type { StudentProfileInput } from "@/lib/types/profile";

export type AnalysisSource = "mock" | "deepseek";

export type ProfileSummary = {
  headline: string;
  summary: string;
  tags: string[];
};

export type JobMatch = {
  id: string;
  title: string;
  reason: string;
  strengths: string[];
  weaknesses: string[];
  improvementSuggestions: string[];
};

export type GapAnalysis = {
  coreSkillsReady: string[];
  missingSkills: string[];
  priorityGaps: string[];
  riskLevel: "低" | "中" | "高";
  summary: string;
};

export type ResumeAdvice = {
  experienceRewriteSuggestions: string[];
  skillKeywords: string[];
  projectHighlights: string[];
  riskWarnings: string[];
};

export type RoadmapWeek = {
  title: string;
  goals: string[];
  deliverables: string[];
};

export type Roadmap = {
  week1: RoadmapWeek;
  week2: RoadmapWeek;
  week3: RoadmapWeek;
  week4: RoadmapWeek;
  practiceProjects: string[];
  applicationSuggestions: string[];
};

export type ActionPlan = {
  nextActions: string[];
  deliveryPlan: string[];
  interviewPreparation: string[];
  portfolioSuggestions: string[];
};

export type AnalysisResult = {
  id: string;
  visitorId: string;
  source: AnalysisSource;
  createdAt: string;
  profile: StudentProfileInput;
  profileSummary: ProfileSummary;
  jobMatches: JobMatch[];
  gapAnalysis: GapAnalysis;
  resumeAdvice: ResumeAdvice;
  roadmap: Roadmap;
  actionPlan: ActionPlan;
};
