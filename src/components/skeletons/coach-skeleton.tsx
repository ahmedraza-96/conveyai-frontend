import { Skeleton } from "@/components/ui/skeleton"

export function CoachSkeleton() {
  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="hidden md:flex w-72 flex-col bg-white/80 dark:bg-slate-800/80 border-r border-slate-200 dark:border-slate-700 p-4">
        <Skeleton className="h-10 w-full mb-4" />
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      </div>
      {/* Chat area */}
      <div className="flex-1 flex flex-col">
        <div className="border-b border-slate-200 dark:border-slate-700 px-6 py-4">
          <Skeleton className="h-6 w-32" />
        </div>
        <div className="flex-1 p-6 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}>
              <Skeleton className={`h-16 rounded-2xl ${i % 2 === 0 ? "w-3/4" : "w-1/2"}`} />
            </div>
          ))}
        </div>
        <div className="border-t border-slate-200 dark:border-slate-700 p-4">
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  )
}
