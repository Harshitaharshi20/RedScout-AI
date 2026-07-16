// ============================================================
// API Response & Domain Types
// Aligned field-by-field with backend schemas
// ============================================================

// --- Generic API Envelope ---
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  success: boolean;
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}

// --- Auth ---
export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface UserResponse {
  id: string;
  organization_id: string;
  email: string;
  role: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
}

export interface AuthResponse {
  user: UserResponse;
  tokens: TokenResponse;
}

export interface RegisterPayload {
  organization_name: string;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

// --- Job ---
export interface JobRequirements {
  job_summary?: string;
  required_skills?: string[];
  preferred_skills?: string[];
  experience_level?: string;
  responsibilities?: string[];
  qualifications?: string[];
}

export interface JobSummaryResponse {
  id: string;
  title: string;
  status: string;
  created_at: string;
}

export interface JobListResponse {
  items: JobSummaryResponse[];
  total: number;
}

export interface JobResponse {
  id: string;
  organization_id: string;
  title: string;
  description_raw: string;
  structured_requirements?: JobRequirements;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface JobCreatePayload {
  title: string;
  department?: string;
  location?: string;
  employment_type?: string;
  experience_level?: string;
  salary_range?: string;
  description_raw: string;
}

// --- Resume ---
export interface ResumeResponse {
  id: string;
  organization_id: string;
  file_url: string;
  original_filename?: string;
  status: string;
  created_at: string;
  updated_at?: string;
}

export interface ResumeTimestamps {
  created_at: string;
  started_at?: string;
  completed_at?: string;
}

export interface ResumeStatusDetailResponse {
  id: string;
  resume_status: string;
  progress_percentage: number;
  current_step: string;
  ai_job_status?: string;
  timestamps: ResumeTimestamps;
  processing_metadata?: Record<string, unknown>;
}

export interface ResumeListResponse {
  items: ResumeResponse[];
  total: number;
}

// --- Candidate ---
export interface CandidateResponse {
  id: string;
  organization_id: string;
  resume_id: string;
  name: string;
  email?: string;
  phone?: string;
  structured_profile?: Record<string, unknown>;
  created_at: string;
  updated_at?: string;
}

export interface CandidateListResponse {
  items: CandidateResponse[];
  total: number;
}

// --- Dashboard ---
export interface SystemStatus {
  faiss_ready: boolean;
  gemini_connected: boolean;
  postgres_connected: boolean;
}

export interface ActivityItem {
  activity_type: string;
  description: string;
  timestamp: string;
}

export interface DashboardSummary {
  active_jobs_count: number;
  total_candidates_count: number;
  total_resumes_count: number;
  avg_match_score: number;
  db_healthy: boolean;
  system_status: SystemStatus;
  recent_activity: ActivityItem[];
}

// --- Intelligence / Matching ---
export interface CandidateMatchResult {
  candidate_id: string;
  candidate_name: string;
  overall_score: number;
  skill_match_score: number;
  experience_match_score: number;
  explanation: string;
  hidden_talents?: string[];
  matched_skills?: string[];
  missing_skills?: string[];
}

export interface MatchResponse {
  job_id: string;
  job_title: string;
  total_candidates: number;
  ranked_candidates: CandidateMatchResult[];
  generated_at: string;
}
