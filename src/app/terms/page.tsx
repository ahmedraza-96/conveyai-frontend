import { MarketingShell } from "@/components/landing/marketing-shell"

const sections = [
  {
    title: "1. Acceptance of terms",
    body: "By creating an account or using Convey AI, you agree to these terms. If you do not agree, do not use the service.",
  },
  {
    title: "2. Use of the service",
    body: "You agree to use Convey AI only for lawful interview preparation purposes. You may not attempt to disrupt, reverse engineer, or scrape the service.",
  },
  {
    title: "3. Account responsibility",
    body: "You are responsible for keeping your credentials secure and for all activity on your account. Notify us immediately of any unauthorized access.",
  },
  {
    title: "4. Intellectual property",
    body: "Interview prompts, analytics output, and Convey AI's brand assets remain the property of Convey AI. Your uploaded resume and recordings remain yours.",
  },
  {
    title: "5. Privacy",
    body: "Your privacy is governed by our Privacy Policy. By using the service you consent to the data practices described there.",
  },
  {
    title: "6. Limitation of liability",
    body: "Convey AI is provided as-is. We do not guarantee interview outcomes, employment, or specific feedback accuracy. Our liability is limited to the amount you have paid us in the prior 12 months.",
  },
  {
    title: "7. Changes",
    body: "We may update these terms. Material changes will be communicated by email and a notice on the site. Continued use after changes constitutes acceptance.",
  },
  {
    title: "8. Contact",
    body: "Questions about these terms can be sent through the Contact page.",
  },
]

export default function TermsPage() {
  return (
    <MarketingShell>
      <article className="max-w-3xl mx-auto px-6 pt-20 pb-24">
        <p className="text-overline text-indigo-600">Legal</p>
        <h1 className="mt-3 font-[family-name:var(--font-fraunces)] font-medium tracking-[-0.025em] text-5xl text-neutral-900 leading-[1.05]">
          Terms of Service
        </h1>
        <p className="mt-4 text-overline text-neutral-400">
          Last updated &mdash; May 2026
        </p>
        <p className="mt-8 text-sm text-neutral-500 italic">
          Placeholder copy. Replace with your finalized legal terms before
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
