import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus,
  GitBranch,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowRight,
  ArrowLeft,
  Check,
  Users,
} from 'lucide-react';
import { AppShell } from '../../components/app/AppShell';
import { Avatar, Button, Card, EmptyState, Modal, StatusBadge, Tabs } from '../../components/ui/DesignSystem';
import { useVeridianStore } from '../../store/useVeridianStore';
import type { ApprovalRule, WorkflowType } from '../../types/dms';

export const ApprovalsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { documents, workflows, users, getCurrentUser, getCurrentRole, hasPermission, createWorkflow } =
    useVeridianStore();
  const currentUser = getCurrentUser();
  const currentRole = getCurrentRole();

  const [filterTab, setFilterTab] = useState<string>(searchParams.get('filter') ?? 'all');
  const [builderOpen, setBuilderOpen] = useState(false);

  // 6-step Workflow Builder state
  const [step, setStep] = useState(1);
  const [selectedDocId, setSelectedDocId] = useState(documents[0]?.id ?? 'SOP-0042');
  const [workflowType, setWorkflowType] = useState<WorkflowType>('Parallel');
  const [reviewerIds, setReviewerIds] = useState<string[]>(['usr-sarah', 'usr-daniel', 'usr-emily']);
  const [approvalRule, setApprovalRule] = useState<ApprovalRule>('all_must_approve');
  const [minApprovals, setMinApprovals] = useState(2);
  const [finalApproverId, setFinalApproverId] = useState('usr-alex');
  const [dueDate, setDueDate] = useState('2026-12-30');

  useEffect(() => {
    if (searchParams.get('new') === '1' && hasPermission('start_workflows')) {
      const preDoc = searchParams.get('doc');
      if (preDoc && documents.some((d) => d.id === preDoc)) {
        setSelectedDocId(preDoc);
      }
      setBuilderOpen(true);
    }
  }, [searchParams, documents, hasPermission]);

  const filteredWorkflows = useMemo(() => {
    return workflows.filter((wf) => {
      if (filterTab === 'mine') {
        const isPendingReviewer = wf.reviewers.some(
          (r) => r.userId === currentUser.id && r.decision === 'Pending'
        );
        const isPendingFinal =
          wf.status === 'Awaiting Final Approval' && wf.finalApproverId === currentUser.id;
        return (isPendingReviewer && wf.status === 'In Progress') || isPendingFinal;
      }
      if (filterTab === 'all') return true;
      return wf.status === filterTab;
    });
  }, [workflows, filterTab, currentUser.id]);

  const counts = {
    all: workflows.length,
    mine: workflows.filter(
      (wf) =>
        (wf.status === 'In Progress' &&
          wf.reviewers.some((r) => r.userId === currentUser.id && r.decision === 'Pending')) ||
        (wf.status === 'Awaiting Final Approval' && wf.finalApproverId === currentUser.id)
    ).length,
    inProgress: workflows.filter((w) => w.status === 'In Progress').length,
    awaitingFinal: workflows.filter((w) => w.status === 'Awaiting Final Approval').length,
    completed: workflows.filter((w) => w.status === 'Completed').length,
    rejected: workflows.filter((w) => w.status === 'Rejected').length,
  };

  const toggleReviewer = (uid: string) => {
    setReviewerIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const closeBuilder = () => {
    setBuilderOpen(false);
    setStep(1);
    if (searchParams.get('new')) {
      searchParams.delete('new');
      searchParams.delete('doc');
      setSearchParams(searchParams);
    }
  };

  const handleLaunchWorkflow = () => {
    const wf = createWorkflow({
      documentId: selectedDocId,
      type: workflowType,
      approvalRule,
      minimumApprovals: approvalRule === 'minimum_required' ? minApprovals : undefined,
      reviewerIds,
      finalApproverId: finalApproverId || undefined,
      dueDate,
    });
    closeBuilder();
    if (wf) navigate(`/app/approvals/${wf.id}`);
  };

  const sop42Wf = workflows.find((w) => w.id === 'WF-2026-042');
  const selectedDoc = documents.find((d) => d.id === selectedDocId);

  return (
    <AppShell
      breadcrumbs={[
        { label: 'Workspace', onClick: () => navigate('/app/dashboard') },
        { label: 'Approval Workflows' },
      ]}
    >
      <div className="space-y-5 animate-enter">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#193D35]">Approval Workflows</h1>
            <p className="text-sm text-[#69736E] mt-0.5">
              Coordinate parallel, sequential, and hybrid multi-reviewer sign-offs with mandatory release gates.
            </p>
          </div>
          <Button
            size="sm"
            variant="primary"
            disabled={!hasPermission('start_workflows')}
            title={
              hasPermission('start_workflows')
                ? 'Launch new approval workflow'
                : `Restricted for ${currentRole.name}`
            }
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => setBuilderOpen(true)}
          >
            Create Workflow
          </Button>
        </div>

        {/* Featured Parallel Approval Spotlight (SOP-0042) */}
        {sop42Wf && (
          <div className="bg-[#193D35] text-[#F7F7F2] rounded-[8px] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border border-[#244A40]">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#B39A6A] text-[#193D35] text-[10px] font-bold uppercase tracking-wider">
                  Featured Parallel Demo
                </span>
                <span className="font-mono text-xs text-[#E8EEE7]">
                  {sop42Wf.documentId} &middot; Version {sop42Wf.documentVersion}
                </span>
                <span className="text-xs text-[#A8B9A8]">({sop42Wf.status})</span>
              </div>
              <h2 className="text-base font-semibold">
                {sop42Wf.documentTitle} — Simultaneous Multi-Department Approval
              </h2>
              <p className="text-xs text-[#E8EEE7]/80 max-w-2xl">
                Requires independent approval signatures from Sarah Mitchell (QA), Daniel Brooks
                (Manufacturing), and Emily Carter (Regulatory Affairs). Final approval stays locked
                until 3/3 complete.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="text-right">
                <p className="text-xs font-semibold">
                  {sop42Wf.reviewers.filter((r) => r.decision === 'Approved').length} /{' '}
                  {sop42Wf.reviewers.length} Approved
                </p>
                <p className="text-[11px] text-[#A8B9A8]">Parallel Rule Active</p>
              </div>
              <Button
                size="sm"
                variant="brass"
                onClick={() => navigate(`/app/approvals/${sop42Wf.id}`)}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Open Parallel Review
              </Button>
            </div>
          </div>
        )}

        {/* Filter Tabs & Table */}
        <Card className="overflow-hidden">
          <div className="px-4 pt-2 border-b border-[#E4E8E1] bg-white">
            <Tabs
              activeTab={filterTab}
              onChange={setFilterTab}
              className="border-b-0"
              tabs={[
                { id: 'all', label: 'All Workflows', count: counts.all },
                { id: 'mine', label: 'Awaiting My Review', count: counts.mine },
                { id: 'In Progress', label: 'In Progress', count: counts.inProgress },
                { id: 'Awaiting Final Approval', label: 'Awaiting Final Approval', count: counts.awaitingFinal },
                { id: 'Completed', label: 'Completed', count: counts.completed },
                { id: 'Rejected', label: 'Rejected', count: counts.rejected },
              ]}
            />
          </div>

          {filteredWorkflows.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<GitBranch className="w-5 h-5" />}
                title="No workflows in this stage"
                description="Switch tabs or initiate a new approval workflow for any draft or updated controlled document."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F7F2] border-b border-[#E4E8E1] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#69736E]">
                    <th className="py-3 px-4">Document</th>
                    <th className="py-3 px-3">Ver</th>
                    <th className="py-3 px-3">Workflow Type</th>
                    <th className="py-3 px-3">Initiated By</th>
                    <th className="py-3 px-3">Reviewers</th>
                    <th className="py-3 px-3">Progress</th>
                    <th className="py-3 px-3">Current Stage</th>
                    <th className="py-3 px-3">Initiated</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E8E1] text-xs">
                  {filteredWorkflows.map((wf) => {
                    const approved = wf.reviewers.filter((r) => r.decision === 'Approved').length;
                    const total = wf.reviewers.length;
                    const pct = total > 0 ? Math.round((approved / total) * 100) : 0;
                    return (
                      <tr
                        key={wf.id}
                        onClick={() => navigate(`/app/approvals/${wf.id}`)}
                        className="hover:bg-[#F7F7F2]/80 transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-4 min-w-[220px]">
                          <p className="font-mono text-xs font-semibold text-[#193D35]">
                            {wf.documentId}
                            <span className="ml-2 text-[10px] font-normal text-[#69736E]">{wf.id}</span>
                          </p>
                          <p className="font-medium text-[#252D2A] mt-0.5">{wf.documentTitle}</p>
                        </td>
                        <td className="py-3.5 px-3 font-mono text-[#252D2A]">v{wf.documentVersion}</td>
                        <td className="py-3.5 px-3">
                          <span className="px-2 py-0.5 rounded bg-[#E8EEE7] text-[#193D35] text-[11px] font-medium">
                            {wf.type}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-[#69736E] whitespace-nowrap">
                          {wf.initiatedByName}
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex items-center -space-x-1.5">
                            {wf.reviewers.map((r) => (
                              <Avatar
                                key={r.userId}
                                initials={r.userName
                                  .split(' ')
                                  .map((p) => p[0])
                                  .join('')}
                                name={`${r.userName} (${r.department}): ${r.decision}`}
                                size="xs"
                                tone={
                                  r.decision === 'Approved'
                                    ? 'forest'
                                    : r.decision === 'Rejected'
                                      ? 'brass'
                                      : 'sage'
                                }
                                className="ring-2 ring-white"
                              />
                            ))}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 min-w-[125px]">
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="font-medium text-[#252D2A]">
                              {approved}/{total}
                            </span>
                            <span className="text-[#69736E]">{pct}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-[#E8EEE7] rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                wf.status === 'Rejected'
                                  ? 'bg-[#A95752]'
                                  : approved === total
                                    ? 'bg-[#42785B]'
                                    : 'bg-[#193D35]'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <StatusBadge status={wf.status} />
                        </td>
                        <td className="py-3.5 px-3 font-mono text-[11px] text-[#69736E] whitespace-nowrap">
                          {wf.initiatedAt.split(' ')[0]}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Button
                            size="xs"
                            variant="secondary"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/app/approvals/${wf.id}`);
                            }}
                          >
                            Review
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* ─── 6-STEP INTERACTIVE WORKFLOW BUILDER MODAL ───────────────────── */}
      <Modal
        open={builderOpen}
        onClose={closeBuilder}
        title="Launch Approval Workflow"
        subtitle={`Step ${step} of 6 — ${
          [
            'Select Document',
            'Select Workflow Type',
            'Assign Reviewers',
            'Configure Approval Rules',
            'Set Deadline',
            'Review & Launch',
          ][step - 1]
        }`}
        size="lg"
        footer={
          <div className="w-full flex items-center justify-between">
            <div>
              {step > 1 && (
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
                  onClick={() => setStep((s) => s - 1)}
                >
                  Back
                </Button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="ghost" onClick={closeBuilder}>
                Cancel
              </Button>
              {step < 6 ? (
                <Button
                  size="sm"
                  variant="primary"
                  disabled={step === 3 && reviewerIds.length === 0}
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  onClick={() => setStep((s) => s + 1)}
                >
                  Continue
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<Check className="w-3.5 h-3.5" />}
                  onClick={handleLaunchWorkflow}
                >
                  Launch Workflow
                </Button>
              )}
            </div>
          </div>
        }
      >
        {/* 6-step bar */}
        <div className="grid grid-cols-6 gap-1.5 mb-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className={`h-1.5 rounded-full ${
                step > n ? 'bg-[#42785B]' : step === n ? 'bg-[#193D35]' : 'bg-[#E4E8E1]'
              }`}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-[#193D35]">
              Select Controlled Document for Approval
            </label>
            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {documents.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`w-full p-3 rounded-[6px] border text-left flex items-center justify-between gap-3 cursor-pointer ${
                    selectedDocId === doc.id
                      ? 'border-[#193D35] bg-[#E8EEE7]/50'
                      : 'border-[#E4E8E1] hover:border-[#A8B9A8]'
                  }`}
                >
                  <div>
                    <p className="text-xs font-semibold text-[#193D35]">
                      <span className="font-mono mr-2">{doc.id}</span>
                      {doc.title}
                    </p>
                    <p className="text-[11px] text-[#69736E] mt-0.5">
                      Version {doc.currentVersion} &middot; {doc.department} &middot; Owner: {doc.ownerName}
                    </p>
                  </div>
                  <StatusBadge status={doc.status} />
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(
              [
                {
                  type: 'Parallel' as const,
                  title: 'Parallel Approval',
                  desc: 'All assigned reviewers inspect and sign simultaneously. Final approval unlocks once rules are satisfied.',
                },
                {
                  type: 'Sequential' as const,
                  title: 'Sequential Approval',
                  desc: 'Enforces strict reviewer ordering: Reviewer 2 unlocks only after Reviewer 1 approves.',
                },
                {
                  type: 'Hybrid' as const,
                  title: 'Hybrid Approval',
                  desc: 'Concurrent departmental reviews followed by a designated Quality Assurance final release gate.',
                },
              ] as const
            ).map((opt) => (
              <button
                key={opt.type}
                type="button"
                onClick={() => setWorkflowType(opt.type)}
                className={`p-4 rounded-[8px] border text-left space-y-2 cursor-pointer ${
                  workflowType === opt.type
                    ? 'border-[#193D35] bg-[#E8EEE7]/55'
                    : 'border-[#E4E8E1] hover:border-[#A8B9A8]'
                }`}
              >
                <p className="text-sm font-semibold text-[#193D35]">{opt.title}</p>
                <p className="text-xs text-[#69736E] leading-relaxed">{opt.desc}</p>
              </button>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#193D35]">
              Assign Reviewers ({reviewerIds.length} selected)
            </p>
            <div className="space-y-2">
              {users
                .filter((u) => u.status === 'Active' && u.roleId !== 'role-readonly')
                .map((u) => {
                  const idx = reviewerIds.indexOf(u.id);
                  const checked = idx !== -1;
                  return (
                    <label
                      key={u.id}
                      className={`flex items-center justify-between p-3 rounded-[6px] border text-xs cursor-pointer ${
                        checked ? 'border-[#193D35] bg-[#E8EEE7]/45' : 'border-[#E4E8E1]'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleReviewer(u.id)}
                          className="accent-[#193D35]"
                        />
                        <Avatar initials={u.initials} size="xs" tone={checked ? 'forest' : 'sage'} />
                        <span>
                          <strong className="text-[#252D2A]">{u.name}</strong>
                          <span className="block text-[11px] text-[#69736E]">
                            {u.department} &middot; {u.roleName}
                          </span>
                        </span>
                      </span>
                      {checked && workflowType === 'Sequential' && (
                        <span className="px-2 py-0.5 rounded bg-[#193D35] text-white text-[10px] font-mono">
                          Stage {idx + 1}
                        </span>
                      )}
                    </label>
                  );
                })}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#193D35]">Completion Rule</p>
              {(
                [
                  {
                    id: 'all_must_approve' as const,
                    label: 'All mandatory reviewers must approve (Recommended for GMP)',
                  },
                  { id: 'any_one' as const, label: 'Any one assigned reviewer may approve' },
                  { id: 'minimum_required' as const, label: 'Minimum required approvals threshold' },
                ] as const
              ).map((r) => (
                <label
                  key={r.id}
                  className={`flex items-center gap-2.5 p-3 rounded-[6px] border text-xs cursor-pointer ${
                    approvalRule === r.id ? 'border-[#193D35] bg-[#E8EEE7]/40' : 'border-[#E4E8E1]'
                  }`}
                >
                  <input
                    type="radio"
                    name="approvalRule"
                    checked={approvalRule === r.id}
                    onChange={() => setApprovalRule(r.id)}
                    className="accent-[#193D35]"
                  />
                  <span>{r.label}</span>
                </label>
              ))}
            </div>

            {approvalRule === 'minimum_required' && (
              <div>
                <label className="block text-xs font-medium text-[#252D2A] mb-1">
                  Minimum Approvals Needed
                </label>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, reviewerIds.length)}
                  value={minApprovals}
                  onChange={(e) => setMinApprovals(Number(e.target.value))}
                  className="w-28 px-3 py-1.5 text-sm border border-[#D4DCD2] rounded-[6px]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#193D35] mb-1.5">
                Designated Final Approver (QA Release Gate)
              </label>
              <select
                value={finalApproverId}
                onChange={(e) => setFinalApproverId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D4DCD2] rounded-[6px] bg-white"
              >
                {users
                  .filter((u) => u.status === 'Active' && u.roleId !== 'role-readonly')
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} — {u.roleName}
                    </option>
                  ))}
              </select>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-[#193D35]">
              Target Review Completion Deadline
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full sm:w-64 px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px]"
            />
            <p className="text-xs text-[#69736E]">
              Assigned reviewers receive an immediate demo workspace notification referencing this target date.
            </p>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <div className="p-4 rounded-[8px] bg-[#F7F7F2] border border-[#E4E8E1] space-y-2.5 text-xs">
              <div className="flex justify-between pb-2 border-b border-[#E4E8E1]">
                <span className="text-[#69736E]">Target Document</span>
                <span className="font-semibold text-[#193D35]">
                  {selectedDoc?.id} v{selectedDoc?.currentVersion} — {selectedDoc?.title}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#69736E]">Routing Mode</span>
                <span className="font-semibold text-[#252D2A]">{workflowType} Approval</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#69736E]">Completion Rule</span>
                <span className="text-[#252D2A]">
                  {approvalRule === 'all_must_approve'
                    ? 'All mandatory reviewers must approve'
                    : approvalRule === 'any_one'
                      ? 'Any one reviewer'
                      : `Minimum ${minApprovals} approvals`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#69736E]">Final Release Gate</span>
                <span className="text-[#252D2A]">
                  {users.find((u) => u.id === finalApproverId)?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#69736E]">Target Due Date</span>
                <span className="font-mono">{dueDate}</span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#193D35]">Visual Routing Summary</p>
              <div className="flex flex-wrap items-center gap-2">
                {reviewerIds.map((uid, idx) => {
                  const u = users.find((x) => x.id === uid);
                  return (
                    <div
                      key={uid}
                      className="px-3 py-1.5 rounded-[6px] bg-white border border-[#D4DCD2] text-xs flex items-center gap-2"
                    >
                      <span className="font-mono text-[10px] text-[#B39A6A]">
                        {workflowType === 'Sequential' ? `S${idx + 1}` : 'PAR'}
                      </span>
                      <span className="font-medium text-[#252D2A]">{u?.name}</span>
                    </div>
                  );
                })}
                <span className="text-xs text-[#69736E]">&rarr;</span>
                <div className="px-3 py-1.5 rounded-[6px] bg-[#193D35] text-white text-xs font-medium">
                  Final Gate: {users.find((u) => u.id === finalApproverId)?.name}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
};
