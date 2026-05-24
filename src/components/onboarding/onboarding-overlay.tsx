"use client"

import { useEffect, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useOnboarding } from "./onboarding-provider"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, X } from "lucide-react"

const STEPS = [
  {
    target: "resume",
    title: "Resume Analysis",
    description: "Start by analyzing your resume to get an ATS compatibility score and personalized improvement tips.",
  },
  {
    target: "prep",
    title: "Pre-Interview Prep",
    description: "Get personalized Q&A preparation based on your resume and target job description.",
  },
  {
    target: "practice",
    title: "Convey — Practice Interviews",
    description: "Practice with a realistic AI interviewer. Choose your difficulty, type, and interviewer personality.",
  },
  {
    target: "coach",
    title: "Interview Coach",
    description: "Get detailed feedback and coaching from your AI assistant. Ask questions about your performance anytime.",
  },
]

export function OnboardingOverlay() {
  const { isOnboarding, currentStep, totalSteps, nextStep, prevStep, skipOnboarding } = useOnboarding()
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null)
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number; placement: "top" | "bottom" }>({
    top: 0,
    left: 0,
    placement: "bottom",
  })

  const updatePosition = useCallback(() => {
    if (!isOnboarding) return
    const step = STEPS[currentStep]
    if (!step) return

    const el = document.querySelector(`[data-onboarding="${step.target}"]`)
    if (!el) return

    const rect = el.getBoundingClientRect()
    setTargetRect(rect)

    const tooltipWidth = 320
    const tooltipHeight = 200
    const padding = 12

    let top: number
    let placement: "top" | "bottom"

    if (rect.bottom + tooltipHeight + padding < window.innerHeight) {
      top = rect.bottom + padding
      placement = "bottom"
    } else {
      top = rect.top - tooltipHeight - padding
      placement = "top"
    }

    let left = rect.left + rect.width / 2 - tooltipWidth / 2
    left = Math.max(16, Math.min(left, window.innerWidth - tooltipWidth - 16))

    setTooltipPos({ top, left, placement })
  }, [isOnboarding, currentStep])

  useEffect(() => {
    updatePosition()
    window.addEventListener("resize", updatePosition)
    return () => window.removeEventListener("resize", updatePosition)
  }, [updatePosition])

  if (!isOnboarding || !targetRect) return null

  const step = STEPS[currentStep]
  const cutoutPadding = 6

  return (
    <AnimatePresence>
      <motion.div
        key="onboarding-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100]"
      >
        {/* Backdrop with cutout */}
        <div
          className="absolute inset-0"
          style={{
            boxShadow: `
              0 0 0 9999px rgba(0, 0, 0, 0.6),
              0 0 0 2px rgba(99, 102, 241, 0.5) inset
            `,
            top: targetRect.top - cutoutPadding,
            left: targetRect.left - cutoutPadding,
            width: targetRect.width + cutoutPadding * 2,
            height: targetRect.height + cutoutPadding * 2,
            borderRadius: "12px",
            pointerEvents: "none",
          }}
        />
        {/* Click blocker for areas outside cutout */}
        <div className="absolute inset-0" onClick={(e) => e.stopPropagation()} />

        {/* Tooltip */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: tooltipPos.placement === "bottom" ? -8 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 p-5 z-[101]"
          style={{
            top: tooltipPos.top,
            left: tooltipPos.left,
            width: 320,
          }}
        >
          {/* Step counter */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Step {currentStep + 1} of {totalSteps}
            </span>
            <button
              onClick={skipOnboarding}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">
            {step.title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
            {step.description}
          </p>

          {/* Progress dots */}
          <div className="flex items-center gap-1.5 mb-4">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === currentStep
                    ? "w-6 bg-primary"
                    : i < currentStep
                    ? "w-1.5 bg-primary/50"
                    : "w-1.5 bg-slate-300 dark:bg-slate-600"
                }`}
              />
            ))}
          </div>

          {/* Navigation buttons */}
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={skipOnboarding}
              className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              Skip tour
            </Button>
            <div className="flex gap-2">
              {currentStep > 0 && (
                <Button variant="outline" size="sm" onClick={prevStep} className="dark:border-slate-600 dark:text-slate-300">
                  <ChevronLeft className="w-4 h-4" />
                  Back
                </Button>
              )}
              <Button
                size="sm"
                onClick={nextStep}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
              >
                {currentStep === totalSteps - 1 ? "Finish" : "Next"}
                {currentStep < totalSteps - 1 && <ChevronRight className="w-4 h-4 ml-1" />}
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
