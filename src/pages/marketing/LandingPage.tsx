import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileDiff,
  FileText,
  GitBranch,
  History,
  Lock,
  PenTool,
  RotateCcw,
  Shield,
  Users,
  Check,
  Sparkles,
} from 'lucide-react';
import { MarketingLayout } from '../../components/marketing/MarketingLayout';
import { Avatar, Button, StatusBadge } from '../../components/ui/DesignSystem';

interface DemoReviewer {
  id: string;
  name: string;
  initials: string;
  department: string;
  role: string;
  approved: boolean;
  approvedAt?: string;
}

const INITIAL_SHOWCASE_REVIEWERS: DemoReviewer[] = [
  {
    id: 'sarah',
    name: 'Sarah Mitchell',
    initials: 'SM',
    department: 'Quality Assurance',
    role: 'QA Reviewer',
    approved: false,
  },
  {
    id: 'daniel',
    name: 'Daniel Brooks',
    initials: 'DB',
    department: 'Manufacturing',
    role: 'Manufacturing Reviewer',
    approved: false,
  },
  {
    id: 'emily',
    name: 'Emily Carter',
    initials: 'EC',
    department: 'Regulatory Affairs',
    role: 'Regulatory Reviewer',
    approved: false,
  },
];

const LIFECYCLE_STAGES = [
  {
    key: 'Draft',
    label: 'Draft',
    desc: 'Controlled authoring from GMP templates with versioned draft history.',
    docState: 'SOP-0042 v04 · Authoring',
  },
  {
    key: 'Review',
    label: 'Review',
    desc: 'Simultaneous multi-department review with inline annotations and redlines.',
    docState: 'SOP-0042 v04 · 3 Reviewers Assigned',
  },
  {
    key: 'Approval',
    label: 'Approval',
    desc: 'Mandatory parallel electronic signatures with meaning and re-authentication.',
    docState: 'SOP-0042 v04 · QA Release Gate',
  },
  {
    key: 'Effective',
    label: 'Effective',
    desc: 'Controlled release with effective dates, periodic review schedules, and prior version archival.',
    docState: 'SOP-0042 v04 · Released for Operations',
  },
  {
    key: 'Archived',
    label: 'Archived',
    desc: 'Superseded versions retained read-only with complete audit and signature traceability.',
    docState: 'SOP-0042 v03 · Superseded Archive',
  },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [lifecycleIdx, setLifecycleIdx] = useState(1);
  const [reviewers, setReviewers] = useState<DemoReviewer[]>(INITIAL_SHOWCASE_REVIEWERS);
  const [finalized, setFinalized] = useState(false);
  const [timeline, setTimeline] = useState<{ label: string; time: string }[]>([
    { label: 'Parallel workflow initiated for SOP-0042 Version 04', time: '09:00 UTC' },
  ]);

  const approvedCount = reviewers.filter((r) => r.approved).length;
  const allApproved = approvedCount === reviewers.length;
  const progressPct = Math.round((approvedCount / reviewers.length) * 100);

  const handleApproveReviewer = (id: string) => {
    const timestamps: Record<string, string> = {
      sarah: '09:14 UTC',
      daniel: '09:22 UTC',
      emily: '09:31 UTC',
    };
    const target = reviewers.find((r) => r.id === id);
    if (!target || target.approved) return;

    const updated = reviewers.map((r) =>
      r.id === id ? { ...r, approved: true, approvedAt: timestamps[id] } : r
    );
    setReviewers(updated);
    const nextTimeline = [
      ...timeline,
      {
        label: `${target.name} (${target.department}) signed and approved`,
        time: timestamps[id],
      },
    ];
    if (updated.every((r) => r.approved)) {
      nextTimeline.push({
        label: 'All 3 mandatory approvals completed — Final QA release unlocked',
        time: timestamps[id],
      });
    }
    setTimeline(nextTimeline);
  };

  const handleFinalizeShowcase = () => {
    if (!allApproved || finalized) return;
    setFinalized(true);
    setTimeline((prev) => [
      ...prev,
      {
        label: 'Alex Morgan completed Final QA Approval — SOP-0042 v04 is now Effective',
        time: '09:35 UTC',
      },
    ]);
  };

  const handleResetShowcase = () => {
    setReviewers(INITIAL_SHOWCASE_REVIEWERS);
    setFinalized(false);
    setTimeline([
      { label: 'Parallel workflow initiated for SOP-0042 Version 04', time: '09:00 UTC' },
    ]);
  };

  return (
    <MarketingLayout transparentHero>
      {/* ─── 6.2 CINEMATIC HERO ─────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-[#122B25] pt-[68px]">
        {/* Local cinematic pharmaceutical cleanroom asset with gentle motion */}
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src="/images/hero-cleanroom.jpg"
            alt=""
            className="w-full h-full object-cover object-center animate-hero-cinema opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0E241F]/92 via-[#193D35]/78 to-[#193D35]/52" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E241F]/75 via-transparent to-[#0E241F]/40" />
        </div>

        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-7 space-y-6 animate-enter">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/8 border border-white/15 text-[11px] uppercase tracking-[0.14em] text-[#E8EEE7]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B39A6A]" />
                <span>Pharmaceutical Document Control</span>
              </div>

              <h1 className="font-[Newsreader] font-normal text-[44px] sm:text-[58px] lg:text-[66px] leading-[1.06] tracking-[-0.02em] text-[#F7F7F2]">
                Every document.
                <br />
                Under control.
              </h1>

              <p className="text-base sm:text-lg text-[#E8EEE7]/85 leading-relaxed max-w-xl">
                Bring document control, quality workflows, electronic signatures, and complete
                traceability into one connected environment built for regulated life sciences.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  size="lg"
                  variant="brass"
                  onClick={() => navigate('/platform')}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Explore the Platform
                </Button>
                <button
                  type="button"
                  onClick={() => navigate('/app/dashboard')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-[7px] bg-white text-[#193D35] border border-white hover:bg-[#F7F7F2] transition-colors cursor-pointer"
                >
                  Enter Interactive Demo
                </button>
              </div>

              <p className="text-xs tracking-[0.06em] text-[#A8B9A8] pt-2">
                Document control designed around regulated operations.
              </p>
            </div>

            {/* Hero Floating Controlled Document Visualization */}
            <div className="lg:col-span-5 animate-enter">
              <div className="relative">
                {/* Layered depth back card */}
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute -top-3 -right-3 left-6 bottom-4 rounded-[10px] border border-white/15 bg-[#244A40]/45"
                />
                <div className="relative bg-[#FFFFFF] text-[#252D2A] rounded-[10px] border border-[#E4E8E1] shadow-[0_24px_60px_rgba(9,25,21,0.38)] p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E4E8E1]">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-[4px] bg-[#193D35] text-[#F7F7F2] text-[11px] font-semibold tracking-wider">
                        SOP-0042
                      </span>
                      <span className="text-xs font-medium text-[#69736E]">Version 04</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#87672C] bg-[#B39A6A]/15 border border-[#B39A6A]/30 px-2 py-0.5 rounded-full">
                      Controlled Record
                    </span>
                  </div>

                  <div className="py-4">
                    <p className="text-[11px] uppercase tracking-[0.1em] text-[#69736E] mb-1">
                      Standard Operating Procedure &middot; Manufacturing
                    </p>
                    <h2 className="text-lg font-semibold text-[#193D35]">
                      Equipment Cleaning Procedure
                    </h2>
                    <div className="mt-3 flex items-center justify-between">
                      <StatusBadge status="Under Review" />
                      <span className="text-xs text-[#69736E]">Parallel Workflow</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E4E8E1] space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#252D2A]">Mandatory Reviewer Progress</span>
                      <span className="font-semibold text-[#193D35]">2 of 3 Approved</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#E8EEE7] rounded-full overflow-hidden">
                      <div className="h-full w-2/3 bg-[#193D35] rounded-full" />
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {[
                        { initials: 'SM', dept: 'QA', done: true },
                        { initials: 'DB', dept: 'Mfg', done: true },
                        { initials: 'EC', dept: 'Reg Affairs', done: false },
                      ].map((rev) => (
                        <div
                          key={rev.initials}
                          className="flex items-center gap-2 p-2 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1]"
                        >
                          <Avatar initials={rev.initials} size="xs" tone={rev.done ? 'forest' : 'sage'} />
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-[#252D2A] truncate">{rev.dept}</p>
                            <p
                              className={`text-[10px] ${
                                rev.done ? 'text-[#42785B] font-medium' : 'text-[#B18A43]'
                              }`}
                            >
                              {rev.done ? 'Signed' : 'Pending'}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E4E8E1] flex items-center justify-between">
                    <span className="text-[11px] text-[#69736E] inline-flex items-center gap-1.5">
                      <Lock className="w-3 h-3 text-[#B18A43]" />
                      Final release locked until 3/3 approve
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('/app/approvals/WF-2026-042')}
                      className="text-xs font-semibold text-[#193D35] hover:underline cursor-pointer"
                    >
                      Open in Demo &rarr;
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 6.3 TRUST STRIP ────────────────────────────────────────────── */}
      <section className="bg-white border-b border-[#E4E8E1]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { icon: <FileCheck2 className="w-4 h-4 text-[#193D35]" />, label: 'Controlled Document Lifecycle' },
              { icon: <PenTool className="w-4 h-4 text-[#193D35]" />, label: 'Electronic Signatures' },
              { icon: <Users className="w-4 h-4 text-[#193D35]" />, label: 'Parallel Approvals' },
              { icon: <FileDiff className="w-4 h-4 text-[#193D35]" />, label: 'Version Traceability' },
              { icon: <History className="w-4 h-4 text-[#193D35]" />, label: 'Complete Audit History' },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-2.5 text-xs font-medium text-[#252D2A] py-1"
              >
                <span className="w-8 h-8 rounded-[6px] bg-[#E8EEE7] flex items-center justify-center shrink-0">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 6.4 PRODUCT INTRODUCTION ───────────────────────────────────── */}
      <section className="py-20 lg:py-24 bg-[#F7F7F2]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B39A6A] mb-3">
              Connected Quality Workspace
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#193D35] leading-tight">
              More than document storage.
            </h2>
            <p className="mt-4 text-base text-[#69736E] leading-relaxed">
              Control the complete lifecycle of critical pharmaceutical documentation, from initial
              drafting through review, approval, controlled distribution, and archival.
            </p>
          </div>

          {/* Realistic Application Interface Frame */}
          <div className="bg-white border border-[#E4E8E1] rounded-[10px] shadow-[0_12px_36px_rgba(25,61,53,0.06)] overflow-hidden">
            <div className="px-5 py-3 bg-[#193D35] text-[#F7F7F2] flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <span className="font-semibold tracking-[0.16em] font-[Manrope]">VERIDIAN</span>
                <span className="text-white/30">|</span>
                <span className="text-[#E8EEE7]/85">Helixor Biopharmaceuticals &middot; Quality Operations</span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/app/documents')}
                className="text-[#E8EEE7] hover:text-white underline underline-offset-4 cursor-pointer"
              >
                Open Live Workspace
              </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-[#E4E8E1] bg-[#F7F7F2]/60 p-4 space-y-1.5">
                {['Dashboard', 'Controlled Documents', 'Approval Workflows', 'Audit Trail', 'Version Comparison', 'Users & Roles'].map(
                  (nav, idx) => (
                    <div
                      key={nav}
                      className={`px-3 py-2 rounded-[6px] text-xs font-medium ${
                        idx === 1 ? 'bg-[#193D35] text-white' : 'text-[#69736E]'
                      }`}
                    >
                      {nav}
                    </div>
                  )
                )}
              </div>
              <div className="lg:col-span-9 p-5 overflow-x-auto">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#193D35]">Controlled Document Register</h3>
                    <p className="text-xs text-[#69736E]">Live revision status across manufacturing and QC</p>
                  </div>
                  <Button size="xs" onClick={() => navigate('/app/documents')}>
                    Explore Library
                  </Button>
                </div>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#E4E8E1] text-[#69736E]">
                      <th className="py-2 pr-3 font-medium">Document ID</th>
                      <th className="py-2 pr-3 font-medium">Title</th>
                      <th className="py-2 pr-3 font-medium">Version</th>
                      <th className="py-2 pr-3 font-medium">Department</th>
                      <th className="py-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E8E1]">
                    {[
                      { id: 'SOP-0042', title: 'Equipment Cleaning Procedure', ver: 'v04', dept: 'Manufacturing', status: 'Under Review' as const },
                      { id: 'SOP-0063', title: 'Batch Manufacturing Record Review', ver: 'v01', dept: 'Quality Assurance', status: 'Awaiting Approval' as const },
                      { id: 'POL-0009', title: 'Data Integrity Policy', ver: 'v05', dept: 'Quality Operations', status: 'Effective' as const },
                      { id: 'SOP-0018', title: 'Environmental Monitoring Procedure', ver: 'v03', dept: 'Quality Control', status: 'Under Review' as const },
                    ].map((row) => (
                      <tr key={row.id} className="hover:bg-[#F7F7F2]/70">
                        <td className="py-2.5 pr-3 font-mono font-semibold text-[#193D35]">{row.id}</td>
                        <td className="py-2.5 pr-3 font-medium text-[#252D2A]">{row.title}</td>
                        <td className="py-2.5 pr-3 text-[#69736E]">{row.ver}</td>
                        <td className="py-2.5 pr-3 text-[#69736E]">{row.dept}</td>
                        <td className="py-2.5">
                          <StatusBadge status={row.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 6.6 CRITICAL INTERACTIVE PARALLEL APPROVAL DEMO ────────────── */}
      <section className="py-20 lg:py-24 bg-white border-y border-[#E4E8E1]" id="parallel-demo">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B39A6A] mb-2">
                Core Differentiator &middot; Interactive Simulation
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#193D35]">
                See parallel approvals in action.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#69736E] leading-relaxed">
                Multiple departments can review and sign the same controlled SOP simultaneously.
                Final release remains locked until every mandatory reviewer completes their approval.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                onClick={handleResetShowcase}
              >
                Reset Simulation
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/app/approvals/WF-2026-042')}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Full Workflow Engine
              </Button>
            </div>
          </div>

          <div className="bg-[#F7F7F2] border border-[#E4E8E1] rounded-[10px] p-5 sm:p-7 space-y-6">
            {/* SOP Header & Progress */}
            <div className="bg-white border border-[#E4E8E1] rounded-[8px] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded-[4px] bg-[#193D35] text-white text-xs font-mono font-semibold">
                    SOP-0042
                  </span>
                  <span className="text-xs text-[#69736E] font-medium">Version 04</span>
                  <StatusBadge
                    status={finalized ? 'Effective' : allApproved ? 'Awaiting Approval' : 'Under Review'}
                  />
                </div>
                <h3 className="text-lg font-semibold text-[#193D35]">Equipment Cleaning Procedure</h3>
                <p className="text-xs text-[#69736E] mt-0.5">
                  Approval Rule: All 3 mandatory department reviewers must approve simultaneously before final QA release.
                </p>
              </div>
              <div className="w-full lg:w-72 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#69736E] font-medium">Parallel Review Completion</span>
                  <span className="font-semibold text-[#193D35]">
                    {approvedCount} / {reviewers.length} Approved ({progressPct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-[#E8EEE7] rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 rounded-full ${
                      allApproved ? 'bg-[#42785B]' : 'bg-[#193D35]'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* 3 Parallel Reviewer Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {reviewers.map((rev) => (
                <div
                  key={rev.id}
                  className={`bg-white rounded-[8px] border p-5 flex flex-col justify-between transition-all duration-200 ${
                    rev.approved
                      ? 'border-[#42785B]/45 bg-[#42785B]/[0.02]'
                      : 'border-[#E4E8E1] hover:border-[#A8B9A8]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <div className="flex items-center gap-3">
                        <Avatar initials={rev.initials} name={rev.name} size="md" tone={rev.approved ? 'forest' : 'sage'} />
                        <div>
                          <p className="text-sm font-semibold text-[#252D2A]">{rev.name}</p>
                          <p className="text-xs text-[#69736E]">{rev.department}</p>
                        </div>
                      </div>
                      <StatusBadge status={rev.approved ? 'Approved' : 'Pending'} />
                    </div>
                    <p className="text-xs text-[#69736E] mb-4">
                      {rev.approved
                        ? `Signed and approved at ${rev.approvedAt}. Electronic attestation recorded.`
                        : 'Awaiting independent departmental review and electronic approval.'}
                    </p>
                  </div>

                  {rev.approved ? (
                    <div className="flex items-center gap-2 text-xs font-medium text-[#2F5D44] bg-[#42785B]/10 border border-[#42785B]/20 rounded-[6px] px-3 py-2">
                      <CheckCircle2 className="w-4 h-4 text-[#42785B]" />
                      <span>Approved &middot; {rev.approvedAt}</span>
                    </div>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full"
                      leftIcon={<Check className="w-3.5 h-3.5" />}
                      onClick={() => handleApproveReviewer(rev.id)}
                    >
                      Approve as {rev.name.split(' ')[0]}
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {/* Final Release Gate & Dynamic Timeline */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 bg-white border border-[#E4E8E1] rounded-[8px] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#69736E]">
                      Final Release Gate
                    </span>
                    {finalized ? (
                      <StatusBadge status="Effective" />
                    ) : allApproved ? (
                      <StatusBadge status="Awaiting Approval" />
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#87672C] bg-[#B18A43]/12 px-2.5 py-0.5 rounded-full">
                        <Lock className="w-3 h-3" /> Locked
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-semibold text-[#193D35]">
                    {finalized
                      ? 'Document Released as Effective'
                      : allApproved
                        ? 'All Required Approvals Completed'
                        : 'Awaiting Mandatory Parallel Approvals'}
                  </h4>
                  <p className="text-xs text-[#69736E] mt-1 leading-relaxed">
                    {finalized
                      ? 'SOP-0042 Version 04 is now effective for operations with full signature attribution.'
                      : allApproved
                        ? 'All 3 mandatory reviewers have signed. Designated Quality Assurance Manager can now complete final release.'
                        : `${reviewers.length - approvedCount} mandatory reviewer(s) still pending. Final approval cannot be executed prematurely.`}
                  </p>
                </div>
                <div className="mt-4">
                  <Button
                    variant={finalized ? 'subtle' : 'primary'}
                    size="sm"
                    disabled={!allApproved || finalized}
                    onClick={handleFinalizeShowcase}
                    className="w-full"
                  >
                    {finalized
                      ? 'Final QA Release Completed'
                      : allApproved
                        ? 'Complete Final QA Approval'
                        : 'Final Approval Locked (Pending Reviewers)'}
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-[#E4E8E1] rounded-[8px] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#69736E] mb-3">
                  Live Approval Activity Timeline
                </p>
                <ol className="space-y-2.5">
                  {timeline.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-xs">
                      <span className="w-2 h-2 rounded-full bg-[#193D35] mt-1.5 shrink-0" />
                      <span className="flex-1 text-[#252D2A]">{item.label}</span>
                      <span className="text-[#69736E] font-mono shrink-0">{item.time}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 6.5 SIX FEATURE SHOWCASES ──────────────────────────────────── */}
      <section className="py-20 lg:py-24 bg-[#F7F7F2]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B39A6A] mb-2">
              Six Core Capabilities
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#193D35]">
              Engineered for pharmaceutical document control.
            </h2>
          </div>

          {/* FEATURE 01 — Lifecycle */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white border border-[#E4E8E1] rounded-[10px] p-6 sm:p-8">
            <div className="lg:col-span-5 space-y-3">
              <span className="text-xs font-mono font-semibold text-[#B39A6A]">FEATURE 01</span>
              <h3 className="text-2xl font-semibold text-[#193D35]">Document Lifecycle Management</h3>
              <p className="text-sm text-[#69736E] leading-relaxed">
                Enforce structured transitions from initial draft authoring through cross-functional
                review, release, periodic review, and controlled archival.
              </p>
              <Button size="sm" variant="subtle" onClick={() => navigate('/app/documents/SOP-0042')}>
                Inspect Lifecycle Record
              </Button>
            </div>
            <div className="lg:col-span-7 bg-[#F7F7F2] border border-[#E4E8E1] rounded-[8px] p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {LIFECYCLE_STAGES.map((stage, i) => (
                  <button
                    key={stage.key}
                    type="button"
                    onClick={() => setLifecycleIdx(i)}
                    className={`px-3 py-1.5 rounded-[6px] text-xs font-medium transition-colors cursor-pointer ${
                      lifecycleIdx === i
                        ? 'bg-[#193D35] text-white'
                        : 'bg-white border border-[#E4E8E1] text-[#69736E] hover:text-[#193D35]'
                    }`}
                  >
                    {stage.label}
                  </button>
                ))}
              </div>
              <div className="bg-white border border-[#E4E8E1] rounded-[6px] p-4">
                <p className="text-xs font-mono font-semibold text-[#193D35]">
                  {LIFECYCLE_STAGES[lifecycleIdx].docState}
                </p>
                <p className="text-xs text-[#69736E] mt-1.5 leading-relaxed">
                  {LIFECYCLE_STAGES[lifecycleIdx].desc}
                </p>
              </div>
            </div>
          </div>

          {/* FEATURE 02 & 03 Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E4E8E1] rounded-[10px] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <span className="text-xs font-mono font-semibold text-[#B39A6A]">FEATURE 02</span>
                <h3 className="text-xl font-semibold text-[#193D35]">Intelligent Approval Workflows</h3>
                <p className="text-sm text-[#69736E] leading-relaxed">
                  Configure Parallel, Sequential, or Hybrid review routing with explicit completion
                  rules and designated QA release gates.
                </p>
              </div>
              <div className="space-y-2.5 bg-[#F7F7F2] border border-[#E4E8E1] rounded-[8px] p-4">
                {[
                  { name: 'Sarah Mitchell', dept: 'Quality Assurance', st: 'Approved' as const },
                  { name: 'Daniel Brooks', dept: 'Manufacturing', st: 'Approved' as const },
                  { name: 'Emily Carter', dept: 'Regulatory Affairs', st: 'Pending' as const },
                ].map((r) => (
                  <div
                    key={r.name}
                    className="flex items-center justify-between bg-white border border-[#E4E8E1] rounded-[6px] px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-medium text-[#252D2A]">{r.name}</p>
                      <p className="text-[11px] text-[#69736E]">{r.dept}</p>
                    </div>
                    <StatusBadge status={r.st} />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#E4E8E1] rounded-[10px] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <span className="text-xs font-mono font-semibold text-[#B39A6A]">FEATURE 03</span>
                <h3 className="text-xl font-semibold text-[#193D35]">Electronic Signatures</h3>
                <p className="text-sm text-[#69736E] leading-relaxed">
                  Demonstrate structured signature attribution capturing printed signer identity,
                  role, meaning of signature, document version, and timestamp.
                </p>
              </div>
              <div className="bg-[#F7F7F2] border border-[#E4E8E1] rounded-[8px] p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-[#E4E8E1]">
                  <span className="font-semibold text-[#193D35]">Simulated Electronic Signature Record</span>
                  <span className="font-mono text-[11px] text-[#69736E]">SIG-2026-0081</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[#69736E] block text-[11px]">Signer</span>
                    <span className="font-medium text-[#252D2A]">Sarah Mitchell</span>
                  </div>
                  <div>
                    <span className="text-[#69736E] block text-[11px]">Document</span>
                    <span className="font-medium text-[#252D2A]">SOP-0042 · v04</span>
                  </div>
                </div>
                <div className="bg-white border border-[#E4E8E1] rounded-[6px] p-2.5 italic text-[#252D2A]">
                  &ldquo;I have reviewed this document and approve its content.&rdquo;
                </div>
              </div>
            </div>
          </div>

          {/* FEATURE 04, 05, 06 Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white border border-[#E4E8E1] rounded-[10px] p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <span className="text-xs font-mono font-semibold text-[#B39A6A]">FEATURE 04</span>
                <h3 className="text-lg font-semibold text-[#193D35]">Complete Audit Trail</h3>
                <p className="text-xs text-[#69736E] leading-relaxed">
                  Chronological event visibility recording before-and-after metadata values, actor
                  roles, and reasons for change.
                </p>
              </div>
              <div className="bg-[#F7F7F2] border border-[#E4E8E1] rounded-[6px] p-3.5 space-y-2 text-[11px]">
                <div className="flex justify-between">
                  <span className="font-mono text-[#193D35] font-semibold">AUD-1022</span>
                  <span className="text-[#69736E]">2026-12-17 15:28</span>
                </div>
                <p className="text-[#252D2A] font-medium">Review Period: 12 Months &rarr; 6 Months</p>
                <p className="text-[#69736E]">Alex Morgan &middot; Updated following quality review.</p>
              </div>
              <Button size="xs" variant="secondary" onClick={() => navigate('/app/audit-trail')}>
                Explore Audit Trail
              </Button>
            </div>

            <div className="bg-white border border-[#E4E8E1] rounded-[10px] p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <span className="text-xs font-mono font-semibold text-[#B39A6A]">FEATURE 05</span>
                <h3 className="text-lg font-semibold text-[#193D35]">Document Comparison</h3>
                <p className="text-xs text-[#69736E] leading-relaxed">
                  Side-by-side and unified redline diffs computed directly from stored version text
                  before reviewers sign.
                </p>
              </div>
              <div className="bg-[#F7F7F2] border border-[#E4E8E1] rounded-[6px] p-3.5 space-y-1.5 text-[11px] font-mono">
                <div className="px-2 py-1 rounded bg-[#A95752]/12 text-[#87413D] line-through">
                  - Validated clean hold time is 48 hours.
                </div>
                <div className="px-2 py-1 rounded bg-[#42785B]/12 text-[#2F5D44]">
                  + Validated clean hold time extended to 72 hours (CV-2026-011).
                </div>
              </div>
              <Button size="xs" variant="secondary" onClick={() => navigate('/app/comparison')}>
                Compare SOP-0042 v03 vs v04
              </Button>
            </div>

            <div className="bg-white border border-[#E4E8E1] rounded-[10px] p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <span className="text-xs font-mono font-semibold text-[#B39A6A]">FEATURE 06</span>
                <h3 className="text-lg font-semibold text-[#193D35]">Microsoft Word Experience</h3>
                <p className="text-xs text-[#69736E] leading-relaxed">
                  Ribbon-based authoring with GMP templates, review mode comments, versioned saves,
                  and client-side DOCX export.
                </p>
              </div>
              <div className="bg-[#F7F7F2] border border-[#E4E8E1] rounded-[6px] p-3.5 space-y-2 text-[11px]">
                <div className="flex items-center gap-2 text-[#193D35] font-medium border-b border-[#E4E8E1] pb-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  <span>SOP-0042_v04.docx &middot; Review Mode</span>
                </div>
                <p className="text-[#69736E]">
                  Architecture evaluates Microsoft 365 Word via WOPI + Graph for production deployments.
                </p>
              </div>
              <Button size="xs" variant="secondary" onClick={() => navigate('/app/editor/SOP-0042')}>
                Launch Word-Style Editor
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 6.7 COMPLIANCE SECTION ─────────────────────────────────────── */}
      <section className="py-20 lg:py-24 bg-white border-t border-[#E4E8E1]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <img
                src="/images/lab-quality.jpg"
                alt="Pharmaceutical analytical quality control laboratory"
                className="w-full h-[340px] object-cover rounded-[10px] border border-[#E4E8E1]"
              />
            </div>
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B39A6A] mb-2">
                  Regulated Design Concepts
                </p>
                <h2 className="text-3xl font-semibold text-[#193D35]">
                  Traceability built into every action.
                </h2>
                <p className="mt-3 text-sm text-[#69736E] leading-relaxed">
                  Veridian models document control patterns informed by 21 CFR Part 11 and EU GMP
                  Annex 11 principles. Software interfaces alone do not establish compliance;
                  production readiness requires formal system validation, identity controls, and
                  quality governance.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    icon: <PenTool className="w-4 h-4 text-[#193D35]" />,
                    title: 'Electronic Signature Controls',
                    body: 'Captures signer identity, meaning, timestamp, and exact document version with simulated re-authentication.',
                  },
                  {
                    icon: <History className="w-4 h-4 text-[#193D35]" />,
                    title: 'Audit Trail & Accountability',
                    body: 'Records user attribution, chronological history, and before/after metadata values across every workflow action.',
                  },
                  {
                    icon: <Shield className="w-4 h-4 text-[#193D35]" />,
                    title: 'Role-Based Permissions',
                    body: 'Separates drafting, reviewing, approving, administering, and read-only access with live role enforcement.',
                  },
                ].map((card) => (
                  <div
                    key={card.title}
                    className="p-4 rounded-[8px] bg-[#F7F7F2] border border-[#E4E8E1] space-y-2"
                  >
                    <div className="w-8 h-8 rounded-[6px] bg-[#E8EEE7] flex items-center justify-center">
                      {card.icon}
                    </div>
                    <h3 className="text-sm font-semibold text-[#193D35]">{card.title}</h3>
                    <p className="text-xs text-[#69736E] leading-relaxed">{card.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 6.8 CLOSING CTA ────────────────────────────────────────────── */}
      <section className="py-20 bg-[#E8EEE7] border-t border-[#D4DCD2]">
        <div className="max-w-[920px] mx-auto px-5 sm:px-8 text-center space-y-5">
          <h2 className="font-[Newsreader] text-3xl sm:text-5xl text-[#193D35] font-normal">
            Your documents deserve better control.
          </h2>
          <p className="text-sm sm:text-base text-[#252D2A]/80 max-w-xl mx-auto leading-relaxed">
            Explore a connected document management experience designed for the demands of regulated
            pharmaceutical operations.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Button
              size="lg"
              variant="primary"
              onClick={() => navigate('/app/dashboard')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Explore the Live Demo
            </Button>
            <Button size="lg" variant="secondary" onClick={() => navigate('/contact')}>
              Request Architecture Walkthrough
            </Button>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
};
