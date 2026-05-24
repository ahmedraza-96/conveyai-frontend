import Link from "next/link"
import { MarketingShell } from "@/components/landing/marketing-shell"

const sections = [
  {
    id: "getting-started",
    title: "Getting started",
    body: [
      "Create an account at /signup. You'll receive an OTP — verify it once and you're in.",
      "On first login, the dashboard greets you with an empty state and a single call-to-action: run your first interview. Everything else unlocks once you have data to display.",
    ],
  },
  {
    id: "first-interview",
    title: "Running your first interview",
    body: [
      "Open Practice from the sidebar. You'll be asked for: a target role, an optional resume upload, and an optional job description.",
      "Click Start. Your browser will request mic access — grant it. The AI interviewer will ask questions out loud; you reply out loud. Speak naturally, take pauses, treat it like the real thing.",
      "End the call when you're done. The transcript and recording are pulled automatically and an analysis is queued. Most analyses finish within a couple of minutes.",
    ],
  },
  {
    id: "analytics",
    title: "Reading your analytics",
    body: [
      "The dashboard shows four headline numbers: total interviews, average score, practice time, and best score. These are leading indicators — they should trend up week over week.",
      "The Performance Trend chart plots your last sessions. A flat line means you're not changing what you do between sessions; a rising line means the practice is working.",
      "The Skill Breakdown radar covers clarity, relevance, depth, communication, and confidence. The smallest spoke is what to attack first.",
    ],
  },
  {
    id: "recording-review",
    title: "Reviewing your recordings",
    body: [
      "From the practice history page, click any past session to open its detail view. You'll see the transcript, the recording, and a per-question scorecard.",
      "Listen to your own answers at 1.25x. You'll hear filler words, rambles, and weak openers in a way you cannot while you're talking.",
    ],
  },
  {
    id: "faq",
    title: "Common questions",
    body: [
      "Q: Why is my analysis still pending? A: Some sessions hit retry-able errors. Wait a minute, refresh, or hit Retry analysis on the session detail page.",
      "Q: Can I delete a session? A: Not yet from the UI. Contact us if you need a session removed.",
      "Q: Does Convey AI store my recordings? A: Yes, encrypted at rest, only on your account. See Privacy for the full policy.",
    ],
  },
]

export default function ManualPage() {
  return (
    <MarketingShell>
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-10">
        <p className="text-overline text-indigo-600">User manual</p>
        <h1 className="mt-3 font-[family-name:var(--font-fraunces)] font-medium tracking-[-0.025em] text-5xl md:text-6xl text-neutral-900 leading-[1.05] max-w-3xl">
          How to actually use Convey AI.
        </h1>
        <p className="mt-6 max-w-2xl text-base text-neutral-600 leading-relaxed">
          A concise, no-fluff walkthrough. Skim the table of contents, jump to
          what you need, and come back when something breaks.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-6 pb-24 grid md:grid-cols-[240px_1fr] gap-12">
        <aside className="md:sticky md:top-24 self-start">
          <p className="text-overline mb-4">Contents</p>
          <ul className="space-y-2">
            {sections.map((s) => (
              <li key={s.id}>
                <Link
                  href={`#${s.id}`}
                  className="text-sm text-neutral-600 hover:text-indigo-600"
                >
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        <article className="space-y-16">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="font-[family-name:var(--font-fraunces)] font-medium tracking-[-0.02em] text-3xl md:text-4xl text-neutral-900">
                {s.title}
              </h2>
              <div className="mt-6 space-y-4">
                {s.body.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-base text-neutral-700 leading-relaxed"
                  >
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </article>
      </section>
    </MarketingShell>
  )
}
