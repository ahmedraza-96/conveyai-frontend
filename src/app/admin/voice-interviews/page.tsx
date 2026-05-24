"use client"

import { useEffect, useState } from "react"
import { getAdminVoiceInterviews } from "@/lib/api"
import type { AdminInterview } from "@/types/api"

const LIMIT = 20

function statusBadge(status: string) {
  const colors: Record<string, string> = {
    completed: "bg-green-100 text-green-700",
    failed: "bg-red-100 text-red-700",
    in_progress: "bg-blue-100 text-blue-700",
    cancelled: "bg-slate-100 text-slate-600",
    created: "bg-yellow-100 text-yellow-700",
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors[status] ?? "bg-slate-100 text-slate-600"}`}>
      {status.replace("_", " ")}
    </span>
  )
}

function analysisBadge(status: string) {
  const colors: Record<string, string> = {
    completed: "bg-green-100 text-green-700",
    failed: "bg-red-100 text-red-700",
    pending: "bg-yellow-100 text-yellow-700",
    none: "bg-slate-100 text-slate-400",
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors[status] ?? "bg-slate-100 text-slate-600"}`}>
      {status}
    </span>
  )
}

export default function AdminVoiceInterviewsPage() {
  const [interviews, setInterviews] = useState<AdminInterview[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    getAdminVoiceInterviews(page, LIMIT)
      .then((res) => {
        if (res.data) {
          setInterviews(res.data.interviews)
          setTotal(res.data.total)
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [page])

  const totalPages = Math.ceil(total / LIMIT)

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Voice Interviews <span className="text-slate-400 text-lg font-normal">({total})</span></h1>

      {error && <div className="mb-4 text-red-500">{error}</div>}

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">User</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Mode</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Analysis</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Score</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Duration</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={8} className="px-6 py-8 text-center text-slate-400">Loading...</td></tr>
              ) : interviews.length === 0 ? (
                <tr><td colSpan={8} className="px-6 py-8 text-center text-slate-400">No interviews found</td></tr>
              ) : interviews.map((iv) => (
                <tr key={iv._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800 truncate max-w-[150px]">{iv.userId.name ?? iv.userId.email}</p>
                    <p className="text-xs text-slate-400 truncate max-w-[150px]">{iv.userId.email}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600 capitalize">{iv.interviewType}</td>
                  <td className="px-4 py-3 text-slate-600 capitalize">{iv.mode.replace("_", " ")}</td>
                  <td className="px-4 py-3">{statusBadge(iv.status)}</td>
                  <td className="px-4 py-3">{analysisBadge(iv.analysisStatus)}</td>
                  <td className="px-4 py-3 text-right font-medium text-slate-800">
                    {iv.overallScore !== null ? iv.overallScore : "—"}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600">{iv.duration}m</td>
                  <td className="px-4 py-3 text-right text-slate-500">{new Date(iv.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-slate-500">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1 text-sm border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1 text-sm border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
