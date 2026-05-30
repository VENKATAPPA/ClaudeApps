'use client';

import { useState, useEffect } from 'react';
import { Users, Shield, FileText, CheckCircle, XCircle, Clock, Search, Filter, AlertTriangle, Eye, RefreshCw, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store';
import { apiClient } from '@/lib/api-client';

type TabId = 'verifications' | 'users' | 'audit' | 'ai-moderation';

interface VerificationRequest {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  userType: string;
  barCouncilNumber?: string;
  judgeId?: string;
  documents: string[];
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

interface AuditEntry {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  timestamp: string;
  ipAddress: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
}

const TABS: Array<{ id: TabId; label: string; icon: React.ElementType }> = [
  { id: 'verifications', label: 'Verifications', icon: Shield },
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'audit', label: 'Audit Logs', icon: FileText },
  { id: 'ai-moderation', label: 'AI Moderation', icon: AlertTriangle },
];

export default function AdminPage() {
  const user = useSelector((s: RootState) => s.auth.user);
  const [activeTab, setActiveTab] = useState<TabId>('verifications');
  const [verifications, setVerifications] = useState<VerificationRequest[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Role guard
  if (user?.userType !== 'SystemAdmin' && user?.userType !== 'LawFirmAdmin') {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Shield className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300">Access Denied</h2>
          <p className="text-gray-500 mt-2">You do not have permission to access the admin panel.</p>
        </div>
      </div>
    );
  }

  const loadVerifications = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/api/v1/users/verifications?status=pending');
      setVerifications(res.data.items ?? getMockVerifications());
    } catch {
      setVerifications(getMockVerifications());
    } finally {
      setLoading(false);
    }
  };

  const loadAuditLogs = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/api/v1/audit/logs?page=1&pageSize=50');
      setAuditLogs(res.data.items ?? getMockAuditLogs());
    } catch {
      setAuditLogs(getMockAuditLogs());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'verifications') loadVerifications();
    else if (activeTab === 'audit') loadAuditLogs();
  }, [activeTab]);

  const handleVerification = async (id: string, action: 'approve' | 'reject') => {
    await apiClient.post(`/api/v1/users/verifications/${id}/${action}`);
    setVerifications(prev => prev.map(v => v.id === id ? { ...v, status: action === 'approve' ? 'approved' : 'rejected' } : v));
  };

  const severityColor = (s: string) => ({
    Low: 'bg-blue-100 text-blue-700',
    Medium: 'bg-yellow-100 text-yellow-700',
    High: 'bg-orange-100 text-orange-700',
    Critical: 'bg-red-100 text-red-700',
  })[s] ?? 'bg-gray-100 text-gray-700';

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-bold font-playfair text-gray-900 dark:text-white">Admin Panel</h1>
        <p className="text-sm text-gray-500 mt-0.5">Platform management and oversight</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 px-6">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === tab.id
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {/* Search + Filter bar */}
        <div className="flex gap-3 mb-5">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <button onClick={activeTab === 'verifications' ? loadVerifications : loadAuditLogs} className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
          </div>
        )}

        {/* Verifications Tab */}
        {activeTab === 'verifications' && !loading && (
          <div className="space-y-4">
            {verifications.filter(v => !searchQuery || v.fullName.toLowerCase().includes(searchQuery.toLowerCase())).map(v => (
              <motion.div
                key={v.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="card"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-900 dark:text-white">{v.fullName}</span>
                      <span className="px-2 py-0.5 rounded-full text-xs bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
                        {v.userType}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs ${
                        v.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        v.status === 'approved' ? 'bg-green-100 text-green-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {v.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">{v.email}</p>
                    {v.barCouncilNumber && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Bar Council No: <span className="font-medium">{v.barCouncilNumber}</span></p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">Submitted {new Date(v.submittedAt).toLocaleDateString('en-IN')}</p>
                  </div>

                  {v.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleVerification(v.id, 'reject')}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-sm transition-colors"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                      <button
                        onClick={() => handleVerification(v.id, 'approve')}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700 text-sm transition-colors"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Audit Tab */}
        {activeTab === 'audit' && !loading && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  {['Timestamp', 'User', 'Action', 'Entity', 'IP', 'Severity'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {auditLogs.filter(l => !searchQuery || l.action.toLowerCase().includes(searchQuery.toLowerCase())).map(log => (
                  <tr key={log.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="py-3 px-4 text-gray-500 whitespace-nowrap">{new Date(log.timestamp).toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4 text-gray-900 dark:text-white font-medium">{log.userId.slice(0, 8)}...</td>
                    <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{log.action}</td>
                    <td className="py-3 px-4 text-gray-500">{log.entityType}</td>
                    <td className="py-3 px-4 text-gray-400 font-mono text-xs">{log.ipAddress}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${severityColor(log.severity)}`}>
                        {log.severity}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'users' && !loading && (
          <div className="text-center py-12 text-gray-400">
            <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>User management table coming soon</p>
          </div>
        )}

        {activeTab === 'ai-moderation' && !loading && (
          <div className="text-center py-12 text-gray-400">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>AI content moderation dashboard coming soon</p>
          </div>
        )}
      </div>
    </div>
  );
}

function getMockVerifications(): VerificationRequest[] {
  return [
    { id: '1', userId: 'u1', fullName: 'Adv. Priya Sharma', email: 'priya@sharma.law', userType: 'Lawyer', barCouncilNumber: 'DL/2019/4521', documents: [], submittedAt: new Date().toISOString(), status: 'pending' },
    { id: '2', userId: 'u2', fullName: 'Justice R.K. Mishra', email: 'rk.mishra@judiciary.in', userType: 'Judge', judgeId: 'HC-DL-2018-042', documents: [], submittedAt: new Date().toISOString(), status: 'pending' },
    { id: '3', userId: 'u3', fullName: 'Adv. Arjun Nair', email: 'arjun@nairlaw.com', userType: 'Lawyer', barCouncilNumber: 'KL/2021/8823', documents: [], submittedAt: new Date().toISOString(), status: 'approved' },
  ];
}

function getMockAuditLogs(): AuditEntry[] {
  return [
    { id: '1', userId: 'a1b2c3d4', action: 'UserLogin', entityType: 'User', entityId: 'a1b2c3d4', timestamp: new Date().toISOString(), ipAddress: '103.12.45.67', severity: 'Low' },
    { id: '2', userId: 'e5f6g7h8', action: 'DocumentUpload', entityType: 'Document', entityId: 'doc-123', timestamp: new Date().toISOString(), ipAddress: '49.36.12.98', severity: 'Medium' },
    { id: '3', userId: 'i9j0k1l2', action: 'FailedLoginAttempt', entityType: 'User', entityId: 'i9j0k1l2', timestamp: new Date().toISOString(), ipAddress: '45.92.187.23', severity: 'High' },
    { id: '4', userId: 'm3n4o5p6', action: 'BulkDataExport', entityType: 'Analytics', entityId: 'export-456', timestamp: new Date().toISOString(), ipAddress: '117.98.54.12', severity: 'Critical' },
  ];
}
