import { Skeleton } from "@/components/ui/skeleton"

export function SettingsSkeleton() {
  return (
    <div className="min-h-screen overflow-auto">
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-9 w-32 mb-2" />
        <Skeleton className="h-5 w-64 mb-8" />
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Tab sidebar */}
          <div className="w-full lg:w-64 flex-shrink-0">
            <div className="bg-white/80 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 p-4 space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full rounded-lg" />
              ))}
            </div>
          </div>
          {/* Content */}
          <div className="flex-1">
            <div className="bg-white/80 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 p-8">
              <Skeleton className="h-7 w-48 mb-2" />
              <Skeleton className="h-4 w-72 mb-8" />
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="mb-6">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ))}
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
