"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  TrendingUp,
  Clock,
  Award,
  Target,
  Mic,
  BarChart3,
} from "lucide-react"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { getVoiceInterviewAnalytics } from "@/lib/api"
import type { VoiceInterviewAnalytics } from "@/types/api"
import { useTheme } from "@/components/theme-provider"
import { SkillRadarChart } from "@/components/dashboard/skill-radar-chart"

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState<VoiceInterviewAnalytics | null>(null)
  const router = useRouter()
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const response = await getVoiceInterviewAnalytics()
      if (response.success && response.data) {
        setAnalytics(response.data.analytics)
      }
    } catch {
      // Analytics not critical, keep defaults
    }
  }

  const totalInterviews = analytics?.totalInterviews ?? 0
  const averageScore = analytics?.averageScore ?? 0
  const practiceMinutes = analytics?.totalPracticeMinutes ?? 0
  const bestScore = analytics?.bestScore ?? 0

  const performanceData = analytics?.recentScores
    ? [...analytics.recentScores].reverse().map((s) => ({
        month: new Date(s.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        score: s.score,
      }))
    : []

  const chartColors = {
    tick: isDark ? "#94a3b8" : "#64748b",
    grid: isDark ? "#334155" : "#e2e8f0",
    tooltipBg: isDark ? "#1e293b" : "#f8fafc",
    tooltipBorder: isDark ? "#334155" : "#e2e8f0",
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Content */}
      <main className="flex-1 overflow-auto p-4 md:p-6">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-page-title text-slate-800 dark:text-white">Dashboard</h1>
          <div className="flex items-center gap-2 md:gap-3">
            <Button
              variant="outline"
              size="sm"
              className="border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 hidden sm:flex dark:text-slate-300"
              onClick={() => router.push("/dashboard/practice")}
            >
              <Mic className="w-4 h-4 mr-2" />
              New Interview
            </Button>
          </div>
        </div>
        {/* Metrics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
          <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200 dark:border-slate-700 hover:shadow-lg transition-all duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-overline">Total Interviews</CardTitle>
              <div className="w-6 h-6 md:w-8 md:h-8 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900 dark:to-indigo-900 rounded-lg flex items-center justify-center">
                <Target className="h-3 w-3 md:h-4 md:w-4 text-blue-600 dark:text-blue-400" />
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="text-stat text-slate-800 dark:text-white">{totalInterviews}</div>
              <p className="text-caption mt-2 hidden sm:block">Practice sessions completed</p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200 dark:border-slate-700 hover:shadow-lg transition-all duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-overline">Average Score</CardTitle>
              <div className="w-6 h-6 md:w-8 md:h-8 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900 dark:to-emerald-900 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-3 w-3 md:h-4 md:w-4 text-green-600 dark:text-green-400" />
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="text-stat text-slate-800 dark:text-white">{averageScore}%</div>
              <p className="text-caption mt-2 hidden sm:block">Overall performance</p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200 dark:border-slate-700 hover:shadow-lg transition-all duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-overline">Practice Time</CardTitle>
              <div className="w-6 h-6 md:w-8 md:h-8 bg-gradient-to-br from-orange-100 to-amber-100 dark:from-orange-900 dark:to-amber-900 rounded-lg flex items-center justify-center">
                <Clock className="h-3 w-3 md:h-4 md:w-4 text-orange-600 dark:text-orange-400" />
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="text-stat text-slate-800 dark:text-white">{practiceMinutes} mins</div>
              <p className="text-caption mt-2 hidden sm:block">Total time invested</p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200 dark:border-slate-700 hover:shadow-lg transition-all duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-overline">Best Score</CardTitle>
              <div className="w-6 h-6 md:w-8 md:h-8 bg-gradient-to-br from-purple-100 to-indigo-100 dark:from-purple-900 dark:to-indigo-900 rounded-lg flex items-center justify-center">
                <Award className="h-3 w-3 md:h-4 md:w-4 text-purple-600 dark:text-purple-400" />
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="text-stat text-slate-800 dark:text-white">{bestScore}%</div>
              <p className="text-caption mt-2 hidden sm:block">Personal record</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 mb-6">
          {/* Performance Trend */}
          <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200 dark:border-slate-700 lg:col-span-2">
            <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-slate-800 dark:text-white">Performance Trend</CardTitle>
                <CardDescription>
                  {performanceData.length > 0
                    ? "Your interview scores over recent sessions"
                    : "Complete interviews to see your performance trend"}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {performanceData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={performanceData}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fill: chartColors.tick }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fill: chartColors.tick }}
                      domain={[0, 100]}
                    />
                    <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: chartColors.tooltipBg,
                        border: `1px solid ${chartColors.tooltipBorder}`,
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: isDark ? '#e2e8f0' : '#1e293b',
                      }}
                      formatter={(value: number) => [`${value}%`, 'Score']}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#3b82f6"
                      fillOpacity={1}
                      fill="url(#colorScore)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-64 flex items-center justify-center bg-slate-50 dark:bg-slate-800 rounded-lg border-2 border-dashed border-slate-200 dark:border-slate-600">
                  <div className="text-center">
                    <BarChart3 className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                    <p className="text-slate-500 dark:text-slate-400">No interview data yet</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Complete a practice interview to see your scores here</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-4 dark:border-slate-600 dark:text-slate-300"
                      onClick={() => router.push("/dashboard/practice")}
                    >
                      <Mic className="w-4 h-4 mr-2" />
                      Start Practicing
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Skill Radar */}
          <SkillRadarChart skillScores={analytics?.lastInterview?.analysis?.skillScores} />
        </div>

      </main>
    </div>
  )
}
