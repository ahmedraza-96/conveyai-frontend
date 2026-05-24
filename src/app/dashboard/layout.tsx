import { Suspense } from "react"
import DashboardLayout from "@/components/dashboard-layout"
import { OnboardingProvider } from "@/components/onboarding/onboarding-provider"
import { OnboardingOverlay } from "@/components/onboarding/onboarding-overlay"

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <OnboardingProvider>
      <Suspense>
        <DashboardLayout>{children}</DashboardLayout>
      </Suspense>
      <OnboardingOverlay />
    </OnboardingProvider>
  )
}
