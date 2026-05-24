"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { cn } from "@/lib/utils"
import { ChevronDown } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import type { NavGroup } from "@/lib/constants/navigation"

interface CollapsibleNavGroupProps {
  group: NavGroup
  isParentActive: boolean
  currentPath: string
  onNavigate?: () => void
  variant?: "desktop" | "mobile"
}

export function CollapsibleNavGroup({
  group,
  isParentActive,
  currentPath,
  onNavigate,
  variant = "desktop",
}: CollapsibleNavGroupProps) {
  const searchParams = useSearchParams()
  const [isOpen, setIsOpen] = useState(isParentActive)

  useEffect(() => {
    if (isParentActive) setIsOpen(true)
  }, [isParentActive])

  const isDesktop = variant === "desktop"
  const fullPath = searchParams.toString()
    ? `${currentPath}?${searchParams.toString()}`
    : currentPath

  return (
    <div>
      {/* Parent toggle button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className={cn(
          "flex items-center w-full rounded-lg transition-colors",
          isDesktop ? "space-x-3 px-4 py-3" : "space-x-3 px-3 py-2.5 text-sm",
          isParentActive && !isOpen
            ? "bg-blue-50 text-blue-700 dark:bg-indigo-950/40 dark:text-indigo-300"
            : isParentActive && isOpen
              ? "bg-gray-50 dark:bg-slate-800/50 text-gray-900 dark:text-white"
              : "text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
        )}
      >
        <group.icon className="w-5 h-5" />
        <span className="font-medium flex-1 text-left">{group.name}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-4 h-4 opacity-60" />
        </motion.div>
      </button>

      {/* Children */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className={cn("mt-1 space-y-1", isDesktop ? "pl-4" : "pl-3")}>
              {group.children.map((child) =>
                child.comingSoon ? (
                  <span
                    key={child.name}
                    aria-disabled="true"
                    className={cn(
                      "flex items-center rounded-lg opacity-40 cursor-not-allowed",
                      isDesktop
                        ? "space-x-3 px-4 py-2.5 pl-7"
                        : "space-x-3 px-3 py-2 pl-6 text-sm"
                    )}
                  >
                    <child.icon className="w-4 h-4 text-gray-400 dark:text-slate-500" />
                    <span className="font-medium text-gray-500 dark:text-slate-500 flex-1 text-left">
                      {child.name}
                    </span>
                    <span className="text-[10px] bg-gray-200 dark:bg-slate-700 text-gray-500 dark:text-slate-400 px-1.5 py-0.5 rounded-full font-medium">
                      Soon
                    </span>
                  </span>
                ) : (
                  <Link
                    key={child.name}
                    href={child.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center rounded-lg transition-colors",
                      isDesktop
                        ? "space-x-3 px-4 py-2.5 pl-7"
                        : "space-x-3 px-3 py-2 pl-6 text-sm",
                      fullPath === child.href
                        ? "bg-blue-50 text-blue-700 dark:bg-indigo-950/40 dark:text-indigo-300 font-semibold"
                        : "text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800"
                    )}
                  >
                    <child.icon
                      className={cn("w-4 h-4", child.textClass || "text-gray-500")}
                    />
                    <span className="font-medium">{child.name}</span>
                  </Link>
                )
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
