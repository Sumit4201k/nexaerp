// app/dashboard/audit/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Search, Loader2, RefreshCw } from 'lucide-react';
import { getAuditLogs } from '@/app/actions/erp';

interface AuditRow {
  id: string;
  userId: string | null;
  action: string;
  resource: string;
  resourceId: string | null;
  details: unknown;
  createdAt: Date | string;
}

export default function AuditPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await getAuditLogs(100);
      setLogs(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const filtered = logs.filter(
    (l) =>
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.resource.toLowerCase().includes(search.toLowerCase()) ||
      (l.resourceId && l.resourceId.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Audit Trail</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Chronological ledger of authentication and database mutations.
          </p>
        </div>
        <button
          onClick={loadLogs}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#121419] hover:bg-[#191c23] border border-[#232730] text-zinc-200 text-xs font-medium rounded-md transition-colors cursor-pointer"
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      <div className="bg-[#121419] border border-[#232730] rounded-lg overflow-hidden">
        <div className="p-3.5 border-b border-[#232730] flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by action, resource, or ID..."
              className="w-full bg-[#0c0d10] border border-[#232730] rounded-md pl-8 pr-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none"
            />
          </div>
          <span className="text-[11px] font-mono text-zinc-500 tabular-nums ml-auto">
            {filtered.length} events
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#232730] text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                <th className="px-5 py-2.5 font-medium">Action</th>
                <th className="px-5 py-2.5 font-medium">Resource</th>
                <th className="px-5 py-2.5 font-medium">Resource ID</th>
                <th className="px-5 py-2.5 font-medium">Details</th>
                <th className="px-5 py-2.5 font-medium text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232730] text-xs">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-zinc-500">
                    <Loader2 size={16} className="animate-spin inline mr-2" />
                    Loading audit trail...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-zinc-500">
                    No audit events recorded yet. Create or edit a record to generate an event.
                  </td>
                </tr>
              ) : (
                filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-[#191c23]/50 transition-colors">
                    <td className="px-5 py-3">
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-mono bg-[#191c23] border border-[#2a2f3a] text-zinc-200">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-zinc-200 font-medium">{log.resource}</td>
                    <td className="px-5 py-3 font-mono text-zinc-400">{log.resourceId || '—'}</td>
                    <td className="px-5 py-3 font-mono text-[11px] text-zinc-500 max-w-xs truncate">
                      {log.details ? JSON.stringify(log.details) : '—'}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-500 tabular-nums">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
