// API Response Types
export interface ApiResponse<T = unknown> {
  success: boolean
  message: string
  data?: T
}

// Login API Types
export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponseData {
  token?: string
  user?: {
    id: string
    name: string
    username: string
    email: string
  }
  [key: string]: unknown
}

export type LoginResponse = ApiResponse<LoginResponseData>

// Register API Types
export interface RegisterRequest {
  name: string
  username: string
  email: string
  password: string
  confirmPassword: string
  resume?: File
  jobDescription: string
}

export interface RegisterResponseData {
  token?: string
  user?: {
    id: string
    name: string
    username: string
    email: string
  }
  [key: string]: unknown
}

export type RegisterResponse = ApiResponse<RegisterResponseData>

// User Info
export interface UserInfoData {
  name: string
  email: string
}

export type UserInfoResponse = ApiResponse<UserInfoData>

// User Profile API Types
export type InterviewLanguage = "english" | "urdu" | "roman_urdu"

export interface UserProfileData {
  _id: string
  name: string
  username: string
  email: string
  jobDescription: string
  resume?: string
  resumeFileName?: string
  otp: null | string
  role: string
  socialAccount: Record<string, unknown>[]
  createdAt: string
  updatedAt: string
  __v: number
  preferredLanguage?: InterviewLanguage
  preferredVoiceId?: string
}

export type GetUserProfileResponse = ApiResponse<UserProfileData>

export interface UpdateUserProfileRequest {
  name?: string
  username?: string
  email?: string
  jobDescription?: string
  resume?: File
  preferredLanguage?: InterviewLanguage
  preferredVoiceId?: string
}

export type UpdateUserProfileResponse = ApiResponse<UserProfileData>

// Interview Preparation API Types
export interface InterviewPrepItem {
  id: number
  category: string
  question: string
  answer: string
  source: string
}

export interface InterviewPrepRecord {
  _id: string
  userId: string
  __v: number
  createdAt: string
  error: string | null
  items: InterviewPrepItem[]
  jobDescription: string
  resumeUrl: string
  status: string
  updatedAt: string
}

export interface InterviewPrepData {
  record: InterviewPrepRecord
}

export type GetLatestInterviewPrepResponse = ApiResponse<InterviewPrepData>

// Voice Interview Types
export interface CreateVoiceInterviewRequest {
  mode: "resume_jd" | "topic" | "custom"
  interviewType: "technical" | "behavioral" | "hr" | "mixed"
  duration: number
  difficulty: "easy" | "medium" | "hard"
  topic?: string
  jobDescription?: string
  personality?: "professional" | "friendly" | "tough" | "casual"
  customInstructions?: string
  language?: InterviewLanguage
  useAvatar?: boolean
}

export interface TranscriptEntry {
  role: "assistant" | "user"
  content: string
  timestamp: number
}

export interface SkillScore {
  skill: string
  score: number
  feedback: string
}

export type RubricDimensionId =
  | "technical_accuracy"
  | "communication_clarity"
  | "structured_thinking"
  | "confidence_delivery"
  | "role_alignment"

export interface RubricEvidence {
  quote: string
  timestamp?: number
  rationale: string
}

export interface RubricDimensionScore {
  dimension: RubricDimensionId
  score: number // 0-4
  weight: number // 0..1
  anchorLabel: string
  feedback: string
  evidence: RubricEvidence[]
}

export interface FillerWordStats {
  word: string
  count: number
  percentage: number
}

export interface SpeechAnalytics {
  totalWords: number
  totalUserMessages: number
  averageWordsPerResponse: number
  wordsPerMinute: number
  vocabularyRichness: number
  uniqueWordCount: number
  fillerWords: FillerWordStats[]
  totalFillerCount: number
  fillerPercentage: number
  longestResponse: number
  shortestResponse: number
  averageResponseTimeSec: number
  responseTimes: number[]
  pauseGaps: number[]
  averagePauseGapSec: number
}

export interface QuestionAnalysis {
  questionIndex: number
  question: string
  userAnswer: string
  idealAnswer: string
  similarityScore: number
  missingPoints: string[]
  strengths: string[]
  feedback: string
}

export interface InterviewAnalysis {
  overallScore: number
  strengths: string[]
  weaknesses: string[]
  communicationFeedback: string
  technicalFeedback: string
  skillScores?: SkillScore[]
  rubricVersion?: string
  rubricScores?: RubricDimensionScore[]
  recommendations: string[]
  summary: string
  speechAnalytics?: SpeechAnalytics
  questionAnalysis?: QuestionAnalysis[]
}

