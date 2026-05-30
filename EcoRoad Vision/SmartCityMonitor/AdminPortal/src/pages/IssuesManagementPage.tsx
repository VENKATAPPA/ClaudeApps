import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const PAGE_SIZE = 15;

const severityBadge: Record<string, string> = {
  Critical: 'bg-red-500/20 text-red-400 border-red-500/30',
  High:     'bg-orange-500/20 text-orange-400 border-orange-500/30',
  Medium:   'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Low:      'bg-green-500/20 text-green-400 border-green-500/30',
};

const statusBadge: Record<string, string> = {
  Detected:   'bg-slate-500/20 text-slate-300',
  Reported:   'bg-blue-500/20 text-blue-300',
  Verified:   'bg-indigo-500/20 text-indigo-300',
  Assigned:   'bg-purple-500/20 text-purple-300',
  InProgress: 'bg-yellow-500/20 text-yellow-300',
  Resolved:   'bg-green-500/20 text-green-300',
  Closed:     'bg-slate-400/20 text-slate-400',
  Duplicate:  'bg-gray-500/20 text-gray-400',
};

export default function IssuesManagementPage() {
  const [issues, setIssues] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<any>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);

  const [filters, setFilters] = useState({
    type: '', severity: '', status: '', wardName: '', search: ''
  });

  const [assignForm, setAssignForm] = useState({
    assignedToUserId: '', department: '', dueDate: ''
  });

  const loadIssues = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
      if (filters.type)     params.append('type', filters.type);
      if (filters.severity) params.append('severity', filters.severity);
      if (filters.status)   params.append('status', filters.status);
      if (filters.wardName) params.append('wardName', filters.wardName);

      const { data } = await api.get(`/issues?${params}`);
      setIssues(data.items ?? []);
      setTotal(data.total ?? 0);
    } catch {
      // Demo fallback
      const demo = Array.from({ length: PAGE_SIZE }, (_, i) => ({
        id: `issue-${page}-${i}`,
        title: `Road Issue #${(page - 1) * PAGE_SIZE + i + 1}`,
        type: ['Pothole', 'GarbagePile', 'RoadCrack', 'FallenTree', 'OpenManhole', 'BrokenStreetlight'][i % 6],
        severity: ['Critical', 'High', 'Medium', 'Low'][i % 4],
        status: ['Detected', 'Assigned', 'InProgress', 'Resolved', 'Reported'][i % 5],
        wardName: ['North Ward', 'South Ward', 'East Ward', 'Central Ward', 'West Ward'][i % 5],
        address: `${100 + i} Main Road, ${['North', 'South', 'East'][i % 3]} Zone`,
        aiConfidenceScore: 0.6 + (i % 4) * 0.1,
        isAiDetected: i % 3 !== 0,
        upvoteCount: i * 2,
        createdAt: new Date(Date.now() - i * 7200000).toISOString(),
        assignedDepartment: ['Roads Dept', null, 'Sanitation', null][i % 4],
      }));
      setIssues(demo);
      setTotal(150);
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => { loadIssues(); }, [loadIssues]);

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedIssue) return;
    try {
      await api.put(`/issues/${selectedIssue.id}/assign`, assignForm);
      toast.success('Issue assigned successfully');
      setShowAssignModal(false);
      loadIssues();
    } catch {
      toast.error('Assignment failed');
    }
  }

  async function handleResolve(issueId: string) {
    try {
      await api.put(`/issues/${issueId}/resolve`, { resolutionNotes: 'Resolved by admin' });
      toast.success('Issue resolved');
      loadIssues();
    } catch {
      toast.error('Resolution failed');
    }
  }

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Issue Management</h1>
          <p className="text-slate-400 text-sm mt-0.5">{total.toLocaleString()} total issues</p>
        </div>
        <button onClick={loadIssues}
          className="px-4 py-2 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-lg text-sm hover:bg-emerald-500/30 transition-colors">
          🔄 Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { key: 'type', label: 'Type', opts: ['', 'Pothole', 'GarbagePile', 'RoadCrack', 'FallenTree', 'OpenManhole', 'Waterlogging', 'FloodedRoad'] },
            { key: 'severity', label: 'Severity', opts: ['', 'Critical', 'High', 'Medium', 'Low'] },
            { key: 'status', label: 'Status', opts: ['', 'Detected', 'Reported', 'Assigned', 'InProgress', 'Resolved', 'Closed'] },
            { key: 'wardName', label: 'Ward', opts: ['', 'North Ward', 'South Ward', 'East Ward', 'Central Ward', 'West Ward'] },
          ].map(f => (
            <select key={f.key}
              value={(filters as any)[f.key]}
              onChange={e => { setFilters(p => ({ ...p, [f.key]: e.target.value })); setPage(1); }}
              className="bg-slate-700 text-slate-200 text-sm rounded-lg px-3 py-2 border border-slate-600 focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              {f.opts.map(o => <option key={o} value={o}>{o || `All ${f.label}s`}</option>)}
            </select>
          ))}
          <button onClick={() => { setFilters({ type: '', severity: '', status: '', wardName: '', search: '' }); setPage(1); }}
            className="text-sm text-slate-400 hover:text-slate-200 transition-colors">
            Clear
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700/50 bg-slate-800/80">
                {['Issue', 'Type', 'Severity', 'Status', 'Ward', 'AI', 'Date', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs uppercase text-slate-500 tracking-wide font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {loading
                ? Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      {Array.from({ length: 8 }).map((_, j) => (
                        <td key={j} className="px-4 py-3"><div className="h-4 bg-slate-700/50 rounded" /></td>
                      ))}
                    </tr>
                  ))
                : issues.map(issue => (
                    <tr key={issue.id} className="hover:bg-slate-700/20 transition-colors group">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-200 truncate max-w-40">{issue.title}</div>
                        {issue.address && <div className="text-xs text-slate-500 truncate max-w-40">{issue.address}</div>}
                      </td>
                      <td className="px-4 py-3 text-slate-300 text-xs whitespace-nowrap">{issue.type}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${severityBadge[issue.severity] ?? 'text-slate-400'}`}>
                          {issue.severity}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs ${statusBadge[issue.status] ?? 'text-slate-400'}`}>
                          {issue.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-300 text-xs whitespace-nowrap">{issue.wardName ?? '—'}</td>
                      <td className="px-4 py-3">
                        {issue.isAiDetected && (
                          <div className="flex items-center gap-1.5">
                            <div className="w-10 h-1 bg-slate-700 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${issue.aiConfidenceScore * 100}%` }} />
                            </div>
                            <span className="text-xs text-slate-400 font-mono">{(issue.aiConfidenceScore * 100).toFixed(0)}%</span>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">
                        {format(new Date(issue.createdAt), 'MMM d, HH:mm')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {issue.status !== 'Resolved' && issue.status !== 'Closed' && (
                            <button
                              onClick={() => { setSelectedIssue(issue); setShowAssignModal(true); }}
                              className="px-2 py-1 text-xs bg-blue-500/20 text-blue-400 rounded hover:bg-blue-500/30 transition-colors whitespace-nowrap"
                            >
                              Assign
                            </button>
                          )}
                          {(issue.status === 'InProgress' || issue.status === 'Assigned') && (
                            <button
                              onClick={() => handleResolve(issue.id)}
                              className="px-2 py-1 text-xs bg-emerald-500/20 text-emerald-400 rounded hover:bg-emerald-500/30 transition-colors whitespace-nowrap"
                            >
                              Resolve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-slate-700/50 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Page {page} of {totalPages} · {total.toLocaleString()} records
          </span>
          <div className="flex items-center gap-2">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
              className="px-3 py-1.5 text-xs bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 disabled:opacity-40 transition-colors">
              ← Prev
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
              return (
                <button key={p} onClick={() => setPage(p)}
                  className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${page === p ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}>
                  {p}
                </button>
              );
            })}
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
              className="px-3 py-1.5 text-xs bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 disabled:opacity-40 transition-colors">
              Next →
            </button>
          </div>
        </div>
      </div>

      {/* Assign Modal */}
      <AnimatePresence>
        {showAssignModal && selectedIssue && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-md"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-white">Assign Issue</h3>
                <button onClick={() => setShowAssignModal(false)} className="text-slate-400 hover:text-white">✕</button>
              </div>

              <div className="bg-slate-700/50 rounded-xl p-3 mb-5">
                <div className="font-medium text-slate-200 text-sm">{selectedIssue.title}</div>
                <div className="text-xs text-slate-400 mt-0.5">{selectedIssue.type} · {selectedIssue.wardName}</div>
              </div>

              <form onSubmit={handleAssign} className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">Assign To (User ID)</label>
                  <input
                    value={assignForm.assignedToUserId}
                    onChange={e => setAssignForm(f => ({ ...f, assignedToUserId: e.target.value }))}
                    placeholder="User ID or email"
                    className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-2.5 text-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">Department</label>
                  <select
                    value={assignForm.department}
                    onChange={e => setAssignForm(f => ({ ...f, department: e.target.value }))}
                    className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-2.5 text-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    <option value="">Select Department</option>
                    {['Roads Department', 'Sanitation', 'Drainage', 'Parks & Trees', 'Street Lights', 'Traffic'].map(d =>
                      <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">Due Date</label>
                  <input
                    type="date"
                    value={assignForm.dueDate}
                    onChange={e => setAssignForm(f => ({ ...f, dueDate: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-2.5 text-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowAssignModal(false)}
                    className="flex-1 py-2.5 bg-slate-700 text-slate-300 rounded-xl text-sm hover:bg-slate-600 transition-colors">
                    Cancel
                  </button>
                  <button type="submit"
                    className="flex-1 py-2.5 bg-emerald-500 text-white rounded-xl text-sm font-semibold hover:bg-emerald-600 transition-colors">
                    Assign Issue
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
