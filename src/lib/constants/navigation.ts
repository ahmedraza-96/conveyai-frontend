import type { LucideIcon } from "lucide-react"
import {
  LayoutDashboard,
  Bot,
  Scale,
} from "lucide-react"
import { INTERVIEW_TYPES } from "./interview-types"

export type NavItem = {
  type: "item"
  name: string
  href: string
  icon: LucideIcon
  isNew?: boolean
}

export type NavChild = {
  name: string
  href: string
  icon: LucideIcon
  textClass?: string
  comingSoon?: boolean
}

export type NavGroup = {
  type: "group"
  name: string
  icon: LucideIcon
  basePath: string
  children: NavChild[]
}

export type NavigationEntry = NavItem | NavGroup

export function isNavGroup(entry: NavigationEntry): entry is NavGroup {
  return entry.type === "group"
}

export const NAVIGATION: NavigationEntry[] = [
  { type: "item", name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  // { type: "item", name: "Interview Q&A", href: "/dashboard/preparation", icon: BookOpen },
  ...INTERVIEW_TYPES.map((t) => ({
    type: "item" as const,
    name: `${t.name} Interview`,
    href: `/dashboard/practice?type=${t.id}`,
    icon: t.icon,
    ...(t.id === "avatar" ? { isNew: true } : {}),
  })),
  { type: "item", name: "Interview Coach", href: "/dashboard/coach", icon: Bot },
  { type: "item", name: "Grading Scheme", href: "/dashboard/grading-scheme", icon: Scale },
]
