import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowDown,
  CheckCircle2,
  FileCheck2,
  FileDiff,
  FileText,
  History,
  Lock,
  PenTool,
  RotateCcw,
  Shield,
  Users,
  Check,
  Activity,
  Radio,
  Pause,
  Play,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { MarketingLayout } from '../../components/marketing/MarketingLayout';
import { Avatar, Button, StatusBadge } from '../../components/ui/DesignSystem';
import { Reveal } from '../../components/ui/Reveal';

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

const LIVE_PULSE_EVENTS = [
  { id: 'AUD-1041', doc: 'SOP-0042 v04', actor: 'Sarah Mitchell (QA)', action: 'Verified TOC swabbing limit <= 500 ppb' },
  { id: 'AUD-1042', doc: 'SOP-0063 v01', actor: 'Alex Morgan (QA Mgr)', action: 'Opened final batch review release gate' },
  { id: 'AUD-1043', doc: 'SOP-0018 v03', actor: 'Daniel Brooks (Mfg)', action: 'Inspected Grade A RODAC sampling protocol' },
  { id: 'AUD-1044', doc: 'POL-0009 v05', actor: 'Olivia Bennett (SysAdmin)', action: 'Verified role matrix & signature policy' },
  { id: 'AUD-1045', doc: 'PROTOCOL-0044 v01', actor: 'Emily Carter (Reg)', action: 'Cross-referenced MACO validation bounds' },
];

const PREVIEW_VELOCITY_DATA = [
  { week: 'W1', approvals: 14, released: 9 },
  { week: 'W2', approvals: 19, released: 12 },
  { week: 'W3', approvals: 17, released: 15 },
  { week: 'W4', approvals: 24, released: 18 },
  { week: 'W5', approvals: 28, released: 22 },
  { week: 'W6', approvals: 34, released: 26 },
];

