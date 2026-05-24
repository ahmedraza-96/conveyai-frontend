"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { motion, AnimatePresence } from "framer-motion"
import {
  getUserProfile,
  createVoiceInterview,
  getMyVoiceInterviews,
  updateVoiceInterviewCallId,
  endVoiceInterviewSession,
  deleteVoiceInterview,
} from "@/lib/api"
import type {
  VoiceInterviewSession,
  CreateVoiceInterviewRequest,
  InterviewLanguage,
} from "@/types/api"
import { INTERVIEW_LANGUAGES } from "@/lib/constants/languages"
import TavusAvatarStage from "@/components/practice/tavus-avatar-stage"
import {
  Mic,
  MicOff,
  Play,
  Timer,
  Target,
  Clock,
  CheckCircle,
  Plus,
  FileText,
  MessageSquare,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Phone,
  PhoneOff,
  AlertCircle,
  Sparkles,
  Settings,
  AlertTriangle,
  UserCheck,
  Wand2,
  Trash2,
} from "lucide-react"

const VAPI_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY || ""

const TOPICS = [
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "Python",
  "Java",
  "System Design",
  "Data Structures & Algorithms",
  "SQL & Databases",
  "DevOps & CI/CD",
  "Cloud Computing (AWS/GCP/Azure)",
  "Machine Learning",
  "API Design",
  "Microservices",
  "Security",
]

const PERSONALITY_PRESETS = [
  {
    id: "professional",
    name: "Professional",
    description: "Formal and structured interview style",
    emoji: "\u{1F469}\u200D\u{1F4BC}",
  },
  {
    id: "friendly",
    name: "Friendly & Supportive",
    description: "Warm, encouraging, puts you at ease",
    emoji: "\u{1F60A}",
  },
  {
    id: "tough",
    name: "Tough Interviewer",
    description: "Challenging, pushes you to think deeper",
    emoji: "\u{1F9D0}",
  },
  {
    id: "casual",
    name: "Casual & Conversational",
    description: "Relaxed, like chatting with a colleague",
    emoji: "\u{1F60E}",
  },
] as const

const INTERVIEW_TYPE_CARDS = [
  { id: "technical" as const, name: "Technical", description: "Coding & system design", icon: "\u{1F4BB}" },
  { id: "behavioral" as const, name: "Behavioral", description: "STAR method & soft skills", icon: "\u{1F4AC}" },
  { id: "hr" as const, name: "HR", description: "Culture fit & motivation", icon: "\u{1F465}" },
  { id: "mixed" as const, name: "Mixed", description: "All-round interview", icon: "\u{1F500}" },
] as const

type CallStatus = "idle" | "connecting" | "active" | "ended"
type SpeechState = "idle" | "user-speaking" | "ai-speaking"

