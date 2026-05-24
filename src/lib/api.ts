import type {
  ApiResponse,
  LoginRequest,
  LoginResponse,
  RegisterResponse,
  GetUserProfileResponse,
  UpdateUserProfileResponse,
  UserInfoResponse,
  GetLatestInterviewPrepResponse,
  CreateVoiceInterviewRequest,
  CreateVoiceInterviewResponse,
  GetVoiceInterviewsResponse,
  GetVoiceInterviewResponse,
  GetVoiceInterviewAnalyticsResponse,
  AnalyzeResumeResponse,
  GetResumeAnalysesResponse,
  GetResumeAnalysisResponse,
  CreateChatSessionResponse,
  GetChatSessionsResponse,
  GetChatSessionResponse,
  UpdateChatSessionResponse,
  SendChatMessageResponse,
  GetAdminStatsResponse,
  GetAdminUsersResponse,
  GetAdminInterviewsResponse,
} from "@/types/api"

/**
 * Get the API base URL from environment variables
 * @returns The API base URL, or throws an error if not configured
 */
export function getApiBaseUrl(): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL

  if (!baseUrl) {
    throw new Error(
      "NEXT_PUBLIC_API_BASE_URL is not configured. Please set it in your .env.local file."
    )
  }

  // Remove trailing slash if present
  return baseUrl.replace(/\/$/, "")
}

/**
 * Build a full API URL by prepending the base URL to the endpoint path
 * @param endpoint - The API endpoint path (e.g., "/auth/login/email")
 * @returns The full API URL
 */
