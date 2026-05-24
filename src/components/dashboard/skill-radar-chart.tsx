"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts"
import { useTheme } from "@/components/theme-provider"
import { Target } from "lucide-react"
import type { SkillScore } from "@/types/api"

interface SkillRadarChartProps {
  skillScores: SkillScore[] | undefined
}

export function SkillRadarChart({ skillScores }: SkillRadarChartProps) {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  const data = skillScores?.map((s) => ({
    skill: s.skill.length > 12 ? s.skill.slice(0, 12) + "…" : s.skill,
    score: s.score,
    fullMark: 100,
  }))

  return (
    <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200 dark:border-slate-700">
      <CardHeader>
        <CardTitle className="text-slate-800 dark:text-white text-lg">Skill Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        {data && data.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={data}>
              <PolarGrid stroke={isDark ? "#334155" : "#e2e8f0"} />
              <PolarAngleAxis
                dataKey="skill"
                tick={{ fontSize: 10, fill: isDark ? "#94a3b8" : "#64748b" }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={{ fontSize: 9, fill: isDark ? "#94a3b8" : "#64748b" }}
              />
              <Radar
                dataKey="score"
                stroke="#6366f1"
                fill="#6366f1"
                fillOpacity={0.3}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[280px] flex items-center justify-center">
            <div className="text-center">
              <Target className="w-10 h-10 text-slate-400 dark:text-slate-500 mx-auto mb-2" />
              <p className="text-sm text-slate-500 dark:text-slate-400">No skill data yet</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Complete an interview to see your skills</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
