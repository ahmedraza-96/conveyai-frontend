"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { motion } from "framer-motion"
import {
  analyzeResume,
  getMyResumeAnalyses,
  getUserProfile,
} from "@/lib/api"
import type { ResumeAnalysis } from "@/types/api"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts"
import {
  FileSearch,
  Loader2,
  CheckCircle,
  AlertTriangle,
  Target,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Clock,
  Search,
} from "lucide-react"

export default function ResumeAnalysisPage() {
  const router = useRouter()
  const [hasResume, setHasResume] = useState(false)

  // Form state
  const [jobDescription, setJobDescription] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Results
  const [currentAnalysis, setCurrentAnalysis] = useState<ResumeAnalysis | null>(null)
  const [history, setHistory] = useState<ResumeAnalysis[]>([])
  const [isLoadingHistory, setIsLoadingHistory] = useState(true)
  const [expandedSection, setExpandedSection] = useState<number | null>(null)

  useEffect(() => {
    fetchProfile()
    fetchHistory()
  }, [])

  const fetchProfile = async () => {
    try {
      const response = await getUserProfile()
      if (response.success && response.data) {
        setHasResume(!!response.data.resume)
      }
    } catch {}
  }

  const fetchHistory = async () => {
    setIsLoadingHistory(true)
    try {
      const response = await getMyResumeAnalyses()
      if (response.success && response.data) {
        setHistory(response.data.analyses)
      }
    } catch {}
    setIsLoadingHistory(false)
  }

  const handleAnalyze = async () => {
    if (!jobDescription.trim() || jobDescription.trim().length < 10) {
      setError("Please enter a job description (at least 10 characters)")
      return
    }

    setIsAnalyzing(true)
    setError(null)
    setCurrentAnalysis(null)

    try {
      const response = await analyzeResume(jobDescription)
      if (response.success && response.data) {
        setCurrentAnalysis(response.data.analysis)
        fetchHistory()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleViewHistoryItem = (analysis: ResumeAnalysis) => {
    setCurrentAnalysis(analysis)
    setExpandedSection(null)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return "#22c55e"
    if (score >= 75) return "#3b82f6"
    if (score >= 60) return "#f59e0b"
    return "#ef4444"
  }

  const getScoreBg = (score: number) => {
    if (score >= 90) return "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400"
    if (score >= 75) return "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
    if (score >= 60) return "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
    return "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400"
  }

  const result = currentAnalysis?.result
  const sectionChartData = result?.sectionScores?.map((s) => ({
    name: s.section,
    score: s.score,
  })) || []

  return (
    <div className="flex-1 overflow-auto p-4 lg:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <div className="inline-flex items-center gap-2 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-3 py-1 rounded-full text-xs font-medium mb-2">
            <FileSearch className="w-3.5 h-3.5" />
            AI-Powered Analysis
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-800 dark:text-white">Resume & ATS Scorer</h1>
          <p className="text-slate-600 dark:text-slate-300 mt-1 text-sm">
            Analyze your resume against any job description for ATS compatibility and keyword matching
          </p>
        </div>

        {/* Input Section */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Search className="w-5 h-5 text-blue-600" />
              Analyze Your Resume
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!hasResume && (
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-3 py-2 rounded-lg text-sm">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>
                  No resume uploaded. Please{" "}
                  <button onClick={() => router.push("/dashboard/settings")} className="underline font-medium">
                    upload your resume
                  </button>{" "}
                  in Settings first.
                </span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Job Description
              </label>
              <textarea
                className="w-full h-32 px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none bg-white dark:bg-slate-800 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
                placeholder="Paste the job description you want to analyze your resume against..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 px-3 py-2 rounded-lg text-sm">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <Button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !hasResume || jobDescription.trim().length < 10}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white w-full"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <FileSearch className="w-4 h-4 mr-2" />
                  Analyze Resume
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results Section */}
        {currentAnalysis && result && (
          <>
            {/* Score Cards */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-blue-600 to-indigo-600 text-white border-0">
                  <CardContent className="pt-6 pb-6 text-center">
                    <p className="text-blue-200 text-xs font-medium">Overall Score</p>
                    <p className="text-4xl font-bold mt-1">{result.overallScore}%</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6 pb-6 text-center">
                    <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">ATS Compatibility</p>
                    <p className="text-4xl font-bold mt-1" style={{ color: getScoreColor(result.atsCompatibilityScore) }}>
                      {result.atsCompatibilityScore}%
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6 pb-6 text-center">
                    <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">Keyword Match</p>
                    <p className="text-4xl font-bold mt-1" style={{ color: getScoreColor(result.keywordAnalysis.matchPercentage) }}>
                      {result.keywordAnalysis.matchPercentage}%
                    </p>
                  </CardContent>
                </Card>
              </div>
            </motion.div>

            {/* Summary */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{result.summary}</p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Keywords */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Target className="w-5 h-5 text-blue-600" />
                    Keyword Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {result.keywordAnalysis.matchedKeywords.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-green-600 dark:text-green-400 uppercase mb-2">
                        Matched Keywords ({result.keywordAnalysis.matchedKeywords.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {result.keywordAnalysis.matchedKeywords.map((kw, i) => (
                          <Badge key={i} className="bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-700 text-xs">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            {kw.keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {result.keywordAnalysis.missingKeywords.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-red-600 dark:text-red-400 uppercase mb-2">
                        Missing Keywords ({result.keywordAnalysis.missingKeywords.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {result.keywordAnalysis.missingKeywords.map((kw, i) => (
                          <Badge key={i} variant="outline" className="bg-red-50 text-red-600 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-700 text-xs">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            {kw.keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Section Scores */}
            {sectionChartData.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-blue-600" />
                      Section Scores
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ResponsiveContainer width="100%" height={Math.max(200, sectionChartData.length * 45)}>
                      <BarChart data={sectionChartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                        <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748b" }} />
                        <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12, fill: "#334155" }} />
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
                          {sectionChartData.map((entry, index) => (
                            <Cell key={index} fill={getScoreColor(entry.score)} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>

                    {/* Expandable Section Feedback */}
                    <div className="space-y-2">
                      {result.sectionScores.map((section, i) => (
                        <div key={i} className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                          <button
                            onClick={() => setExpandedSection(expandedSection === i ? null : i)}
                            className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                          >
                            <Badge
                              variant="outline"
                              className={`text-xs flex-shrink-0 ${getScoreBg(section.score)}`}
                            >
                              {section.score}%
                            </Badge>
                            <span className="text-sm font-medium text-slate-800 dark:text-white flex-1">{section.section}</span>
                            {expandedSection === i ? (
                              <ChevronUp className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                            )}
                          </button>
                          {expandedSection === i && (
                            <div className="border-t border-slate-200 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50 space-y-2">
                              <p className="text-sm text-slate-600 dark:text-slate-300">{section.feedback}</p>
                              {section.improvements.length > 0 && (
                                <ul className="space-y-1">
                                  {section.improvements.map((imp, j) => (
                                    <li key={j} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                                      {imp}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Improvements */}
            {result.improvements.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-amber-500" />
                      Top Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {result.improvements.map((imp, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                          <span className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 flex items-center justify-center text-xs font-medium flex-shrink-0">
                            {i + 1}
                          </span>
                          {imp}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </>
        )}

        {/* History */}
        <div>
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-3">Previous Analyses</h2>
          {isLoadingHistory ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
            </div>
          ) : history.length === 0 ? (
            <Card className="border-dashed border-2 border-slate-300 dark:border-slate-600 bg-white/50 dark:bg-slate-800/50">
              <CardContent className="flex flex-col items-center justify-center py-10">
                <FileSearch className="w-10 h-10 text-slate-400 dark:text-slate-500 mb-3" />
                <p className="text-slate-500 dark:text-slate-400 text-sm">No analyses yet. Submit a job description above to get started.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {history.map((analysis) => (
                <Card
                  key={analysis._id}
                  className="cursor-pointer hover:shadow-md transition-all"
                  onClick={() => handleViewHistoryItem(analysis)}
                >
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 dark:text-white line-clamp-2">
                          {analysis.jobDescription.slice(0, 100)}...
                        </p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <Badge
                            variant="outline"
                            className={`text-xs ${
                              analysis.status === "completed"
                                ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-700"
                                : analysis.status === "failed"
                                ? "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-700"
                                : "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700"
                            }`}
                          >
                            {analysis.status}
                          </Badge>
                          <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(analysis.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </div>
                      </div>
                      {analysis.result && (
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 ml-3"
                          style={{ backgroundColor: getScoreColor(analysis.result.overallScore) }}
                        >
                          {analysis.result.overallScore}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="pb-8" />
      </div>
    </div>
  )
}
