"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { motion } from "framer-motion"
import { deleteVoiceInterview, getVoiceInterview, retryVoiceInterviewAnalysis } from "@/lib/api"
import type {
  RubricDimensionId,
  RubricDimensionScore,
  VoiceInterviewSession,
} from "@/types/api"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LineChart,
  Line,
} from "recharts"
import {
  ArrowLeft,
  Award,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  Target,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  MessageSquare,
  Play,
  Sparkles,
  Activity,
  Brain,
  ChevronRight,
  RefreshCw,
  XCircle,
  Info,
  Quote,
  Trash2,
} from "lucide-react"

const RUBRIC_METADATA: Record<
  RubricDimensionId,
  { label: string; description: string }
> = {
  technical_accuracy: {
    label: "Technical Accuracy",
    description:
      "Correctness, depth of explanation, and awareness of trade-offs and edge cases.",
  },
  communication_clarity: {
    label: "Communication Clarity",
    description:
      "Clarity of explanation, articulation, and appropriate use of domain vocabulary.",
  },
  structured_thinking: {
    label: "Structured Thinking",
    description:
      "Logical decomposition, STAR-style framing for behavioural answers, coherent step-by-step reasoning.",
  },
  confidence_delivery: {
    label: "Confidence & Delivery",
    description:
      "Steadiness of delivery — measured partly from objective speech metrics (fillers, pace, latency).",
  },
  role_alignment: {
    label: "Role Alignment",
    description:
      "How well answers map to the requested topic, job description, or difficulty level.",
  },
}

const RUBRIC_DIMENSION_ORDER: RubricDimensionId[] = [
  "technical_accuracy",
  "communication_clarity",
  "structured_thinking",
  "confidence_delivery",
  "role_alignment",
]

const RUBRIC_ANCHORS: { score: number; label: string; description: string }[] = [
  { score: 4, label: "Excellent", description: "Consistently demonstrates mastery with concrete, relevant examples." },
  { score: 3, label: "Strong", description: "Meets expectations with minor gaps." },
  { score: 2, label: "Adequate", description: "Basic competency with notable gaps." },
  { score: 1, label: "Weak", description: "Significant gaps and limited supporting evidence." },
  { score: 0, label: "Not demonstrated", description: "Off-topic, missing, or insufficient speech." },
]

const sortRubric = (scores: RubricDimensionScore[]): RubricDimensionScore[] => {
  const byId = new Map(scores.map((s) => [s.dimension, s]))
  return RUBRIC_DIMENSION_ORDER.filter((id) => byId.has(id)).map((id) => byId.get(id)!)
}

