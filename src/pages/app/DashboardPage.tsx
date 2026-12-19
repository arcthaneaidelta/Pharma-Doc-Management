import React, { useEffect, useMemo, useState } from 'react';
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
  ArrowUpRight,
  History,
  TrendingUp,
  TrendingDown,
  Activity,
  ShieldCheck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '../../components/app/AppShell';
import { CreateDocumentModal } from '../../components/app/CreateDocumentModal';
import { Avatar, Button, Card, StatusBadge } from '../../components/ui/DesignSystem';
import { useVeridianStore } from '../../store/useVeridianStore';

type RangeKey = '7D' | '30D' | '90D' | '1Y';
type AuditFilter = 'all' | 'approvals' | 'revisions' | 'access';

const LIFECYCLE_COLORS: Record<string, string> = {
  Effective: '#42785B',
  'Under Review': '#66869B',
  'Awaiting Approval': '#B18A43',
  Draft: '#8B9A91',
  Expired: '#A95752',
  Rejected: '#C2746E',
  Archived: '#A8B9A8',
};

const CircularProgressRing: React.FC<{ pct: number; rejected?: boolean }> = ({ pct, rejected }) => {
  const radius = 19;
  const stroke = 3.2;
  const normalized = radius - stroke / 2;
  const circumference = normalized * 2 * Math.PI;
  const offset = circumference - (pct / 100) * circumference;
  const strokeColor = rejected ? '#A95752' : pct === 100 ? '#42785B' : '#193D35';

  return (
    <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
      <svg width="44" height="44" className="-rotate-90">
        <circle
          cx="22"
          cy="22"
          r={normalized}
          fill="none"
          stroke="#E8EEE7"
          strokeWidth={stroke}
        />
        <circle
          cx="22"
          cy="22"
          r={normalized}
          fill="none"
          stroke={strokeColor}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <span className="absolute text-[10px] font-mono font-bold text-[#193D35] tabular-nums">
        {pct}%
      </span>
    </div>
  );
};

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { documents, workflows, signatures, auditEvents, getCurrentUser, hasPermission } =
    useVeridianStore();
  const currentUser = getCurrentUser();

  const [createModalMode, setCreateModalMode] = useState<'template' | 'upload' | null>(null);
  const [range, setRange] = useState<RangeKey>('30D');
  const [showReleases, setShowReleases] = useState(true);
  const [showApprovals, setShowApprovals] = useState(true);
  const [showCycleTime, setShowCycleTime] = useState(true);
  const [auditFilter, setAuditFilter] = useState<AuditFilter>('all');
  const [liveClock, setLiveClock] = useState(() => new Date().toISOString().slice(11, 19) + ' UTC');

  useEffect(() => {
    const t = window.setInterval(
      () => setLiveClock(new Date().toISOString().slice(11, 19) + ' UTC'),
      1000
    );
    return () => window.clearInterval(t);
  }, []);

  const firstName = currentUser.name.split(' ')[0];

  // Live store aggregates
  const totalDocs = documents.length;
  const underReviewCount = documents.filter((d) => d.status === 'Under Review').length;
  const awaitingApprovalCount = documents.filter((d) => d.status === 'Awaiting Approval').length;
  const effectiveCount = documents.filter((d) => d.status === 'Effective').length;
  const draftCount = documents.filter((d) => d.status === 'Draft').length;
  const expiredCount = documents.filter((d) => d.status === 'Expired').length;
  const rejectedCount = documents.filter((d) => d.status === 'Rejected').length;

  const expiringOrAttention = useMemo(
    () =>
      documents.filter(
        (d) =>
          d.status === 'Expired' ||
          d.status === 'Rejected' ||
          (d.status === 'Effective' && d.nextReviewDate <= '2027-02-01')
      ),
    [documents]
  );

  const effectiveRate = totalDocs > 0 ? Math.round((effectiveCount / totalDocs) * 100) : 0;

  // Dynamic velocity time-series reacting live to store signatures & effective docs
  const liveBonus = Math.max(0, signatures.length - 5);
  const velocityData = useMemo(() => {
    if (range === '7D') {
      return [
        { label: 'Mon', approvals: 4, releases: 2, cycleHrs: 18 },
        { label: 'Tue', approvals: 6, releases: 3, cycleHrs: 16 },
        { label: 'Wed', approvals: 5, releases: 3, cycleHrs: 15 },
        { label: 'Thu', approvals: 8, releases: 5, cycleHrs: 14 },
        { label: 'Fri', approvals: 7, releases: 4, cycleHrs: 13 },
        { label: 'Sat', approvals: 3, releases: 2, cycleHrs: 12 },
        { label: 'Today', approvals: 6 + liveBonus, releases: 3 + Math.floor(liveBonus / 2), cycleHrs: Math.max(9, 12 - liveBonus) },
      ];
    }
    if (range === '90D') {
      return [
        { label: 'Oct W1', approvals: 18, releases: 11, cycleHrs: 28 },
        { label: 'Oct W3', approvals: 22, releases: 14, cycleHrs: 24 },
        { label: 'Nov W1', approvals: 25, releases: 17, cycleHrs: 21 },
        { label: 'Nov W3', approvals: 29, releases: 19, cycleHrs: 18 },
        { label: 'Dec W1', approvals: 32, releases: 23, cycleHrs: 15 },
        { label: 'Dec W3', approvals: 36 + liveBonus, releases: 26 + Math.floor(liveBonus / 2), cycleHrs: Math.max(10, 13 - liveBonus) },
      ];
    }
    if (range === '1Y') {
      return [
        { label: 'Q1', approvals: 74, releases: 48, cycleHrs: 32 },
        { label: 'Q2', approvals: 92, releases: 63, cycleHrs: 26 },
        { label: 'Q3', approvals: 108, releases: 79, cycleHrs: 19 },
        { label: 'Q4', approvals: 124 + liveBonus, releases: 91 + liveBonus, cycleHrs: Math.max(11, 14 - liveBonus) },
      ];
    }
    // 30D default
    return [
      { label: 'Nov 20', approvals: 9, releases: 5, cycleHrs: 22 },
      { label: 'Nov 25', approvals: 12, releases: 7, cycleHrs: 20 },
      { label: 'Nov 30', approvals: 11, releases: 8, cycleHrs: 19 },
      { label: 'Dec 05', approvals: 15, releases: 10, cycleHrs: 17 },
      { label: 'Dec 10', approvals: 18, releases: 12, cycleHrs: 15 },
      { label: 'Dec 15', approvals: 21, releases: 15, cycleHrs: 14 },
      { label: 'Dec 19', approvals: 24 + liveBonus, releases: 17 + Math.floor(liveBonus / 2), cycleHrs: Math.max(10, 12 - liveBonus) },
    ];
  }, [range, liveBonus]);

  // Live Lifecycle Donut Data
  const lifecycleData = useMemo(() => {
    const raw = [
      { name: 'Effective', value: effectiveCount },
      { name: 'Under Review', value: underReviewCount },
      { name: 'Awaiting Approval', value: awaitingApprovalCount },
      { name: 'Draft', value: draftCount },
      { name: 'Expired', value: expiredCount },
      { name: 'Rejected', value: rejectedCount },
    ].filter((d) => d.value > 0);
    return raw;
  }, [effectiveCount, underReviewCount, awaitingApprovalCount, draftCount, expiredCount, rejectedCount]);

  // Live Department Compliance Bar Data
  const departmentData = useMemo(() => {
    const map = new Map<string, { dept: string; effective: number; pending: number; draft: number }>();
    documents.forEach((doc) => {
      const shortDept = doc.department
        .replace('Quality Assurance', 'QA')
        .replace('Quality Control', 'QC')
        .replace('Quality Operations', 'Quality Ops')
        .replace('Regulatory Affairs', 'Reg Affairs')
        .replace('QC Analytical Lab', 'QC Lab')
        .replace('Quality Systems', 'Q-Systems');
      const cur = map.get(shortDept) ?? { dept: shortDept, effective: 0, pending: 0, draft: 0 };
      if (doc.status === 'Effective') cur.effective += 1;
      else if (doc.status === 'Under Review' || doc.status === 'Awaiting Approval') cur.pending += 1;
      else cur.draft += 1;
      map.set(shortDept, cur);
    });
    return Array.from(map.values()).slice(0, 6);
  }, [documents]);

  const activeWorkflows = useMemo(
    () =>
      workflows.filter(
        (w) => w.status === 'In Progress' || w.status === 'Awaiting Final Approval'
      ),
    [workflows]
  );

  const filteredAudit = useMemo(() => {
    return auditEvents
      .filter((ev) => {
        if (auditFilter === 'approvals') {
          return (
            ev.action.includes('Approval') ||
            ev.action.includes('Signature') ||
            ev.action.includes('Review') ||
            ev.action === 'Document Released'
          );
        }
        if (auditFilter === 'revisions') {
          return (
            ev.action.includes('Document') ||
            ev.action === 'Version Created' ||
            ev.action === 'Comment Added'
          );
        }
        if (auditFilter === 'access') {
          return ev.source === 'Access Control';
        }
        return true;
      })
      .slice(0, 6);
  }, [auditEvents, auditFilter]);

  const kpis = [
    {
      label: 'Controlled Documents',
      value: totalDocs,
      delta: '+3 this month',
      positive: true,
      color: '#193D35',
      spark: [12, 13, 14, 15, 16, totalDocs],
      icon: <FileText className="w-4 h-4 text-[#193D35]" />,
      onClick: () => navigate('/app/documents'),
    },
    {
      label: 'Active Parallel Reviews',
      value: underReviewCount,
      delta: `${activeWorkflows.length} workflows live`,
      positive: true,
      color: '#66869B',
      spark: [5, 4, 6, 4, 3, underReviewCount],
      icon: <Eye className="w-4 h-4 text-[#66869B]" />,
      onClick: () => navigate('/app/approvals?filter=In%20Progress'),
    },
    {
      label: 'Awaiting Final Release',
      value: awaitingApprovalCount,
      delta: 'QA sign-off ready',
      positive: true,
      color: '#B18A43',
      spark: [2, 3, 2, 1, 2, awaitingApprovalCount],
      icon: <Clock className="w-4 h-4 text-[#B18A43]" />,
      onClick: () => navigate('/app/approvals?filter=Awaiting%20Final%20Approval'),
    },
    {
      label: 'Effective Compliance',
      value: `${effectiveRate}%`,
      subValue: `${effectiveCount} docs`,
      delta: '+4.8% vs prior',
      positive: true,
      color: '#42785B',
      spark: [54, 58, 60, 62, 63, effectiveRate],
      icon: <CheckCircle2 className="w-4 h-4 text-[#42785B]" />,
      onClick: () => navigate('/app/documents?status=Effective'),
    },
    {
      label: 'Attention Required',
      value: expiringOrAttention.length,
      delta: `${expiredCount} expired · ${rejectedCount} rejected`,
      positive: false,
      color: '#A95752',
      spark: [4, 3, 4, 3, 4, expiringOrAttention.length],
      icon: <AlertTriangle className="w-4 h-4 text-[#A95752]" />,
      onClick: () => navigate('/app/documents?status=Expired'),
    },
  ];

  return (
    <AppShell breadcrumbs={[{ label: 'Workspace' }, { label: 'Quality Operations Dashboard' }]}>
      <div className="space-y-6 animate-enter">
        {/* Top Command Header */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#42785B]/10 border border-[#42785B]/25 text-[11px] font-medium text-[#2F5D44]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-live-ring absolute inline-flex h-full w-full rounded-full bg-[#42785B]" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#42785B]" />
                </span>
                Live Quality Telemetry
              </span>
              <span className="font-mono text-xs text-[#69736E] tabular-nums">{liveClock}</span>
            </div>
            <h1 className="text-2xl sm:text-[26px] font-semibold text-[#193D35] tracking-tight">
              Good morning, {firstName}.
            </h1>
            <p className="text-sm text-[#69736E]">
              Real-time overview of controlled SOP revisions, parallel sign-off velocity, and audit compliance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Timeframe Switcher */}
            <div
              role="group"
              aria-label="Analytics timeframe"
              className="inline-flex items-center p-0.5 rounded-[7px] bg-white border border-[#E4E8E1]"
            >
              {(['7D', '30D', '90D', '1Y'] as RangeKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRange(key)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-[5px] transition-colors cursor-pointer ${
                    range === key
                      ? 'bg-[#193D35] text-white'
                      : 'text-[#69736E] hover:text-[#193D35]'
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>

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
              Upload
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
              Compare
            </Button>
          </div>
        </div>

        {/* 5 Live Sparkline KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {kpis.map((kpi, idx) => {
            const sparkData = kpi.spark.map((v, i) => ({ i, v }));
            return (
              <Card
                key={kpi.label}
                interactive
                onClick={kpi.onClick}
                className="p-4 flex flex-col justify-between gap-2.5 group relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#69736E]">
                    {kpi.label}
                  </span>
                  <span className="w-7 h-7 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1] flex items-center justify-center group-hover:border-[#A8B9A8] transition-colors">
                    {kpi.icon}
                  </span>
                </div>

                <div className="flex items-end justify-between gap-2">
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[26px] leading-none font-bold text-[#193D35] font-[Manrope] tabular-nums">
                        {kpi.value}
                      </span>
                      {kpi.subValue && (
                        <span className="text-[11px] text-[#69736E] font-medium">{kpi.subValue}</span>
                      )}
                    </div>
                    <p
                      className={`mt-1.5 text-[11px] font-medium inline-flex items-center gap-1 ${
                        kpi.positive ? 'text-[#2F5D44]' : 'text-[#87413D]'
                      }`}
                    >
                      {kpi.positive ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingDown className="w-3 h-3" />
                      )}
                      <span>{kpi.delta}</span>
                    </p>
                  </div>

                  {/* Embedded Recharts Micro-Sparkline */}
                  <div className="w-20 h-11 shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={sparkData} margin={{ top: 2, right: 0, left: 0, bottom: 2 }}>
                        <defs>
                          <linearGradient id={`spark-${idx}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={kpi.color} stopOpacity={0.28} />
                            <stop offset="95%" stopColor={kpi.color} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <Area
                          type="monotone"
                          dataKey="v"
                          stroke={kpi.color}
                          strokeWidth={1.8}
                          fill={`url(#spark-${idx})`}
                          isAnimationActive={true}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* PRIMARY ANALYTICS ROW: Composed Velocity Graph + Lifecycle Donut */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Interactive Approval Velocity & Cycle Time Composed Chart */}
          <Card className="lg:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#193D35]" />
                  <h2 className="text-sm font-semibold text-[#193D35]">
                    Approval Velocity &amp; Review Cycle Performance ({range})
                  </h2>
                </div>
                <p className="text-xs text-[#69736E] mt-0.5">
                  Interactive throughput of signed approvals, effective releases, and average review turnaround (hours)
                </p>
              </div>

              {/* Interactive Series Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setShowApprovals((v) => !v)}
                  className={`px-2.5 py-1 rounded-full border font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                    showApprovals
                      ? 'bg-[#193D35]/10 border-[#193D35]/30 text-[#193D35]'
                      : 'bg-[#F7F7F2] border-[#E4E8E1] text-[#69736E]'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-[#193D35]" />
                  Approvals
                </button>
                <button
                  type="button"
                  onClick={() => setShowReleases((v) => !v)}
                  className={`px-2.5 py-1 rounded-full border font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                    showReleases
                      ? 'bg-[#42785B]/12 border-[#42785B]/35 text-[#2F5D44]'
                      : 'bg-[#F7F7F2] border-[#E4E8E1] text-[#69736E]'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-[#42785B]" />
                  Releases
                </button>
                <button
                  type="button"
                  onClick={() => setShowCycleTime((v) => !v)}
                  className={`px-2.5 py-1 rounded-full border font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                    showCycleTime
                      ? 'bg-[#B39A6A]/18 border-[#B39A6A]/45 text-[#7A6234]'
                      : 'bg-[#F7F7F2] border-[#E4E8E1] text-[#69736E]'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-[#B39A6A]" />
                  Avg Cycle (hrs)
                </button>
              </div>
            </div>

            <div className="h-[275px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={velocityData} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="releaseGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#42785B" stopOpacity={0.26} />
                      <stop offset="95%" stopColor="#42785B" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8EEE7" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#69736E' }}
                    axisLine={{ stroke: '#E4E8E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fontSize: 11, fill: '#69736E' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 11, fill: '#B39A6A' }}
                    axisLine={false}
                    tickLine={false}
                    unit="h"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#193D35',
                      border: '1px solid #244A40',
                      borderRadius: '8px',
                      color: '#F7F7F2',
                      fontSize: '12px',
                      boxShadow: '0 10px 28px rgba(25,61,53,0.22)',
                    }}
                    labelStyle={{ color: '#A8B9A8', marginBottom: '4px', fontWeight: 600 }}
                  />
                  {showApprovals && (
                    <Bar
                      yAxisId="left"
                      dataKey="approvals"
                      name="Signed Approvals"
                      fill="#193D35"
                      radius={[4, 4, 0, 0]}
                      barSize={22}
                    />
                  )}
                  {showReleases && (
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="releases"
                      name="Released Effective"
                      stroke="#42785B"
                      strokeWidth={2.2}
                      fill="url(#releaseGrad)"
                    />
                  )}
                  {showCycleTime && (
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="cycleHrs"
                      name="Avg Review Cycle (hrs)"
                      stroke="#B39A6A"
                      strokeWidth={2.2}
                      dot={{ r: 3.5, fill: '#B39A6A', strokeWidth: 0 }}
                      activeDot={{ r: 5 }}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Interactive Lifecycle Distribution Donut */}
          <Card className="lg:col-span-4 p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#193D35]">Document Lifecycle Mix</h2>
              <p className="text-xs text-[#69736E] mt-0.5">
                Live distribution — click any stage to filter the library
              </p>
            </div>

            <div className="relative h-[200px] w-full my-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={lifecycleData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={82}
                    paddingAngle={2.5}
                    onClick={(entry) => {
                      if (entry?.name) {
                        navigate(`/app/documents?status=${encodeURIComponent(entry.name)}`);
                      }
                    }}
                    className="cursor-pointer outline-none"
                  >
                    {lifecycleData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={LIFECYCLE_COLORS[entry.name] ?? '#718078'}
                        stroke="#FFFFFF"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#193D35',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#F7F7F2',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-bold text-[#193D35] font-[Manrope] tabular-nums">
                  {totalDocs}
                </span>
                <span className="text-[10px] uppercase tracking-[0.1em] text-[#69736E] font-medium">
                  Controlled
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-[#E4E8E1]">
              {lifecycleData.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => navigate(`/app/documents?status=${encodeURIComponent(item.name)}`)}
                  className="flex items-center justify-between px-2 py-1 rounded-[5px] hover:bg-[#F7F7F2] text-xs transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: LIFECYCLE_COLORS[item.name] ?? '#718078' }}
                    />
                    <span className="text-[#252D2A] truncate">{item.name}</span>
                  </span>
                  <span className="font-mono font-semibold text-[#193D35] tabular-nums ml-1">
                    {item.value}
                  </span>
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* SECONDARY ROW: Live Parallel Approval Radar + Department Compliance Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Live Active Workflows with Circular Progress Rings */}
          <Card className="lg:col-span-7 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#193D35]">
                  Live Parallel &amp; Sequential Approval Radar
                </h2>
                <p className="text-xs text-[#69736E] mt-0.5">
                  Real-time completion progress across active controlled review workflows
                </p>
              </div>
              <Button size="xs" variant="ghost" onClick={() => navigate('/app/approvals')}>
                All Workflows &rarr;
              </Button>
            </div>

            <div className="space-y-2.5">
              {activeWorkflows.map((wf) => {
                const approved = wf.reviewers.filter((r) => r.decision === 'Approved').length;
                const total = wf.reviewers.length;
                const pct = total > 0 ? Math.round((approved / total) * 100) : 0;
                return (
                  <div
                    key={wf.id}
                    onClick={() => navigate(`/app/approvals/${wf.id}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') navigate(`/app/approvals/${wf.id}`);
                    }}
                    className="p-3.5 rounded-[8px] border border-[#E4E8E1] hover:border-[#193D35]/40 hover:bg-[#F7F7F2]/60 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <CircularProgressRing pct={pct} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#193D35]">
                            {wf.documentId}
                          </span>
                          <span className="text-[11px] font-mono text-[#69736E]">
                            v{wf.documentVersion}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-[#E8EEE7] text-[#193D35] text-[10px] font-semibold">
                            {wf.type}
                          </span>
                          <StatusBadge status={wf.status} />
                        </div>
                        <p className="text-xs font-semibold text-[#252D2A] mt-1 truncate">
                          {wf.documentTitle}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          {wf.reviewers.map((r) => (
                            <span
                              key={r.userId}
                              className={`text-[10px] px-1.5 py-0.5 rounded border ${
                                r.decision === 'Approved'
                                  ? 'bg-[#42785B]/10 border-[#42785B]/25 text-[#2F5D44]'
                                  : 'bg-[#F7F7F2] border-[#E4E8E1] text-[#69736E]'
                              }`}
                            >
                              {r.userName.split(' ')[0]} · {r.decision === 'Approved' ? 'Signed' : 'Pending'}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex sm:flex-col items-end justify-between gap-1 shrink-0">
                      <span className="text-[11px] font-mono text-[#69736E]">Due {wf.dueDate}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#193D35]">
                        Review <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Department Compliance Stacked Horizontal Bar Chart */}
          <Card className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#193D35]" />
                <h2 className="text-sm font-semibold text-[#193D35]">
                  Department Documentation Load
                </h2>
              </div>
              <p className="text-xs text-[#69736E] mt-0.5">
                Live breakdown of Effective, In-Review, and Draft records by department
              </p>
            </div>

            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={departmentData}
                  layout="vertical"
                  margin={{ top: 4, right: 12, left: 6, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8EEE7" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#69736E' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <YAxis
                    type="category"
                    dataKey="dept"
                    width={84}
                    tick={{ fontSize: 11, fill: '#252D2A' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#193D35',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#F7F7F2',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="effective" name="Effective" stackId="a" fill="#42785B" radius={[0, 0, 0, 0]} barSize={16} />
                  <Bar dataKey="pending" name="In Review / Approval" stackId="a" fill="#B18A43" barSize={16} />
                  <Bar dataKey="draft" name="Draft / Attention" stackId="a" fill="#A8B9A8" radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-center gap-4 text-[11px] text-[#69736E] pt-2 border-t border-[#E4E8E1]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#42785B]" /> Effective
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#B18A43]" /> In Review
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#A8B9A8]" /> Draft / Other
              </span>
            </div>
          </Card>
        </div>

        {/* BOTTOM ROW: Attention Queue + Live Audit Pulse */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Documents Requiring Attention */}
          <Card className="lg:col-span-6 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#193D35]">Documents Requiring Attention</h2>
                <p className="text-xs text-[#69736E] mt-0.5">
                  Expired records, rejected revisions, and upcoming periodic reviews
                </p>
              </div>
              <Button size="xs" variant="ghost" onClick={() => navigate('/app/documents')}>
                Full Library &rarr;
              </Button>
            </div>

            <div className="space-y-2.5">
              {expiringOrAttention.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => navigate(`/app/documents/${doc.id}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') navigate(`/app/documents/${doc.id}`);
                  }}
                  className="p-3.5 rounded-[8px] bg-[#F7F7F2]/70 border border-[#E4E8E1] hover:border-[#A8B9A8] flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#193D35]">{doc.id}</span>
                      <StatusBadge status={doc.status} />
                    </div>
                    <p className="text-xs font-medium text-[#252D2A] mt-1 truncate">{doc.title}</p>
                    <p className="text-[11px] text-[#69736E] mt-0.5">
                      {doc.department} &middot; Owner: {doc.ownerName}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[10px] uppercase tracking-wider text-[#69736E]">Next Review</p>
                    <p className="text-xs font-mono font-semibold text-[#252D2A]">
                      {doc.nextReviewDate}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Live Filterable Audit Pulse */}
          <Card className="lg:col-span-6 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#193D35]" />
                <h2 className="text-sm font-semibold text-[#193D35]">Live Audit Pulse</h2>
              </div>
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'approvals', label: 'Approvals' },
                    { id: 'revisions', label: 'Revisions' },
                    { id: 'access', label: 'Access' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setAuditFilter(f.id)}
                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                      auditFilter === f.id
                        ? 'bg-[#193D35] text-white'
                        : 'bg-[#F7F7F2] text-[#69736E] hover:text-[#193D35]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {filteredAudit.map((ev) => (
                <div
                  key={ev.id}
                  onClick={() =>
                    hasPermission('view_audit_trail') &&
                    navigate(ev.documentId ? `/app/audit-trail?doc=${ev.documentId}` : '/app/audit-trail')
                  }
                  className="p-3 rounded-[7px] bg-[#F7F7F2]/70 border border-[#E4E8E1] hover:border-[#A8B9A8] flex items-start justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <Avatar
                      initials={ev.userName
                        .split(' ')
                        .map((p) => p[0])
                        .join('')}
                      size="xs"
                      tone="sage"
                      className="mt-0.5"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#193D35] truncate">
                        {ev.action}
                        {ev.documentId ? ` · ${ev.documentId}` : ''}
                      </p>
                      <p className="text-[11px] text-[#69736E] truncate mt-0.5">
                        {ev.userName} ({ev.userRole}) &mdash; {ev.reason}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-[#69736E] shrink-0">
                    {ev.timestamp.slice(5, 16)}
                  </span>
                </div>
              ))}
            </div>
          </Card>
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
