import {
  getAllMockAnalysisResults,
  getLatestAnalysisResultId,
  getLatestMockAnalysisResult,
  getMockAnalysisResult,
} from "@/lib/storage/analysis";
import {
  getAnalysisResultFromSupabase,
  listAnalysisHistoryFromSupabase,
  mapLocalAnalysisHistory,
} from "@/lib/supabase/analysis";

export async function loadAnalysisResult(id?: string | null) {
  const targetId = id ?? getLatestAnalysisResultId();

  if (targetId) {
    const remoteResult = await getAnalysisResultFromSupabase(targetId);

    if (remoteResult) {
      return remoteResult;
    }

    const localResult = getMockAnalysisResult(targetId);

    if (localResult) {
      return localResult;
    }
  }

  return id ? null : getLatestMockAnalysisResult();
}

export async function loadAnalysisHistory(visitorId: string | null) {
  if (!visitorId) {
    return [];
  }

  const remoteHistory = await listAnalysisHistoryFromSupabase(visitorId);

  if (remoteHistory.length > 0) {
    return remoteHistory;
  }

  return getAllMockAnalysisResults()
    .filter((result) => result.visitorId === visitorId)
    .map((result) => mapLocalAnalysisHistory(result));
}
