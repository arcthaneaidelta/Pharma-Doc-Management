import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  Download,
  History,
  ShieldCheck,
  Lock,
  ExternalLink,
  ArrowRight,
} from 'lucide-react';
import { AppShell } from '../../components/app/AppShell';
import { Button, Card, Drawer, EmptyState } from '../../components/ui/DesignSystem';
import { useVeridianStore } from '../../store/useVeridianStore';
import type { AuditEvent } from '../../types/dms';

export const AuditTrailPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { auditEvents, documents, users, hasPermission, getCurrentRole, pushToast } =
    useVeridianStore();
  const currentRole = getCurrentRole();

  const [query, setQuery] = useState('');
  const [userFilter, setUserFilter] = useState('All');
  const [actionFilter, setActionFilter] = useState('All');
  const [docFilter, setDocFilter] = useState(searchParams.get('doc') ?? 'All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [selectedEvent, setSelectedEvent] = useState<AuditEvent | null>(null);

  const pageSize = 15;

  const actionTypes = useMemo(
    () => Array.from(new Set(auditEvents.map((e) => e.action))).sort(),
    [auditEvents]
  );

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return auditEvents.filter((ev) => {
      if (q) {
        const hay = `${ev.id} ${ev.userName} ${ev.action} ${ev.documentId ?? ''} ${
          ev.documentTitle ?? ''
        } ${ev.reason} ${ev.previousValue ?? ''} ${ev.newValue ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (userFilter !== 'All' && ev.userId !== userFilter) return false;
      if (actionFilter !== 'All' && ev.action !== actionFilter) return false;
      if (docFilter !== 'All' && ev.documentId !== docFilter) return false;
      const evDate = ev.timestamp.slice(0, 10);
      if (dateFrom && evDate < dateFrom) return false;
      if (dateTo && evDate > dateTo) return false;
      return true;
    });
  }, [auditEvents, query, userFilter, actionFilter, docFilter, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageEvents = filteredEvents.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleExportCsv = () => {
    const header = [
      'Event ID',
      'Timestamp',
      'User',
      'User Role',
      'Action',
      'Document ID',
      'Version',
      'Previous Value',
      'New Value',
      'Reason',
      'Source',
      'Illustrative Hash (Demo)',
    ];
    const escapeCsv = (v?: string) => `"${(v ?? '').replace(/"/g, '""')}"`;
    const rows = filteredEvents.map((e) =>
      [
        e.id,
        e.timestamp,
        e.userName,
        e.userRole,
        e.action,
        e.documentId ?? '',
        e.documentVersion ?? '',
        e.previousValue ?? '',
        e.newValue ?? '',
        e.reason,
        e.source,
        e.illustrativeHash,
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `veridian_audit_trail_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    pushToast({
      title: `Exported ${filteredEvents.length} audit records`,
      description: 'CSV file generated locally for demonstration review.',
      variant: 'success',
    });
  };

  if (!hasPermission('view_audit_trail')) {
    return (
      <AppShell
        breadcrumbs={[
          { label: 'Workspace', onClick: () => navigate('/app/dashboard') },
          { label: 'Audit Trail' },
        ]}
      >
        <Card className="p-8">
          <EmptyState
            icon={<Lock className="w-5 h-5" />}
            title="Audit Trail Restricted for Current Role"
            description={`Your active role (${currentRole.name}) does not include the "View Audit Trail" permission. Switch to Quality Assurance Manager, System Administrator, or a Reviewer role to inspect audit records.`}
            action={
              <Button size="sm" onClick={() => navigate('/app/roles')}>
                Inspect Roles &amp; Switch Role
              </Button>
            }
          />
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell
      breadcrumbs={[
        { label: 'Workspace', onClick: () => navigate('/app/dashboard') },
        { label: 'Audit Trail' },
      ]}
    >
      <div className="space-y-5 animate-enter">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#193D35]">Audit Trail</h1>
            <p className="text-sm text-[#69736E] mt-0.5">
              Trace document activity and review the history of recorded actions.
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            disabled={!hasPermission('export_audit_records')}
            title={
              hasPermission('export_audit_records')
                ? 'Export filtered audit log to CSV'
                : `Export restricted for ${currentRole.name}`
            }
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={handleExportCsv}
          >
            Export CSV ({filteredEvents.length})
          </Button>
        </div>

        {/* Integrity Concept Strip */}
        <div className="p-3.5 rounded-[8px] bg-[#E8EEE7]/70 border border-[#C8D6C7] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#193D35]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              <strong>Chronological Record Traceability:</strong> Every creation, edit, approval,
              electronic signature, and permission update appends a user-attributed record.
            </span>
          </div>
          <span className="text-[11px] text-[#69736E] shrink-0">
            Demo simulation &middot; Illustrative hashes only (local browser storage)
          </span>
        </div>

        {/* Filter Bar */}
        <Card className="p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="md:col-span-4 relative">
              <Search className="w-3.5 h-3.5 text-[#69736E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search event ID, reason, before/after..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-[#F7F7F2] border border-[#E4E8E1] rounded-[6px] focus:bg-white focus:border-[#193D35] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by user"
              value={userFilter}
              onChange={(e) => {
                setUserFilter(e.target.value);
                setPage(1);
              }}
              className="md:col-span-2 px-2.5 py-2 text-xs border border-[#E4E8E1] rounded-[6px] bg-white"
            >
              <option value="All">All Users</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by action"
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setPage(1);
              }}
              className="md:col-span-2 px-2.5 py-2 text-xs border border-[#E4E8E1] rounded-[6px] bg-white"
            >
              <option value="All">All Actions</option>
              {actionTypes.map((act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by document"
              value={docFilter}
              onChange={(e) => {
                setDocFilter(e.target.value);
                setPage(1);
              }}
              className="md:col-span-2 px-2.5 py-2 text-xs border border-[#E4E8E1] rounded-[6px] bg-white"
            >
              <option value="All">All Documents</option>
              {documents.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.id}
                </option>
              ))}
            </select>

            <div className="md:col-span-2 flex gap-1.5">
              <input
                type="date"
                aria-label="From date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                className="w-1/2 px-1.5 py-2 text-[11px] border border-[#E4E8E1] rounded-[6px] bg-white"
              />
              <input
                type="date"
                aria-label="To date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
                className="w-1/2 px-1.5 py-2 text-[11px] border border-[#E4E8E1] rounded-[6px] bg-white"
              />
            </div>
          </div>
        </Card>

        {/* Audit Table */}
        <Card className="overflow-hidden">
          {pageEvents.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<History className="w-5 h-5" />}
                title="No matching audit events"
                description="Broaden your date, actor, or document filter to inspect historical events."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F7F2] border-b border-[#E4E8E1] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#69736E]">
                    <th className="py-3 px-4">Event ID</th>
                    <th className="py-3 px-3">Timestamp</th>
                    <th className="py-3 px-3">User &amp; Role</th>
                    <th className="py-3 px-3">Action</th>
                    <th className="py-3 px-3">Document</th>
                    <th className="py-3 px-3">Before &rarr; After</th>
                    <th className="py-3 px-3">Reason</th>
                    <th className="py-3 px-4">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E8E1] text-xs">
                  {pageEvents.map((ev) => (
                    <tr
                      key={ev.id}
                      onClick={() => setSelectedEvent(ev)}
                      className="hover:bg-[#F7F7F2]/80 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono font-semibold text-[#193D35] whitespace-nowrap">
                        {ev.id}
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-[#69736E] whitespace-nowrap">
                        {ev.timestamp}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <p className="font-medium text-[#252D2A]">{ev.userName}</p>
                        <p className="text-[10px] text-[#69736E]">{ev.userRole}</p>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-[#E8EEE7] text-[#193D35] text-[11px] font-medium">
                          {ev.action}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-mono text-[11px]">
                        {ev.documentId ? (
                          <span className="text-[#193D35] font-semibold">
                            {ev.documentId}
                            {ev.documentVersion ? ` v${ev.documentVersion}` : ''}
                          </span>
                        ) : (
                          <span className="text-[#69736E]">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3 max-w-[240px]">
                        {ev.previousValue || ev.newValue ? (
                          <div className="space-y-0.5 text-[11px] truncate">
                            {ev.previousValue && (
                              <p className="text-[#87413D] truncate">{ev.previousValue}</p>
                            )}
                            {ev.newValue && (
                              <p className="text-[#2F5D44] truncate">{ev.newValue}</p>
                            )}
                          </div>
                        ) : (
                          <span className="text-[#69736E]">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3 max-w-[220px] truncate text-[#69736E]">
                        {ev.reason}
                      </td>
                      <td className="py-3 px-4 text-[11px] text-[#69736E] whitespace-nowrap">
                        {ev.source}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          <div className="px-4 py-3 border-t border-[#E4E8E1] bg-[#F7F7F2]/60 flex items-center justify-between text-xs text-[#69736E]">
            <span>
              Showing <strong className="text-[#252D2A]">{pageEvents.length}</strong> of{' '}
              <strong className="text-[#252D2A]">{filteredEvents.length}</strong> recorded events
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                size="xs"
                variant="secondary"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="px-2 font-medium text-[#252D2A]">
                {safePage} / {totalPages}
              </span>
              <Button
                size="xs"
                variant="secondary"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Audit Event Detail Drawer */}
      <Drawer
        open={selectedEvent !== null}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent ? `Audit Record ${selectedEvent.id}` : 'Audit Record'}
        subtitle={selectedEvent?.action}
        footer={
          <Button size="sm" variant="secondary" onClick={() => setSelectedEvent(null)}>
            Close
          </Button>
        }
      >
        {selectedEvent && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-[8px] bg-[#F7F7F2] border border-[#E4E8E1]">
              <div>
                <span className="text-[11px] text-[#69736E] block">Event Identifier</span>
                <span className="font-mono font-semibold text-[#193D35]">{selectedEvent.id}</span>
              </div>
              <div>
                <span className="text-[11px] text-[#69736E] block">Timestamp</span>
                <span className="font-mono text-[#252D2A]">{selectedEvent.timestamp}</span>
              </div>
              <div>
                <span className="text-[11px] text-[#69736E] block">Actor Identity</span>
                <span className="font-semibold text-[#252D2A]">{selectedEvent.userName}</span>
                <span className="block font-mono text-[10px] text-[#69736E]">
                  {selectedEvent.userId}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-[#69736E] block">Actor Role</span>
                <span className="text-[#252D2A]">{selectedEvent.userRole}</span>
              </div>
              <div>
                <span className="text-[11px] text-[#69736E] block">Source Module</span>
                <span className="text-[#252D2A]">{selectedEvent.source}</span>
              </div>
              <div>
                <span className="text-[11px] text-[#69736E] block">Target Record</span>
                <span className="font-mono text-[#193D35] font-semibold">
                  {selectedEvent.documentId
                    ? `${selectedEvent.documentId} v${selectedEvent.documentVersion ?? ''}`
                    : 'System / Access Event'}
                </span>
              </div>
            </div>

            {/* Before & After Comparison */}
            {(selectedEvent.previousValue || selectedEvent.newValue) && (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#193D35]">
                  Recorded Change History
                </h3>
                {selectedEvent.previousValue && (
                  <div className="p-3 rounded-[6px] bg-[#A95752]/8 border border-[#A95752]/25">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#87413D] block mb-1">
                      Previous Value
                    </span>
                    <p className="text-[#252D2A]">{selectedEvent.previousValue}</p>
                  </div>
                )}
                {selectedEvent.newValue && (
                  <div className="p-3 rounded-[6px] bg-[#42785B]/10 border border-[#42785B]/25">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#2F5D44] block mb-1">
                      New Value
                    </span>
                    <p className="text-[#252D2A]">{selectedEvent.newValue}</p>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#193D35]">
                Reason for Change / Action Description
              </h3>
              <p className="p-3 rounded-[6px] bg-white border border-[#E4E8E1] text-[#252D2A] leading-relaxed">
                {selectedEvent.reason}
              </p>
            </div>

            {/* Related Links */}
            {(selectedEvent.documentId || selectedEvent.workflowId) && (
              <div className="flex flex-wrap gap-2 pt-2">
                {selectedEvent.documentId && (
                  <Button
                    size="xs"
                    variant="secondary"
                    rightIcon={<ExternalLink className="w-3 h-3" />}
                    onClick={() => {
                      const docId = selectedEvent.documentId!;
                      setSelectedEvent(null);
                      navigate(`/app/documents/${docId}`);
                    }}
                  >
                    Open {selectedEvent.documentId}
                  </Button>
                )}
                {selectedEvent.workflowId && (
                  <Button
                    size="xs"
                    variant="secondary"
                    rightIcon={<ArrowRight className="w-3 h-3" />}
                    onClick={() => {
                      const wfId = selectedEvent.workflowId!;
                      setSelectedEvent(null);
                      navigate(`/app/approvals/${wfId}`);
                    }}
                  >
                    Open Workflow {selectedEvent.workflowId}
                  </Button>
                )}
              </div>
            )}

            <div className="p-3 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1] space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#69736E]">
                Illustrative Integrity Identifier (Demo Concept Only)
              </p>
              <p className="font-mono text-[11px] text-[#193D35]">{selectedEvent.illustrativeHash}</p>
              <p className="text-[10px] text-[#69736E]">
                Browser localStorage is used for demo persistence and does not constitute a
                tamper-proof server-side audit repository.
              </p>
            </div>
          </div>
        )}
      </Drawer>
    </AppShell>
  );
};
