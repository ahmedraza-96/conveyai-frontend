import Link from "next/link"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MarketingShell } from "@/components/landing/marketing-shell"

const plans = [
  {
    name: "Starter",
    price: "$0",
    cadence: "forever",
    description: "Run mock interviews and see your scorecards. No credit card.",
    features: [
      "5 voice interviews / month",
      "Per-session analytics",
      "Resume-based questions",
      "Basic transcript review",
      "Email support",
    ],
    cta: { label: "Get started free", href: "/signup" },
    recommended: false,
  },
  {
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
      "Priority email support",
    ],
    cta: { label: "Start Pro trial", href: "/signup" },
    recommended: true,
  },
]

const faqs = [
  {
    q: "Do I need a credit card to start?",
    a: "No. The Starter plan is free forever and requires only an email to begin running interviews.",
  },
  {
    q: "When does Stripe checkout go live?",
    a: "Pro plans are managed manually for now. Payment integration is on the way — drop us a note via the contact page if you want early access.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. There are no long-term contracts. Cancel from your settings and your plan reverts to Starter at the next renewal.",
  },
]

export default function PricingPage() {
  return (
    <MarketingShell>
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-12 text-center">
        <p className="text-overline text-indigo-600">Pricing</p>
        <h1 className="mt-3 font-[family-name:var(--font-fraunces)] font-medium tracking-[-0.025em] text-5xl md:text-6xl text-neutral-900 leading-[1.05]">
          Simple pricing. Real prep.
        </h1>
        <p className="mt-6 max-w-xl mx-auto text-base text-neutral-600">
          Pay only for what you actually need. No seat math, no enterprise
          gating.
        </p>
        <p className="mt-4 text-overline text-neutral-400">
          Stripe checkout coming soon
        </p>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-2 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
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
              <h2 className="font-[family-name:var(--font-fraunces)] font-medium text-2xl text-neutral-900">
                {plan.name}
              </h2>
              <p className="mt-2 text-sm text-neutral-600">{plan.description}</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="font-[family-name:var(--font-fraunces)] text-5xl font-medium text-neutral-900">
                  {plan.price}
                </span>
                <span className="text-sm text-neutral-500">{plan.cadence}</span>
              </div>
              <ul className="mt-8 space-y-3">
                {plan.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-3 text-sm text-neutral-700"
                  >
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
          ))}
        </div>
      </section>

      <section className="border-t border-neutral-200 bg-white">
        <div className="max-w-3xl mx-auto px-6 py-20">
          <h2 className="font-[family-name:var(--font-fraunces)] font-medium tracking-[-0.02em] text-3xl md:text-4xl text-neutral-900">
            Frequently asked
          </h2>
          <div className="mt-10 divide-y divide-neutral-200 border-y border-neutral-200">
            {faqs.map((f) => (
              <div key={f.q} className="py-6">
                <h3 className="text-base font-semibold text-neutral-900">
                  {f.q}
                </h3>
                <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                  {f.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MarketingShell>
  )
}