export default function PracticePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [hasResume, setHasResume] = useState(false)
  const [resumeUrl, setResumeUrl] = useState("")
  const [profileJobDescription, setProfileJobDescription] = useState("")
  const [isPersonalizedMode, setIsPersonalizedMode] = useState(false)
  const [isCustomInstructionsMode, setIsCustomInstructionsMode] = useState(false)
  const [isTopicBasedMode, setIsTopicBasedMode] = useState(false)
  const [isBehavioralMode, setIsBehavioralMode] = useState(false)
  const [isAvatarMode, setIsAvatarMode] = useState(false)
  const [customInstructions, setCustomInstructions] = useState("")

  // Session list
  const [sessions, setSessions] = useState<VoiceInterviewSession[]>([])
  const [isLoadingSessions, setIsLoadingSessions] = useState(true)

  // Delete confirmation
  const [sessionToDelete, setSessionToDelete] = useState<VoiceInterviewSession | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const confirmDelete = async () => {
    if (!sessionToDelete) return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await deleteVoiceInterview(sessionToDelete._id)
      setSessions((prev) => prev.filter((s) => s._id !== sessionToDelete._id))
      setSessionToDelete(null)
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Failed to delete interview")
    } finally {
      setIsDeleting(false)
    }
  }

  // Setup dialog
  const [isSetupOpen, setIsSetupOpen] = useState(false)
  const [setupStep, setSetupStep] = useState(1)
  const [selectedMode, setSelectedMode] = useState<"resume_jd" | "topic" | "custom" | "">("")
  const [selectedType, setSelectedType] = useState<"technical" | "behavioral" | "hr" | "mixed">("technical")
  const [selectedDifficulty, setSelectedDifficulty] = useState<"easy" | "medium" | "hard">("medium")
  const [selectedDuration, setSelectedDuration] = useState(15)
  const [selectedTopic, setSelectedTopic] = useState("")
  const [jobDescription, setJobDescription] = useState("")
  const [selectedPersonality, setSelectedPersonality] = useState<string>("professional")
  const [selectedLanguage, setSelectedLanguage] = useState<InterviewLanguage>("english")
  const [preferredLanguage, setPreferredLanguage] = useState<InterviewLanguage>("english")
  const [isCreating, setIsCreating] = useState(false)

  // Active call state
  const [callStatus, setCallStatus] = useState<CallStatus>("idle")
  const [speechState, setSpeechState] = useState<SpeechState>("idle")
  const [isMuted, setIsMuted] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [activeSession, setActiveSession] = useState<VoiceInterviewSession | null>(null)
  const [callError, setCallError] = useState<string | null>(null)

  // Vapi ref
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const vapiRef = useRef<Record<string, any>>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Handle quick-start from sidebar (?type= query param)
  useEffect(() => {
    const typeParam = searchParams.get("type")
    const resetModes = () => { setIsPersonalizedMode(false); setIsCustomInstructionsMode(false); setIsTopicBasedMode(false); setIsBehavioralMode(false); setIsAvatarMode(false) }
    resetModes()
    if (typeParam === "personalized") {
      setIsPersonalizedMode(true)
    } else if (typeParam === "custom-instructions") {
      setIsCustomInstructionsMode(true)
    } else if (typeParam === "topic-based") {
      setIsTopicBasedMode(true)
    } else if (typeParam === "behavioral") {
      setIsBehavioralMode(true)
    } else if (typeParam === "avatar") {
      // Avatar reuses the Resume & JD setup flow but flags useAvatar=true on submit
      setIsPersonalizedMode(true)
      setIsAvatarMode(true)
    } else {
      const validTypes = ["technical", "behavioral", "hr", "mixed"]
      if (typeParam && validTypes.includes(typeParam)) {
        setSelectedType(typeParam as "technical" | "behavioral" | "hr" | "mixed")
        setSelectedMode("topic")
        setSetupStep(2)
        setIsSetupOpen(true)
        router.replace("/dashboard/practice", { scroll: false })
      }
    }
  }, [searchParams, router])

  // Data fetch
  useEffect(() => {
    fetchSessions()
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const response = await getUserProfile()
      if (response.success && response.data) {
        setHasResume(!!response.data.resume)
        setResumeUrl(response.data.resume || "")
        if (response.data.jobDescription) {
          setJobDescription(response.data.jobDescription)
          setProfileJobDescription(response.data.jobDescription)
        }
        const pref = response.data.preferredLanguage || "english"
        setPreferredLanguage(pref)
        setSelectedLanguage(pref)
      }
    } catch {
      // ignore
    }
  }

  const fetchSessions = async () => {
    setIsLoadingSessions(true)
    try {
      const response = await getMyVoiceInterviews()
      if (response.success && response.data) {
        setSessions(response.data.sessions)
      }
    } catch {
      // ignore
    } finally {
      setIsLoadingSessions(false)
    }
  }

  // Setup dialog handlers
  const openSetup = (forcePersonalized = false) => {
    setCallError(null)
    setSelectedDifficulty("medium")
    setSelectedDuration(15)
    setSelectedTopic("")
    setSelectedPersonality("professional")
    setSelectedLanguage(preferredLanguage)
    setCustomInstructions("")

    if (forcePersonalized || isPersonalizedMode) {
      setSelectedMode("resume_jd")
      setSelectedType("mixed")
      setSetupStep(1)
      setIsSetupOpen(true)
    } else if (isCustomInstructionsMode) {
      setSelectedMode("custom")
      setSelectedType("mixed")
      setSetupStep(1)
      setIsSetupOpen(true)
    } else if (isTopicBasedMode) {
      setSelectedMode("topic")
      setSelectedType("technical")
      setSetupStep(1)
      setIsSetupOpen(true)
    } else if (isBehavioralMode) {
      setSelectedMode("custom")
      setSelectedType("behavioral")
      setSetupStep(1)
      setIsSetupOpen(true)
    } else {
      setSetupStep(1)
      setSelectedMode("")
      setSelectedType("technical")
      setIsSetupOpen(true)
    }
  }

  const handleModeSelect = (mode: "resume_jd" | "topic" | "custom") => {
    setSelectedMode(mode)
    setSetupStep(2)
  }

  const handleStartInterview = async () => {
    if (!selectedMode) return
    setIsCreating(true)
    setCallError(null)

    try {
      const requestData: CreateVoiceInterviewRequest = {
        mode: selectedMode,
        interviewType: selectedType,
        duration: selectedDuration,
        difficulty: selectedDifficulty,
        personality: selectedPersonality as CreateVoiceInterviewRequest["personality"],
        language: selectedLanguage,
      }

      if (selectedMode === "topic" && selectedTopic) {
        requestData.topic = selectedTopic
      }
      if (selectedMode === "resume_jd" && jobDescription) {
        requestData.jobDescription = jobDescription
      }
      if (customInstructions.trim()) {
        requestData.customInstructions = customInstructions.trim()
      }
      if (isAvatarMode) {
        requestData.useAvatar = true
      }

      const response = await createVoiceInterview(requestData)

      if (response.success && response.data) {
        const session = response.data.session
        setActiveSession(session)
        setIsSetupOpen(false)
        await startVapiCall(session)
      }
    } catch (err) {
      setCallError(err instanceof Error ? err.message : "Failed to create session")
    } finally {
      setIsCreating(false)
    }
  }

  // Vapi call management
  const startVapiCall = async (session: VoiceInterviewSession) => {
    setCallStatus("connecting")
    setElapsedSeconds(0)
    setSpeechState("idle")
    setCallError(null)

    // Avatar (Tavus) sessions don't go through Vapi — Tavus' iframe handles
    // mic, video, controls, and ends the conversation server-side.
    if (session.useAvatar) {
      setCallStatus("active")
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1)
      }, 1000)
      return
    }

    try {
      const { default: Vapi } = await import("@vapi-ai/web")
      const vapi = new Vapi(VAPI_PUBLIC_KEY)
      vapiRef.current = vapi

      vapi.on("call-start", () => {
        setCallStatus("active")
        // Start timer
        timerRef.current = setInterval(() => {
          setElapsedSeconds((prev) => prev + 1)
        }, 1000)
      })

      vapi.on("call-end", () => {
        setCallStatus("ended")
        setSpeechState("idle")
        if (timerRef.current) {
          clearInterval(timerRef.current)
          timerRef.current = null
        }
        // Wait for Vapi to process call data before fetching transcript & triggering analysis
        if (session._id) {
          setTimeout(() => {
            endVoiceInterviewSession(session._id).catch(() => {})
          }, 8000)
        }
        // Refresh sessions after analysis has time to start
        setTimeout(() => {
          fetchSessions()
        }, 5000)
      })

      vapi.on("speech-start", () => {
        setSpeechState("ai-speaking")
      })

      vapi.on("speech-end", () => {
        setSpeechState("idle")
      })

      vapi.on("error", (error: Record<string, unknown>) => {
        // Ignore expected end-of-call errors (empty objects, ejection messages)
        const msg = (error?.message as string) || (error?.errorMessage as string) || ""
        const isEndOfCallError =
          !msg ||
          msg.includes("ejection") ||
          msg.includes("Meeting has ended") ||
          msg.includes("ended") ||
          (typeof error === "object" && Object.keys(error).length === 0)

        if (isEndOfCallError) {
          // Normal call termination - not a real error
          return
        }

        console.error("Vapi error:", error)
        setCallError(msg || "Call error occurred")
        setCallStatus("ended")
        if (timerRef.current) {
          clearInterval(timerRef.current)
          timerRef.current = null
        }
      })

      // Start the call with the assistant ID
      const call = await vapi.start(session.vapiAssistantId!)

      // Update backend with call ID
      const callObj = call as unknown as { id?: string } | null
      if (callObj?.id) {
        await updateVoiceInterviewCallId(session._id, callObj.id)
      }
    } catch (err) {
      console.error("Failed to start Vapi call:", err)
      setCallError(err instanceof Error ? err.message : "Failed to start call")
      setCallStatus("idle")
    }
  }

  const handleEndCall = useCallback(() => {
    // Avatar sessions: tell the backend to end the Tavus conversation, fetch
    // its transcript, and enqueue analysis. The Tavus iframe will tear down
    // its own room when its connection drops on the server side.
    if (activeSession?.useAvatar && activeSession._id) {
      setCallStatus("ended")
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      endVoiceInterviewSession(activeSession._id)
        .catch((err) => {
          console.error("Failed to end avatar session:", err)
        })
      setTimeout(() => {
        fetchSessions()
      }, 5000)
      return
    }
    if (vapiRef.current) {
      vapiRef.current.stop()
    }
  }, [activeSession])

  const handleToggleMute = useCallback(() => {
    if (vapiRef.current) {
      const newMuted = !isMuted
      vapiRef.current.setMuted(newMuted)
      setIsMuted(newMuted)
    }
  }, [isMuted])

  const handleBackToList = () => {
    setCallStatus("idle")
    setActiveSession(null)
    setCallError(null)
    fetchSessions()
  }

  // Timer format
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const formatDuration = (minutes: number) => {
    if (minutes >= 60) {
      const h = Math.floor(minutes / 60)
      const m = minutes % 60
      return m > 0 ? `${h}h ${m}m` : `${h}h`
    }
    return `${minutes}m`
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (vapiRef.current) {
        try {
          vapiRef.current.stop()
        } catch {}
      }
    }
  }, [])

  // ===================== ACTIVE CALL UI =====================
  if (callStatus !== "idle") {
    // ----- AVATAR (Tavus) full-bleed layout -----
    if (activeSession?.useAvatar) {
      return (
        <div className="fixed inset-0 z-50 bg-black">
          {callStatus === "connecting" && (
            <div className="w-full h-full flex flex-col items-center justify-center text-white gap-4">
              <Loader2 className="w-12 h-12 animate-spin text-blue-300" />
              <p className="text-lg font-medium text-white/90">Connecting to interviewer...</p>
            </div>
          )}

          {callStatus === "active" && (
            <>
              <TavusAvatarStage session={activeSession} />
              {/* Floating overlay: live badge, timer, end button */}
              <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
                <Badge className="bg-green-500/20 text-green-300 border-green-500/30 backdrop-blur-md">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse" />
                  Live
                </Badge>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-white/80 text-sm font-mono">
                  <Timer className="w-4 h-4" />
                  {formatTime(elapsedSeconds)} / {formatDuration(activeSession?.duration || 0)}
                </div>
                <Button
                  size="sm"
                  className="rounded-full bg-red-600 hover:bg-red-700 text-white shadow-lg"
                  onClick={handleEndCall}
                >
                  <PhoneOff className="w-4 h-4 mr-1.5" />
                  End & view results
                </Button>
              </div>
              {callError && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 text-red-400 bg-red-500/10 px-4 py-2 rounded-lg border border-red-500/30 backdrop-blur-md">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm">{callError}</span>
                </div>
              )}
            </>
          )}

          {callStatus === "ended" && (
            <div className="w-full h-full flex flex-col items-center justify-center gap-6 text-white">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBackToList}
                className="absolute top-4 left-4 text-white/80 hover:text-white hover:bg-white/10"
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Back
              </Button>
              <Badge className="bg-slate-500/20 text-slate-300 border-slate-500/30">
                Call Ended
              </Badge>
              <p className="text-2xl font-medium">Interview Complete</p>
              <p className="text-sm text-white/60">Your results are being analyzed.</p>
              <Button
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8"
                onClick={handleBackToList}
              >
                View Results
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          )}
        </div>
      )
    }

    // ----- AUDIO (Vapi) shell -----
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 flex flex-col items-center justify-center z-50">
        {/* Call Status Header */}
        <div className="absolute top-6 left-6 right-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {callStatus === "ended" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBackToList}
                className="text-white/80 hover:text-white hover:bg-white/10 -ml-2"
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Back
              </Button>
            )}
            {callStatus === "connecting" && (
              <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-500/30">
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                Connecting...
              </Badge>
            )}
            {callStatus === "active" && (
              <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse" />
                Live
              </Badge>
            )}
            {callStatus === "ended" && (
              <Badge className="bg-slate-500/20 text-slate-300 border-slate-500/30">
                Call Ended
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2 text-white/70">
            <Timer className="w-4 h-4" />
            <span className="font-mono text-lg">
              {formatTime(elapsedSeconds)} / {formatDuration(activeSession?.duration || 0)}
            </span>
          </div>
        </div>

        {/* Central Visual */}
        <div className="flex flex-col items-center gap-8">
          {/* Pulsing circle */}
          <div className="relative">
            <motion.div
              className={`w-40 h-40 rounded-full flex items-center justify-center ${
                callStatus === "connecting"
                  ? "bg-yellow-500/20"
                  : speechState === "ai-speaking"
                  ? "bg-blue-500/20"
                  : speechState === "user-speaking"
                  ? "bg-green-500/20"
                  : "bg-white/10"
              }`}
              animate={
                callStatus === "active"
                  ? {
                      scale: speechState !== "idle" ? [1, 1.1, 1] : 1,
                    }
                  : {}
              }
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <motion.div
                className={`w-28 h-28 rounded-full flex items-center justify-center ${
                  callStatus === "connecting"
                    ? "bg-yellow-500/30"
                    : speechState === "ai-speaking"
                    ? "bg-blue-500/30"
                    : speechState === "user-speaking"
                    ? "bg-green-500/30"
                    : "bg-white/15"
                }`}
                animate={
                  callStatus === "active" && speechState !== "idle"
                    ? { scale: [1, 1.15, 1] }
                    : {}
                }
                transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
              >
                {callStatus === "connecting" ? (
                  <Loader2 className="w-12 h-12 text-yellow-300 animate-spin" />
                ) : (
                  <Mic className="w-12 h-12 text-white/80" />
                )}
              </motion.div>
            </motion.div>
          </div>

          {/* Status Text */}
          <div className="text-center">
            <p className="text-white/90 text-xl font-medium">
              {callStatus === "connecting"
                ? "Connecting to interviewer..."
                : callStatus === "ended"
                ? "Interview Complete"
                : speechState === "ai-speaking"
                ? "Interviewer is speaking..."
                : speechState === "user-speaking"
                ? "You are speaking..."
                : "Listening..."}
            </p>
            {activeSession && (
              <div className="flex flex-col items-center gap-2 mt-2">
                <p className="text-white/50 text-sm">
                  {activeSession.interviewType.charAt(0).toUpperCase() +
                    activeSession.interviewType.slice(1)}{" "}
                  Interview
                  {activeSession.topic ? ` - ${activeSession.topic}` : ""}
                </p>
                {activeSession.isAdaptive && (
                  <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Personalized
                  </Badge>
                )}
              </div>
            )}
          </div>

          {/* Error */}
          {callError && (
            <div className="flex items-center gap-2 text-red-400 bg-red-500/10 px-4 py-2 rounded-lg">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{callError}</span>
            </div>
          )}

          {/* Controls */}
          <div className="flex items-center gap-6 mt-4">
            {callStatus === "active" && (
              <>
                <Button
                  variant="outline"
                  size="lg"
                  className={`rounded-full w-16 h-16 ${
                    isMuted
                      ? "bg-red-500/20 border-red-500/50 text-red-300 hover:bg-red-500/30"
                      : "bg-white/10 border-white/20 text-white hover:bg-white/20"
                  }`}
                  onClick={handleToggleMute}
                >
                  {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                </Button>
                <Button
                  size="lg"
                  className="rounded-full w-20 h-20 bg-red-600 hover:bg-red-700 text-white"
                  onClick={handleEndCall}
                >
                  <PhoneOff className="w-8 h-8" />
                </Button>
              </>
            )}
            {callStatus === "ended" && (
              <Button
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8"
                onClick={handleBackToList}
              >
                View Results
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Filter sessions based on mode
  const displayedSessions = isPersonalizedMode
    ? sessions.filter((s) => s.mode === "resume_jd")
    : isCustomInstructionsMode
    ? sessions.filter((s) => !!s.customInstructions)
    : isTopicBasedMode
    ? sessions.filter((s) => s.mode === "topic")
    : isBehavioralMode
    ? sessions.filter((s) => s.interviewType === "behavioral")
    : sessions

  // ===================== MAIN SESSION LIST VIEW =====================
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-auto p-4 lg:p-6">
        <div className="max-w-full space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-xs font-medium mb-2">
                {isPersonalizedMode ? <UserCheck className="w-3.5 h-3.5" /> : isCustomInstructionsMode ? <Wand2 className="w-3.5 h-3.5" /> : isTopicBasedMode ? <Target className="w-3.5 h-3.5" /> : isBehavioralMode ? <MessageSquare className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                {isPersonalizedMode ? "Resume & JD" : isCustomInstructionsMode ? "Personalized" : isTopicBasedMode ? "Topic-Based" : isBehavioralMode ? "Behavioral" : "Voice Practice"}
              </div>
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-800 dark:text-white">
                {isPersonalizedMode ? "Resume & JD Interview" : isCustomInstructionsMode ? "Personalized Interview" : isTopicBasedMode ? "Topic-Based Interview" : isBehavioralMode ? "Behavioral Interview" : "Interview Practice"}
              </h1>
              <p className="text-slate-600 dark:text-slate-300 mt-1 text-sm">
                {isPersonalizedMode
                  ? "AI interviews tailored to your resume and job description"
                  : isCustomInstructionsMode
                  ? "Set your own rules and instructions for the interviewer"
                  : isTopicBasedMode
                  ? "Choose a topic and difficulty for a focused interview"
                  : isBehavioralMode
                  ? "Practice STAR method, soft skills, and situational questions"
                  : "Real-time AI voice interviews with detailed feedback"}
              </p>
            </div>
            <Button
              onClick={() => openSetup()}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg"
            >
              <Plus className="w-5 h-5 mr-2" />
              New Interview
            </Button>
          </div>

          {/* Sessions List */}
          {isLoadingSessions ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
          ) : displayedSessions.length === 0 ? (
            <Card className="border-dashed border-2 border-slate-300 dark:border-slate-600 bg-white/50 dark:bg-slate-800/50">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center mb-4">
                  <Phone className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-2">
                  {isPersonalizedMode ? "No resume & JD interviews yet" : isCustomInstructionsMode ? "No personalized interviews yet" : isTopicBasedMode ? "No topic-based interviews yet" : isBehavioralMode ? "No behavioral interviews yet" : "No interviews yet"}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm text-center max-w-md mb-6">
                  {isPersonalizedMode
                    ? "Start your first interview based on your resume and job description."
                    : isCustomInstructionsMode
                    ? "Create your first personalized interview with custom instructions for the AI interviewer."
                    : isTopicBasedMode
                    ? "Pick a topic and difficulty level to start a focused interview."
                    : isBehavioralMode
                    ? "Practice behavioral questions with difficulty and time limit of your choice."
                    : "Start your first AI voice interview to practice and get detailed performance feedback."}
                </p>
                <Button onClick={() => openSetup()} className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                  <Play className="w-4 h-4 mr-2" />
                  Start Your First Interview
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayedSessions.map((session, index) => (
                <motion.div
                  key={session._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card
                    className="hover:shadow-lg transition-all duration-200 cursor-pointer group relative"
                    onClick={() => {
                      if (session.status === "completed") {
                        router.push(`/dashboard/practice/${session._id}`)
                      }
                    }}
                  >
                    <button
                      type="button"
                      aria-label="Delete interview"
                      onClick={(e) => {
                        e.stopPropagation()
                        setDeleteError(null)
                        setSessionToDelete(session)
                      }}
                      className="absolute top-2 right-2 z-10 p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-base text-slate-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {session.interviewType.charAt(0).toUpperCase() +
                              session.interviewType.slice(1)}{" "}
                            Interview
                            {session.topic ? ` - ${session.topic}` : ""}
                          </CardTitle>
                          <div className="flex items-center gap-2 mt-1.5">
                            <Badge
                              variant={
                                session.status === "completed"
                                  ? "default"
                                  : session.status === "in_progress"
                                  ? "secondary"
                                  : "outline"
                              }
                              className={`text-xs ${
                                session.status === "completed"
                                  ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-700"
                                  : ""
                              }`}
                            >
                              {session.status === "completed" && <CheckCircle className="w-3 h-3 mr-1" />}
                              {session.status.replace("_", " ")}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {session.mode === "resume_jd"
                                ? "Resume + JD"
                                : session.mode === "topic"
                                ? "Topic"
                                : "Custom"}
                            </Badge>
                            <Badge variant="outline" className="text-xs capitalize">
                              {session.difficulty}
                            </Badge>
                            {session.personality && session.personality !== "professional" && (
                              <Badge variant="outline" className="text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-700 capitalize">
                                {PERSONALITY_PRESETS.find((p) => p.id === session.personality)?.name || session.personality}
                              </Badge>
                            )}
                            {session.isAdaptive && (
                              <Badge variant="outline" className="text-xs bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-700">
                                <Sparkles className="w-3 h-3 mr-1" />
                                Personalized
                              </Badge>
                            )}
                          </div>
                        </div>
                        {session.analysis && (
                          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold text-sm">
                            {session.analysis.overallScore}
                          </div>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-3">
                      <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-300">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{session.duration} min</span>
                        </div>
                        <span>
                          {new Date(session.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      {session.analysis && (
                        <div className="space-y-2">
                          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
                            <div
                              className="bg-gradient-to-r from-blue-500 to-indigo-500 h-1.5 rounded-full"
                              style={{ width: `${session.analysis.overallScore}%` }}
                            />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                            {session.analysis.summary}
                          </p>
                        </div>
                      )}
                      {session.status === "completed" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/30"
                        >
                          View Results
                          <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      )}
                      {session.status === "created" && !session.analysis && (
                        <p className="text-xs text-amber-600 dark:text-amber-400">Analysis pending...</p>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ===================== DELETE CONFIRMATION DIALOG ===================== */}
      <Dialog
        open={sessionToDelete !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setSessionToDelete(null)
            setDeleteError(null)
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this interview?</DialogTitle>
            <DialogDescription>
              This will permanently remove the interview and its analysis. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {deleteError && (
            <p className="text-sm text-red-600 dark:text-red-400">{deleteError}</p>
          )}
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              disabled={isDeleting}
              onClick={() => {
                setSessionToDelete(null)
                setDeleteError(null)
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={confirmDelete}
              disabled={isDeleting}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===================== SETUP DIALOG ===================== */}
      <Dialog open={isSetupOpen} onOpenChange={setIsSetupOpen}>
        <DialogContent className={isPersonalizedMode || isCustomInstructionsMode || isTopicBasedMode ? "max-w-3xl max-h-[90vh] overflow-hidden flex flex-col" : "max-w-lg"}>
          <DialogHeader>
            <DialogTitle>
              {isBehavioralMode
                ? "Configure Your Interview"
                : isTopicBasedMode
                ? "Configure Your Interview"
                : isCustomInstructionsMode
                ? "Set Your Instructions"
                : isPersonalizedMode
                ? setupStep === 1
                  ? "Step 1: Verify Your Resume"
                  : setupStep === 2
                  ? "Step 2: Verify Job Description"
                  : "Step 3: Configure Your Interview"
                : setupStep === 1
                ? "Choose Interview Mode"
                : setupStep === 2
                ? "Select Your Interviewer"
                : "Configure Your Interview"}
            </DialogTitle>
            <DialogDescription>
              {isBehavioralMode
                ? "Set the difficulty and duration"
                : isTopicBasedMode
                ? "Select a topic, difficulty, and duration"
                : isCustomInstructionsMode
                ? "Tell the AI interviewer how to conduct your interview"
                : isPersonalizedMode
                ? setupStep === 1
                  ? "Make sure this is the resume you want to interview with"
                  : setupStep === 2
                  ? "Review the job description for your interview"
                  : "Set the difficulty level and duration for your interview"
                : setupStep === 1
                ? "Select how you'd like to practice"
                : setupStep === 2
                ? "Choose an interviewer personality"
                : "Customize your practice session"}
            </DialogDescription>
          </DialogHeader>

          <AnimatePresence mode="wait">
            {/* Personalized Step 1: Resume Preview */}
            {setupStep === 1 && isPersonalizedMode && (
              <motion.div
                key="step1-resume"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 overflow-hidden py-2"
              >
                {hasResume ? (
                  <div className="h-[60vh] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                    <iframe
                      src={`https://docs.google.com/gview?url=${encodeURIComponent(resumeUrl)}&embedded=true`}
                      className="w-full h-full"
                      title="Your Resume"
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <AlertTriangle className="w-12 h-12 text-amber-500 mb-4" />
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-2">No Resume Uploaded</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-sm">
                      Upload your resume in Settings so the AI interviewer can ask questions specific to your experience.
                    </p>
                    <Button
                      variant="outline"
                      onClick={() => { setIsSetupOpen(false); router.push("/dashboard/settings") }}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Go to Settings
                    </Button>
                  </div>
                )}
              </motion.div>
            )}

            {/* Personalized Step 2: Job Description Review */}
            {setupStep === 2 && isPersonalizedMode && (
              <motion.div
                key="step2-jd"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 overflow-hidden py-2"
              >
                {profileJobDescription ? (
                  <div className="h-[60vh] overflow-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-6">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">{profileJobDescription}</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <AlertTriangle className="w-12 h-12 text-amber-500 mb-4" />
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-2">No Job Description Set</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-sm">
                      Add your target job description in Settings so the interview is tailored to the role you are preparing for.
                    </p>
                    <Button
                      variant="outline"
                      onClick={() => { setIsSetupOpen(false); router.push("/dashboard/settings") }}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Go to Settings
                    </Button>
                  </div>
                )}
              </motion.div>
            )}

            {/* Custom Instructions Step 1: Instructions textarea */}
            {setupStep === 1 && isCustomInstructionsMode && (
              <motion.div
                key="step1-custom"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 overflow-hidden py-2"
              >
                <textarea
                  placeholder={"Tell the interviewer how to conduct your interview. For example:\n\n• \"Ask me 5 behavioral questions using the STAR method\"\n• \"Focus on React and Node.js, start easy then get harder\"\n• \"Be tough and challenge my answers, ask follow-ups\"\n• \"Ask me these specific questions: 1) ... 2) ... 3) ...\"\n• \"Take a casual, conversational approach and focus on system design\"\n• \"Simulate a Google technical phone screen for a senior role\""}
                  value={customInstructions}
                  onChange={(e) => setCustomInstructions(e.target.value)}
                  className="w-full h-[55vh] px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-700 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  {customInstructions.length}/3000 characters
                </p>
              </motion.div>
            )}

            {/* Behavioral Step 1: Difficulty + Duration */}
            {setupStep === 1 && isBehavioralMode && (
              <motion.div
                key="step1-behavioral"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5 py-2"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Difficulty</Label>
                    <Select value={selectedDifficulty} onValueChange={(v) => setSelectedDifficulty(v as typeof selectedDifficulty)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Duration</Label>
                    <Select
                      value={selectedDuration.toString()}
                      onValueChange={(v) => setSelectedDuration(Number(v))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2">2 minutes</SelectItem>
                        <SelectItem value="3">3 minutes</SelectItem>
                        <SelectItem value="5">5 minutes</SelectItem>
                        <SelectItem value="10">10 minutes</SelectItem>
                        <SelectItem value="15">15 minutes</SelectItem>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="45">45 minutes</SelectItem>
                        <SelectItem value="60">60 minutes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Topic-Based Step 1: Topic + Difficulty + Duration */}
            {setupStep === 1 && isTopicBasedMode && (
              <motion.div
                key="step1-topic"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5 py-2"
              >
                {/* Topic Selection */}
                <div className="space-y-2">
                  <Label className="font-semibold">Select Topic</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {TOPICS.map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => setSelectedTopic(topic)}
                        className={`text-left px-3 py-2.5 rounded-lg border-2 text-sm transition-all ${
                          selectedTopic === topic
                            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium"
                            : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600"
                        }`}
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Difficulty + Duration */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Difficulty</Label>
                    <Select value={selectedDifficulty} onValueChange={(v) => setSelectedDifficulty(v as typeof selectedDifficulty)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Duration</Label>
                    <Select
                      value={selectedDuration.toString()}
                      onValueChange={(v) => setSelectedDuration(Number(v))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2">2 minutes</SelectItem>
                        <SelectItem value="3">3 minutes</SelectItem>
                        <SelectItem value="5">5 minutes</SelectItem>
                        <SelectItem value="10">10 minutes</SelectItem>
                        <SelectItem value="15">15 minutes</SelectItem>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="45">45 minutes</SelectItem>
                        <SelectItem value="60">60 minutes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 1: Standard Mode Selection */}
            {setupStep === 1 && !isPersonalizedMode && !isCustomInstructionsMode && !isTopicBasedMode && !isBehavioralMode && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-3 py-2"
              >
                <button
                  onClick={() => handleModeSelect("resume_jd")}
                  className="w-full text-left p-4 rounded-lg border-2 border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-all group"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400">
                        Resume + Job Description
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                        Tailored questions based on your resume and target role
                        {!hasResume && (
                          <span className="text-amber-600 dark:text-amber-400 block text-xs mt-1">
                            Upload a resume in Settings for best results
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => handleModeSelect("topic")}
                  className="w-full text-left p-4 rounded-lg border-2 border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-all group"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-green-100 dark:bg-green-900/50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Target className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400">Topic Based</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                        Focus on a specific technical topic with progressive difficulty
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => handleModeSelect("custom")}
                  className="w-full text-left p-4 rounded-lg border-2 border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-all group"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400">Custom Interview</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                        General interview by type - technical, behavioral, HR, or mixed
                      </p>
                    </div>
                  </div>
                </button>
              </motion.div>
            )}

            {/* Persona Selection (Step 2 standard only - skipped in personalized mode) */}
            {setupStep === 2 && !isPersonalizedMode && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="py-2"
              >
                <div className="grid grid-cols-2 gap-3">
                  {PERSONALITY_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedPersonality(preset.id)}
                      className={`text-left p-4 rounded-xl border-2 transition-all ${
                        selectedPersonality === preset.id
                          ? "border-blue-500 bg-blue-50/80 dark:bg-blue-900/30 shadow-md shadow-blue-100 dark:shadow-blue-900/20"
                          : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span className="text-3xl block mb-2">{preset.emoji}</span>
                      <p className={`text-sm font-semibold ${
                        selectedPersonality === preset.id ? "text-blue-700 dark:text-blue-400" : "text-slate-800 dark:text-white"
                      }`}>
                        {preset.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{preset.description}</p>
                    </button>
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-700">
                  <Label className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2 block">
                    Interview language
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {INTERVIEW_LANGUAGES.map((lang) => (
                      <button
                        key={lang.value}
                        type="button"
                        onClick={() => setSelectedLanguage(lang.value)}
                        className={`px-4 py-2 rounded-full border-2 text-sm transition-all ${
                          selectedLanguage === lang.value
                            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium"
                            : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600"
                        }`}
                      >
                        {lang.label}
                        {lang.nativeLabel !== lang.label && (
                          <span className="ml-1.5 text-xs opacity-70">({lang.nativeLabel})</span>
                        )}
                      </button>
                    ))}
                  </div>
                  {selectedLanguage !== "english" && (
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      AI will speak Urdu. Feedback will still be shown in English.
                    </p>
                  )}
                </div>
              </motion.div>
            )}

            {/* Configuration step */}
            {setupStep === 3 && !isCustomInstructionsMode && !isTopicBasedMode && !isBehavioralMode && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4 py-2"
              >
                {selectedMode === "topic" && (
                  <div className="space-y-2">
                    <Label>Topic</Label>
                    <Select value={selectedTopic} onValueChange={setSelectedTopic}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a topic" />
                      </SelectTrigger>
                      <SelectContent>
                        {TOPICS.map((topic) => (
                          <SelectItem key={topic} value={topic}>
                            {topic}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Interview Type Cards (hidden in personalized mode - auto set to mixed) */}
                {!isPersonalizedMode && (
                  <div className="space-y-2">
                    <Label>Interview Type</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {INTERVIEW_TYPE_CARDS.map((type) => (
                        <button
                          key={type.id}
                          type="button"
                          onClick={() => setSelectedType(type.id)}
                          className={`text-left p-3 rounded-lg border-2 transition-all ${
                            selectedType === type.id
                              ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30"
                              : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{type.icon}</span>
                            <div>
                              <p className={`text-sm font-medium ${
                                selectedType === type.id ? "text-blue-700 dark:text-blue-400" : "text-slate-800 dark:text-white"
                              }`}>
                                {type.name}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">{type.description}</p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Difficulty</Label>
                    <Select value={selectedDifficulty} onValueChange={(v) => setSelectedDifficulty(v as typeof selectedDifficulty)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Duration</Label>
                    <Select
                      value={selectedDuration.toString()}
                      onValueChange={(v) => setSelectedDuration(Number(v))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2">2 minutes</SelectItem>
                        <SelectItem value="3">3 minutes</SelectItem>
                        <SelectItem value="5">5 minutes</SelectItem>
                        <SelectItem value="10">10 minutes</SelectItem>
                        <SelectItem value="15">15 minutes</SelectItem>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="45">45 minutes</SelectItem>
                        <SelectItem value="60">60 minutes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {selectedMode === "resume_jd" && !isPersonalizedMode && (
                  <div className="space-y-2">
                    <Label>Job Description (optional)</Label>
                    <textarea
                      className="w-full h-24 px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none bg-white dark:bg-slate-800 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
                      placeholder="Paste the job description here..."
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                    />
                  </div>
                )}

                {callError && (
                  <div className="flex items-center gap-2 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 px-3 py-2 rounded-lg text-sm">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {callError}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <DialogFooter className="gap-2">
            {isBehavioralMode ? (
              <>
                {setupStep === 1 && (
                  <Button
                    onClick={handleStartInterview}
                    disabled={isCreating}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                  >
                    {isCreating ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Starting...</>
                    ) : (
                      <><Play className="w-4 h-4 mr-2" />Start Interview</>
                    )}
                  </Button>
                )}
              </>
            ) : isTopicBasedMode ? (
              <>
                {setupStep === 1 && (
                  <Button
                    onClick={handleStartInterview}
                    disabled={isCreating || !selectedTopic}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                  >
                    {isCreating ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Starting...</>
                    ) : (
                      <><Play className="w-4 h-4 mr-2" />Start Interview</>
                    )}
                  </Button>
                )}
              </>
            ) : isCustomInstructionsMode ? (
              <>
                {setupStep === 1 && (
                  <Button
                    onClick={handleStartInterview}
                    disabled={isCreating || !customInstructions.trim()}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                  >
                    {isCreating ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Starting...</>
                    ) : (
                      <><Play className="w-4 h-4 mr-2" />Start Interview</>
                    )}
                  </Button>
                )}
              </>
            ) : isPersonalizedMode ? (
              <>
                {setupStep === 1 && (
                  <Button
                    onClick={() => setSetupStep(2)}
                    disabled={!hasResume}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                  >
                    Confirm Resume
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                )}
                {setupStep === 2 && (
                  <>
                    <Button variant="outline" onClick={() => setSetupStep(1)}>Back</Button>
                    <Button
                      onClick={() => setSetupStep(3)}
                      disabled={!profileJobDescription}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                    >
                      Confirm JD
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </>
                )}
                {setupStep === 3 && (
                  <>
                    <Button variant="outline" onClick={() => setSetupStep(2)}>Back</Button>
                    <Button
                      onClick={handleStartInterview}
                      disabled={isCreating}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                    >
                      {isCreating ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Starting...</>
                      ) : (
                        <><Play className="w-4 h-4 mr-2" />Start Interview</>
                      )}
                    </Button>
                  </>
                )}
              </>
            ) : (
              <>
                {setupStep === 2 && (
                  <>
                    <Button variant="outline" onClick={() => setSetupStep(1)}>Back</Button>
                    <Button
                      onClick={() => setSetupStep(3)}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                    >
                      Next
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </>
                )}
                {setupStep === 3 && (
                  <>
                    <Button variant="outline" onClick={() => setSetupStep(2)}>Back</Button>
                    <Button
                      onClick={handleStartInterview}
                      disabled={isCreating || (selectedMode === "topic" && !selectedTopic)}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                    >
                      {isCreating ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Starting...</>
                      ) : (
                        <><Play className="w-4 h-4 mr-2" />Start Interview</>
                      )}
                    </Button>
                  </>
                )}
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