function buildApiUrl(endpoint: string): string {
  const baseUrl = getApiBaseUrl()
  // Ensure endpoint starts with a slash
  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`
  return `${baseUrl}${normalizedEndpoint}`
}

/**
 * Login by email
 * @param email - User's email address
 * @param password - User's password
 * @returns Promise resolving to the login response
 */
export async function loginByEmail(
  email: string,
  password: string
): Promise<LoginResponse> {
  const requestBody: LoginRequest = {
    email,
    password,
  }

  try {
    const response = await fetch(buildApiUrl("/auth/login/email"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    })

    const data: LoginResponse = await response.json()

    if (!response.ok) {
      // If the response has an error message, use it; otherwise use a generic message
      throw new Error(
        data.message || `Login failed with status ${response.status}`
      )
    }

    return data
  } catch (error) {
    // Re-throw with more context if it's already an Error
    if (error instanceof Error) {
      throw error
    }
    // Handle network errors or other unexpected errors
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * Login or sign up via Google ID token
 */
export async function loginWithGoogle(idToken: string): Promise<LoginResponse> {
  try {
    const response = await fetch(buildApiUrl("/auth/google/token"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ idToken }),
    })

    const data: LoginResponse = await response.json()

    if (!response.ok) {
      throw new Error(
        data.message || `Google login failed with status ${response.status}`
      )
    }

    return data
  } catch (error) {
    if (error instanceof Error) {
      throw error
    }
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * Register a new user
 * @param name - User's full name
 * @param username - User's username
 * @param email - User's email address
 * @param password - User's password
 * @param confirmPassword - Password confirmation
 * @param resume - User's resume file (optional)
 * @param jobDescription - Job description for interview preparation
 * @returns Promise resolving to the registration response
 */
export async function registerUser(
  name: string,
  username: string,
  email: string,
  password: string,
  confirmPassword: string,
  resume: File | null,
  jobDescription: string
): Promise<RegisterResponse> {
  const formData = new FormData()

  // Add text fields
  formData.append("name", name)
  formData.append("username", username)
  formData.append("email", email)
  formData.append("password", password)
  formData.append("confirmPassword", confirmPassword)
  formData.append("jobDescription", jobDescription)

  // Add resume file if provided
  if (resume) {
    formData.append("resume", resume)
  }

  try {
    const response = await fetch(buildApiUrl("/auth/register/email"), {
      method: "POST",
      body: formData,
      // Note: Don't set Content-Type header - browser will set it automatically with boundary for multipart/form-data
    })

    const data: RegisterResponse = await response.json()

    if (!response.ok) {
      // If the response has an error message, use it; otherwise use a generic message
      throw new Error(
        data.message || `Registration failed with status ${response.status}`
      )
    }

    return data
  } catch (error) {
    // Re-throw with more context if it's already an Error
    if (error instanceof Error) {
      throw error
    }
    // Handle network errors or other unexpected errors
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * Get the current user's profile
 * @returns Promise resolving to the user profile response
 */
export async function getUserProfile(): Promise<GetUserProfileResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl("/auth/profile"), {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })

    const data: GetUserProfileResponse = await response.json()

    if (!response.ok) {
      const error = new Error(
        data.message || `Failed to fetch user profile with status ${response.status}`
      ) as Error & { status?: number }
      error.status = response.status
      throw error
    }

    return data
  } catch (error) {
    if (error instanceof Error) {
      throw error
    }
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * Get basic user info (name, email)
 */
export async function getUserInfo(): Promise<UserInfoResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl("/auth/user-info"), {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })

    const data: UserInfoResponse = await response.json()

    if (!response.ok) {
      const error = new Error(
        data.message || `Failed to fetch user info with status ${response.status}`
      ) as Error & { status?: number }
      error.status = response.status
      throw error
    }

    return data
  } catch (error) {
    if (error instanceof Error) {
      throw error
    }
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * Update the current user's profile
 * @param updates - Object containing the fields to update
 * @returns Promise resolving to the updated user profile response
 */
export async function updateUserProfile(updates: {
  name?: string
  username?: string
  email?: string
  jobDescription?: string
  resume?: File
  preferredLanguage?: "english" | "urdu" | "roman_urdu"
  preferredVoiceId?: string
}): Promise<UpdateUserProfileResponse> {
  const token = localStorage.getItem("authToken")
  const formData = new FormData()

  // Add text fields if provided
  if (updates.name !== undefined) formData.append("name", updates.name)
  if (updates.username !== undefined) formData.append("username", updates.username)
  if (updates.email !== undefined) formData.append("email", updates.email)
  if (updates.jobDescription !== undefined) formData.append("jobDescription", updates.jobDescription)
  if (updates.preferredLanguage !== undefined) formData.append("preferredLanguage", updates.preferredLanguage)
  if (updates.preferredVoiceId !== undefined) formData.append("preferredVoiceId", updates.preferredVoiceId)

  // Add resume file if provided
  if (updates.resume) {
    formData.append("resume", updates.resume)
  }

  try {
    const response = await fetch(buildApiUrl("/auth/profile"), {
      method: "PUT",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
      body: formData,
    })

    const data: UpdateUserProfileResponse = await response.json()

    if (!response.ok) {
      throw new Error(
        data.message || `Failed to update user profile with status ${response.status}`
      )
    }

    return data
  } catch (error) {
    if (error instanceof Error) {
      throw error
    }
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * Get the latest interview preparation data
 * @returns Promise resolving to the latest interview prep response
 */
export async function getLatestInterviewPrep(): Promise<GetLatestInterviewPrepResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl("/interview-preparation/latest"), {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })

    const data: GetLatestInterviewPrepResponse = await response.json()

    if (!response.ok) {
      throw new Error(
        data.message || `Failed to fetch interview prep with status ${response.status}`
      )
    }

    return data
  } catch (error) {
    if (error instanceof Error) {
      throw error
    }
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * Logout the current user
 * Clears the authentication token from localStorage
 */
export function logout(): void {
  // Clear the authentication token
  localStorage.removeItem("authToken")
}

/**
 * Create a new voice interview session
 */
export async function createVoiceInterview(
  data: CreateVoiceInterviewRequest
): Promise<CreateVoiceInterviewResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl("/voice-interviews"), {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })

    const result: CreateVoiceInterviewResponse = await response.json()

    if (!response.ok) {
      throw new Error(
        result.message || `Failed to create voice interview with status ${response.status}`
      )
    }

    return result
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * Get all voice interview sessions for the current user
 */
export async function getMyVoiceInterviews(): Promise<GetVoiceInterviewsResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl("/voice-interviews"), {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })

    const data: GetVoiceInterviewsResponse = await response.json()

    if (!response.ok) {
      throw new Error(
        data.message || `Failed to fetch voice interviews with status ${response.status}`
      )
    }

    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * Get a single voice interview session by ID
 */
export async function getVoiceInterview(id: string): Promise<GetVoiceInterviewResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl(`/voice-interviews/${id}`), {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })

    const data: GetVoiceInterviewResponse = await response.json()

    if (!response.ok) {
      throw new Error(
        data.message || `Failed to fetch voice interview with status ${response.status}`
      )
    }

    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * Get voice interview analytics for the current user
 */
export async function getVoiceInterviewAnalytics(): Promise<GetVoiceInterviewAnalyticsResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl("/voice-interviews/analytics"), {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })

    const data: GetVoiceInterviewAnalyticsResponse = await response.json()

    if (!response.ok) {
      throw new Error(
        data.message || `Failed to fetch analytics with status ${response.status}`
      )
    }

    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * Update call ID for a voice interview session (after Vapi call starts)
 */
export async function updateVoiceInterviewCallId(
  sessionId: string,
  vapiCallId: string
): Promise<GetVoiceInterviewResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl(`/voice-interviews/${sessionId}/call`), {
      method: "PATCH",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ vapiCallId }),
    })

    const data: GetVoiceInterviewResponse = await response.json()

    if (!response.ok) {
      throw new Error(
        data.message || `Failed to update call ID with status ${response.status}`
      )
    }

    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * End a voice interview session and trigger analysis
 */
export async function endVoiceInterviewSession(
  sessionId: string
): Promise<GetVoiceInterviewResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl(`/voice-interviews/${sessionId}/end`), {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })

    const data: GetVoiceInterviewResponse = await response.json()

    if (!response.ok) {
      throw new Error(
        data.message || `Failed to end session with status ${response.status}`
      )
    }

    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * Delete a voice interview session (owner only).
 */
export async function deleteVoiceInterview(
  sessionId: string
): Promise<{ success: boolean; message: string }> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl(`/voice-interviews/${sessionId}`), {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(
        data.message || `Failed to delete interview with status ${response.status}`
      )
    }

    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * Retry failed voice interview analysis
 */
export async function retryVoiceInterviewAnalysis(
  sessionId: string
): Promise<GetVoiceInterviewResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl(`/voice-interviews/${sessionId}/retry-analysis`), {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })

    const data: GetVoiceInterviewResponse = await response.json()

    if (!response.ok) {
      throw new Error(
        data.message || `Failed to retry analysis with status ${response.status}`
      )
    }

    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * Analyze resume against a job description
 */
export async function analyzeResume(
  jobDescription: string
): Promise<AnalyzeResumeResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl("/resume-analysis"), {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ jobDescription }),
    })

    const data: AnalyzeResumeResponse = await response.json()

    if (!response.ok) {
      throw new Error(
        data.message || `Failed to analyze resume with status ${response.status}`
      )
    }

    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * Get all resume analyses for the current user
 */
export async function getMyResumeAnalyses(): Promise<GetResumeAnalysesResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl("/resume-analysis"), {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })

    const data: GetResumeAnalysesResponse = await response.json()

    if (!response.ok) {
      throw new Error(
        data.message || `Failed to fetch resume analyses with status ${response.status}`
      )
    }

    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

/**
 * Get a single resume analysis by ID
 */
export async function getResumeAnalysis(id: string): Promise<GetResumeAnalysisResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl(`/resume-analysis/${id}`), {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })

    const data: GetResumeAnalysisResponse = await response.json()

    if (!response.ok) {
      throw new Error(
        data.message || `Failed to fetch resume analysis with status ${response.status}`
      )
    }

    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

// ─── Chat Session API ─────────────────────────────────────────────

export async function createChatSession(
  title?: string
): Promise<CreateChatSessionResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl("/chat-sessions"), {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title }),
    })

    const data: CreateChatSessionResponse = await response.json()

    if (!response.ok) {
      throw new Error(data.message || `Failed to create chat session with status ${response.status}`)
    }

    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

export async function getChatSessions(): Promise<GetChatSessionsResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl("/chat-sessions"), {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })

    const data: GetChatSessionsResponse = await response.json()

    if (!response.ok) {
      throw new Error(data.message || `Failed to fetch chat sessions with status ${response.status}`)
    }

    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

export async function getChatSession(id: string): Promise<GetChatSessionResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl(`/chat-sessions/${id}`), {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })

    const data: GetChatSessionResponse = await response.json()

    if (!response.ok) {
      throw new Error(data.message || `Failed to fetch chat session with status ${response.status}`)
    }

    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

export async function updateChatSession(
  id: string,
  updates: { title?: string; status?: "active" | "archived" }
): Promise<UpdateChatSessionResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl(`/chat-sessions/${id}`), {
      method: "PATCH",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    })

    const data: UpdateChatSessionResponse = await response.json()

    if (!response.ok) {
      throw new Error(data.message || `Failed to update chat session with status ${response.status}`)
    }

    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

export async function deleteChatSession(id: string): Promise<ApiResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl(`/chat-sessions/${id}`), {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })

    const data: ApiResponse = await response.json()

    if (!response.ok) {
      throw new Error(data.message || `Failed to delete chat session with status ${response.status}`)
    }

    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

export async function sendChatMessage(
  sessionId: string,
  content: string
): Promise<SendChatMessageResponse> {
  const token = localStorage.getItem("authToken")

  try {
    const response = await fetch(buildApiUrl(`/chat-sessions/${sessionId}/messages`), {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ content }),
    })

    const data: SendChatMessageResponse = await response.json()

    if (!response.ok) {
      throw new Error(data.message || `Failed to send message with status ${response.status}`)
    }

    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

export async function sendChatMessageStream(
  sessionId: string,
  content: string,
  onChunk: (text: string) => void,
  onDone: (fullText: string) => void,
  onError: (error: string) => void,
): Promise<void> {
  const token = localStorage.getItem("authToken")
  const baseUrl = getApiBaseUrl()

  const response = await fetch(`${baseUrl}/chat-sessions/${sessionId}/messages/stream`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ content }),
  })

  if (!response.ok) {
    const data = await response.json().catch(() => ({ message: "Stream request failed" }))
    throw new Error(data.message || `Stream failed with status ${response.status}`)
  }

  const reader = response.body?.getReader()
  if (!reader) {
    throw new Error("No readable stream available")
  }

  const decoder = new TextDecoder()
  let buffer = ""

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })

      const lines = buffer.split("\n")
      buffer = lines.pop() || ""

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const jsonStr = line.slice(6).trim()
          if (!jsonStr) continue

          try {
            const parsed = JSON.parse(jsonStr)
            if (parsed.type === "chunk") {
              onChunk(parsed.content)
            } else if (parsed.type === "done") {
              onDone(parsed.content)
            } else if (parsed.type === "error") {
              onError(parsed.content)
            }
          } catch {
            // Ignore parse errors for incomplete chunks
          }
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}

// ─── Admin API ────────────────────────────────────────────────────

export async function getAdminStats(): Promise<GetAdminStatsResponse> {
  const token = localStorage.getItem("authToken")
  try {
    const response = await fetch(buildApiUrl("/admin/stats"), {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })
    const data: GetAdminStatsResponse = await response.json()
    if (!response.ok) {
      const error = new Error(data.message || `Failed to fetch admin stats`) as Error & { status?: number }
      error.status = response.status
      throw error
    }
    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

export async function getAdminUsers(page = 1, limit = 20): Promise<GetAdminUsersResponse> {
  const token = localStorage.getItem("authToken")
  try {
    const response = await fetch(buildApiUrl(`/admin/users?page=${page}&limit=${limit}`), {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })
    const data: GetAdminUsersResponse = await response.json()
    if (!response.ok) {
      const error = new Error(data.message || `Failed to fetch admin users`) as Error & { status?: number }
      error.status = response.status
      throw error
    }
    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}

export async function getAdminVoiceInterviews(page = 1, limit = 20): Promise<GetAdminInterviewsResponse> {
  const token = localStorage.getItem("authToken")
  try {
    const response = await fetch(buildApiUrl(`/admin/voice-interviews?page=${page}&limit=${limit}`), {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })
    const data: GetAdminInterviewsResponse = await response.json()
    if (!response.ok) {
      const error = new Error(data.message || `Failed to fetch admin voice interviews`) as Error & { status?: number }
      error.status = response.status
      throw error
    }
    return data
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Failed to connect to the server. Please check your connection.")
  }
}
