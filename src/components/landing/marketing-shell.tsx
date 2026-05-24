import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"

const navLinks = [
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/manual", label: "Manual" },
]

const footerProduct = [
  { href: "/#features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/manual", label: "Manual" },
]

const footerCompany = [
  { href: "/contact", label: "Contact" },
]

const footerLegal = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
]

export function MarketingNav() {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center leading-none">
          <Image
            src="/convey-ai-logo.png"
            alt="Convey AI"
            width={957}
            height={229}
            priority
            className="h-10 w-auto"
          />
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/login">
            <Button
              variant="ghost"
              size="sm"
              className="text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100"
            >
              Login
            </Button>
          </Link>
          <Link href="/signup">
            <Button
              size="sm"
              className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
            >
              Get Started
            </Button>
          </Link>
        </div>
      </div>
    </header>
  )
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center mb-4 leading-none">
              <Image
                src="/convey-ai-logo.png"
                alt="Convey AI"
                width={957}
                height={229}
                className="h-8 w-auto"
              />
            </Link>
            <p className="text-sm text-neutral-500 leading-relaxed max-w-xs">
              The interview coach candidates actually trust.
            </p>
          </div>

          <FooterColumn title="Product" links={footerProduct} />
          <FooterColumn title="Company" links={footerCompany} />
          <FooterColumn title="Legal" links={footerLegal} />
        </div>

        <div className="border-t border-neutral-200 pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <p className="text-xs text-neutral-500">
            &copy; 2026 Convey AI. All rights reserved.
          </p>
          <p className="text-overline">Made for interview prep.</p>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({
  title,
  links,
}: {
  title: string
  links: { href: string; label: string }[]
}) {
  return (
    <div>
      <h4 className="text-overline mb-4">{title}</h4>
      <ul className="space-y-3">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="text-sm text-neutral-600 hover:text-indigo-600 transition-colors"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function MarketingShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 flex flex-col">
      <MarketingNav />
      <main className="flex-1">{children}</main>
      <MarketingFooter />
    </div>
  )
}
