// ============================================================
// Backend API Service Layer
// Typed wrappers around apiClient for every backend endpoint
// ============================================================

import { apiClient } from "@/lib/api-client";
import type {
  ApiResponse,
  AuthResponse,
  RegisterPayload,
  LoginPayload,
  TokenResponse,
  UserResponse,
  JobResponse,
  JobCreatePayload,
  JobListResponse,
  ResumeResponse,
  ResumeStatusDetailResponse,
  ResumeListResponse,
  CandidateListResponse,
  CandidateResponse,
  DashboardSummary,
  MatchResponse,
} from "@/types/api";

// ─── Auth ────────────────────────────────────────────────────
export const authApi = {
  register: (payload: RegisterPayload) =>
    apiClient.post<ApiResponse<AuthResponse>>("/auth/register", payload),

  login: (payload: LoginPayload) =>
    apiClient.post<ApiResponse<AuthResponse>>("/auth/login", payload),

  refresh: (refreshToken: string) =>
    apiClient.post<ApiResponse<{ tokens: TokenResponse }>>("/auth/refresh", {
      refresh_token: refreshToken,
    }),

  me: () => apiClient.get<ApiResponse<UserResponse>>("/auth/me"),
};

// ─── Jobs ────────────────────────────────────────────────────
export const jobsApi = {
  list: (skip = 0, limit = 100) =>
    apiClient.get<ApiResponse<JobListResponse>>("/jobs", {
      params: { skip, limit },
    }),

  get: (jobId: string) =>
    apiClient.get<ApiResponse<JobResponse>>(`/jobs/${jobId}`),

  create: (payload: JobCreatePayload) =>
    apiClient.post<ApiResponse<JobResponse>>("/jobs", payload),

  update: (jobId: string, payload: Partial<JobCreatePayload>) =>
    apiClient.patch<ApiResponse<JobResponse>>(`/jobs/${jobId}`, payload),

  delete: (jobId: string) =>
    apiClient.delete<ApiResponse<{ deleted: boolean }>>(`/jobs/${jobId}`),
};

// ─── Resumes ─────────────────────────────────────────────────
export const resumesApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.post<ApiResponse<ResumeResponse>>("/resumes/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 120000, // 2 min for AI processing
    });
  },

  list: () => apiClient.get<ApiResponse<ResumeListResponse>>("/resumes"),

  get: (resumeId: string) =>
    apiClient.get<ApiResponse<ResumeStatusDetailResponse>>(`/resumes/${resumeId}`),
};

// ─── Candidates ──────────────────────────────────────────────
export const candidatesApi = {
  list: (skip = 0, limit = 100) =>
    apiClient.get<ApiResponse<CandidateListResponse>>("/candidates", {
      params: { skip, limit },
    }),

  get: (candidateId: string) =>
    apiClient.get<ApiResponse<CandidateResponse>>(`/candidates/${candidateId}`),
};

// ─── Dashboard ───────────────────────────────────────────────
export const dashboardApi = {
  summary: () =>
    apiClient.get<ApiResponse<DashboardSummary>>("/dashboard/summary"),
};

// ─── Analytics ───────────────────────────────────────────────
export const analyticsApi = {
  getOverview: (startDate?: string, endDate?: string) =>
    apiClient.get<ApiResponse<any>>("/analytics/overview", { params: { start_date: startDate, end_date: endDate } }),
  getGrowthChart: (period = "daily", startDate?: string, endDate?: string) =>
    apiClient.get<ApiResponse<any>>("/analytics/charts/growth", { params: { period, start_date: startDate, end_date: endDate } }),
  getSkillsChart: (startDate?: string, endDate?: string) =>
    apiClient.get<ApiResponse<any>>("/analytics/charts/skills", { params: { start_date: startDate, end_date: endDate } }),
  getExperienceChart: (startDate?: string, endDate?: string) =>
    apiClient.get<ApiResponse<any>>("/analytics/charts/experience", { params: { start_date: startDate, end_date: endDate } }),
  getFunnelChart: (startDate?: string, endDate?: string) =>
    apiClient.get<ApiResponse<any>>("/analytics/charts/funnel", { params: { start_date: startDate, end_date: endDate } }),
  getMatchesChart: (period = "daily", startDate?: string, endDate?: string) =>
    apiClient.get<ApiResponse<any>>("/analytics/charts/matches", { params: { period, start_date: startDate, end_date: endDate } }),
};

// ─── Intelligence / Matching ─────────────────────────────────
export const intelligenceApi = {
  /** Trigger AI matching (expensive: calls Gemini + FAISS) */
  runMatch: (jobId: string) =>
    apiClient.post<ApiResponse<MatchResponse>>(
      `/intelligence/match/${jobId}`,
      {},
      { timeout: 180000 } // 3 min for full AI pipeline
    ),

  /** Retrieve cached matching results (cheap DB read) */
  getMatch: (jobId: string) =>
    apiClient.get<ApiResponse<MatchResponse>>(`/intelligence/match/${jobId}`),
};

// ─── AI Copilot ──────────────────────────────────────────────
export const copilotApi = {
  /** Generate a comprehensive AI hiring report for a candidate-job pair */
  generateReport: (jobId: string, candidateId: string) =>
    apiClient.post<ApiResponse<Record<string, unknown>>>("/ai/copilot", {
      job_id: jobId,
      candidate_id: candidateId,
    }, { timeout: 120000 }),
};

// ─── AI Interview Simulator ──────────────────────────────────
export const interviewApi = {
  generateGuide: (jobId: string, candidateId: string) =>
    apiClient.post<ApiResponse<Record<string, any>>>("/ai/interview", {
      job_id: jobId,
      candidate_id: candidateId,
    }, { timeout: 120000 }),
};


