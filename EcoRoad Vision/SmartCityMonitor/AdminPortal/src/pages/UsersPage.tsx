import React, { useEffect, useState } from 'react';
import api from '../services/api';

const ROLE_COLOR: Record<string, string> = {
  Admin:      '#dc2626',
  Supervisor: '#6366f1',
  Inspector:  '#f59e0b',
  Citizen:    '#22c55e',
};

const STATUS_COLOR: Record<string, string> = {
  Active:   '#22c55e',
  Inactive: '#94a3b8',
  Banned:   '#dc2626',
};

export default function UsersPage() {
  const [users, setUsers]       = useState<any[]>([]);
  const [total, setTotal]       = useState(0);
  const [page, setPage]         = useState(1);
  const [search, setSearch]     = useState('');
  const [roleFilter, setRole]   = useState('All');
  const [loading, setLoading]   = useState(true);

  useEffect(() => { loadUsers(1); }, [roleFilter]);

  async function loadUsers(p: number) {
    setLoading(true);
    try {
      const params: any = { page: p, pageSize: 20 };
      if (roleFilter !== 'All') params.role = roleFilter;
      if (search.trim()) params.search = search.trim();

      const { data } = await api.get('/users', { params });
      setUsers(data.items ?? []);
      setTotal(data.totalCount ?? 0);
      setPage(p);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  function fmt(d: string) {
    return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Users</h1>
          <p className="text-slate-400 text-sm mt-1">{total.toLocaleString()} registered accounts</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Search name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && loadUsers(1)}
          className="bg-slate-800 text-slate-200 rounded-xl px-4 py-2 text-sm flex-1 min-w-48 border border-slate-700 focus:outline-none focus:border-emerald-500"
        />
        {['All', 'Admin', 'Supervisor', 'Inspector', 'Citizen'].map(r => (
          <button
            key={r}
            onClick={() => setRole(r)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              roleFilter === r
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            {r}
          </button>
        ))}
        <button
          onClick={() => loadUsers(1)}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 text-sm transition-colors"
        >
          Search
        </button>
      </div>

      {/* Table */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  {['User', 'Role', 'Status', 'Contributions', 'Joined', 'Last Active'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-slate-400 font-semibold text-xs uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-900 flex items-center justify-center text-emerald-400 font-bold text-xs">
                          {u.fullName?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-slate-200 font-medium">{u.fullName}</p>
                          <p className="text-slate-500 text-xs">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="text-xs font-bold px-2 py-1 rounded-full"
                        style={{
                          backgroundColor: (ROLE_COLOR[u.role] ?? '#64748b') + '20',
                          color: ROLE_COLOR[u.role] ?? '#64748b',
                        }}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1.5">
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: STATUS_COLOR[u.status] ?? '#94a3b8' }}
                        />
                        <span className="text-xs" style={{ color: STATUS_COLOR[u.status] ?? '#94a3b8' }}>
                          {u.status}
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-emerald-400 font-bold">
                        {(u.contributionScore ?? 0).toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-xs">
                      {fmt(u.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-xs">
                      {u.lastActiveAt ? fmt(u.lastActiveAt) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-800">
              <p className="text-slate-500 text-sm">
                Showing {((page - 1) * 20) + 1}–{Math.min(page * 20, total)} of {total.toLocaleString()}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => page > 1 && loadUsers(page - 1)}
                  disabled={page === 1}
                  className="px-3 py-1 text-sm bg-slate-800 rounded-lg text-slate-300 disabled:opacity-40"
                >
                  ‹ Prev
                </button>
                <button
                  onClick={() => page * 20 < total && loadUsers(page + 1)}
                  disabled={page * 20 >= total}
                  className="px-3 py-1 text-sm bg-slate-800 rounded-lg text-slate-300 disabled:opacity-40"
                >
                  Next ›
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
