import { ensureAnonymousSession } from "@/lib/supabase/client";
import { getAnalysisStorageStatus } from "@/lib/storage/analysis";
import type {
  ActionPlan,
  AnalysisResult,
  AnalysisSource,
  GapAnalysis,
  JobMatch,
  ProfileSummary,
  ResumeAdvice,
  Roadmap,
} from "@/lib/types/analysis";
import type { Database, Json } from "@/lib/types/database";
import type { InternshipExperience, ProjectExperience, SkillSet, StudentProfileInput } from "@/lib/types/profile";

type StudentProfileRow = Database["public"]["Tables"]["student_profiles"]["Row"];
type AnalysisResultRow = Database["public"]["Tables"]["analysis_results"]["Row"];

export type AnalysisHistoryItem = {
  id: string;
  createdAt: string;
  source: AnalysisSource;
  storage: "cloud" | "local";
  headline: string;
  topDirection: string;
  targetSummary: string;
};

export async function saveAnalysisToSupabase(profile: StudentProfileInput, result: AnalysisResult) {
  const session = await ensureAnonymousSession();

  if (!session) {
    return null;
  }

  const { client: supabase, userId } = session;

  const { data: profileRow, error: profileError } = await supabase
    .from("student_profiles")
    .insert({
      user_id: userId,
      visitor_id: result.visitorId,
      display_name: profile.displayName,
      school: profile.school,
      major: profile.major,
      grade: profile.grade,
      target_city: profile.targetCity,
      job_goal: profile.targetRoles.join("、"),
      target_industry: profile.targetIndustry,
      job_type: profile.jobType,
      skills: profile.skills as unknown as Json,
      projects: profile.projects as unknown as Json,
      internships: (profile.internships ?? []) as unknown as Json,
      resume_status: profile.resumeStatus,
      weekly_study_hours: profile.weeklyStudyHours,
    })
    .select("*")
    .single();

  if (profileError) {
    throw new Error(profileError.message);
  }

  const { data: resultRow, error: resultError } = await supabase
    .from("analysis_results")
    .insert({
      user_id: userId,
      visitor_id: result.visitorId,
      profile_id: profileRow.id,
      source: result.source,
      summary: result.profileSummary as unknown as Json,
      job_matches: result.jobMatches as unknown as Json,
      gap_analysis: result.gapAnalysis as unknown as Json,
      resume_advice: result.resumeAdvice as unknown as Json,
      roadmap: result.roadmap as unknown as Json,
      action_plan: result.actionPlan as unknown as Json,
      raw_ai_response: null,
    })
    .select("*")
    .single();

  if (resultError) {
    throw new Error(resultError.message);
  }

  return mapAnalysisResultRow(resultRow, profileRow);
}

export async function getAnalysisResultFromSupabase(id: string) {
  const session = await ensureAnonymousSession();

  if (!session) {
    return null;
  }

  const { client: supabase } = session;

  const { data: resultRow, error: resultError } = await supabase
    .from("analysis_results")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (resultError || !resultRow) {
    return null;
  }

  const { data: profileRow, error: profileError } = await supabase
    .from("student_profiles")
    .select("*")
    .eq("id", resultRow.profile_id)
    .maybeSingle();

  if (profileError || !profileRow) {
    return null;
  }

  return mapAnalysisResultRow(resultRow, profileRow);
}

export async function listAnalysisHistoryFromSupabase(visitorId: string) {
  const session = await ensureAnonymousSession();

  if (!session) {
    return [];
  }

  const { client: supabase } = session;

  const { data, error } = await supabase
    .from("analysis_results")
    .select("id, created_at, source, summary, job_matches")
    .eq("visitor_id", visitorId)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error || !data) {
    return [];
  }

  return data.map((row) =>
    mapHistoryItem({
      id: row.id,
      created_at: row.created_at,
      source: row.source,
      summary: row.summary,
      job_matches: row.job_matches,
    }),
  );
}

export function mapLocalAnalysisHistory(result: AnalysisResult): AnalysisHistoryItem {
  return {
    id: result.id,
    createdAt: result.createdAt,
    source: result.source,
    storage: getAnalysisStorageStatus(result.id)?.status ?? "local",
    headline: result.profileSummary.headline,
    topDirection: result.jobMatches[0]?.title ?? "暂未生成方向",
    targetSummary: result.profile.targetRoles.join("、") || result.profile.targetIndustry,
  };
}

function mapHistoryItem(row: {
  id: string;
  created_at: string;
  source: AnalysisSource;
  summary: Json;
  job_matches: Json;
}): AnalysisHistoryItem {
  const summary = row.summary as ProfileSummary;
  const jobMatches = row.job_matches as unknown as JobMatch[];

  return {
    id: row.id,
    createdAt: row.created_at,
    source: row.source,
    storage: "cloud",
    headline: summary.headline,
    topDirection: jobMatches[0]?.title ?? "暂未生成方向",
    targetSummary: summary.tags?.slice(0, 3).join("、") || "学生画像分析",
  };
}

function mapAnalysisResultRow(resultRow: AnalysisResultRow, profileRow: StudentProfileRow): AnalysisResult {
  return {
    id: resultRow.id,
    visitorId: resultRow.visitor_id,
    source: resultRow.source,
    createdAt: resultRow.created_at,
    profile: mapProfileRow(profileRow),
    profileSummary: resultRow.summary as ProfileSummary,
    jobMatches: resultRow.job_matches as unknown as JobMatch[],
    gapAnalysis: resultRow.gap_analysis as unknown as GapAnalysis,
    resumeAdvice: resultRow.resume_advice as unknown as ResumeAdvice,
    roadmap: resultRow.roadmap as unknown as Roadmap,
    actionPlan: resultRow.action_plan as unknown as ActionPlan,
  };
}

function mapProfileRow(row: StudentProfileRow): StudentProfileInput {
  return {
    displayName: row.display_name,
    school: row.school,
    major: row.major,
    grade: row.grade,
    targetCity: row.target_city,
    jobType: row.job_type === "校招" ? "校招" : "实习",
    targetRoles: splitList(row.job_goal),
    targetIndustry: row.target_industry,
    skills: row.skills as unknown as SkillSet,
    projects: row.projects as unknown as ProjectExperience[],
    internships: row.internships as unknown as InternshipExperience[],
    resumeStatus: row.resume_status,
    weeklyStudyHours: row.weekly_study_hours,
  };
}

function splitList(value: string) {
  return value
    .split(/[,，、\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}
