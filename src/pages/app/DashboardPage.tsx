import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Plus,
  Upload,
  GitBranch,
  FileDiff,
  ArrowRight,
  History,
} from 'lucide-react';
import { AppShell } from '../../components/app/AppShell';
import { CreateDocumentModal } from '../../components/app/CreateDocumentModal';
import { Avatar, Button, Card, StatusBadge } from '../../components/ui/DesignSystem';
import { useVeridianStore } from '../../store/useVeridianStore';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { documents, workflows, auditEvents, getCurrentUser, hasPermission } = useVeridianStore();
  const currentUser = getCurrentUser();
  const [createModalMode, setCreateModalMode] = useState<'template' | 'upload' | null>(null);

  const firstName = currentUser.name.split(' ')[0];

  const totalDocs = documents.length;
  const draftCount = documents.filter((d) => d.status === 'Draft').length;
  const underReviewCount = documents.filter((d) => d.status === 'Under Review').length;
  const awaitingApprovalCount = documents.filter((d) => d.status === 'Awaiting Approval').length;
  const effectiveCount = documents.filter((d) => d.status === 'Effective').length;
  const expiringOrExpired = documents.filter(
    (d) =>
      d.status === 'Expired' ||
      (d.status === 'Effective' && d.nextReviewDate <= '2027-02-01')
  );

  const pendingTasks = workflows.filter(
    (w) => w.status === 'In Progress' || w.status === 'Awaiting Final Approval'
  );

  const kpis = [
    {
      label: 'Total Controlled Documents',
      value: totalDocs,
      context: 'Active repository records',
      icon: <FileText className="w-4 h-4 text-[#193D35]" />,
      onClick: () => navigate('/app/documents'),
    },
    {
      label: 'Pending Reviews',
      value: underReviewCount,
      context: 'Active review cycles',
      icon: <Eye className="w-4 h-4 text-[#66869B]" />,
      onClick: () => navigate('/app/approvals?filter=In%20Progress'),
    },
    {
      label: 'Awaiting Final Approval',
      value: awaitingApprovalCount,
      context: 'Ready for QA release',
      icon: <Clock className="w-4 h-4 text-[#B18A43]" />,
      onClick: () => navigate('/app/approvals?filter=Awaiting%20Final%20Approval'),
    },
    {
      label: 'Effective Documents',
      value: effectiveCount,
      context: 'Released for operations',
      icon: <CheckCircle2 className="w-4 h-4 text-[#42785B]" />,
      onClick: () => navigate('/app/documents?status=Effective'),
    },
    {
      label: 'Expiring / Due Review',
      value: expiringOrExpired.length,
      context: 'Requires periodic review',
      icon: <AlertTriangle className="w-4 h-4 text-[#A95752]" />,
      onClick: () => navigate('/app/documents?status=Expired'),
    },
  ];

  const pipeline = [
    { label: 'Draft', count: draftCount, color: 'bg-[#718078]', filter: 'Draft' },
    { label: 'Under Review', count: underReviewCount, color: 'bg-[#66869B]', filter: 'Under Review' },
    {
      label: 'Awaiting Final Approval',
      count: awaitingApprovalCount,
      color: 'bg-[#B18A43]',
      filter: 'Awaiting Approval',
    },
    { label: 'Effective', count: effectiveCount, color: 'bg-[#42785B]', filter: 'Effective' },
  ];

  return (
    <AppShell breadcrumbs={[{ label: 'Workspace' }, { label: 'Dashboard' }]}>
      <div className="space-y-6 animate-enter">
        {/* Header + Quick Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#193D35]">Good morning, {firstName}.</h1>
            <p className="text-sm text-[#69736E] mt-0.5">
              Here&apos;s an overview of your controlled documentation environment.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="primary"
              disabled={!hasPermission('create_documents')}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setCreateModalMode('template')}
            >
              Create Document
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={!hasPermission('create_documents')}
              leftIcon={<Upload className="w-3.5 h-3.5" />}
              onClick={() => setCreateModalMode('upload')}
            >
              Upload Document
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={!hasPermission('start_workflows')}
              leftIcon={<GitBranch className="w-3.5 h-3.5" />}
              onClick={() => navigate('/app/approvals?new=1')}
            >
              Start Approval
            </Button>
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<FileDiff className="w-3.5 h-3.5" />}
              onClick={() => navigate('/app/comparison')}
            >
              Compare Versions
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {kpis.map((kpi) => (
            <Card
              key={kpi.label}
              interactive
              onClick={kpi.onClick}
              className="p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1] flex items-center justify-center">
                  {kpi.icon}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#A8B9A8]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#193D35] font-[Manrope]">{kpi.value}</p>
                <p className="text-xs font-medium text-[#252D2A] mt-0.5">{kpi.label}</p>
                <p className="text-[11px] text-[#69736E] mt-0.5">{kpi.context}</p>
              </div>
            </Card>
          ))}
        </div>

        {/* Main 12-Col Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* A. My Tasks & Active Parallel Approvals */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-semibold text-[#193D35]">My Tasks &amp; Active Approvals</h2>
                  <p className="text-xs text-[#69736E]">
                    Controlled documents requiring departmental sign-off or final QA release
                  </p>
                </div>
                <Button size="xs" variant="ghost" onClick={() => navigate('/app/approvals')}>
                  View all &rarr;
                </Button>
              </div>

              <div className="divide-y divide-[#E4E8E1]">
                {pendingTasks.map((wf) => {
                  const approved = wf.reviewers.filter((r) => r.decision === 'Approved').length;
                  const total = wf.reviewers.length;
                  const pct = Math.round((approved / total) * 100);
                  return (
                    <div
                      key={wf.id}
                      onClick={() => navigate(`/app/approvals/${wf.id}`)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') navigate(`/app/approvals/${wf.id}`);
                      }}
                      className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F7F7F2]/70 -mx-2 px-2 rounded-[6px] transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#193D35]">
                            {wf.documentId}
                          </span>
                          <span className="text-[11px] text-[#69736E]">v{wf.documentVersion}</span>
                          <span className="px-1.5 py-0.5 rounded bg-[#E8EEE7] text-[#193D35] text-[10px] font-medium">
                            {wf.type}
                          </span>
                          <StatusBadge status={wf.status} />
                        </div>
                        <p className="text-sm font-medium text-[#252D2A] mt-1 truncate">
                          {wf.documentTitle}
                        </p>
                        <p className="text-[11px] text-[#69736E] mt-0.5">
                          Due {wf.dueDate} &middot; {approved} of {total} mandatory reviewers approved
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="w-24">
                          <div className="h-1.5 bg-[#E8EEE7] rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                approved === total ? 'bg-[#42785B]' : 'bg-[#193D35]'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                        <span className="text-xs font-medium text-[#193D35]">Open &rarr;</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* C. Approval Pipeline */}
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-semibold text-[#193D35]">Approval Pipeline</h2>
                  <p className="text-xs text-[#69736E]">Live distribution across controlled lifecycle stages</p>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {pipeline.map((stage) => (
                  <button
                    key={stage.label}
                    type="button"
                    onClick={() => navigate(`/app/documents?status=${encodeURIComponent(stage.filter)}`)}
                    className="p-3.5 rounded-[8px] bg-[#F7F7F2] border border-[#E4E8E1] hover:border-[#A8B9A8] text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${stage.color}`} />
                      <span className="text-[11px] font-medium text-[#69736E] truncate">{stage.label}</span>
                    </div>
                    <p className="text-xl font-bold text-[#193D35] font-[Manrope]">{stage.count}</p>
                  </button>
                ))}
              </div>
            </Card>

            {/* D. Documents Requiring Attention */}
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-semibold text-[#193D35]">Documents Requiring Attention</h2>
                  <p className="text-xs text-[#69736E]">
                    Expired records, upcoming periodic reviews, and rejected drafts
                  </p>
                </div>
              </div>
              <div className="space-y-2.5">
                {documents
                  .filter(
                    (d) =>
                      d.status === 'Expired' ||
                      d.status === 'Rejected' ||
                      (d.status === 'Effective' && d.nextReviewDate <= '2027-02-01')
                  )
                  .map((doc) => (
                    <div
                      key={doc.id}
                      onClick={() => navigate(`/app/documents/${doc.id}`)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') navigate(`/app/documents/${doc.id}`);
                      }}
                      className="p-3 rounded-[6px] border border-[#E4E8E1] hover:border-[#A8B9A8] flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#193D35]">{doc.id}</span>
                          <StatusBadge status={doc.status} />
                        </div>
                        <p className="text-xs font-medium text-[#252D2A] mt-1 truncate">{doc.title}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[11px] text-[#69736E]">Next Review</p>
                        <p className="text-xs font-mono font-medium text-[#252D2A]">{doc.nextReviewDate}</p>
                      </div>
                    </div>
                  ))}
              </div>
            </Card>
          </div>

          {/* Right Column: Recent Activity & Latest 5 Audit Events */}
          <div className="lg:col-span-5 space-y-6">
            {/* B. Recent Document Activity */}
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-[#193D35]">Recent Document Activity</h2>
                <Button size="xs" variant="ghost" onClick={() => navigate('/app/documents')}>
                  Library &rarr;
                </Button>
              </div>
              <div className="space-y-3">
                {documents.slice(0, 5).map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => navigate(`/app/documents/${doc.id}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') navigate(`/app/documents/${doc.id}`);
                    }}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-[6px] hover:bg-[#F7F7F2] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#193D35] truncate">
                        {doc.id} &middot; {doc.title}
                      </p>
                      <p className="text-[11px] text-[#69736E] mt-0.5">
                        v{doc.currentVersion} &middot; {doc.ownerName} &middot; Updated {doc.lastModified}
                      </p>
                    </div>
                    <StatusBadge status={doc.status} />
                  </div>
                ))}
              </div>
            </Card>

            {/* E. Recent Audit Events (Latest 5) */}
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-[#193D35]" />
                  <h2 className="text-sm font-semibold text-[#193D35]">Recent Audit Events</h2>
                </div>
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => navigate('/app/audit-trail')}
                  disabled={!hasPermission('view_audit_trail')}
                >
                  Full Log &rarr;
                </Button>
              </div>
              <div className="space-y-3">
                {auditEvents.slice(0, 5).map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono font-semibold text-[#193D35]">{ev.id}</span>
                      <span className="text-[#69736E] font-mono">{ev.timestamp}</span>
                    </div>
                    <p className="text-xs font-medium text-[#252D2A]">
                      {ev.action}
                      {ev.documentId ? ` — ${ev.documentId}` : ''}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-[#69736E]">
                      <Avatar
                        initials={ev.userName
                          .split(' ')
                          .map((p) => p[0])
                          .join('')}
                        size="xs"
                        tone="sage"
                      />
                      <span>
                        {ev.userName} ({ev.userRole})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>

      <CreateDocumentModal
        open={createModalMode !== null}
        onClose={() => setCreateModalMode(null)}
        initialContentMode={createModalMode ?? 'template'}
      />
    </AppShell>
  );
};
