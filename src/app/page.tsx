"use client"

import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import {
  ArrowRight,
  LayoutDashboard,
  LineChart,
  BookOpen,
  Mic,
  ClipboardCheck,
  Video,
  Check,
} from "lucide-react"
import { MarketingNav, MarketingFooter } from "@/components/landing/marketing-shell"
import { HeroGradientMesh } from "@/components/landing/hero-gradient-mesh"

const features = [
  {
    icon: LayoutDashboard,
    title: "Personalized dashboard",
    description:
      "Every metric that matters — score trend, skill radar, time invested — in one calm view.",
  },
  {
    icon: LineChart,
    title: "Performance analytics",
    description:
      "Honest, granular feedback per session: clarity, depth, relevance, communication, confidence.",
  },
  {
    icon: BookOpen,
    title: "Pre-interview prep",
    description:
      "Topic-wise question banks with credible sources, so you walk in already half-prepared.",
  },
  {
    icon: Mic,
    title: "AI mock interviews",
    description:
      "Real-time voice interviews that adapt to your role, your resume, and the job description.",
  },
  {
    icon: ClipboardCheck,
    title: "Post-session analysis",
    description:
      "Per-question grading, transcript highlights, and concrete next steps — never vague advice.",
  },
  {
    icon: Video,
    title: "Recording & review",
    description:
      "Replay every answer. Hear the 'um's, catch the rambles, fix what costs you offers.",
  },
]

const steps = [
  {
    number: "01",
    title: "Tell us who you are",
    description:
      "Upload your resume, paste a job description, or pick a topic. Setup takes under a minute.",
  },
  {
    number: "02",
    title: "Practice out loud",
    description:
      "Run a real-time voice interview tailored to your context. We listen, you talk, no scripts.",
  },
  {
    number: "03",
    title: "Read the verdict",
    description:
      "Get a per-skill scorecard, transcript notes, and a focused list of what to work on next.",
  },
]

const stats = [
  { number: "47", label: "Interviews run" },
  { number: "92%", label: "Avg improvement" },
  { number: "4.9", label: "User rating" },
  { number: "15K+", label: "Sessions completed" },
]

const trustedBy = ["FAST", "NUST", "LUMS", "IBA", "GIK"]

const planFree = {
  name: "Starter",
  price: "$0",
  cadence: "forever",
  description: "Run mock interviews and see your scorecards. No credit card.",
  features: [
    "5 voice interviews / month",
    "Per-session analytics",
    "Resume-based questions",
    "Basic transcript review",
  ],
  cta: { label: "Get started free", href: "/signup" },
  recommended: false,
}

const planPro = {
  name: "Pro",
  price: "$19",
  cadence: "/ month",
  description: "Unlimited prep with deeper analysis and recording playback.",
  features: [
    "Unlimited voice interviews",
    "Skill radar & trend analytics",
    "Personalized JD interviews",
    "Recording playback & exports",
    "Priority interview coach",
  ],
  cta: { label: "Start Pro trial", href: "/signup" },
  recommended: true,
}

