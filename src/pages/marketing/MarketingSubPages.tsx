import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileDiff,
  FileText,
  GitBranch,
  History,
  Lock,
  PenTool,
  Shield,
  Users,
  Layers,
  Server,
  KeyRound,
} from 'lucide-react';
import { MarketingLayout } from '../../components/marketing/MarketingLayout';
import { Button, Card } from '../../components/ui/DesignSystem';

const PageBanner: React.FC<{
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel?: string;
  ctaTo?: string;
}> = ({ eyebrow, title, subtitle, ctaLabel = 'Enter Interactive Demo', ctaTo = '/app/dashboard' }) => {
  const navigate = useNavigate();
  return (
    <section className="pt-28 pb-16 bg-[#193D35] text-[#F7F7F2] border-b border-[#244A40]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B39A6A] mb-3">
          {eyebrow}
        </p>
        <h1 className="font-[Newsreader] text-4xl sm:text-5xl font-normal max-w-3xl leading-tight">
          {title}
        </h1>
        <p className="mt-4 text-base text-[#E8EEE7]/80 max-w-2xl leading-relaxed">{subtitle}</p>
        <div className="mt-7">
          <Button
            variant="brass"
            size="lg"
            onClick={() => navigate(ctaTo)}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            {ctaLabel}
          </Button>
        </div>
      </div>
    </section>
  );
};

export const PlatformPage: React.FC = () => {
  const navigate = useNavigate();
  const pillars = [
    {
      icon: <Layers className="w-5 h-5 text-[#193D35]" />,
      title: 'Controlled Document Repository',
      desc: 'Centralized indexing across SOPs, Work Instructions, Policies, Forms, Specifications, Protocols, and Batch Manufacturing Records with automated revision numbering.',
      link: '/app/documents',
      linkLabel: 'Open Document Library',
    },
    {
      icon: <GitBranch className="w-5 h-5 text-[#193D35]" />,
      title: 'Parallel, Sequential & Hybrid Routing',
      desc: 'Eliminate review bottlenecks by routing critical procedures simultaneously across QA, Manufacturing, and Regulatory Affairs while enforcing mandatory completion gates.',
      link: '/app/approvals',
      linkLabel: 'Explore Approval Engine',
    },
    {
      icon: <FileText className="w-5 h-5 text-[#193D35]" />,
      title: 'Microsoft Word Integration Strategy',
      desc: 'In production, Veridian evaluates Microsoft 365 Word for the web via WOPI hosting alongside Microsoft Graph for controlled storage and metadata operations.',
      link: '/app/editor/SOP-0042',
      linkLabel: 'Open Word-Style Editor',
    },
    {
      icon: <FileDiff className="w-5 h-5 text-[#193D35]" />,
      title: 'Automated Version Comparison',
      desc: 'Compare any two stored document revisions side-by-side or unified, with instant change counts and section jump navigation prior to approval.',
      link: '/app/comparison',
      linkLabel: 'Compare SOP-0042 Versions',
    },
  ];

  return (
    <MarketingLayout>
      <PageBanner
        eyebrow="Veridian Platform"
        title="One controlled workspace for every regulated document."
        subtitle="Designed specifically for pharmaceutical manufacturing, biotechnology, and laboratory quality operations — unifying authoring, parallel review, electronic attestation, and audit history."
      />
      <section className="py-16 max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pillars.map((p) => (
            <Card key={p.title} className="p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-[8px] bg-[#E8EEE7] flex items-center justify-center">
                  {p.icon}
                </div>
                <h2 className="text-lg font-semibold text-[#193D35]">{p.title}</h2>
                <p className="text-sm text-[#69736E] leading-relaxed">{p.desc}</p>
              </div>
              <div>
                <Button size="sm" variant="subtle" onClick={() => navigate(p.link)}>
                  {p.linkLabel} &rarr;
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </MarketingLayout>
  );
};

