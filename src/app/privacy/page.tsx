import { MarketingShell } from "@/components/landing/marketing-shell"

const sections = [
  {
    title: "1. What we collect",
    body: "Your name, email, optional resume content, interview transcripts, recordings, and usage analytics. We collect this to deliver and improve the service.",
  },
  {
    title: "2. How we use it",
    body: "Your data powers your dashboard, your analyses, and your account. Aggregated, anonymized usage may inform product improvements.",
  },
  {
    title: "3. Storage & security",
    body: "Data is stored encrypted at rest. Access is restricted to authorized personnel and audited.",
  },
  {
    title: "4. Sharing",
    body: "We do not sell your data. We share only with the third-party services strictly required to operate (e.g. voice infrastructure, AI inference).",
  },
  {
    title: "5. Your rights",
    body: "You can export or delete your data by contacting us. We will respond within a reasonable window.",
  },
  {
    title: "6. Cookies",
    body: "We use only essential cookies for authentication and theme preferences. No third-party advertising trackers.",
  },
  {
    title: "7. Contact",
    body: "Reach us through the Contact page for any privacy questions or data requests.",
  },
]

export default function PrivacyPage() {
  return (
    <MarketingShell>
      <article className="max-w-3xl mx-auto px-6 pt-20 pb-24">
        <p className="text-overline text-indigo-600">Legal</p>
        <h1 className="mt-3 font-[family-name:var(--font-fraunces)] font-medium tracking-[-0.025em] text-5xl text-neutral-900 leading-[1.05]">
          Privacy Policy
        </h1>
        <p className="mt-4 text-overline text-neutral-400">
          Last updated &mdash; May 2026
        </p>
        <p className="mt-8 text-sm text-neutral-500 italic">
          Placeholder copy. Replace with your finalized privacy policy before
          launch.
        </p>

        <div className="mt-12 space-y-10">
          {sections.map((s) => (
            <section key={s.title}>
              <h2 className="font-[family-name:var(--font-fraunces)] font-medium text-2xl text-neutral-900">
                {s.title}
              </h2>
              <p className="mt-3 text-base text-neutral-700 leading-relaxed">
                {s.body}
              </p>
            </section>
          ))}
        </div>
      </article>
    </MarketingShell>
  )
}