const formatTimestamp = (seconds?: number): string | null => {
  if (seconds == null || !Number.isFinite(seconds)) return null
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, "0")}`
}

export default function InterviewResultsPage() {
  const router = useRouter()
  const params = useParams()
  const sessionId = params.id as string

  const [session, setSession] = useState<VoiceInterviewSession | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showTranscript, setShowTranscript] = useState(false)
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null)
  const [expandedRubric, setExpandedRubric] = useState<RubricDimensionId | null>(null)
  const [pollingStartedAt, setPollingStartedAt] = useState<number | null>(null)
  const [pollingTimedOut, setPollingTimedOut] = useState(false)
  const [isRetrying, setIsRetrying] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const handleDelete = async () => {
    if (!session) return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await deleteVoiceInterview(session._id)
      router.push("/dashboard/practice")
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Failed to delete interview")
      setIsDeleting(false)
    }
  }

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
      return
    }
    fetchSession()
  }, [router, sessionId])

  // Auto-poll for analysis if session is completed but has no analysis yet
  useEffect(() => {
    if (!session || session.analysis || error) return
    if (session.analysisStatus === "failed") return
    if (pollingTimedOut) return
    if (session.status !== "completed" && session.status !== "in_progress" && session.status !== "created") return

    // Start polling timer
    if (!pollingStartedAt) {
      setPollingStartedAt(Date.now())
    }

    const interval = setInterval(() => {
      // Check for 3-minute timeout
      if (pollingStartedAt && Date.now() - pollingStartedAt > 3 * 60 * 1000) {
        setPollingTimedOut(true)
        return
      }
      fetchSession()
    }, 5000)

    return () => clearInterval(interval)
  }, [session, error, pollingStartedAt, pollingTimedOut])

  const fetchSession = async () => {
    setIsLoading((prev) => !session ? true : prev)
    try {
      const response = await getVoiceInterview(sessionId)
      if (response.success && response.data) {
        setSession(response.data.session)
      } else {
        setError("Session not found")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load session")
    } finally {
      setIsLoading(false)
    }
  }

  const handleRetryAnalysis = async () => {
    if (!session) return
    setIsRetrying(true)
    try {
      const response = await retryVoiceInterviewAnalysis(sessionId)
      if (response.success && response.data) {
        setSession(response.data.session)
        setPollingStartedAt(Date.now())
        setPollingTimedOut(false)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to retry analysis")
    } finally {
      setIsRetrying(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-full min-h-[50vh] items-center justify-center">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
      </div>
    )
  }

  if (error || !session) {
    return (
      <div className="flex h-full min-h-[50vh] items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-2">Session Not Found</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">{error || "This session doesn't exist."}</p>
            <Button onClick={() => router.push("/dashboard/practice")} variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Practice
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const analysis = session.analysis
  const rubricScores = analysis?.rubricScores ? sortRubric(analysis.rubricScores) : []
  const hasRubric = rubricScores.length > 0
  const skillChartData = analysis?.skillScores?.map((s) => ({
    name: s.skill,
    score: s.score,
  })) || []

  const getScoreColor = (score: number) => {
    if (score >= 90) return "#22c55e"
    if (score >= 75) return "#3b82f6"
    if (score >= 60) return "#f59e0b"
    return "#ef4444"
  }

  const getRubricColor = (score: number) => {
    if (score >= 4) return "#22c55e"
    if (score >= 3) return "#3b82f6"
    if (score >= 2) return "#f59e0b"
    return "#ef4444"
  }

  return (
    <div className="p-4 lg:p-6">
      <div className="max-w-full space-y-6">
          {/* Back button + header */}
          <div className="flex items-start gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/dashboard/practice")}
              className="border-slate-300 dark:border-slate-600"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
            <div className="flex-1">
              <h1 className="text-xl lg:text-2xl font-bold text-slate-800 dark:text-white">
                {session.interviewType.charAt(0).toUpperCase() + session.interviewType.slice(1)} Interview Results
                {session.topic ? ` - ${session.topic}` : ""}
              </h1>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <Badge variant="outline" className="text-xs">
                  {session.mode === "resume_jd" ? "Resume + JD" : session.mode === "topic" ? "Topic" : "Custom"}
                </Badge>
                <Badge variant="outline" className="text-xs capitalize">{session.difficulty}</Badge>
                {session.personality && session.personality !== "professional" && (
                  <Badge variant="outline" className="text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-700 capitalize">
                    {({ friendly: "Friendly & Supportive", tough: "Tough Interviewer", casual: "Casual & Conversational" } as Record<string, string>)[session.personality] || session.personality}
                  </Badge>
                )}
                {session.isAdaptive && (
                  <Badge variant="outline" className="text-xs bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-700">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Personalized
                  </Badge>
                )}
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {new Date(session.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setDeleteError(null)
                setShowDeleteConfirm(true)
              }}
              className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/30"
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Delete
            </Button>
          </div>

          {/* Delete confirmation */}
          <Dialog
            open={showDeleteConfirm}
            onOpenChange={(open) => {
              if (!open && !isDeleting) {
                setShowDeleteConfirm(false)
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
                    setShowDeleteConfirm(false)
                    setDeleteError(null)
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleDelete}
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

          {/* Analysis failed state */}
          {!analysis && (session.analysisStatus === "failed" || pollingTimedOut) && (
            <Card className="border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-900/20">
              <CardContent className="flex items-center gap-4 py-6">
                <XCircle className="w-8 h-8 text-red-600 dark:text-red-400 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-red-800 dark:text-red-300">Analysis Failed</h3>
                  <p className="text-sm text-red-600 dark:text-red-400">
                    {session.analysisError || (pollingTimedOut ? "Analysis timed out. The server may be experiencing issues." : "An unexpected error occurred during analysis.")}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRetryAnalysis}
                  disabled={isRetrying}
                  className="ml-auto border-red-300 dark:border-red-700 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30"
                >
                  {isRetrying ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4 mr-2" />
                  )}
                  Retry Analysis
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Analysis pending state */}
          {!analysis && session.analysisStatus !== "failed" && !pollingTimedOut && (
            <Card className="border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-900/20">
              <CardContent className="flex items-center gap-4 py-6">
                <Loader2 className="w-8 h-8 text-amber-600 dark:text-amber-400 animate-spin" />
                <div>
                  <h3 className="font-semibold text-amber-800 dark:text-amber-300">Analysis in Progress</h3>
                  <p className="text-sm text-amber-600 dark:text-amber-400">
                    Your interview is being analyzed. This usually takes 1-2 minutes.
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={fetchSession} className="ml-auto">
                  Refresh
                </Button>
              </CardContent>
            </Card>
          )}

          {analysis && (
            <>
              {/* Overall Score */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-0">
                  <CardContent className="flex items-center justify-between py-8 px-8">
                    <div>
                      <p className="text-blue-200 text-sm font-medium">Overall Score</p>
                      <p className="text-5xl font-bold mt-1">{analysis.overallScore}%</p>
                      <p className="text-blue-200 text-sm mt-2 max-w-md">{analysis.summary}</p>
                      {hasRubric && (
                        <Dialog>
                          <DialogTrigger asChild>
                            <button className="mt-3 inline-flex items-center gap-1.5 text-xs text-blue-100 hover:text-white underline underline-offset-2">
                              <Info className="w-3.5 h-3.5" />
                              How is this score computed?
                            </button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Scoring Methodology</DialogTitle>
                              <DialogDescription>
                                Every interview is scored against a fixed, published rubric
                                {analysis.rubricVersion ? ` (version ${analysis.rubricVersion})` : ""}.
                                Overall score = weighted sum of five 0-4 dimensions, scaled to 0-100.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 text-sm">
                              <div>
                                <p className="font-semibold text-slate-800 dark:text-slate-100 mb-2">Dimensions & weights</p>
                                <ul className="space-y-2">
                                  {RUBRIC_DIMENSION_ORDER.map((id) => {
                                    const weight = rubricScores.find((r) => r.dimension === id)?.weight ?? 0
                                    const meta = RUBRIC_METADATA[id]
                                    return (
                                      <li key={id} className="flex items-start gap-2">
                                        <span className="inline-flex items-center justify-center rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-2 py-0.5 text-xs font-medium flex-shrink-0 min-w-[48px] text-center">
                                          {Math.round(weight * 100)}%
                                        </span>
                                        <div>
                                          <p className="font-medium text-slate-800 dark:text-slate-100">{meta.label}</p>
                                          <p className="text-slate-600 dark:text-slate-400 text-xs">{meta.description}</p>
                                        </div>
                                      </li>
                                    )
                                  })}
                                </ul>
                              </div>
                              <div>
                                <p className="font-semibold text-slate-800 dark:text-slate-100 mb-2">0-4 anchors (same for every dimension)</p>
                                <ul className="space-y-1">
                                  {RUBRIC_ANCHORS.map((a) => (
                                    <li key={a.score} className="text-slate-600 dark:text-slate-400 text-xs">
                                      <span className="font-semibold text-slate-800 dark:text-slate-200">{a.score} — {a.label}:</span>{" "}
                                      {a.description}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-500 italic">
                                Every dimension score is justified with 2-3 direct quotes from your transcript, shown in the Rubric Scores section below.
                              </p>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}
                    </div>
                    <div className="hidden sm:flex w-24 h-24 rounded-full bg-white/20 items-center justify-center">
                      <Award className="w-12 h-12 text-white" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Strengths & Weaknesses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
                  <Card className="h-full">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2 text-green-700 dark:text-green-400">
                        <CheckCircle className="w-5 h-5" />
                        Strengths
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {analysis.strengths.map((s, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}>
                  <Card className="h-full">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2 text-amber-700 dark:text-amber-400">
                        <Target className="w-5 h-5" />
                        Areas for Improvement
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {analysis.weaknesses.map((w, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                            {w}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Rubric Scores (fixed 5-dimension) */}
              {hasRubric && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-blue-600" />
                        Rubric Scores
                        {analysis.rubricVersion && (
                          <Badge variant="outline" className="text-[10px] ml-1">
                            {analysis.rubricVersion}
                          </Badge>
                        )}
                      </CardTitle>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Every interview is scored on the same five dimensions, each backed by direct transcript quotes.
                      </p>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {rubricScores.map((r, idx) => {
                        const meta = RUBRIC_METADATA[r.dimension]
                        const isOpen = expandedRubric === r.dimension
                        const pct = (Math.max(0, Math.min(4, r.score)) / 4) * 100
                        const color = getRubricColor(r.score)
                        return (
                          <div
                            key={r.dimension}
                            className="border border-slate-200 dark:border-slate-700 rounded-lg p-4"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-semibold text-slate-800 dark:text-slate-100 text-sm">
                                    {meta?.label ?? r.dimension}
                                  </span>
                                  <Badge
                                    variant="outline"
                                    className="text-[10px]"
                                    style={{ borderColor: color, color }}
                                  >
                                    {r.score} / 4 · {r.anchorLabel}
                                  </Badge>
                                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                    weight {Math.round(r.weight * 100)}%
                                  </span>
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                                  {r.feedback}
                                </p>
                              </div>
                              <span className="text-sm font-medium text-slate-700 dark:text-slate-200 flex-shrink-0">
                                #{idx + 1}
                              </span>
                            </div>
                            <div className="mt-3 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{ width: `${pct}%`, backgroundColor: color }}
                              />
                            </div>
                            {r.evidence.length > 0 && (
                              <>
                                <button
                                  onClick={() => setExpandedRubric(isOpen ? null : r.dimension)}
                                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
                                >
                                  {isOpen ? (
                                    <ChevronUp className="w-3.5 h-3.5" />
                                  ) : (
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  )}
                                  {isOpen ? "Hide" : "Show"} evidence ({r.evidence.length})
                                </button>
                                {isOpen && (
                                  <ul className="mt-3 space-y-3">
                                    {r.evidence.map((ev, i) => {
                                      const ts = formatTimestamp(ev.timestamp)
                                      return (
                                        <li
                                          key={i}
                                          className="border-l-2 border-blue-200 dark:border-blue-800 pl-3"
                                        >
                                          <div className="flex items-start gap-2">
                                            <Quote className="w-3.5 h-3.5 text-blue-500 flex-shrink-0 mt-0.5" />
                                            <p className="text-xs text-slate-700 dark:text-slate-300 italic">
                                              &ldquo;{ev.quote}&rdquo;
                                            </p>
                                          </div>
                                          <div className="mt-1 flex items-start gap-2 pl-5">
                                            {ts && (
                                              <button
                                                onClick={() => setShowTranscript(true)}
                                                className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 flex-shrink-0"
                                                title="Open transcript"
                                              >
                                                {ts}
                                              </button>
                                            )}
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                              {ev.rationale}
                                            </p>
                                          </div>
                                        </li>
                                      )
                                    })}
                                  </ul>
                                )}
                              </>
                            )}
                          </div>
                        )
                      })}
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Legacy Skill Scores Chart (shown only for pre-rubric sessions) */}
              {!hasRubric && skillChartData.length > 0 && analysis.skillScores && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-blue-600" />
                        Skill Scores
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={Math.max(200, skillChartData.length * 45)}>
                        <BarChart data={skillChartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                          <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748b" }} />
                          <YAxis
                            type="category"
                            dataKey="name"
                            width={120}
                            tick={{ fontSize: 12, fill: "#334155" }}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#f8fafc",
                              border: "1px solid #e2e8f0",
                              borderRadius: "8px",
                              fontSize: "12px",
                            }}
                            formatter={(value: number) => [`${value}%`, "Score"]}
                          />
                          <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={20}>
                            {skillChartData.map((entry, index) => (
                              <Cell key={index} fill={getScoreColor(entry.score)} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                      <div className="mt-4 space-y-2">
                        {analysis.skillScores.map((skill, i) => (
                          <div key={i} className="flex items-start gap-2 text-sm">
                            <Badge
                              variant="outline"
                              className="text-xs flex-shrink-0 mt-0.5"
                              style={{ borderColor: getScoreColor(skill.score), color: getScoreColor(skill.score) }}
                            >
                              {skill.score}%
                            </Badge>
                            <span className="text-slate-600 dark:text-slate-300">
                              <span className="font-medium text-slate-800 dark:text-white">{skill.skill}:</span>{" "}
                              {skill.feedback}
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Communication & Technical Feedback */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                  <Card className="h-full">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-blue-600" />
                        Communication
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{analysis.communicationFeedback}</p>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <Card className="h-full">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Target className="w-5 h-5 text-indigo-600" />
                        Technical
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{analysis.technicalFeedback}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Recommendations */}
              {analysis.recommendations.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Lightbulb className="w-5 h-5 text-amber-500" />
                        Recommendations
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {analysis.recommendations.map((r, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                            <span className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 flex items-center justify-center text-xs font-medium flex-shrink-0">
                              {i + 1}
                            </span>
                            {r}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
              {/* Speech Analytics Section */}
              {analysis.speechAnalytics && analysis.speechAnalytics.totalWords > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Activity className="w-5 h-5 text-violet-600" />
                        Speech Pattern Analytics
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {/* Metric Cards */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="bg-violet-50 dark:bg-violet-900/30 rounded-lg p-3 text-center">
                          <p className="text-2xl font-bold text-violet-700 dark:text-violet-400">{analysis.speechAnalytics.wordsPerMinute}</p>
                          <p className="text-xs text-violet-600 dark:text-violet-400 mt-1">Words/Min</p>
                        </div>
                        <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-3 text-center">
                          <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">{analysis.speechAnalytics.averageWordsPerResponse}</p>
                          <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">Avg Words/Response</p>
                        </div>
                        <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-lg p-3 text-center">
                          <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{analysis.speechAnalytics.vocabularyRichness}%</p>
                          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">Vocabulary Richness</p>
                        </div>
                        <div className="bg-amber-50 dark:bg-amber-900/30 rounded-lg p-3 text-center">
                          <p className="text-2xl font-bold text-amber-700 dark:text-amber-400">{analysis.speechAnalytics.averageResponseTimeSec}s</p>
                          <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">Avg Response Time</p>
                        </div>
                      </div>

                      {/* Filler Words */}
                      {analysis.speechAnalytics.fillerWords.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                            Filler Words ({analysis.speechAnalytics.totalFillerCount} total — {analysis.speechAnalytics.fillerPercentage}% of speech)
                          </h4>
                          <div className="space-y-2">
                            {[...analysis.speechAnalytics.fillerWords]
                              .sort((a, b) => b.count - a.count)
                              .map((filler, i) => {
                                const maxCount = analysis.speechAnalytics!.fillerWords.reduce((m, f) => Math.max(m, f.count), 1);
                                return (
                                  <div key={i} className="flex items-center gap-3">
                                    <span className="text-sm text-slate-600 dark:text-slate-300 w-20 text-right font-medium">&ldquo;{filler.word}&rdquo;</span>
                                    <div className="flex-1 h-5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                      <div
                                        className="h-full bg-gradient-to-r from-orange-400 to-red-400 rounded-full flex items-center justify-end pr-2"
                                        style={{ width: `${Math.max((filler.count / maxCount) * 100, 10)}%` }}
                                      >
                                        <span className="text-[10px] text-white font-medium">{filler.count}</span>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                          </div>
                        </div>
                      )}

                      {/* Response Time Chart */}
                      {analysis.speechAnalytics.responseTimes.length > 1 && (
                        <div>
                          <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Response Time per Question</h4>
                          <ResponsiveContainer width="100%" height={200}>
                            <LineChart
                              data={analysis.speechAnalytics.responseTimes.map((t, i) => ({
                                question: `Q${i + 1}`,
                                time: t,
                              }))}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                              <XAxis dataKey="question" tick={{ fontSize: 11, fill: "#64748b" }} />
                              <YAxis
                                tick={{ fontSize: 11, fill: "#64748b" }}
                                label={{ value: "Seconds", angle: -90, position: "insideLeft", style: { fontSize: 11, fill: "#64748b" } }}
                              />
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: "#f8fafc",
                                  border: "1px solid #e2e8f0",
                                  borderRadius: "8px",
                                  fontSize: "12px",
                                }}
                                formatter={(value: number) => [`${value}s`, "Response Time"]}
                              />
                              <Line type="monotone" dataKey="time" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: "#8b5cf6", r: 4 }} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      )}

                      {/* Longest / Shortest Response */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3">
                          <p className="text-xs text-slate-500 dark:text-slate-400">Longest Response</p>
                          <p className="text-lg font-bold text-slate-800 dark:text-white">{analysis.speechAnalytics.longestResponse} words</p>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3">
                          <p className="text-xs text-slate-500 dark:text-slate-400">Shortest Response</p>
                          <p className="text-lg font-bold text-slate-800 dark:text-white">{analysis.speechAnalytics.shortestResponse} words</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Question-by-Question Analysis */}
              {analysis.questionAnalysis && analysis.questionAnalysis.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base flex items-center gap-2">
                          <Brain className="w-5 h-5 text-indigo-600" />
                          Question-by-Question Analysis
                        </CardTitle>
                        <Badge variant="outline" className="text-xs">
                          Avg Score:{" "}
                          {Math.round(
                            analysis.questionAnalysis.reduce((a, q) => a + q.similarityScore, 0) /
                              analysis.questionAnalysis.length,
                          )}
                          %
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {analysis.questionAnalysis.map((qa, i) => (
                        <div key={i} className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                          {/* Collapsed Header */}
                          <button
                            onClick={() => setExpandedQuestion(expandedQuestion === i ? null : i)}
                            className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                          >
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                                qa.similarityScore >= 80
                                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                  : qa.similarityScore >= 60
                                  ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                                  : qa.similarityScore >= 40
                                  ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                                  : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                              }`}
                            >
                              {qa.similarityScore}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-slate-800 dark:text-white truncate">
                                Q{i + 1}: {qa.question}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{qa.feedback}</p>
                            </div>
                            <ChevronRight
                              className={`w-4 h-4 text-slate-400 dark:text-slate-500 flex-shrink-0 transition-transform ${
                                expandedQuestion === i ? "rotate-90" : ""
                              }`}
                            />
                          </button>

                          {/* Expanded View */}
                          {expandedQuestion === i && (
                            <div className="border-t border-slate-200 dark:border-slate-700 p-4 bg-slate-50/50 dark:bg-slate-800/50 space-y-4">
                              <div>
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">Question</p>
                                <p className="text-sm text-slate-800 dark:text-white">{qa.question}</p>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase mb-1">Your Answer</p>
                                  <p className="text-sm text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 rounded-lg p-3 border border-slate-200 dark:border-slate-700">
                                    {qa.userAnswer}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase mb-1">Ideal Answer</p>
                                  <p className="text-sm text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 rounded-lg p-3 border border-emerald-200 dark:border-emerald-700">
                                    {qa.idealAnswer}
                                  </p>
                                </div>
                              </div>

                              {qa.strengths.length > 0 && (
                                <div>
                                  <p className="text-xs font-semibold text-green-600 dark:text-green-400 uppercase mb-1">Strengths</p>
                                  <ul className="space-y-1">
                                    {qa.strengths.map((s, j) => (
                                      <li key={j} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                                        <CheckCircle className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                                        {s}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {qa.missingPoints.length > 0 && (
                                <div>
                                  <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase mb-1">Missing Points</p>
                                  <ul className="space-y-1">
                                    {qa.missingPoints.map((m, j) => (
                                      <li key={j} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                                        <div className="w-2 h-2 rounded-full bg-amber-400 mt-1.5 flex-shrink-0" />
                                        {m}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </>
          )}

          {/* Recording */}
          {session.recordingUrl && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Play className="w-5 h-5 text-blue-600" />
                  Recording
                </CardTitle>
              </CardHeader>
              <CardContent>
                <audio controls className="w-full" src={session.recordingUrl}>
                  Your browser does not support the audio element.
                </audio>
              </CardContent>
            </Card>
          )}

          {/* Transcript */}
          {session.transcript && session.transcript.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <button
                  onClick={() => setShowTranscript(!showTranscript)}
                  className="w-full flex items-center justify-between"
                >
                  <CardTitle className="text-base flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                    Transcript ({session.transcript.length} messages)
                  </CardTitle>
                  {showTranscript ? (
                    <ChevronUp className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                  )}
                </button>
              </CardHeader>
              {showTranscript && (
                <CardContent className="pt-0">
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                    {session.transcript.map((entry, i) => (
                      <div
                        key={i}
                        className={`flex gap-3 ${
                          entry.role === "assistant" ? "" : "justify-end"
                        }`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                            entry.role === "assistant"
                              ? "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white"
                              : "bg-blue-600 text-white"
                          } ${session.language === "urdu" ? "leading-loose" : ""}`}
                          dir={session.language === "urdu" || session.language === "roman_urdu" ? "auto" : undefined}
                          style={
                            session.language === "urdu"
                              ? { fontFamily: "var(--font-noto-nastaliq-urdu), 'Noto Naskh Arabic', serif" }
                              : undefined
                          }
                        >
                          <p className="text-xs font-medium mb-1 opacity-70" dir="ltr">
                            {entry.role === "assistant" ? "Interviewer" : "You"}
                            {entry.timestamp > 0 && (
                              <span className="ml-2">
                                {Math.floor(entry.timestamp / 60)}:{(entry.timestamp % 60).toString().padStart(2, "0")}
                              </span>
                            )}
                          </p>
                          {entry.content}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              )}
            </Card>
          )}

          {/* Duration info */}
          <div className="flex items-center justify-center gap-4 text-sm text-slate-500 dark:text-slate-400 pb-8">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>
                Duration: {session.actualDuration ? `${Math.round(session.actualDuration / 60)} min` : `${session.duration} min`}
              </span>
            </div>
          </div>
        </div>
    </div>
  )
}
