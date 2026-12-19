import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Edit3,
  FileDiff,
  GitBranch,
  History,
  Download,
  CheckCircle2,
  FileText,
  PenTool,
  Link2,
  Sliders,
} from 'lucide-react';
import { AppShell } from '../../components/app/AppShell';
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  Modal,
  StatusBadge,
  Tabs,
} from '../../components/ui/DesignSystem';
import { useVeridianStore } from '../../store/useVeridianStore';
import { exportDocumentToDocx } from '../../utils/docxExport';

const LIFECYCLE_STEPS = ['Draft', 'Under Review', 'Awaiting Approval', 'Effective'] as const;

export const DocumentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    documents,
    workflows,
    signatures,
    auditEvents,
    hasPermission,
    recordDocumentViewed,
    updateDocumentMetadata,
    pushToast,
    getCurrentRole,
  } = useVeridianStore();

  const currentRole = getCurrentRole();
  const doc = documents.find((d) => d.id === id);

  const [activeTab, setActiveTab] = useState('overview');
  const [editMetaOpen, setEditMetaOpen] = useState(false);
  const [metaReviewMonths, setMetaReviewMonths] = useState(12);
  const [metaNextReview, setMetaNextReview] = useState('');
  const [metaDesc, setMetaDesc] = useState('');
  const [metaReason, setMetaReason] = useState('');

  useEffect(() => {
    if (doc) {
      recordDocumentViewed(doc.id);
      setMetaReviewMonths(doc.reviewPeriodMonths);
      setMetaNextReview(doc.nextReviewDate);
      setMetaDesc(doc.description);
    }
  }, [doc?.id]);

  if (!doc) {
    return (
      <AppShell>
        <EmptyState
          icon={<FileText className="w-5 h-5" />}
          title="Document record not found"
          description={`No controlled document with identifier "${id}" exists in the current workspace.`}
          action={
            <Button onClick={() => navigate('/app/documents')}>Return to Document Library</Button>
          }
        />
      </AppShell>
    );
  }

  const currentVersionObj =
    doc.versions.find((v) => v.versionNumber === doc.currentVersion) ??
    doc.versions[doc.versions.length - 1];

  const docWorkflows = workflows.filter((w) => w.documentId === doc.id);
  const activeWorkflow = docWorkflows.find(
    (w) => w.status === 'In Progress' || w.status === 'Awaiting Final Approval'
  );
  const docSignatures = signatures.filter((s) => s.documentId === doc.id);
  const docAudit = auditEvents.filter((e) => e.documentId === doc.id);
  const relatedDocs = documents.filter((d) => doc.relatedDocumentIds.includes(d.id));

  const lifecycleIndex =
    doc.status === 'Draft'
      ? 0
      : doc.status === 'Under Review' || doc.status === 'Rejected'
        ? 1
        : doc.status === 'Awaiting Approval'
          ? 2
          : 3;

  const handleDownload = async () => {
    await exportDocumentToDocx(doc, currentVersionObj);
    pushToast({
      title: `Downloaded ${doc.id}_v${doc.currentVersion}.docx`,
      description: 'Controlled document exported locally as DOCX.',
      variant: 'success',
    });
  };

  const handleSaveMeta = (e: React.FormEvent) => {
    e.preventDefault();
    updateDocumentMetadata(
      doc.id,
      {
        reviewPeriodMonths: metaReviewMonths,
        nextReviewDate: metaNextReview,
        description: metaDesc,
      },
      metaReason.trim() || 'Metadata updated following quality review.'
    );
    setMetaReason('');
    setEditMetaOpen(false);
  };

  return (
    <AppShell
      breadcrumbs={[
        { label: 'Workspace', onClick: () => navigate('/app/dashboard') },
        { label: 'Controlled Documents', onClick: () => navigate('/app/documents') },
        { label: doc.id },
      ]}
    >
      <div className="space-y-5 animate-enter">
        {/* Document Record Header */}
        <Card className="p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-[5px] bg-[#193D35] text-white font-mono text-xs font-semibold">
                  {doc.id}
                </span>
                <span className="px-2 py-0.5 rounded-[5px] bg-[#F7F7F2] border border-[#E4E8E1] font-mono text-xs text-[#252D2A]">
                  {doc.type}
                </span>
                <span className="text-xs font-mono font-medium text-[#69736E]">
                  Version {doc.currentVersion}
                </span>
                <StatusBadge status={doc.status} size="md" />
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold text-[#193D35]">{doc.title}</h1>
              <p className="text-xs text-[#69736E]">
                Department: <strong className="text-[#252D2A]">{doc.department}</strong> &middot;
                Owner: <strong className="text-[#252D2A]">{doc.ownerName}</strong> &middot;
                Classification: <strong className="text-[#252D2A]">{doc.classification}</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="primary"
                disabled={!hasPermission('edit_documents')}
                title={
                  hasPermission('edit_documents')
                    ? 'Open Word-style document editor'
                    : `Restricted for ${currentRole.name}`
                }
                leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                onClick={() => navigate(`/app/editor/${doc.id}`)}
              >
                Edit Document
              </Button>
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<FileDiff className="w-3.5 h-3.5" />}
                onClick={() => navigate(`/app/comparison?doc=${doc.id}`)}
              >
                Compare Versions
              </Button>
              {activeWorkflow ? (
                <Button
                  size="sm"
                  variant="brass"
                  leftIcon={<GitBranch className="w-3.5 h-3.5" />}
                  onClick={() => navigate(`/app/approvals/${activeWorkflow.id}`)}
                >
                  Open Active Workflow
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!hasPermission('start_workflows')}
                  leftIcon={<GitBranch className="w-3.5 h-3.5" />}
                  onClick={() => navigate(`/app/approvals?new=1&doc=${doc.id}`)}
                >
                  Start Approval
                </Button>
              )}
              <Button
                size="sm"
                variant="secondary"
                disabled={!hasPermission('view_audit_trail')}
                leftIcon={<History className="w-3.5 h-3.5" />}
                onClick={() => navigate(`/app/audit-trail?doc=${doc.id}`)}
              >
                Audit Trail
              </Button>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Download className="w-3.5 h-3.5" />}
                onClick={handleDownload}
              >
                Download
              </Button>
            </div>
          </div>

          <div className="mt-5 -mx-5 sm:-mx-6 px-5 sm:px-6 border-t border-[#E4E8E1]">
            <Tabs
              activeTab={activeTab}
              onChange={setActiveTab}
              className="border-b-0"
              tabs={[
                { id: 'overview', label: 'Overview' },
                { id: 'content', label: 'Content' },
                { id: 'versions', label: 'Versions', count: doc.versions.length },
                { id: 'approvals', label: 'Approval History', count: docWorkflows.length },
                { id: 'audit', label: 'Audit History', count: docAudit.length },
                { id: 'related', label: 'Related Documents', count: relatedDocs.length },
              ]}
            />
          </div>
        </Card>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-8 p-5 sm:p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#193D35]">Document Metadata</h2>
                <Button
                  size="xs"
                  variant="secondary"
                  disabled={!hasPermission('edit_documents')}
                  leftIcon={<Sliders className="w-3.5 h-3.5" />}
                  onClick={() => setEditMetaOpen(true)}
                >
                  Edit Metadata
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {[
                  ['Document ID', doc.id],
                  ['Title', doc.title],
                  ['Department', doc.department],
                  ['Document Owner', doc.ownerName],
                  ['Classification', doc.classification],
                  ['Current Version', `Version ${doc.currentVersion}`],
                  ['Creation Date', doc.createdAt],
                  ['Last Modified', doc.lastModified],
                  ['Effective Date', doc.effectiveDate],
                  ['Next Review Date', `${doc.nextReviewDate} (${doc.reviewPeriodMonths} months cycle)`],
                ].map(([label, val]) => (
                  <div key={label} className="p-3 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1]">
                    <p className="text-[11px] text-[#69736E]">{label}</p>
                    <p className="text-xs font-semibold text-[#252D2A] mt-0.5">{val}</p>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#193D35] mb-1.5">Scope &amp; Summary</h3>
                <p className="text-xs text-[#69736E] leading-relaxed">{doc.description}</p>
              </div>
            </Card>

            <Card className="lg:col-span-4 p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="text-sm font-semibold text-[#193D35]">Lifecycle Progress</h2>
                <p className="text-xs text-[#69736E] mt-0.5">Controlled document state machine</p>
              </div>
              <ol className="space-y-3">
                {LIFECYCLE_STEPS.map((stage, idx) => {
                  const done = idx < lifecycleIndex || doc.status === 'Effective';
                  const current = idx === lifecycleIndex && doc.status !== 'Effective';
                  return (
                    <li
                      key={stage}
                      className={`p-3 rounded-[6px] border flex items-center gap-3 text-xs ${
                        current
                          ? 'border-[#193D35] bg-[#E8EEE7]/50 font-semibold text-[#193D35]'
                          : done
                            ? 'border-[#42785B]/30 bg-[#42785B]/5 text-[#2F5D44]'
                            : 'border-[#E4E8E1] bg-white text-[#69736E]'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          done ? 'text-[#42785B]' : current ? 'text-[#193D35]' : 'text-[#D4DCD2]'
                        }`}
                      />
                      <span>{stage}</span>
                    </li>
                  );
                })}
              </ol>

              {activeWorkflow && (
                <div className="p-3.5 rounded-[8px] bg-[#E8EEE7]/70 border border-[#C8D6C7] space-y-2">
                  <p className="text-xs font-semibold text-[#193D35]">
                    Active {activeWorkflow.type} Workflow ({activeWorkflow.id})
                  </p>
                  <p className="text-[11px] text-[#252D2A]">
                    {activeWorkflow.reviewers.filter((r) => r.decision === 'Approved').length} of{' '}
                    {activeWorkflow.reviewers.length} reviewers approved.
                  </p>
                  <Button
                    size="xs"
                    variant="primary"
                    className="w-full"
                    onClick={() => navigate(`/app/approvals/${activeWorkflow.id}`)}
                  >
                    Go to Approval Workflow &rarr;
                  </Button>
                </div>
              )}
            </Card>
          </div>
        )}

        {/* TAB 2: CONTROLLED SOP CONTENT PREVIEW */}
        {activeTab === 'content' && (
          <Card className="p-6 sm:p-10 max-w-4xl mx-auto">
            {/* Controlled Pharmaceutical SOP Header Box */}
            <div className="border border-[#193D35]/30 rounded-[4px] overflow-hidden mb-8">
              <div className="grid grid-cols-1 sm:grid-cols-12 border-b border-[#E4E8E1] bg-[#F7F7F2]">
                <div className="sm:col-span-7 p-4 sm:border-r border-[#E4E8E1]">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#193D35]">
                    Helixor Biopharmaceuticals &middot; Quality Operations
                  </p>
                  <h2 className="text-lg font-semibold text-[#193D35] mt-1">{doc.title}</h2>
                </div>
                <div className="sm:col-span-5 p-4 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[#69736E]">Document ID:</span>
                    <span className="font-mono font-semibold text-[#193D35]">{doc.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#69736E]">Version:</span>
                    <span className="font-mono font-semibold text-[#252D2A]">
                      {currentVersionObj.versionNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#69736E]">Effective Date:</span>
                    <span className="font-mono">{doc.effectiveDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#69736E]">Status:</span>
                    <span className="font-semibold text-[#193D35]">{doc.status}</span>
                  </div>
                </div>
              </div>
              <div className="px-4 py-2 bg-white text-[11px] text-[#69736E] flex flex-wrap justify-between gap-2">
                <span>Department: {doc.department}</span>
                <span>Owner: {doc.ownerName}</span>
                <span>Classification: {doc.classification}</span>
              </div>
            </div>

            {/* Rendered Controlled Content */}
            <div
              className="doc-page-editor"
              dangerouslySetInnerHTML={{ __html: currentVersionObj.contentHtml }}
            />

            {/* Approval Signature Block */}
            <div className="mt-10 pt-6 border-t border-[#E4E8E1]">
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#193D35] mb-3">
                Recorded Electronic Approval Signatures (Simulated Demo)
              </h3>
              {docSignatures.length === 0 ? (
                <p className="text-xs text-[#69736E] italic">
                  No electronic approval signatures have been finalized for this version yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {docSignatures.map((sig) => (
                    <div
                      key={sig.id}
                      className="p-3 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#193D35]">{sig.signerName}</span>
                        <span className="font-mono text-[10px] text-[#69736E]">{sig.id}</span>
                      </div>
                      <p className="text-[11px] text-[#69736E]">
                        {sig.signerRole} &middot; v{sig.documentVersion} &middot; {sig.timestamp}
                      </p>
                      <p className="text-[11px] italic text-[#252D2A]">&ldquo;{sig.meaning}&rdquo;</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        )}

        {/* TAB 3: VERSIONS */}
        {activeTab === 'versions' && (
          <Card className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[#193D35]">Version History</h2>
                <p className="text-xs text-[#69736E]">
                  Every controlled revision is preserved with author attribution and change summary.
                </p>
              </div>
              {doc.versions.length >= 2 && (
                <Button
                  size="xs"
                  variant="primary"
                  leftIcon={<FileDiff className="w-3.5 h-3.5" />}
                  onClick={() => navigate(`/app/comparison?doc=${doc.id}`)}
                >
                  Compare Latest Versions
                </Button>
              )}
            </div>

            <div className="divide-y divide-[#E4E8E1]">
              {[...doc.versions].reverse().map((ver, idx, arr) => {
                const prevVer = arr[idx + 1];
                return (
                  <div
                    key={ver.id}
                    className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#193D35]">
                          Version {ver.versionNumber}
                        </span>
                        <StatusBadge status={ver.status} />
                        {ver.versionNumber === doc.currentVersion && (
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B39A6A]">
                            Current
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#252D2A]">{ver.changeSummary}</p>
                      <p className="text-[11px] text-[#69736E]">
                        Authored by {ver.authorName} &middot; {ver.createdAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {prevVer && (
                        <Button
                          size="xs"
                          variant="secondary"
                          onClick={() =>
                            navigate(
                              `/app/comparison?doc=${doc.id}&a=${prevVer.versionNumber}&b=${ver.versionNumber}`
                            )
                          }
                        >
                          Compare with v{prevVer.versionNumber}
                        </Button>
                      )}
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => exportDocumentToDocx(doc, ver)}
                      >
                        DOCX
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {/* TAB 4: APPROVAL HISTORY */}
        {activeTab === 'approvals' && (
          <div className="space-y-4">
            {docWorkflows.length === 0 ? (
              <Card className="p-6">
                <EmptyState
                  icon={<PenTool className="w-5 h-5" />}
                  title="No approval workflows yet"
                  description="Initiate a parallel, sequential, or hybrid review workflow to collect reviewer signatures."
                  action={
                    <Button
                      size="sm"
                      disabled={!hasPermission('start_workflows')}
                      onClick={() => navigate(`/app/approvals?new=1&doc=${doc.id}`)}
                    >
                      Start Approval Workflow
                    </Button>
                  }
                />
              </Card>
            ) : (
              docWorkflows.map((wf) => (
                <Card key={wf.id} className="p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E4E8E1]">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#193D35]">{wf.id}</span>
                      <span className="text-xs text-[#69736E]">
                        v{wf.documentVersion} &middot; {wf.type} Workflow
                      </span>
                      <StatusBadge status={wf.status} />
                    </div>
                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() => navigate(`/app/approvals/${wf.id}`)}
                    >
                      Inspect Workflow &rarr;
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {wf.reviewers.map((r) => (
                      <div
                        key={r.userId}
                        className="p-3 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1] text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#252D2A]">{r.userName}</span>
                          <StatusBadge status={r.decision} />
                        </div>
                        <p className="text-[11px] text-[#69736E]">
                          {r.department} &middot; {r.userRole}
                        </p>
                        {r.decidedAt && (
                          <p className="text-[11px] font-mono text-[#69736E]">{r.decidedAt}</p>
                        )}
                        {r.signatureId && (
                          <p className="text-[11px] font-mono text-[#193D35]">Sig: {r.signatureId}</p>
                        )}
                        {r.comment && (
                          <p className="text-[11px] italic text-[#252D2A]">&ldquo;{r.comment}&rdquo;</p>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {/* TAB 5: AUDIT HISTORY */}
        {activeTab === 'audit' && (
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[#193D35]">Document Audit Events</h2>
              <Button
                size="xs"
                variant="secondary"
                disabled={!hasPermission('view_audit_trail')}
                onClick={() => navigate(`/app/audit-trail?doc=${doc.id}`)}
              >
                Open in Audit Trail &rarr;
              </Button>
            </div>
            {docAudit.length === 0 ? (
              <p className="text-xs text-[#69736E] py-6 text-center">No audit events recorded.</p>
            ) : (
              <div className="space-y-2.5">
                {docAudit.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3.5 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1] text-xs space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[#193D35]">
                        <span className="font-mono mr-2">{ev.id}</span>
                        {ev.action}
                      </span>
                      <span className="font-mono text-[11px] text-[#69736E]">{ev.timestamp}</span>
                    </div>
                    <p className="text-[#252D2A]">{ev.reason}</p>
                    {(ev.previousValue || ev.newValue) && (
                      <div className="flex flex-wrap gap-3 text-[11px] pt-1">
                        {ev.previousValue && (
                          <span className="text-[#87413D]">Previous: {ev.previousValue}</span>
                        )}
                        {ev.newValue && (
                          <span className="text-[#2F5D44]">New: {ev.newValue}</span>
                        )}
                      </div>
                    )}
                    <p className="text-[11px] text-[#69736E]">
                      Actor: {ev.userName} ({ev.userRole}) &middot; Source: {ev.source}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {/* TAB 6: RELATED DOCUMENTS */}
        {activeTab === 'related' && (
          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#193D35]">Cross-Referenced Controlled Records</h2>
            {relatedDocs.length === 0 ? (
              <p className="text-xs text-[#69736E]">No linked controlled documents.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {relatedDocs.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => navigate(`/app/documents/${rel.id}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') navigate(`/app/documents/${rel.id}`);
                    }}
                    className="p-3.5 rounded-[6px] border border-[#E4E8E1] hover:border-[#A8B9A8] flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Link2 className="w-3.5 h-3.5 text-[#193D35]" />
                        <span className="font-mono text-xs font-semibold text-[#193D35]">{rel.id}</span>
                        <span className="text-[11px] text-[#69736E]">v{rel.currentVersion}</span>
                      </div>
                      <p className="text-xs font-medium text-[#252D2A] mt-1 truncate">{rel.title}</p>
                    </div>
                    <StatusBadge status={rel.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}
      </div>

      {/* Edit Metadata Modal (Demonstrates Before/After Audit Logging) */}
      <Modal
        open={editMetaOpen}
        onClose={() => setEditMetaOpen(false)}
        title={`Edit Metadata — ${doc.id}`}
        subtitle="Changes record before-and-after values and reason for change in the Audit Trail."
        footer={
          <>
            <Button size="sm" variant="secondary" onClick={() => setEditMetaOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" variant="primary" onClick={handleSaveMeta}>
              Save Metadata Changes
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveMeta} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#252D2A] mb-1">
                Review Period (Months)
              </label>
              <select
                value={metaReviewMonths}
                onChange={(e) => setMetaReviewMonths(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px] bg-white"
              >
                <option value={6}>6 Months</option>
                <option value={12}>12 Months</option>
                <option value={24}>24 Months</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#252D2A] mb-1">
                Next Review Date
              </label>
              <input
                type="date"
                value={metaNextReview}
                onChange={(e) => setMetaNextReview(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#252D2A] mb-1">Description</label>
            <textarea
              rows={3}
              value={metaDesc}
              onChange={(e) => setMetaDesc(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#252D2A] mb-1">
              Reason for Change (Audit Attribution)
            </label>
            <input
              value={metaReason}
              onChange={(e) => setMetaReason(e.target.value)}
              placeholder="e.g., Updated following quality review"
              className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px]"
            />
          </div>
        </form>
      </Modal>
    </AppShell>
  );
};