export interface VoiceInterviewSession {
  _id: string
  userId: string
  mode: "resume_jd" | "topic" | "custom"
  interviewType: "technical" | "behavioral" | "hr" | "mixed"
  status: "created" | "in_progress" | "completed" | "failed" | "cancelled"
  duration: number
  difficulty: "easy" | "medium" | "hard"
  topic?: string
  resumeUrl?: string
  jobDescription?: string
  vapiCallId?: string
  vapiAssistantId?: string
  tavusConversationId?: string
  tavusConversationUrl?: string
  transcript: TranscriptEntry[]
  recordingUrl?: string
  actualDuration?: number
  analysis?: InterviewAnalysis
  analysisStatus?: "pending" | "completed" | "failed"
  analysisError?: string
  personality?: string
  customInstructions?: string
  isAdaptive?: boolean
  language?: InterviewLanguage
  useAvatar?: boolean
  createdAt: string
  updatedAt: string
}

export interface VoiceInterviewAnalytics {
  totalInterviews: number
  averageScore: number
  totalPracticeMinutes: number
  bestScore: number
  recentScores: Array<{ date: string; score: number }>
  lastInterview: VoiceInterviewSession | null
}

// Resume Analysis Types
export interface KeywordMatch {
  keyword: string
  found: boolean
  context?: string
}

export interface SectionScore {
  section: string
  score: number
  feedback: string
  improvements: string[]
}

export interface ResumeAnalysisResult {
  overallScore: number
  resumeQualityScore: number
  atsCompatibilityScore: number
  keywordAnalysis: {
    matchedKeywords: KeywordMatch[]
    missingKeywords: KeywordMatch[]
    matchPercentage: number
  }
  sectionScores: SectionScore[]
  improvements: string[]
  summary: string
}

export interface ResumeAnalysis {
  _id: string
  userId: string
  resumeUrl: string
  jobDescription: string
  status: "processing" | "completed" | "failed"
  result?: ResumeAnalysisResult
  error?: string
  createdAt: string
  updatedAt: string
}

export type AnalyzeResumeResponse = ApiResponse<{ analysis: ResumeAnalysis }>
export type GetResumeAnalysesResponse = ApiResponse<{ analyses: ResumeAnalysis[] }>
export type GetResumeAnalysisResponse = ApiResponse<{ analysis: ResumeAnalysis }>

export type CreateVoiceInterviewResponse = ApiResponse<{ session: VoiceInterviewSession }>
export type GetVoiceInterviewsResponse = ApiResponse<{ sessions: VoiceInterviewSession[] }>
export type GetVoiceInterviewResponse = ApiResponse<{ session: VoiceInterviewSession }>
export type GetVoiceInterviewAnalyticsResponse = ApiResponse<{ analytics: VoiceInterviewAnalytics }>

// Chat Session Types
export interface ChatMessage {
  role: "user" | "assistant"
  content: string
  timestamp: string
}

export interface ChatSession {
  _id: string
  userId: string
  title: string
  status: "active" | "archived"
  messages: ChatMessage[]
  lastMessageAt?: string
  createdAt: string
  updatedAt: string
}

export interface ChatSessionListItem {
  _id: string
  title: string
  status: "active" | "archived"
  lastMessageAt?: string
  createdAt: string
  updatedAt: string
}

export type CreateChatSessionResponse = ApiResponse<{ session: ChatSession }>
export type GetChatSessionsResponse = ApiResponse<{ sessions: ChatSessionListItem[] }>
export type GetChatSessionResponse = ApiResponse<{ session: ChatSession }>
export type UpdateChatSessionResponse = ApiResponse<{ session: ChatSession }>
export type SendChatMessageResponse = ApiResponse<{
  userMessage: ChatMessage
  assistantMessage: ChatMessage
}>

// Admin Panel Types
export interface AdminStats {
  totalUsers: number
  totalInterviews: number
  interviewsByStatus: {
    created: number
    in_progress: number
    completed: number
    failed: number
    cancelled: number
  }
  interviewsByAnalysisStatus: {
    pending: number
    completed: number
    failed: number
    none: number
  }
  averageOverallScore: number | null
  interviewsToday: number
  interviewsThisWeek: number
}

export interface AdminUser {
  _id: string
  name: string | null
  username: string
  email: string
  role: string
  createdAt: string
  interviewCount: number
}

export interface AdminUsersResponse {
  users: AdminUser[]
  total: number
  page: number
  limit: number
}

export interface AdminInterviewUser {
  _id: string
  name: string | null
  email: string
}

export interface AdminInterview {
  _id: string
  userId: AdminInterviewUser
  mode: string
  interviewType: string
  status: string
  analysisStatus: string
  overallScore: number | null
  duration: number
  createdAt: string
}

export interface AdminInterviewsResponse {
  interviews: AdminInterview[]
  total: number
  page: number
  limit: number
}

export type GetAdminStatsResponse = ApiResponse<{ stats: AdminStats }>
export type GetAdminUsersResponse = ApiResponse<AdminUsersResponse>
export type GetAdminInterviewsResponse = ApiResponse<AdminInterviewsResponse>

