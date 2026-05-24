import { Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MarketingShell } from "@/components/landing/marketing-shell"

export default function ContactPage() {
  return (
    <MarketingShell>
      <section className="max-w-3xl mx-auto px-6 pt-20 pb-24">
        <p className="text-overline text-indigo-600">Contact</p>
        <h1 className="mt-3 font-[family-name:var(--font-fraunces)] font-medium tracking-[-0.025em] text-5xl text-neutral-900 leading-[1.05]">
          Get in touch.
        </h1>
        <p className="mt-6 text-base text-neutral-600 max-w-xl leading-relaxed">
          We read everything. Use the form below, or email us directly &mdash;
          we&rsquo;re a small team and we reply.
        </p>

        <a
          href="mailto:hello@convey.ai"
          className="mt-8 inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700"
        >
          <Mail className="w-4 h-4" />
          hello@convey.ai
        </a>

        <form className="mt-14 space-y-6 rounded-2xl border border-neutral-200 bg-white p-8 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <p className="text-sm text-neutral-500 italic">
            This form isn&rsquo;t wired up yet &mdash; please email us in the
            meantime.
          </p>
          <div>
            <label
              htmlFor="contact-name"
              className="text-overline block mb-2"
            >
              Your name
            </label>
            <input
              id="contact-name"
              type="text"
              disabled
              placeholder="Jane Candidate"
              className="w-full h-11 px-4 rounded-lg border border-neutral-200 bg-neutral-50 text-sm placeholder:text-neutral-400"
            />
          </div>
          <div>
            <label
              htmlFor="contact-email"
              className="text-overline block mb-2"
            >
              Email
            </label>
            <input
              id="contact-email"
              type="email"
              disabled
              placeholder="jane@example.com"
              className="w-full h-11 px-4 rounded-lg border border-neutral-200 bg-neutral-50 text-sm placeholder:text-neutral-400"
            />
          </div>
          <div>
            <label
              htmlFor="contact-message"
              className="text-overline block mb-2"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              disabled
              placeholder="Tell us what's on your mind."
              className="w-full px-4 py-3 rounded-lg border border-neutral-200 bg-neutral-50 text-sm placeholder:text-neutral-400 resize-none"
            />
          </div>
          <Button
            disabled
            className="bg-indigo-600 text-white opacity-60 cursor-not-allowed"
          >
            Send message
          </Button>
        </form>
      </section>
    </MarketingShell>
  )
}
