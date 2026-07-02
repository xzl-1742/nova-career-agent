import type { AnalysisResult } from "@/lib/types/analysis";
import type { StudentProfileInput } from "@/lib/types/profile";

const VISITOR_ID_KEY = "visitor_id";
const LATEST_ANALYSIS_RESULT_ID_KEY = "latest_analysis_result_id";
const MOCK_ANALYSIS_RESULTS_KEY = "mock_analysis_results";
const LATEST_PROFILE_KEY = "latest_profile";
const ANALYSIS_STORAGE_STATUS_KEY = "analysis_storage_status";

type MockAnalysisStore = Record<string, AnalysisResult>;
export type AnalysisStorageStatus = "cloud" | "local";
export type AnalysisStorageStatusEntry = {
  id: string;
  status: AnalysisStorageStatus;
  updatedAt: string;
};
type AnalysisStorageStatusStore = Record<string, AnalysisStorageStatusEntry>;

export function getOrCreateVisitorId() {
  const existing = getVisitorId();

  if (existing) {
    return existing;
  }

  const visitorId = createId("visitor");
  writeString(VISITOR_ID_KEY, visitorId);
  return visitorId;
}

export function getVisitorId() {
  return readString(VISITOR_ID_KEY);
}

export function saveLatestAnalysisResultId(id: string) {
  writeString(LATEST_ANALYSIS_RESULT_ID_KEY, id);
}

export function getLatestAnalysisResultId() {
  return readString(LATEST_ANALYSIS_RESULT_ID_KEY);
}

export function saveAnalysisStorageStatus(id: string, status: AnalysisStorageStatus) {
  const store = getAnalysisStorageStatusStore();
  store[id] = {
    id,
    status,
    updatedAt: new Date().toISOString(),
  };
  writeJson(ANALYSIS_STORAGE_STATUS_KEY, store);
}

export function getAnalysisStorageStatus(id?: string | null) {
  const targetId = id ?? getLatestAnalysisResultId();

  if (!targetId) {
    return null;
  }

  return getAnalysisStorageStatusStore()[targetId] ?? null;
}

export function saveLatestProfile(profile: StudentProfileInput) {
  writeJson(LATEST_PROFILE_KEY, profile);
}

export function getLatestProfile() {
  return readJson<StudentProfileInput>(LATEST_PROFILE_KEY);
}

export function saveMockAnalysisResult(result: AnalysisResult) {
  const store = getMockStore();
  store[result.id] = result;
  writeJson(MOCK_ANALYSIS_RESULTS_KEY, store);
}

export function getMockAnalysisResult(id: string) {
  const store = getMockStore();
  return store[id] ?? null;
}

export function getLatestMockAnalysisResult() {
  const latestId = getLatestAnalysisResultId();
  return latestId ? getMockAnalysisResult(latestId) : null;
}

export function getAllMockAnalysisResults() {
  return Object.values(getMockStore()).sort((left, right) => {
    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  });
}

export function createLocalAnalysisResultId() {
  return createId("analysis");
}

function getMockStore(): MockAnalysisStore {
  return readJson<MockAnalysisStore>(MOCK_ANALYSIS_RESULTS_KEY) ?? {};
}

function getAnalysisStorageStatusStore(): AnalysisStorageStatusStore {
  return readJson<AnalysisStorageStatusStore>(ANALYSIS_STORAGE_STATUS_KEY) ?? {};
}

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readString(key: string) {
  if (!canUseStorage()) {
    return null;
  }

  return window.localStorage.getItem(key);
}

function writeString(key: string, value: string) {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(key, value);
}

function readJson<T>(key: string) {
  if (!canUseStorage()) {
    return null;
  }

  const raw = window.localStorage.getItem(key);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson<T>(key: string, value: T) {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
}

function createId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}_${crypto.randomUUID()}`;
  }

  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}