function formatLiveUtc(d: Date): string {
  return d.toISOString().slice(11, 19) + ' UTC';
}

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  // Live hero state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [liveTime, setLiveTime] = useState(() => formatLiveUtc(new Date()));
  const [heroTab, setHeroTab] = useState<'parallel' | 'audit' | 'diff'>('parallel');
  const [heroParallax, setHeroParallax] = useState({ x: 0, y: 0 });
  const [pulseCursor, setPulseCursor] = useState(0);
  const [heroReviewers, setHeroReviewers] = useState([
    { id: 'sm', initials: 'SM', name: 'Sarah Mitchell', dept: 'Quality Assurance', signed: true },
    { id: 'db', initials: 'DB', name: 'Daniel Brooks', dept: 'Manufacturing', signed: true },
    { id: 'ec', initials: 'EC', name: 'Emily Carter', dept: 'Regulatory Affairs', signed: false },
  ]);

  // Showcase states
  const [lifecycleIdx, setLifecycleIdx] = useState(1);
  const [reviewers, setReviewers] = useState<DemoReviewer[]>(INITIAL_SHOWCASE_REVIEWERS);
  const [finalized, setFinalized] = useState(false);
  const [timeline, setTimeline] = useState<{ label: string; time: string }[]>([
    { label: 'Parallel workflow initiated for SOP-0042 Version 04', time: '09:00 UTC' },
  ]);

  useEffect(() => {
    const clock = window.setInterval(() => setLiveTime(formatLiveUtc(new Date())), 1000);
    const pulse = window.setInterval(
      () => setPulseCursor((c) => (c + 1) % LIVE_PULSE_EVENTS.length),
      3600
    );

    const video = videoRef.current;
    if (video) {
      video.muted = true;
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        video.pause();
        setVideoPlaying(false);
      } else {
        video.play().catch(() => {
          setVideoPlaying(false);
        });
      }
    }

    return () => {
      window.clearInterval(clock);
      window.clearInterval(pulse);
    };
  }, []);

  const toggleVideoPlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.muted = true;
      video.play().then(() => setVideoPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setVideoPlaying(false);
    }
  };

  const heroSignedCount = heroReviewers.filter((r) => r.signed).length;
  const heroAllSigned = heroSignedCount === heroReviewers.length;

  const toggleHeroReviewer = (id: string) => {
    setHeroReviewers((prev) =>
      prev.map((r) => (r.id === id ? { ...r, signed: !r.signed } : r))
    );
  };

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

  const activePulse = LIVE_PULSE_EVENTS[pulseCursor];

  return (
    <MarketingLayout transparentHero>
      {/* ─── FULL-SCREEN 100SVH LIVE CINEMATIC HERO ─────────────────────── */}
      <section
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = (e.clientX / rect.width - 0.5) * 10;
          const ny = (e.clientY / rect.height - 0.5) * 8;
          setHeroParallax({ x: nx, y: ny });
        }}
        className="relative min-h-[100svh] w-full flex flex-col justify-between overflow-hidden bg-[#0E241F] pt-[68px]"
      >
        {/* Full-bleed locally hosted MP4 pharmaceutical cleanroom video + editorial forest color grade */}
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          <div
            className="w-full h-full transition-transform duration-500 ease-out"
            style={{
              transform: `translate3d(${-heroParallax.x * 0.6}px, ${-heroParallax.y * 0.6}px, 0) scale(1.04)`,
            }}
          >
            <video
              ref={videoRef}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              poster="/images/hero-cleanroom.jpg"
              className="w-full h-full object-cover object-center [filter:saturate(0.38)_sepia(0.24)_contrast(1.08)_brightness(0.82)]"
            >
              <source src="/videos/hero-cleanroom.mp4" type="video/mp4" />
            </video>
          </div>
          {/* Forest-green color harmonization layer so cool lab light blends into VERIDIAN palette */}
          <div className="absolute inset-0 bg-[#193D35]/55 mix-blend-color" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A1D18]/90 via-[#13322B]/72 to-[#193D35]/42" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A1D18]/88 via-transparent to-[#0A1D18]/45" />

          {/* Subtle live laminar airflow horizontal optical lines */}
          <div className="absolute top-[28%] left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#A8B9A8]/30 to-transparent animate-airflow" />
          <div className="absolute top-[62%] left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#B39A6A]/25 to-transparent animate-airflow-slow" />
        </div>

        {/* Main Full-Screen Hero Content */}
        <div className="relative z-10 flex-1 flex items-center w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-10 lg:py-12">
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 space-y-6 animate-enter">
              <div className="inline-flex flex-wrap items-center gap-3 px-3.5 py-1.5 rounded-full bg-white/[0.07] border border-white/15 backdrop-blur-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-live-ring absolute inline-flex h-full w-full rounded-full bg-[#68B089]" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#42785B]" />
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#E8EEE7]">
                  Live Controlled Environment
                </span>
                <span className="text-white/25">|</span>
                <span className="font-mono text-[11px] text-[#B39A6A] tabular-nums">{liveTime}</span>
              </div>

              <h1 className="font-[Newsreader] font-normal text-[46px] sm:text-[62px] xl:text-[74px] leading-[1.03] tracking-[-0.025em] text-[#F7F7F2]">
                Every document.
                <br />
                Under control.
              </h1>

              <p className="text-base sm:text-lg text-[#E8EEE7]/85 leading-relaxed max-w-xl">
                Bring document control, parallel quality approvals, electronic signatures, and
                real-time audit traceability into one connected workspace built for regulated life
                sciences.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  size="lg"
                  variant="brass"
                  onClick={() => navigate('/app/dashboard')}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Enter Interactive Demo
                </Button>
                <button
                  type="button"
                  onClick={() => navigate('/platform')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-[7px] bg-white/10 text-[#F7F7F2] border border-white/20 hover:bg-white/18 transition-colors cursor-pointer"
                >
                  Explore the Platform
                </button>
              </div>

              {/* Live Streaming Ticker inside Hero */}
              <div className="pt-3 max-w-xl">
                <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-[8px] bg-[#0B1E1A]/60 border border-white/12 text-xs">
                  <Radio className="w-3.5 h-3.5 text-[#B39A6A] shrink-0" />
                  <span className="font-mono text-[11px] text-[#A8B9A8] shrink-0">
                    {activePulse.id}
                  </span>
                  <span className="text-[#F7F7F2] truncate">
                    <strong className="font-medium text-[#E8EEE7]">{activePulse.doc}</strong>
                    <span className="text-[#A8B9A8]"> &middot; {activePulse.actor}: </span>
                    {activePulse.action}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Interactive Live Hero Product Visualization */}
            <div
              className="lg:col-span-5 animate-enter transition-transform duration-300 ease-out"
              style={{
                transform: `translate3d(${heroParallax.x * 0.45}px, ${heroParallax.y * 0.45}px, 0)`,
              }}
            >
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute -top-3 -right-3 left-5 bottom-4 rounded-[12px] border border-white/15 bg-[#244A40]/40"
                />
                <div className="relative bg-[#FFFFFF] text-[#252D2A] rounded-[12px] border border-[#E4E8E1] shadow-[0_28px_70px_rgba(6,20,17,0.52)] overflow-hidden">
                  {/* Live Window Header */}
                  <div className="px-5 py-3.5 bg-[#193D35] text-[#F7F7F2] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-white/12 text-white font-mono text-[11px] font-semibold">
                        SOP-0042
                      </span>
                      <span className="text-xs text-[#A8B9A8]">v04 &middot; Live Preview</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#B39A6A]">
                      <Activity className="w-3 h-3" /> Interactive
                    </span>
                  </div>

                  {/* Interactive Tab Switcher inside Hero Card */}
                  <div className="grid grid-cols-3 border-b border-[#E4E8E1] bg-[#F7F7F2] text-[11px] font-semibold">
                    {[
                      { id: 'parallel' as const, label: 'Parallel Sign-Off' },
                      { id: 'audit' as const, label: 'Audit Pulse' },
                      { id: 'diff' as const, label: 'v03 → v04 Diff' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setHeroTab(t.id)}
                        className={`py-2.5 text-center border-b-2 transition-colors cursor-pointer ${
                          heroTab === t.id
                            ? 'border-[#193D35] text-[#193D35] bg-white'
                            : 'border-transparent text-[#69736E] hover:text-[#193D35]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <div className="p-5 space-y-4">
                    {heroTab === 'parallel' && (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[11px] text-[#69736E]">
                              Manufacturing &middot; GMP Critical
                            </p>
                            <h2 className="text-base font-semibold text-[#193D35]">
                              Equipment Cleaning Procedure
                            </h2>
                          </div>
                          <StatusBadge status={heroAllSigned ? 'Awaiting Approval' : 'Under Review'} />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#69736E]">Click any reviewer to test live lock:</span>
                            <span className="font-mono font-semibold text-[#193D35] tabular-nums">
                              {heroSignedCount} / 3 Signed
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-[#E8EEE7] rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 rounded-full ${
                                heroAllSigned ? 'bg-[#42785B]' : 'bg-[#193D35]'
                              }`}
                              style={{ width: `${Math.round((heroSignedCount / 3) * 100)}%` }}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          {heroReviewers.map((rev) => (
                            <button
                              key={rev.id}
                              type="button"
                              onClick={() => toggleHeroReviewer(rev.id)}
                              className={`w-full flex items-center justify-between p-2.5 rounded-[7px] border text-left transition-all cursor-pointer ${
                                rev.signed
                                  ? 'bg-[#42785B]/[0.05] border-[#42785B]/35'
                                  : 'bg-[#F7F7F2] border-[#E4E8E1] hover:border-[#193D35]/40'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <Avatar
                                  initials={rev.initials}
                                  size="xs"
                                  tone={rev.signed ? 'forest' : 'sage'}
                                />
                                <div>
                                  <p className="text-xs font-semibold text-[#252D2A]">{rev.name}</p>
                                  <p className="text-[10px] text-[#69736E]">{rev.dept}</p>
                                </div>
                              </div>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                  rev.signed
                                    ? 'bg-[#42785B]/15 text-[#2F5D44]'
                                    : 'bg-[#B18A43]/15 text-[#87672C]'
                                }`}
                              >
                                {rev.signed ? 'Signed ✓' : 'Click to Sign'}
                              </span>
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {heroTab === 'audit' && (
                      <div className="space-y-2.5">
                        <p className="text-xs font-semibold text-[#193D35]">
                          Live Chronological Audit Stream
                        </p>
                        {LIVE_PULSE_EVENTS.slice(0, 4).map((ev, idx) => (
                          <div
                            key={ev.id}
                            className={`p-2.5 rounded-[6px] border text-xs transition-colors ${
                              idx === pulseCursor % 4
                                ? 'bg-[#E8EEE7]/70 border-[#A8B9A8]'
                                : 'bg-[#F7F7F2] border-[#E4E8E1]'
                            }`}
                          >
                            <div className="flex justify-between text-[10px] font-mono text-[#69736E]">
                              <span className="font-semibold text-[#193D35]">{ev.id}</span>
                              <span>{ev.doc}</span>
                            </div>
                            <p className="text-[11px] font-medium text-[#252D2A] mt-0.5">
                              {ev.action}
                            </p>
                            <p className="text-[10px] text-[#69736E]">{ev.actor}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {heroTab === 'diff' && (
                      <div className="space-y-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#193D35]">
                            SOP-0042 Redline (v03 &rarr; v04)
                          </span>
                          <span className="text-[10px] font-mono text-[#42785B]">+4 / -2 / ~3</span>
                        </div>
                        <div className="p-2.5 rounded bg-[#A95752]/10 border border-[#A95752]/20 text-[11px] text-[#7A3531] line-through font-mono">
                          - Final WFI rinse conductivity &le; 1.3 &mu;S/cm; clean hold 48 hours.
                        </div>
                        <div className="p-2.5 rounded bg-[#42785B]/10 border border-[#42785B]/25 text-[11px] text-[#214F38] font-mono">
                          + Final WFI rinse conductivity &le; 1.1 &mu;S/cm &amp; TOC &le; 500 ppb;
                          clean hold extended to 72h (CV-2026-011).
                        </div>
                        <p className="text-[11px] text-[#69736E]">
                          Computed directly from stored version records before reviewers sign.
                        </p>
                      </div>
                    )}

                    <div className="pt-3 border-t border-[#E4E8E1] flex items-center justify-between">
                      <span className="text-[11px] text-[#69736E] inline-flex items-center gap-1.5">
                        {heroAllSigned ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#42785B]" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-[#B18A43]" />
                        )}
                        {heroAllSigned
                          ? 'QA Final Release Unlocked'
                          : 'Final release locked until 3/3 sign'}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate('/app/approvals/WF-2026-042')}
                        className="text-xs font-semibold text-[#193D35] hover:underline cursor-pointer"
                      >
                        Full Workflow &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Screen Bottom Anchor Bar */}
        <div className="relative z-10 w-full border-t border-white/12 bg-[#0B1E1A]/65 backdrop-blur-md">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-3.5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#E8EEE7]/85">
              {[
                { icon: <FileCheck2 className="w-3.5 h-3.5 text-[#B39A6A]" />, label: 'Controlled Lifecycle' },
                { icon: <Users className="w-3.5 h-3.5 text-[#B39A6A]" />, label: 'Parallel Approvals' },
                { icon: <PenTool className="w-3.5 h-3.5 text-[#B39A6A]" />, label: 'Electronic Signatures' },
                { icon: <FileDiff className="w-3.5 h-3.5 text-[#B39A6A]" />, label: 'Version Traceability' },
                { icon: <History className="w-3.5 h-3.5 text-[#B39A6A]" />, label: 'Complete Audit History' },
              ].map((item) => (
                <span key={item.label} className="inline-flex items-center gap-2">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={toggleVideoPlayback}
                aria-label={videoPlaying ? 'Pause background video' : 'Play background video'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-medium text-[#E8EEE7] transition-colors cursor-pointer"
              >
                {videoPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{videoPlaying ? 'Pause Reel' : 'Play Reel'}</span>
              </button>
              <a
                href="#parallel-demo"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A8B9A8] hover:text-white transition-colors"
              >
                <span>Interactive Walkthrough</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ─── LIVE WORKSPACE & ANALYTICS INTRODUCTION ────────────────────── */}
      <section className="py-20 lg:py-24 bg-[#F7F7F2]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B39A6A] mb-2">
                  Live Operational Intelligence
                </p>
                <h2 className="text-3xl sm:text-4xl font-semibold text-[#193D35] leading-tight">
                  More than document storage.
                </h2>
                <p className="mt-3 text-base text-[#69736E] leading-relaxed">
                  Control the complete lifecycle of critical pharmaceutical documentation — with
                  real-time approval velocity graphs, bottleneck visibility, and full revision
                  traceability.
                </p>
              </div>
              <Button
                variant="primary"
                size="md"
                onClick={() => navigate('/app/dashboard')}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Open Live Analytics Dashboard
              </Button>
            </div>
          </Reveal>

          <Reveal delayMs={80}>
            <div className="bg-white border border-[#E4E8E1] rounded-[12px] shadow-[0_16px_44px_rgba(25,61,53,0.07)] overflow-hidden">
              <div className="px-5 py-3 bg-[#193D35] text-[#F7F7F2] flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-semibold tracking-[0.16em] font-[Manrope]">VERIDIAN</span>
                  <span className="text-white/30">|</span>
                  <span className="text-[#E8EEE7]/85">
                    Helixor Biopharmaceuticals &middot; Quality Operations Command Center
                  </span>
                </div>
                <span className="font-mono text-[11px] text-[#A8B9A8] hidden sm:inline tabular-nums">
                  {liveTime}
                </span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Live Interactive Recharts Velocity Preview */}
                <div className="lg:col-span-7 p-6 border-b lg:border-b-0 lg:border-r border-[#E4E8E1]">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-semibold text-[#193D35]">
                        Approval Velocity &amp; Effective Releases
                      </h3>
                      <p className="text-xs text-[#69736E]">
                        6-week GMP review completion throughput
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#42785B]/10 text-[#2F5D44] text-[11px] font-semibold">
                      -34% cycle time
                    </span>
                  </div>
                  <div className="h-[220px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={PREVIEW_VELOCITY_DATA} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                        <defs>
                          <linearGradient id="landForest" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#193D35" stopOpacity={0.22} />
                            <stop offset="95%" stopColor="#193D35" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="landBrass" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#B39A6A" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#B39A6A" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#69736E' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#69736E' }} axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#193D35',
                            border: 'none',
                            borderRadius: '8px',
                            color: '#F7F7F2',
                            fontSize: '12px',
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="approvals"
                          name="Approvals Signed"
                          stroke="#193D35"
                          strokeWidth={2}
                          fill="url(#landForest)"
                        />
                        <Area
                          type="monotone"
                          dataKey="released"
                          name="Released Effective"
                          stroke="#B39A6A"
                          strokeWidth={2}
                          fill="url(#landBrass)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Live Controlled Register Preview */}
                <div className="lg:col-span-5 p-6 bg-[#F7F7F2]/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#193D35]">Active Controlled Queue</h3>
                    <button
                      type="button"
                      onClick={() => navigate('/app/documents')}
                      className="text-xs font-semibold text-[#193D35] hover:underline cursor-pointer"
                    >
                      Open Library &rarr;
                    </button>
                  </div>
                  <div className="space-y-2">
                    {[
                      { id: 'SOP-0042', title: 'Equipment Cleaning Procedure', ver: 'v04', status: 'Under Review' as const },
                      { id: 'SOP-0063', title: 'Batch Manufacturing Record Review', ver: 'v01', status: 'Awaiting Approval' as const },
                      { id: 'POL-0009', title: 'Data Integrity Policy', ver: 'v05', status: 'Effective' as const },
                      { id: 'SOP-0018', title: 'Environmental Monitoring Procedure', ver: 'v03', status: 'Under Review' as const },
                    ].map((row) => (
                      <div
                        key={row.id}
                        onClick={() => navigate(`/app/documents/${row.id}`)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') navigate(`/app/documents/${row.id}`);
                        }}
                        className="p-3 rounded-[7px] bg-white border border-[#E4E8E1] hover:border-[#A8B9A8] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#193D35] truncate">
                            <span className="font-mono mr-1.5">{row.id}</span>
                            {row.title}
                          </p>
                          <p className="text-[11px] text-[#69736E]">{row.ver}</p>
                        </div>
                        <StatusBadge status={row.status} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─── INTERACTIVE PARALLEL APPROVAL DEMONSTRATION ────────────────── */}
      <section className="py-20 lg:py-24 bg-white border-y border-[#E4E8E1]" id="parallel-demo">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B39A6A] mb-2">
                  Core Differentiator &middot; Interactive Simulation
                </p>
                <h2 className="text-3xl sm:text-4xl font-semibold text-[#193D35]">
                  See parallel approvals in action.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#69736E] leading-relaxed">
                  Multiple departments review and sign the same controlled SOP simultaneously. Final
                  release stays locked until every mandatory reviewer completes their approval.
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
          </Reveal>

          <Reveal delayMs={60}>
            <div className="bg-[#F7F7F2] border border-[#E4E8E1] rounded-[12px] p-5 sm:p-7 space-y-6">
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
                    <span className="font-semibold text-[#193D35] tabular-nums">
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
          </Reveal>
        </div>
      </section>

      {/* ─── SIX FEATURE SHOWCASES ──────────────────────────────────────── */}
      <section className="py-20 lg:py-24 bg-[#F7F7F2]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-10">
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B39A6A] mb-2">
                Six Core Capabilities
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#193D35]">
                Engineered for pharmaceutical document control.
              </h2>
            </div>
          </Reveal>

          <Reveal>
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
          </Reveal>

          <Reveal>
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
          </Reveal>

          <Reveal>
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
          </Reveal>
        </div>
      </section>

      {/* ─── COMPLIANCE SECTION ─────────────────────────────────────────── */}
      <section className="py-20 lg:py-24 bg-white border-t border-[#E4E8E1]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <Reveal>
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
          </Reveal>
        </div>
      </section>

      {/* ─── CLOSING CTA ────────────────────────────────────────────────── */}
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
