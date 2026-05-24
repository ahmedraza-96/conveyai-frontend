"use client"

import { useEffect, useState } from "react"
import { getAdminUsers } from "@/lib/api"
import type { AdminUser } from "@/types/api"

const LIMIT = 20

function roleBadge(role: string) {
  if (role === "SUPER_ADMIN") {
    return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-700">Admin</span>
  }
  return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600">User</span>
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    getAdminUsers(page, LIMIT)
      .then((res) => {
        if (res.data) {
          setUsers(res.data.users)
          setTotal(res.data.total)
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [page])

  const totalPages = Math.ceil(total / LIMIT)

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Users <span className="text-slate-400 text-lg font-normal">({total})</span></h1>

      {error && <div className="mb-4 text-red-500">{error}</div>}

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Role</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Joined</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Interviews</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">Loading...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">No users found</td></tr>
            ) : users.map((user) => (
              <tr key={user._id} className="hover:bg-slate-50">
                <td className="px-6 py-3 font-medium text-slate-800">{user.name ?? user.username}</td>
                <td className="px-6 py-3 text-slate-600">{user.email}</td>
                <td className="px-6 py-3">{roleBadge(user.role)}</td>
                <td className="px-6 py-3 text-slate-500">{new Date(user.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-3 text-right font-medium text-slate-800">{user.interviewCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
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
