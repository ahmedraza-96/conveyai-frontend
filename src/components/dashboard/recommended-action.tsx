"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Sparkles, ArrowRight } from "lucide-react"
import type { SkillScore } from "@/types/api"

interface RecommendedActionProps {
  totalInterviews: number
  averageScore: number
  skillScores: SkillScore[] | undefined
}

export function RecommendedAction({ totalInterviews, averageScore, skillScores }: RecommendedActionProps) {
  let title: string
  let description: string

  if (totalInterviews === 0) {
    title = "Start your first practice interview"
    description = "Begin your journey by completing a practice interview. Our AI interviewer will guide you through the process."
  } else if (skillScores && skillScores.length > 0) {
    const lowest = skillScores.reduce((min, s) => (s.score < min.score ? s : min), skillScores[0])
    title = `Improve your ${lowest.skill}`
    description = `Your ${lowest.skill} scored ${lowest.score}%. Focus on this area in your next practice session to boost your overall performance.`
  } else if (averageScore < 60) {
    title = "Try an easier difficulty interview"
    description = "Build your confidence by practicing with an easy difficulty interview. Master the basics before moving to harder levels."
  } else if (totalInterviews < 5) {
    title = "Keep practicing! Try a different type"
    description = "You're making progress. Try a different interview type (behavioral, technical, or HR) to become a well-rounded candidate."
  } else {
    title = "Challenge yourself with a hard interview"
    description = "You've built a solid foundation. Push your limits with a hard difficulty interview to prepare for tough real-world scenarios."
  }

  return (
    <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200 dark:border-slate-700">
      <CardHeader>
        <CardTitle className="text-slate-800 dark:text-white text-lg flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          Recommended Next Step
        </CardTitle>
      </CardHeader>
      <CardContent>
        <h3 className="font-semibold text-slate-800 dark:text-white mb-2">{title}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">{description}</p>
        <Link href="/dashboard/practice">
          <Button size="sm" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white">
            Start Practice
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}
