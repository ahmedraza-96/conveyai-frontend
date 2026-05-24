import { Skeleton } from "@/components/ui/skeleton"

export function PreparationSkeleton() {
  return (
    <div className="min-h-screen overflow-auto">
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-6 w-28 mb-2" />
        <Skeleton className="h-9 w-64 mb-2" />
        <Skeleton className="h-5 w-96 mb-8" />
        {/* Tips card */}
        <div className="bg-white/80 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 p-6 mb-8">
          <Skeleton className="h-6 w-48 mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        </div>
        {/* Search and filter */}
        <div className="flex gap-4 mb-6">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-40" />
        </div>
        {/* Q&A items */}
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full mb-3 rounded-lg" />
        ))}
      </div>
    </div>
  )
}
