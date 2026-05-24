"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { LogOut, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { logout, getUserInfo } from "@/lib/api"
import { TopHeader } from "@/components/navigation/top-header"
import { SidebarDrawer } from "@/components/navigation/sidebar-drawer"
import { NAVIGATION, isNavGroup } from "@/lib/constants/navigation"
import { CollapsibleNavGroup } from "@/components/navigation/collapsible-nav-group"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [userName, setUserName] = useState<string>("")
  const [userEmail, setUserEmail] = useState<string>("")
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [sidebarWidth, setSidebarWidth] = useState(288) // 288px = w-72
  const [isDragging, setIsDragging] = useState(false)
  const dragRef = useRef<{ startX: number; startWidth: number } | null>(null)

  const COLLAPSED_WIDTH = 72
  const SNAP_THRESHOLD = 140 // below this width, snap to collapsed

  const sidebarCollapsed = sidebarWidth <= COLLAPSED_WIDTH

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    dragRef.current = { startX: e.clientX, startWidth: sidebarWidth }
    setIsDragging(true)
  }, [sidebarWidth])

  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (e: MouseEvent) => {
      if (!dragRef.current) return
      const diff = e.clientX - dragRef.current.startX
      const newWidth = Math.max(COLLAPSED_WIDTH, dragRef.current.startWidth + diff)
      setSidebarWidth(newWidth)
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      dragRef.current = null
      // Snap to collapsed if below threshold, otherwise keep current width
      setSidebarWidth((w) => (w < SNAP_THRESHOLD ? COLLAPSED_WIDTH : w))
    }

    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("mouseup", handleMouseUp)
    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isDragging])

  const handleSignOut = () => {
    logout()
    router.push("/login")
  }

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("authToken")
        if (!token) {
          router.push("/login")
          return
        }
        const res = await getUserInfo()
        if (res.success && res.data) {
          setUserName(res.data.name || "")
          setUserEmail(res.data.email || "")
        } else {
          router.push("/login")
        }
      } catch {
        router.push("/login")
      }
    }
    fetchUser()
  }, [router])

  const initials = userName
    ? userName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "U"

  const isActive = (href: string) =>
    pathname === href || (href !== "/dashboard" && pathname.startsWith(href))

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:flex fixed top-0 left-0 z-50 h-full bg-white dark:bg-slate-900 flex-col select-none"
        style={{
          width: sidebarWidth,
          transition: isDragging ? "none" : "width 0.3s ease",
        }}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Logo */}
          <div className="flex items-center justify-center px-4 py-2 border-b border-gray-200 dark:border-slate-700 min-h-[80px]">
            {!sidebarCollapsed && (
              <Image
                src="/convey-ai-logo.png"
                alt="Convey AI"
                width={957}
                height={229}
                priority
                className="h-12 w-auto"
              />
            )}
          </div>

          {/* Drag handle on right edge */}
          <div
            onMouseDown={handleMouseDown}
            className="absolute top-0 -right-2 w-5 h-full cursor-col-resize z-10 group"
          >
            <div className={cn(
              "absolute top-0 left-2 w-[1px] h-full transition-colors",
              isDragging ? "bg-gray-300 dark:bg-slate-600" : "bg-gray-200 dark:bg-slate-700 group-hover:bg-gray-300 dark:group-hover:bg-slate-600"
            )} />
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-2 space-y-2 overflow-y-auto">
            {NAVIGATION.map((entry) =>
              isNavGroup(entry) ? (
                sidebarCollapsed ? (
                  <Link
                    key={entry.name}
                    href={entry.children[0]?.href || entry.basePath}
                    className={cn(
                      "flex items-center justify-center p-3 rounded-lg transition-colors",
                      isActive(entry.basePath)
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                        : "text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
                    )}
                    title={entry.name}
                  >
                    <entry.icon className="w-5 h-5" />
                  </Link>
                ) : (
                  <CollapsibleNavGroup
                    key={entry.name}
                    group={entry}
                    isParentActive={isActive(entry.basePath)}
                    currentPath={pathname}
                    variant="desktop"
                  />
                )
              ) : (
                <Link
                  key={entry.name}
                  href={entry.href}
                  className={cn(
                    "flex items-center rounded-lg transition-colors",
                    sidebarCollapsed
                      ? "justify-center p-3"
                      : "space-x-3 px-4 py-3",
                    isActive(entry.href)
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                      : "text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
                  )}
                  title={sidebarCollapsed ? entry.name : undefined}
                >
                  <entry.icon className="w-5 h-5 flex-shrink-0" />
                  {!sidebarCollapsed && (
                    <>
                      <span className="font-medium flex-1">{entry.name}</span>
                      {entry.isNew && (
                        <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/40 dark:text-fuchsia-300 leading-none">
                          New
                        </span>
                      )}
                    </>
                  )}
                </Link>
              )
            )}
          </nav>

          {/* Settings */}
          <div className="px-2 pb-2">
            <Link
              href="/dashboard/settings"
              className={cn(
                "flex items-center rounded-lg transition-colors",
                sidebarCollapsed
                  ? "justify-center p-3"
                  : "space-x-3 px-4 py-3",
                isActive("/dashboard/settings")
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                  : "text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
              )}
              title={sidebarCollapsed ? "Settings" : undefined}
            >
              <Settings className="w-5 h-5 flex-shrink-0" />
              {!sidebarCollapsed && <span className="font-medium">Settings</span>}
            </Link>
          </div>

          {/* User section */}
          <div className="p-2 border-t border-gray-200 dark:border-slate-700">
            {sidebarCollapsed ? (
              <div className="flex flex-col items-center space-y-2 py-2">
                <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
                  <span className="text-purple-600 dark:text-purple-300 font-semibold">{initials}</span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center space-x-3 mb-4 px-4 pt-2">
                  <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center flex-shrink-0">
                    <span className="text-purple-600 dark:text-purple-300 font-semibold">{initials}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold dark:text-white truncate">
                      {userName || "Loading user"}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 truncate">
                      {userEmail || "Loading email"}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="w-full justify-start dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  size="sm"
                  onClick={handleSignOut}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer (portal-based, position doesn't matter) */}
      <SidebarDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        currentPath={pathname}
        userName={userName}
        userEmail={userEmail}
        initials={initials}
        onSignOut={handleSignOut}
      />

      {/* Drag overlay to prevent iframe/selection interference while dragging */}
      {isDragging && <div className="fixed inset-0 z-40 cursor-col-resize" />}

      {/* Main content */}
      <div
        className="flex-1 flex flex-col overflow-hidden max-lg:!ml-0"
        style={{
          marginLeft: sidebarWidth,
          transition: isDragging ? "none" : "margin-left 0.3s ease",
        }}
      >
        {/* Mobile Header (inside flex-col so it stacks above content) */}
        <TopHeader
          onMenuOpen={() => setDrawerOpen(true)}
          userName={userName}
          initials={initials}
          onSignOut={handleSignOut}
        />
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </div>
    </div>
  )
}
