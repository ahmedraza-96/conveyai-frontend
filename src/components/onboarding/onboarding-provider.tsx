"use client"

import { createContext, useContext, useState, useEffect, useCallback } from "react"

interface OnboardingContextType {
  isOnboarding: boolean
  currentStep: number
  totalSteps: number
  nextStep: () => void
  prevStep: () => void
  skipOnboarding: () => void
  completeOnboarding: () => void
}

const OnboardingContext = createContext<OnboardingContextType>({
  isOnboarding: false,
  currentStep: 0,
  totalSteps: 4,
  nextStep: () => {},
  prevStep: () => {},
  skipOnboarding: () => {},
  completeOnboarding: () => {},
})

export function useOnboarding() {
  return useContext(OnboardingContext)
}

const STORAGE_KEY = "onboarding_completed"
const TOTAL_STEPS = 4

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [isOnboarding, setIsOnboarding] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    const completed = localStorage.getItem(STORAGE_KEY)
    if (!completed) {
      // Small delay to let the page render first
      const timer = setTimeout(() => setIsOnboarding(true), 800)
      return () => clearTimeout(timer)
    }
  }, [])

  const nextStep = useCallback(() => {
    if (currentStep < TOTAL_STEPS - 1) {
      setCurrentStep((s) => s + 1)
    } else {
      completeOnboarding()
    }
  }, [currentStep])

  const prevStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((s) => s - 1)
    }
  }, [currentStep])

  const finish = useCallback(() => {
    localStorage.setItem(STORAGE_KEY, "true")
    setIsOnboarding(false)
    setCurrentStep(0)
  }, [])

  const skipOnboarding = finish
  const completeOnboarding = finish

  return (
    <OnboardingContext.Provider
      value={{
        isOnboarding,
        currentStep,
        totalSteps: TOTAL_STEPS,
        nextStep,
        prevStep,
        skipOnboarding,
        completeOnboarding,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  )
}
