"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Mic, Activity } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface RecentActivityProps {
  recentScores: Array<{ date: string; score: number }> | undefined
}

export function RecentActivity({ recentScores }: RecentActivityProps) {
  return (
    <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200 dark:border-slate-700">
      <CardHeader>
        <CardTitle className="text-slate-800 dark:text-white text-lg flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-500" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        {recentScores && recentScores.length > 0 ? (
          <div className="space-y-3">
            {recentScores.slice(0, 5).map((item, i) => (
              <div key={i} className="flex items-center gap-3 py-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center flex-shrink-0">
                  <Mic className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 dark:text-white">
                    Scored {item.score}%
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatDistanceToNow(new Date(item.date), { addSuffix: true })}
                  </p>
                </div>
                <div className={`text-sm font-bold ${
                  item.score >= 80 ? "text-green-600 dark:text-green-400" :
                  item.score >= 60 ? "text-blue-600 dark:text-blue-400" :
                  "text-amber-600 dark:text-amber-400"
                }`}>
                  {item.score}%
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-32 flex items-center justify-center">
            <div className="text-center">
              <Activity className="w-8 h-8 text-slate-400 dark:text-slate-500 mx-auto mb-2" />
              <p className="text-sm text-slate-500 dark:text-slate-400">No recent activity</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
