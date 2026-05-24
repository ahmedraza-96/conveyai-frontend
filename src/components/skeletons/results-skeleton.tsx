import { Skeleton } from "@/components/ui/skeleton"

export function ResultsSkeleton() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm shadow-sm border-b border-slate-200 dark:border-slate-700 px-4 md:px-6 py-4">
        <div className="flex items-center gap-4">
          <Skeleton className="h-9 w-9" />
          <Skeleton className="h-8 w-48" />
        </div>
      </div>
      <div className="flex-1 overflow-auto p-4 md:p-6 space-y-6">
        {/* Score header */}
        <div className="bg-white/80 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 p-8 text-center">
          <Skeleton className="h-16 w-24 mx-auto mb-4" />
          <Skeleton className="h-5 w-40 mx-auto mb-2" />
          <Skeleton className="h-4 w-64 mx-auto" />
        </div>
        {/* Chart */}
        <div className="bg-white/80 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
          <Skeleton className="h-6 w-32 mb-4" />
          <Skeleton className="h-[250px] w-full" />
        </div>
        {/* Transcript blocks */}
        <div className="bg-white/80 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
          <Skeleton className="h-6 w-28 mb-4" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="mb-3">
              <Skeleton className="h-4 w-full mb-1" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