export const WorkflowsPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <MarketingLayout>
      <PageBanner
        eyebrow="Approval Workflows"
        title="Simultaneous cross-functional review without compromising control."
        subtitle="Configure parallel, sequential, or hybrid approval paths with explicit mandatory reviewer locks, rejection handling, and designated final QA release."
        ctaLabel="Open Live Approval Workflows"
        ctaTo="/app/approvals/WF-2026-042"
      />
      <section className="py-16 max-w-[1280px] mx-auto px-5 sm:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Parallel Approval',
              badge: 'Primary Differentiator',
              desc: 'QA, Manufacturing, and Regulatory Affairs review the same document simultaneously. Final approval stays strictly locked until every mandatory reviewer approves.',
            },
            {
              title: 'Sequential Approval',
              badge: 'Ordered Stages',
              desc: 'Enforces stage-by-stage progression where Reviewer 2 can only review and sign once Reviewer 1 completes their sign-off.',
            },
            {
              title: 'Hybrid Approval',
              badge: 'Parallel + QA Gate',
              desc: 'Combines concurrent departmental reviews with an independent Quality Assurance Manager final release gate before Effective status.',
            },
          ].map((item) => (
            <Card key={item.title} className="p-6 space-y-3">
              <span className="inline-block px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-[#E8EEE7] text-[#193D35]">
                {item.badge}
              </span>
              <h2 className="text-lg font-semibold text-[#193D35]">{item.title}</h2>
              <p className="text-sm text-[#69736E] leading-relaxed">{item.desc}</p>
            </Card>
          ))}
        </div>
        <div className="bg-white border border-[#E4E8E1] rounded-[8px] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[#193D35]">Try SOP-0042 Parallel Approval Right Now</h3>
            <p className="text-xs text-[#69736E] mt-1">
              Sign as Sarah Mitchell, Daniel Brooks, and Emily Carter, observe the final gate unlock, and verify every audit event.
            </p>
          </div>
          <Button onClick={() => navigate('/app/approvals/WF-2026-042')}>
            Launch SOP-0042 Workflow
          </Button>
        </div>
      </section>
    </MarketingLayout>
  );
};

