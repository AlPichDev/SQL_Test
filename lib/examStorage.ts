import type { ExamScoreResult, TestAnswerMap } from "@/lib/scoreCalculator";

const SESSION_STORAGE_KEY = "sqlExamSession";
const SUBMISSION_STORAGE_KEY = "sqlExamSubmission";

export type StoredExamSession = {
  studentName: string;
  ticketId: number;
  createdAt: string;
};

export type StoredExamSubmission = StoredExamSession & {
  answers: TestAnswerMap;
  sqlAnswer: string;
  result: ExamScoreResult;
  submittedAt: string;
};

function readJson<T>(key: string): T | null {
  if (typeof window === "undefined") {
    return null;
  }

  const rawValue = window.localStorage.getItem(key);
  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue) as T;
  } catch {
    window.localStorage.removeItem(key);
    return null;
  }
}

function writeJson<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getStoredExamSession() {
  return readJson<StoredExamSession>(SESSION_STORAGE_KEY);
}

export function saveExamSession(session: StoredExamSession) {
  writeJson(SESSION_STORAGE_KEY, session);
}

export function getStoredExamSubmission() {
  return readJson<StoredExamSubmission>(SUBMISSION_STORAGE_KEY);
}

export function saveExamSubmission(submission: StoredExamSubmission) {
  writeJson(SUBMISSION_STORAGE_KEY, submission);
}

export function clearExamStorage() {
  window.localStorage.removeItem(SESSION_STORAGE_KEY);
  window.localStorage.removeItem(SUBMISSION_STORAGE_KEY);
}
