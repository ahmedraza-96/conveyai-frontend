"use client"

import DashboardLayout from "@/components/dashboard-layout"
import { Card, CardContent } from "@/components/ui/card"
import { motion } from "framer-motion"
import {
  Target,
  MessageSquare,
  Brain,
  Activity,
  Sparkles,
  Quote,
  Calculator,
} from "lucide-react"

const RUBRIC_VERSION = "v1-2026-04"

type Dimension = {
  id: string
  label: string
  weight: number
  icon: React.ComponentType<{ className?: string }>
  iconBg: string
  description: string
}

const EXAMPLE_SCORES: Record<string, number> = {
  technical_accuracy: 3,
  communication_clarity: 4,
  structured_thinking: 3,
  confidence_delivery: 2,
  role_alignment: 3,
}

const DIMENSIONS: Dimension[] = [
  {
    id: "technical_accuracy",
    label: "Technical Accuracy",
    weight: 0.3,
    icon: Target,
    iconBg: "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400",
    description: "Correctness, depth, and awareness of trade-offs.",
  },
  {
    id: "communication_clarity",
    label: "Communication Clarity",
    weight: 0.2,
    icon: MessageSquare,
    iconBg: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400",
    description: "Clear articulation and appropriate vocabulary.",
  },
  {
    id: "structured_thinking",
    label: "Structured Thinking",
    weight: 0.2,
    icon: Brain,
    iconBg: "bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400",
    description: "Logical decomposition and STAR-style framing.",
  },
  {
    id: "confidence_delivery",
    label: "Confidence & Delivery",
    weight: 0.15,
    icon: Activity,
    iconBg: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
    description: "Steady pace, low fillers, prompt responses.",
  },
  {
    id: "role_alignment",
    label: "Role Alignment",
    weight: 0.15,
    icon: Sparkles,
    iconBg: "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400",
    description: "Fit to the topic, JD, and difficulty level.",
  },
]

export default function GradingSchemePage() {
  const exampleRows = DIMENSIONS.map((d) => {
    const score = EXAMPLE_SCORES[d.id] ?? 0
    return { ...d, score, contribution: score * d.weight }
  })
  const weightedSum = exampleRows.reduce((a, r) => a + r.contribution, 0)
  const overall = Math.round(weightedSum * 25)

  return (
    <DashboardLayout>
      <div className="min-h-[calc(100vh-4rem)] lg:min-h-screen flex items-center justify-center px-4 py-10 lg:py-16">
        <div className="w-full max-w-3xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="text-center mb-10"
          >
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Grading Scheme
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Five dimensions, scored 0–4 each, with weighted contribution to the overall score.
            </p>
            <span className="inline-flex mt-3 items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {RUBRIC_VERSION}
            </span>
          </motion.div>

          {/* Dimensions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
          >
            <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
              <CardContent className="p-0 divide-y divide-slate-100 dark:divide-slate-800">
                {DIMENSIONS.map((d, i) => {
                  const Icon = d.icon
                  return (
                    <motion.div
                      key={d.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.25, delay: 0.08 + i * 0.04 }}
                      className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <div
                        className={`w-10 h-10 rounded-lg ${d.iconBg} flex items-center justify-center flex-shrink-0`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white">
                          {d.label}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {d.description}
                        </div>
                      </div>
                      <div className="flex items-baseline gap-0.5 flex-shrink-0">
                        <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                          {Math.round(d.weight * 100)}
                        </span>
                        <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                          %
                        </span>
                      </div>
                    </motion.div>
                  )
                })}
              </CardContent>
            </Card>
          </motion.div>

          {/* Footer notes */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6"
          >
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
              <Quote className="w-4 h-4 text-slate-400 dark:text-slate-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Every dimension score is justified with{" "}
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  2–3 direct quotes
                </span>{" "}
                from your transcript.
              </p>
            </div>
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
              <Calculator className="w-4 h-4 text-slate-400 dark:text-slate-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Overall ={" "}
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  Σ(score × weight) × 25
                </span>{" "}
                — scaled to 0–100.
              </p>
            </div>
          </motion.div>

          {/* Worked example */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
            className="mt-6"
          >
            <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
              <CardContent className="p-5 lg:p-6">
                <div className="flex items-center gap-2 mb-1">
                  <Calculator className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Worked example
                  </h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                  How a sample set of 0–4 ratings becomes an overall 0–100 score.
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                        <th className="py-2 pr-4 font-medium">Dimension</th>
                        <th className="py-2 px-3 font-medium text-right">Score</th>
                        <th className="py-2 px-3 font-medium text-right">Weight</th>
                        <th className="py-2 pl-3 font-medium text-right">Score × Weight</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {exampleRows.map((r) => (
                        <tr key={r.id}>
                          <td className="py-2.5 pr-4 text-slate-700 dark:text-slate-300">
                            {r.label}
                          </td>
                          <td className="py-2.5 px-3 text-right tabular-nums font-medium text-slate-900 dark:text-white">
                            {r.score}
                          </td>
                          <td className="py-2.5 px-3 text-right tabular-nums text-slate-500 dark:text-slate-400">
                            {r.weight.toFixed(2)}
                          </td>
                          <td className="py-2.5 pl-3 text-right tabular-nums font-mono text-slate-800 dark:text-slate-200">
                            {r.contribution.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-slate-50 dark:bg-slate-800/40">
                        <td className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Σ
                        </td>
                        <td colSpan={2} />
                        <td className="py-2.5 pl-3 text-right tabular-nums font-mono font-semibold text-slate-900 dark:text-white">
                          {weightedSum.toFixed(2)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40">
                  <p className="text-xs font-mono text-indigo-900/80 dark:text-indigo-200">
                    Overall = {weightedSum.toFixed(2)} × 25 = {(weightedSum * 25).toFixed(2)} → round
                  </p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {overall}
                    </span>
                    <span className="text-xs font-medium text-indigo-500/80 dark:text-indigo-400/80">
                      / 100
                    </span>
                  </div>
                </div>

                <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  A 1-point drop in <span className="font-medium text-slate-700 dark:text-slate-300">Technical Accuracy</span> (weight 0.30) costs
                  <span className="font-mono"> 7.5 </span> points overall;
                  the same drop in <span className="font-medium text-slate-700 dark:text-slate-300">Role Alignment</span> (weight 0.15) costs only
                  <span className="font-mono"> 3.75</span>.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  )
}