export const CompliancePage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <MarketingLayout>
      <PageBanner
        eyebrow="Regulatory Design Concepts"
        title="Electronic record controls aligned with regulated life sciences."
        subtitle="Veridian demonstrates workflow controls, signature meaning, and audit traceability inspired by 21 CFR Part 11 and EU GMP Annex 11."
        ctaLabel="Inspect Audit Trail"
        ctaTo="/app/audit-trail"
      />
      <section className="py-16 max-w-[1280px] mx-auto px-5 sm:px-8 space-y-8">
        <div className="bg-[#E8EEE7]/70 border border-[#C8D6C7] rounded-[8px] p-5 text-sm text-[#193D35]">
          <strong>Important Demo Positioning:</strong> This interactive frontend application
          demonstrates user interface and workflow control concepts. It does not claim Part 11
          certification, validation, or legally binding electronic signatures. Production compliance
          requires formal system validation (IQ/OQ/PQ), secure identity infrastructure, immutable
          server-side audit retention, and documented SOP governance.
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: <PenTool className="w-5 h-5 text-[#193D35]" />,
              title: 'Signature Attribution & Meaning',
              points: [
                'Printed signer name and user identifier',
                'Explicit signature meaning (Reviewed, Approved, Released, Rejected)',
                'Timestamp and exact controlled version binding',
                'Simulated password re-authentication step',
              ],
            },
            {
              icon: <History className="w-5 h-5 text-[#193D35]" />,
              title: 'Comprehensive Audit Visibility',
              points: [
                'Chronological recording of create, edit, view, approve, and reject events',
                'Before-and-after metadata value capture',
                'Mandatory reason-for-change attribution',
                'Filterable investigation drawer and CSV export',
              ],
            },
            {
              icon: <Users className="w-5 h-5 text-[#193D35]" />,
              title: 'Role-Based Access Separation',
              points: [
                'Distinct roles for Administrators, QA Managers, Controllers, Reviewers, and Read-Only users',
                'Granular 13-permission matrix',
                'All permission modifications logged to audit trail',
                'Immediate UI enforcement on role switch',
              ],
            },
          ].map((col) => (
            <Card key={col.title} className="p-6 space-y-4">
              <div className="w-10 h-10 rounded-[8px] bg-[#E8EEE7] flex items-center justify-center">
                {col.icon}
              </div>
              <h2 className="text-base font-semibold text-[#193D35]">{col.title}</h2>
              <ul className="space-y-2 text-xs text-[#69736E]">
                {col.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#42785B] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>

        <div className="flex justify-end">
          <Button variant="primary" onClick={() => navigate('/app/roles')}>
            Inspect Role Permission Matrix &rarr;
          </Button>
        </div>
      </section>
    </MarketingLayout>
  );
};

export const SecurityPage: React.FC = () => (
  <MarketingLayout>
    <PageBanner
      eyebrow="Security & Architecture"
      title="Designed for enterprise governance and controlled deployment."
      subtitle="An architectural overview of how a production Veridian deployment approaches authentication, protected records, and Microsoft Word integration."
      ctaLabel="Review Settings Overview"
      ctaTo="/app/settings"
    />
    <section className="py-16 max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
      {[
        {
          icon: <KeyRound className="w-5 h-5 text-[#193D35]" />,
          title: 'Identity & Re-Authentication',
          body: 'Production implementations integrate with enterprise SSO (SAML 2.0 / OIDC) and require explicit credential re-verification at each electronic signature event.',
        },
        {
          icon: <Server className="w-5 h-5 text-[#193D35]" />,
          title: 'Protected Storage & Retention',
          body: 'Controlled documents, revision snapshots, and append-only audit logs reside in encrypted, backed-up enterprise repositories with defined GMP retention policies.',
        },
        {
          icon: <Lock className="w-5 h-5 text-[#193D35]" />,
          title: 'Supported Word Integration',
          body: 'Production editing evaluates Microsoft 365 Word for the web via supported WOPI hosting plus Microsoft Graph for controlled metadata and lifecycle storage — not browser-only emulation.',
        },
      ].map((c) => (
        <Card key={c.title} className="p-6 space-y-3">
          <div className="w-10 h-10 rounded-[8px] bg-[#E8EEE7] flex items-center justify-center">
            {c.icon}
          </div>
          <h2 className="text-base font-semibold text-[#193D35]">{c.title}</h2>
          <p className="text-sm text-[#69736E] leading-relaxed">{c.body}</p>
        </Card>
      ))}
    </section>
  </MarketingLayout>
);

export const ContactPage: React.FC = () => {
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    organization: '',
    email: '',
    role: 'Quality Assurance',
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <MarketingLayout>
      <PageBanner
        eyebrow="Evaluation & Walkthrough"
        title="Schedule a pharmaceutical DMS walkthrough."
        subtitle="Use this simulated inquiry form to preview the enterprise evaluation request flow, or jump directly into the live interactive demo."
        ctaLabel="Enter Interactive Demo Immediately"
        ctaTo="/app/dashboard"
      />
      <section className="py-16 max-w-[920px] mx-auto px-5 sm:px-8">
        <Card className="p-6 sm:p-8">
          {submitted ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#42785B]/15 text-[#42785B] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-semibold text-[#193D35]">Demo Inquiry Recorded (Simulated)</h2>
              <p className="text-sm text-[#69736E] max-w-md mx-auto">
                Thank you, {form.name || 'Evaluator'}. Because this is a frontend-only demonstration,
                no external message was transmitted. You can immediately explore all capabilities in
                the interactive workspace.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <Button variant="primary" onClick={() => navigate('/app/dashboard')}>
                  Open Interactive Workspace
                </Button>
                <Button variant="secondary" onClick={() => setSubmitted(false)}>
                  Reset Form
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="pb-4 border-b border-[#E4E8E1]">
                <h2 className="text-lg font-semibold text-[#193D35]">Request an Enterprise Demo</h2>
                <p className="text-xs text-[#69736E] mt-1">
                  Simulated evaluation form &middot; Demo contact: demo-inquiries@veridian-dms.example
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#252D2A] mb-1.5">Full Name</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., Dr. Elena Rostova"
                    className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px] bg-white focus:border-[#193D35] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252D2A] mb-1.5">Organization</label>
                  <input
                    required
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    placeholder="e.g., Helixor Biopharmaceuticals"
                    className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px] bg-white focus:border-[#193D35] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252D2A] mb-1.5">Work Email</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@company.example"
                    className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px] bg-white focus:border-[#193D35] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252D2A] mb-1.5">Primary Function</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px] bg-white focus:border-[#193D35] focus:outline-none"
                  >
                    <option>Quality Assurance</option>
                    <option>Regulatory Affairs</option>
                    <option>Manufacturing Operations</option>
                    <option>Quality Control / Lab</option>
                    <option>IT / Quality Systems</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252D2A] mb-1.5">
                  Evaluation Priorities
                </label>
                <textarea
                  rows={4}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Describe your document volume, parallel approval needs, or Microsoft Word workflow requirements..."
                  className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px] bg-white focus:border-[#193D35] focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-[#69736E]">
                  Frontend simulation only — no external data submission.
                </span>
                <Button type="submit" variant="primary">
                  Submit Demo Request
                </Button>
              </div>
            </form>
          )}
        </Card>
      </section>
    </MarketingLayout>
  );
};