export default function Home() {
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 flex flex-col">
      <MarketingNav />

      <main className="flex-1">
        {/* HERO */}
        <section className="relative isolate overflow-hidden">
          <div
            aria-hidden
            className="absolute inset-0 -z-20"
            style={{
              backgroundImage: "url(/hero-bg.png)",
              backgroundSize: "cover",
              backgroundPosition: "top center",
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-white/60"
          />
          <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-32 md:pt-28 md:pb-40 text-center">
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05 }}
              className="font-[family-name:var(--font-fraunces)] font-medium tracking-[-0.025em] leading-[1.02] text-[44px] md:text-[80px]"
            >
              <span className="block text-neutral-900">Practice. Improve.</span>
              <span className="block text-indigo-600">Get hired.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="mt-8 max-w-2xl mx-auto text-base md:text-lg text-neutral-600 leading-relaxed"
            >
              Realistic voice-based mock interviews with honest feedback
              &mdash; so you know exactly what to work on next.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3"
            >
              <Link href="/signup">
                <Button
                  size="lg"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 h-12 shadow-[0_1px_2px_rgba(79,70,229,0.2),0_8px_24px_rgba(79,70,229,0.25)] group"
                >
                  Get started free
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-0.5 transition-transform" />
                </Button>
              </Link>
              <Link href="/#features">
                <Button
                  size="lg"
                  variant="ghost"
                  className="text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 px-6 h-12"
                >
                  See how it works
                </Button>
              </Link>
            </motion.div>

            {/* Hero product card */}
            <motion.div
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-32 md:mt-56 mx-auto max-w-5xl"
              style={{ perspective: "1200px" }}
            >
              <div
                className="relative rounded-2xl border border-neutral-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04),0_24px_60px_-20px_rgba(79,70,229,0.25)] overflow-hidden"
                style={{ transform: "rotateX(2deg)" }}
              >
                <div className="absolute -inset-px bg-gradient-to-b from-white/0 to-indigo-50/40 pointer-events-none" />
                <Image
                  src="/hero-dashboard.png"
                  alt="Convey AI dashboard preview"
                  width={1920}
                  height={1200}
                  priority
                  className="block w-full h-auto"
                />
              </div>
            </motion.div>
          </div>
        </section>

        {/* TRUST STRIP */}
        <section className="border-y border-neutral-200 bg-white">
          <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <p className="text-overline">Trusted by candidates from</p>
            <div className="flex items-center gap-8 md:gap-12 flex-wrap justify-center">
              {trustedBy.map((name) => (
                <span
                  key={name}
                  className="text-sm font-semibold tracking-[0.2em] text-neutral-400"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* STATS */}
        <section className="bg-neutral-50">
          <div className="max-w-7xl mx-auto px-6 py-20">
            <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-neutral-200 border-y border-neutral-200">
              {stats.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  className="px-4 md:px-8 py-10 text-center"
                >
                  <div className="text-stat text-neutral-900">{s.number}</div>
                  <div className="text-overline mt-3">{s.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="bg-white border-t border-neutral-200">
          <div className="max-w-7xl mx-auto px-6 py-24">
            <div className="max-w-2xl mb-16">
              <p className="text-overline text-indigo-600">What you get</p>
              <h2 className="mt-3 font-[family-name:var(--font-fraunces)] font-medium tracking-[-0.02em] text-4xl md:text-5xl text-neutral-900 leading-[1.1]">
                Built for serious prep, not for show.
              </h2>
              <p className="mt-5 text-base text-neutral-600 leading-relaxed">
                Six tools that work together. Each one earns its place — no demo
                features, no charts that don&rsquo;t help you decide what to
                practice next.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-neutral-200 border border-neutral-200 rounded-2xl overflow-hidden">
              {features.map((f) => {
                const Icon = f.icon
                return (
                  <div
                    key={f.title}
                    className="bg-white p-8 hover:bg-neutral-50/60 transition-colors"
                  >
                    <Icon className="w-5 h-5 text-indigo-600" />
                    <h3 className="mt-6 font-[family-name:var(--font-fraunces)] font-medium text-xl text-neutral-900">
                      {f.title}
                    </h3>
                    <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                      {f.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="bg-neutral-50 border-t border-neutral-200">
          <div className="max-w-7xl mx-auto px-6 py-24">
            <div className="max-w-2xl mb-16">
              <p className="text-overline text-indigo-600">The flow</p>
              <h2 className="mt-3 font-[family-name:var(--font-fraunces)] font-medium tracking-[-0.02em] text-4xl md:text-5xl text-neutral-900 leading-[1.1]">
                Three steps to interview-ready.
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-px bg-neutral-200 border border-neutral-200 rounded-2xl overflow-hidden">
              {steps.map((s) => (
                <div key={s.number} className="bg-white p-10">
                  <div className="font-[family-name:var(--font-fraunces)] text-7xl text-neutral-200 leading-none">
                    {s.number}
                  </div>
                  <h3 className="mt-8 font-[family-name:var(--font-fraunces)] font-medium text-xl text-neutral-900">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                    {s.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PRICING TEASER */}
        <section className="bg-white border-t border-neutral-200">
          <div className="max-w-5xl mx-auto px-6 py-24">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <p className="text-overline text-indigo-600">Pricing</p>
              <h2 className="mt-3 font-[family-name:var(--font-fraunces)] font-medium tracking-[-0.02em] text-4xl md:text-5xl text-neutral-900 leading-[1.1]">
                Start free. Upgrade when you&rsquo;re ready.
              </h2>
              <p className="mt-5 text-base text-neutral-600">
                No credit card to begin. Cancel anytime.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <PricingCard plan={planFree} />
              <PricingCard plan={planPro} />
            </div>

            <div className="mt-10 text-center">
              <Link
                href="/pricing"
                className="text-sm text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
              >
                See full plan comparison
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="bg-neutral-50 border-t border-neutral-200">
          <div className="max-w-5xl mx-auto px-6 py-24">
            <div className="rounded-2xl border border-neutral-200 bg-white px-8 md:px-16 py-16 text-center shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)]">
              <h2 className="font-[family-name:var(--font-fraunces)] font-medium tracking-[-0.02em] text-4xl md:text-5xl text-neutral-900 leading-[1.1] max-w-2xl mx-auto">
                Stop dreading interviews. Start answering them.
              </h2>
              <p className="mt-5 text-base text-neutral-600 max-w-xl mx-auto">
                One free interview is all it takes to see what you&rsquo;ve been
                missing.
              </p>
              <div className="mt-10">
                <Link href="/signup">
                  <Button
                    size="lg"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 h-12 shadow-[0_1px_2px_rgba(79,70,229,0.2),0_8px_24px_rgba(79,70,229,0.25)]"
                  >
                    Run your first interview
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  )
}

function PricingCard({
  plan,
}: {
  plan: typeof planFree
}) {
  return (
    <div
      className={`relative rounded-2xl border bg-white p-8 ${
        plan.recommended
          ? "border-indigo-200 shadow-[0_1px_3px_rgba(79,70,229,0.08),0_16px_40px_-12px_rgba(79,70,229,0.18)]"
          : "border-neutral-200"
      }`}
    >
      {plan.recommended && (
        <span className="absolute -top-2.5 left-8 px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-mono uppercase tracking-[0.18em]">
          Recommended
        </span>
      )}
      <h3 className="font-[family-name:var(--font-fraunces)] font-medium text-2xl text-neutral-900">
        {plan.name}
      </h3>
      <p className="mt-2 text-sm text-neutral-600">{plan.description}</p>
      <div className="mt-6 flex items-baseline gap-1">
        <span className="font-[family-name:var(--font-fraunces)] text-5xl font-medium text-neutral-900">
          {plan.price}
        </span>
        <span className="text-sm text-neutral-500">{plan.cadence}</span>
      </div>
      <ul className="mt-8 space-y-3">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-3 text-sm text-neutral-700">
            <Check className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <Link href={plan.cta.href} className="block mt-10">
        <Button
          className={`w-full h-11 ${
            plan.recommended
              ? "bg-indigo-600 hover:bg-indigo-700 text-white"
              : "bg-neutral-900 hover:bg-neutral-800 text-white"
          }`}
        >
          {plan.cta.label}
        </Button>
      </Link>
    </div>
  )
}
