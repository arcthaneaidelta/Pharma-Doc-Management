import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Lock,
  Unlock,
  FileText,
  FileDiff,
  MessageSquare,
  PenTool,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  Clock,
  GitBranch,
} from 'lucide-react';
import { AppShell } from '../../components/app/AppShell';
import { ElectronicSignatureModal } from '../../components/app/ElectronicSignatureModal';
import { Avatar, Button, Card, EmptyState, Modal, StatusBadge } from '../../components/ui/DesignSystem';
import { useVeridianStore } from '../../store/useVeridianStore';
import type { SignatureMeaning, WorkflowReviewer } from '../../types/dms';

export const ApprovalDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    workflows,
    documents,
    signatures,
    getCurrentUser,
    getCurrentRole,
    hasPermission,
    submitReviewerDecision,
    finalizeWorkflow,
    addDocumentComment,
    createWorkflow,
    pushToast,
  } = useVeridianStore();

  const currentUser = getCurrentUser();
  const currentRole = getCurrentRole();
  const wf = workflows.find((w) => w.id === id);

  const [sigModal, setSigModal] = useState<{
    mode: 'approve' | 'finalize' | 'reject';
    reviewer?: WorkflowReviewer;
  } | null>(null);

  const [commentTarget, setCommentTarget] = useState<WorkflowReviewer | null>(null);
  const [commentText, setCommentText] = useState('');

  if (!wf) {
    return (
      <AppShell>
        <EmptyState
          icon={<GitBranch className="w-5 h-5" />}
          title="Workflow not found"
          description={`Approval workflow "${id}" could not be located.`}
          action={<Button onClick={() => navigate('/app/approvals')}>Return to Workflows</Button>}
        />
      </AppShell>
    );
  }

  const doc = documents.find((d) => d.id === wf.documentId);
  const wfSignatures = signatures.filter((s) => s.workflowId === wf.id);

  const approvedCount = wf.reviewers.filter((r) => r.decision === 'Approved').length;
  const pendingCount = wf.reviewers.filter((r) => r.decision === 'Pending').length;
  const totalReviewers = wf.reviewers.length;
  const progressPct = totalReviewers > 0 ? Math.round((approvedCount / totalReviewers) * 100) : 0;

  const canApprovePerm = hasPermission('approve_documents') && hasPermission('apply_signatures');
  const canRejectPerm = hasPermission('reject_documents') && hasPermission('apply_signatures');

  const isReviewerUnlocked = (rev: WorkflowReviewer): boolean => {
    if (wf.status === 'Rejected' || wf.status === 'Completed') return false;
    if (rev.decision !== 'Pending') return false;
    if (wf.type === 'Sequential') {
      return !wf.reviewers.some((r) => r.order < rev.order && r.decision !== 'Approved');
    }
    return true;
  };

  const canFinalize =
    wf.status === 'Awaiting Final Approval' && canApprovePerm;

  const handleSignatureConfirm = ({
    meaning,
    comment,
  }: {
    meaning: SignatureMeaning;
    comment: string;
  }) => {
    if (!sigModal) return;
    if (sigModal.mode === 'finalize') {
      const res = finalizeWorkflow({ workflowId: wf.id, meaning, comment });
      if (!res.ok && res.error) {
        pushToast({ title: 'Finalization blocked', description: res.error, variant: 'error' });
      }
      return;
    }

    if (sigModal.reviewer) {
      const res = submitReviewerDecision({
        workflowId: wf.id,
        reviewerUserId: sigModal.reviewer.userId,
        decision: sigModal.mode === 'approve' ? 'Approved' : 'Rejected',
        meaning,
        comment,
      });
      if (!res.ok && res.error) {
        pushToast({ title: 'Action blocked', description: res.error, variant: 'error' });
      }
    }
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentTarget || !commentText.trim() || !doc) return;
    addDocumentComment(doc.id, wf.documentVersion, {
      authorId: commentTarget.userId,
      authorName: commentTarget.userName,
      authorRole: commentTarget.userRole,
      section: `Workflow ${wf.id} Review`,
      text: commentText.trim(),
      resolved: false,
      type: 'comment',
    });
    pushToast({
      title: `Review comment recorded`,
      description: `Attached to ${doc.id} v${wf.documentVersion} by ${commentTarget.userName}.`,
      variant: 'success',
    });
    setCommentText('');
    setCommentTarget(null);
  };

  const handleInitiateRevisedCycle = () => {
    const nextWf = createWorkflow({
      documentId: wf.documentId,
      type: wf.type,
      approvalRule: wf.approvalRule,
      reviewerIds: wf.reviewers.map((r) => r.userId),
      finalApproverId: wf.finalApproverId,
      dueDate: '2027-01-05',
    });
    if (nextWf) navigate(`/app/approvals/${nextWf.id}`);
  };

  return (
    <AppShell
      breadcrumbs={[
        { label: 'Workspace', onClick: () => navigate('/app/dashboard') },
        { label: 'Approval Workflows', onClick: () => navigate('/app/approvals') },
        { label: wf.id },
      ]}
    >
      <div className="space-y-5 animate-enter">
        {/* Workflow Header Card */}
        <Card className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-[5px] bg-[#193D35] text-white font-mono text-xs font-semibold">
                  {wf.documentId}
                </span>
                <span className="font-mono text-xs text-[#69736E]">Version {wf.documentVersion}</span>
                <span className="px-2 py-0.5 rounded bg-[#E8EEE7] text-[#193D35] text-[11px] font-semibold">
                  {wf.type} Approval
                </span>
                <StatusBadge status={wf.status} size="md" />
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold text-[#193D35]">
                {wf.documentTitle}
              </h1>
              <p className="text-xs text-[#69736E]">
                Workflow ID: <span className="font-mono text-[#252D2A]">{wf.id}</span> &middot;
                Initiated by <strong className="text-[#252D2A]">{wf.initiatedByName}</strong> on{' '}
                {wf.initiatedAt} &middot; Target Due: <span className="font-mono">{wf.dueDate}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<FileText className="w-3.5 h-3.5" />}
                onClick={() => navigate(`/app/documents/${wf.documentId}`)}
              >
                Open Document
              </Button>
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<FileDiff className="w-3.5 h-3.5" />}
                onClick={() => navigate(`/app/comparison?doc=${wf.documentId}`)}
              >
                Compare Previous Version
              </Button>
            </div>
          </div>

          {/* Parallel Approval Rule Progress Banner */}
          <div
            className={`p-4 rounded-[8px] border ${
              wf.status === 'Rejected'
                ? 'bg-[#A95752]/8 border-[#A95752]/30'
                : wf.status === 'Completed'
                  ? 'bg-[#42785B]/10 border-[#42785B]/30'
                  : wf.status === 'Awaiting Final Approval'
                    ? 'bg-[#42785B]/8 border-[#42785B]/35'
                    : 'bg-[#F7F7F2] border-[#E4E8E1]'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {wf.status === 'Rejected' ? (
                    <XCircle className="w-4 h-4 text-[#A95752]" />
                  ) : wf.status === 'Completed' || wf.status === 'Awaiting Final Approval' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#42785B]" />
                  ) : (
                    <Lock className="w-4 h-4 text-[#B18A43]" />
                  )}
                  <h2 className="text-sm font-semibold text-[#193D35]">
                    {wf.status === 'Rejected'
                      ? 'Workflow Rejected — Final Approval Permanently Blocked'
                      : wf.status === 'Completed'
                        ? 'Final Approval Completed — Document Released as Effective'
                        : wf.status === 'Awaiting Final Approval'
                          ? 'All Required Approvals Completed'
                          : `${wf.type} Approval In Progress — Final Approval Locked`}
                  </h2>
                </div>
                <p className="text-xs text-[#69736E]">
                  {wf.status === 'Rejected'
                    ? `Rejection reason: "${wf.rejectionReason}". Initiate a revised workflow cycle after addressing the required document changes.`
                    : wf.status === 'Completed'
                      ? `Final quality release signed by ${wf.finalApproverName} on ${wf.finalApprovedAt} (${wf.finalSignatureId}).`
                      : wf.status === 'Awaiting Final Approval'
                        ? `All ${totalReviewers} mandatory reviewers have approved. Ready for final release signature by ${wf.finalApproverName}.`
                        : `${approvedCount} of ${totalReviewers} mandatory reviewers approved (${pendingCount} remaining). This document cannot receive final approval until every required reviewer completes their approval.`}
                </p>
              </div>

              <div className="w-full md:w-64 shrink-0 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#252D2A]">Reviewer Completion</span>
                  <span className="font-mono font-semibold text-[#193D35]">
                    {approvedCount}/{totalReviewers} ({progressPct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-white border border-[#E4E8E1] rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 rounded-full ${
                      wf.status === 'Rejected'
                        ? 'bg-[#A95752]'
                        : approvedCount === totalReviewers
                          ? 'bg-[#42785B]'
                          : 'bg-[#193D35]'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {!canApprovePerm && (
            <div className="px-4 py-2.5 rounded-[6px] bg-[#B18A43]/10 border border-[#B18A43]/30 text-xs text-[#87672C] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                Active role <strong>{currentRole.name}</strong> does not have approval or electronic
                signature permissions. Switch roles in the sidebar to test signing actions.
              </span>
            </div>
          )}
        </Card>

        {/* Reviewer Cards Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#193D35]">
              Assigned Reviewers ({wf.type === 'Parallel' ? 'Simultaneous Review' : `${wf.type} Order`})
            </h2>
            <span className="text-xs text-[#69736E]">
              In demo mode, you can act on each reviewer card to simulate multi-department sign-off.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {wf.reviewers.map((rev) => {
              const unlocked = isReviewerUnlocked(rev);
              const sequentialLocked =
                wf.type === 'Sequential' &&
                rev.decision === 'Pending' &&
                wf.status === 'In Progress' &&
                !unlocked;

              return (
                <Card
                  key={rev.userId}
                  className={`p-5 flex flex-col justify-between gap-4 transition-all ${
                    rev.decision === 'Approved'
                      ? 'border-[#42785B]/45 bg-[#42785B]/[0.02]'
                      : rev.decision === 'Rejected'
                        ? 'border-[#A95752]/45 bg-[#A95752]/[0.02]'
                        : ''
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <Avatar
                          initials={rev.userName
                            .split(' ')
                            .map((p) => p[0])
                            .join('')}
                          name={rev.userName}
                          size="md"
                          tone={
                            rev.decision === 'Approved'
                              ? 'forest'
                              : rev.decision === 'Rejected'
                                ? 'brass'
                                : 'sage'
                          }
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#252D2A]">{rev.userName}</p>
                          <p className="text-xs text-[#69736E]">{rev.department}</p>
                        </div>
                      </div>
                      <StatusBadge status={rev.decision} />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#69736E]">
                      <span className="px-2 py-0.5 rounded bg-[#F7F7F2] border border-[#E4E8E1]">
                        {rev.userRole}
                      </span>
                      {rev.isMandatory && (
                        <span className="px-2 py-0.5 rounded bg-[#E8EEE7] text-[#193D35] font-medium">
                          Mandatory
                        </span>
                      )}
                      {wf.type === 'Sequential' && (
                        <span className="px-2 py-0.5 rounded bg-[#F7F7F2] font-mono">
                          Stage {rev.order}
                        </span>
                      )}
                    </div>

                    {rev.decision !== 'Pending' ? (
                      <div className="p-3 rounded-[6px] bg-white border border-[#E4E8E1] text-xs space-y-1">
                        <p className="font-mono text-[11px] text-[#69736E]">
                          {rev.decidedAt} &middot; {rev.signatureId ?? 'Recorded'}
                        </p>
                        {rev.comment && (
                          <p className="text-[#252D2A] italic">&ldquo;{rev.comment}&rdquo;</p>
                        )}
                      </div>
                    ) : sequentialLocked ? (
                      <div className="p-3 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1] text-xs text-[#69736E] flex items-center gap-2">
                        <Lock className="w-3.5 h-3.5 text-[#B18A43] shrink-0" />
                        <span>Locked until Stage {rev.order - 1} reviewer approves.</span>
                      </div>
                    ) : (
                      <p className="text-xs text-[#69736E]">
                        Ready for independent document review, annotation, and electronic signature.
                      </p>
                    )}
                  </div>

                  {/* Per-reviewer actions */}
                  <div className="space-y-2 pt-3 border-t border-[#E4E8E1]">
                    {rev.decision === 'Pending' && wf.status === 'In Progress' && (
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          size="xs"
                          variant="primary"
                          disabled={!unlocked || !canApprovePerm}
                          leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                          onClick={() => setSigModal({ mode: 'approve', reviewer: rev })}
                        >
                          Approve
                        </Button>
                        <Button
                          size="xs"
                          variant="secondary"
                          disabled={!unlocked || !canRejectPerm}
                          leftIcon={<XCircle className="w-3.5 h-3.5 text-[#A95752]" />}
                          onClick={() => setSigModal({ mode: 'reject', reviewer: rev })}
                        >
                          Reject
                        </Button>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/app/documents/${wf.documentId}`)}
                        className="text-[11px] font-medium text-[#193D35] hover:underline cursor-pointer"
                      >
                        Inspect SOP
                      </button>
                      <button
                        type="button"
                        onClick={() => setCommentTarget(rev)}
                        className="text-[11px] font-medium text-[#69736E] hover:text-[#193D35] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <MessageSquare className="w-3 h-3" /> Add Comment
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Final Release Gate & Dynamic Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Final Approval Gate Card */}
          <Card className="lg:col-span-5 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#69736E]">
                  Designated Final Approver
                </span>
                {wf.status === 'Completed' ? (
                  <StatusBadge status="Completed" />
                ) : wf.status === 'Rejected' ? (
                  <StatusBadge status="Rejected" />
                ) : wf.status === 'Awaiting Final Approval' ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2F5D44] bg-[#42785B]/12 px-2.5 py-0.5 rounded-full">
                    <Unlock className="w-3 h-3" /> Unlocked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#87672C] bg-[#B18A43]/12 px-2.5 py-0.5 rounded-full">
                    <Lock className="w-3 h-3" /> Locked
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 p-3 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1]">
                <Avatar
                  initials={(wf.finalApproverName ?? 'AM')
                    .split(' ')
                    .map((p) => p[0])
                    .join('')}
                  size="md"
                  tone="forest"
                />
                <div>
                  <p className="text-sm font-semibold text-[#193D35]">
                    {wf.finalApproverName ?? 'Alex Morgan'}
                  </p>
                  <p className="text-xs text-[#69736E]">
                    {wf.finalApproverRole ?? 'Quality Assurance Manager'}
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#69736E] leading-relaxed">
                {wf.status === 'Rejected'
                  ? 'Final approval is permanently prevented for rejected workflows. Once revisions are made, launch a new review cycle.'
                  : wf.status === 'Completed'
                    ? `Final quality approval signed on ${wf.finalApprovedAt}. ${wf.documentId} v${wf.documentVersion} is now Effective and prior effective versions were archived.`
                    : wf.status === 'Awaiting Final Approval'
                      ? 'Every mandatory departmental approval is complete. Apply the final electronic release signature to make this document Effective.'
                      : `Final release button remains disabled while ${pendingCount} mandatory reviewer(s) remain pending.`}
              </p>
            </div>

            {wf.status === 'Rejected' ? (
              <Button
                variant="secondary"
                size="md"
                className="w-full"
                disabled={!hasPermission('start_workflows')}
                leftIcon={<RotateCcw className="w-4 h-4" />}
                onClick={handleInitiateRevisedCycle}
              >
                Initiate Revised Workflow Cycle
              </Button>
            ) : (
              <Button
                variant={wf.status === 'Completed' ? 'subtle' : 'primary'}
                size="md"
                className="w-full"
                disabled={!canFinalize}
                leftIcon={
                  wf.status === 'Completed' ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <PenTool className="w-4 h-4" />
                  )
                }
                onClick={() => setSigModal({ mode: 'finalize' })}
              >
                {wf.status === 'Completed'
                  ? 'Final Approval Completed'
                  : wf.status === 'Awaiting Final Approval'
                    ? 'Complete Final Approval & Release'
                    : `Locked (${pendingCount} Reviewer${pendingCount === 1 ? '' : 's'} Pending)`}
              </Button>
            )}
          </Card>

          {/* Dynamic Approval Timeline */}
          <Card className="lg:col-span-7 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#193D35]">Dynamic Approval Timeline</h2>
              <span className="text-[11px] text-[#69736E]">{wf.timeline.length} events</span>
            </div>
            <ol className="relative border-l border-[#D4DCD2] ml-2.5 space-y-4">
              {wf.timeline.map((item) => {
                const dotColor =
                  item.kind === 'rejected'
                    ? 'bg-[#A95752]'
                    : item.kind === 'approved' || item.kind === 'finalized' || item.kind === 'ready'
                      ? 'bg-[#42785B]'
                      : 'bg-[#193D35]';
                return (
                  <li key={item.id} className="pl-5 relative">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${dotColor} absolute -left-[5.5px] top-1 ring-4 ring-white`}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#193D35]">{item.label}</p>
                      <span className="text-[11px] font-mono text-[#69736E]">{item.timestamp}</span>
                    </div>
                    <p className="text-xs text-[#69736E] mt-0.5">{item.detail}</p>
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>

        {/* Electronic Signature Records Section */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#193D35]" />
              <h2 className="text-sm font-semibold text-[#193D35]">
                Recorded Electronic Signatures ({wfSignatures.length})
              </h2>
            </div>
            <span className="text-[11px] text-[#69736E]">
              Illustrative demo signature records — persisted locally
            </span>
          </div>

          {wfSignatures.length === 0 ? (
            <div className="p-6 text-center rounded-[6px] bg-[#F7F7F2] border border-dashed border-[#D4DCD2] text-xs text-[#69736E]">
              No electronic signatures recorded yet for this workflow. Click <strong>Approve</strong>{' '}
              on any reviewer card above to experience the signature confirmation flow.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {wfSignatures.map((sig) => (
                <div
                  key={sig.id}
                  className="p-4 rounded-[8px] bg-[#F7F7F2] border border-[#E4E8E1] text-xs space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E4E8E1]">
                    <span className="font-mono font-semibold text-[#193D35]">{sig.id}</span>
                    <StatusBadge
                      status={sig.decision === 'Rejected' ? 'Rejected' : 'Approved'}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-[#69736E] block">Signer</span>
                      <span className="font-semibold text-[#252D2A]">{sig.signerName}</span>
                    </div>
                    <div>
                      <span className="text-[#69736E] block">User ID / Role</span>
                      <span className="text-[#252D2A]">
                        {sig.signerId} &middot; {sig.signerRole}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#69736E] block">Document &amp; Version</span>
                      <span className="font-mono text-[#193D35]">
                        {sig.documentId} v{sig.documentVersion}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#69736E] block">Timestamp</span>
                      <span className="font-mono text-[#252D2A]">{sig.timestamp}</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded bg-white border border-[#E4E8E1] italic text-[#252D2A]">
                    &ldquo;{sig.meaning}&rdquo;
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#69736E] font-mono">
                    <span>Auth: {sig.authMethod}</span>
                    <span title="Illustrative demo checksum only">{sig.illustrativeChecksum}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Electronic Signature Dialog */}
      {sigModal && (
        <ElectronicSignatureModal
          open={true}
          onClose={() => setSigModal(null)}
          mode={sigModal.mode}
          signerName={
            sigModal.mode === 'finalize'
              ? currentUser.name
              : sigModal.reviewer?.userName ?? currentUser.name
          }
          signerId={
            sigModal.mode === 'finalize'
              ? currentUser.id
              : sigModal.reviewer?.userId ?? currentUser.id
          }
          signerRole={
            sigModal.mode === 'finalize'
              ? currentRole.name
              : sigModal.reviewer?.userRole ?? currentRole.name
          }
          documentId={wf.documentId}
          documentTitle={wf.documentTitle}
          documentVersion={wf.documentVersion}
          onConfirm={handleSignatureConfirm}
        />
      )}

      {/* Reviewer Comment Modal */}
      <Modal
        open={commentTarget !== null}
        onClose={() => setCommentTarget(null)}
        title={`Add Review Comment — ${commentTarget?.userName ?? ''}`}
        subtitle={`${wf.documentId} Version ${wf.documentVersion}`}
        size="sm"
        footer={
          <>
            <Button size="sm" variant="secondary" onClick={() => setCommentTarget(null)}>
              Cancel
            </Button>
            <Button size="sm" variant="primary" onClick={handleSubmitComment}>
              Save Comment
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmitComment} className="space-y-3">
          <textarea
            rows={4}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Record departmental review feedback or compliance observation..."
            className="w-full px-3 py-2 text-xs border border-[#D4DCD2] rounded-[6px] focus:border-[#193D35] focus:outline-none"
          />
        </form>
      </Modal>
    </AppShell>
  );
};
