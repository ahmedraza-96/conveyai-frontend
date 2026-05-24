"use client"

import Link from "next/link"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { LogOut, Settings } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { NAVIGATION, isNavGroup } from "@/lib/constants/navigation"
import { CollapsibleNavGroup } from "@/components/navigation/collapsible-nav-group"

interface SidebarDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentPath: string
  userName: string
  userEmail: string
  initials: string
  onSignOut: () => void
}

export function SidebarDrawer({
  open,
  onOpenChange,
  currentPath,
  userName,
  userEmail,
  initials,
  onSignOut,
}: SidebarDrawerProps) {
  const isActive = (href: string) =>
    currentPath === href || (href !== "/dashboard" && currentPath.startsWith(href))

  const handleNavClick = () => {
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent open={open}>
        {/* Logo */}
        <SheetHeader>
          <SheetTitle>
            <div className="flex items-center">
              <Image
                src="/convey-ai-logo.png"
                alt="Convey AI"
                width={957}
                height={229}
                priority
                className="h-10 w-auto"
              />
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-col h-[calc(100%-5rem)] overflow-y-auto">
          {/* Navigation Links */}
          <nav className="flex-1 px-4 py-4 space-y-1">
            {NAVIGATION.map((entry) =>
              isNavGroup(entry) ? (
                <CollapsibleNavGroup
                  key={entry.name}
                  group={entry}
                  isParentActive={isActive(entry.basePath)}
                  currentPath={currentPath}
                  onNavigate={handleNavClick}
                  variant="mobile"
                />
              ) : (
                <Link
                  key={entry.name}
                  href={entry.href}
                  onClick={handleNavClick}
                  className={cn(
                    "flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors text-sm",
                    isActive(entry.href)
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                      : "text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
                  )}
                >
                  <entry.icon className="w-5 h-5" />
                  <span className="font-medium flex-1">{entry.name}</span>
                  {entry.isNew && (
                    <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/40 dark:text-fuchsia-300 leading-none">
                      New
                    </span>
                  )}
                </Link>
              )
            )}
          </nav>

          {/* Bottom Section */}
          <div className="mt-auto border-t border-gray-200 dark:border-slate-700">
            {/* Settings */}
            <div className="px-4 pt-3">
              <Link
                href="/dashboard/settings"
                onClick={handleNavClick}
                className={cn(
                  "flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors text-sm",
                  isActive("/dashboard/settings")
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                    : "text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
                )}
              >
                <Settings className="w-5 h-5" />
                <span className="font-medium">Settings</span>
              </Link>
            </div>

            {/* User Info + Logout */}
            <div className="px-4 py-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-9 h-9 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center flex-shrink-0">
                  <span className="text-purple-600 dark:text-purple-300 font-semibold text-sm">
                    {initials}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold dark:text-white truncate">
                    {userName || "Loading..."}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-slate-400 truncate">
                    {userEmail || "Loading..."}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  onOpenChange(false)
                  onSignOut()
                }}
                className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
