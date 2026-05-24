import { Skeleton } from "@/components/ui/skeleton"

export function ResumeAnalysisSkeleton() {
  return (
    <div className="min-h-screen overflow-auto">
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-9 w-48 mb-2" />
        <Skeleton className="h-5 w-80 mb-8" />
        {/* Form */}
        <div className="bg-white/80 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 p-6 mb-8">
          <Skeleton className="h-4 w-32 mb-2" />
          <Skeleton className="h-24 w-full mb-4" />
          <Skeleton className="h-10 w-32" />
        </div>
        {/* History */}
        <Skeleton className="h-7 w-40 mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white/80 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
              <Skeleton className="h-12 w-12 rounded-full mx-auto mb-3" />
              <Skeleton className="h-4 w-3/4 mx-auto mb-2" />
              <Skeleton className="h-3 w-1/2 mx-auto" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
