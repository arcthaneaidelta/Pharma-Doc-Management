import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  History,
  FileDiff,
  Users,
  ShieldCheck,
  Settings,
  Bell,
  Search,
  Plus,
  Menu,
  X,
  ChevronDown,
  RotateCcw,
  Compass,
  HelpCircle,
  ExternalLink,
  CheckCheck,
  Lock,
  Building2,
} from 'lucide-react';
import { VeridianLogo } from '../brand/VeridianLogo';
import { Avatar, Breadcrumbs, Button, Drawer, Modal, StatusBadge, ToastContainer } from '../ui/DesignSystem';
import { useVeridianStore } from '../../store/useVeridianStore';
import { CreateDocumentModal } from './CreateDocumentModal';

interface AppShellProps {
  children: React.ReactNode;
  breadcrumbs?: { label: string; onClick?: () => void }[];
}

const DEMO_SCENARIOS = [
  {
    id: 'sc-1',
    num: '01',
    title: 'Parallel SOP Approval',
    desc: 'Approve SOP-0042 v04 simultaneously across Sarah Mitchell, Daniel Brooks, and Emily Carter; verify final release unlocks only at 3/3.',
    route: '/app/approvals/WF-2026-042',
    actionLabel: 'Open SOP-0042 Workflow',
  },
  {
    id: 'sc-2',
    num: '02',
    title: 'Document Revision & Comparison',
    desc: 'Edit SOP-0042 in the Word-style editor, save a new version, and compare changes against Version 03.',
    route: '/app/editor/SOP-0042',
    actionLabel: 'Open Word-Style Editor',
  },
  {
    id: 'sc-3',
    num: '03',
    title: 'Electronic Signature Attestation',
    desc: 'Complete final QA release for SOP-0063 (already approved by 2 reviewers) with signature meaning and simulated re-authentication.',
    route: '/app/approvals/WF-2026-063',
    actionLabel: 'Sign SOP-0063 Release',
  },
  {
    id: 'sc-4',
    num: '04',
    title: 'Audit Trail Investigation',
    desc: 'Inspect chronological events, filter by document or actor, and review before-and-after values (e.g., Review Period 12 → 6 Months).',
    route: '/app/audit-trail',
    actionLabel: 'Investigate Audit Log',
  },
  {
    id: 'sc-5',
    num: '05',
    title: 'Role-Based Access Control',
    desc: 'Switch between System Administrator, Quality Reviewer, and Read-Only User to see permissions and buttons adapt live.',
    route: '/app/roles',
    actionLabel: 'Explore Role Matrix',
  },
  {
    id: 'sc-6',
    num: '06',
    title: 'Rejected Document Handling',
    desc: 'Inspect rejected SOP-0131 or reject SOP-0018 with a mandatory reason, blocking final approval until a revised cycle begins.',
    route: '/app/approvals/WF-2026-018',
    actionLabel: 'Open SOP-0018 Workflow',
  },
];

export const AppShell: React.FC<AppShellProps> = ({ children, breadcrumbs }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    documents,
    workflows,
    notifications,
    users,
    roles,
    settings,
    toasts,
    dismissToast,
    getCurrentUser,
    getCurrentRole,
    hasPermission,
    switchActiveUser,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData,
  } = useVeridianStore();

  const currentUser = getCurrentUser();
  const currentRole = getCurrentRole();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread' | 'approval' | 'compliance'>('all');
  const [scenariosOpen, setScenariosOpen] = useState(false);
  const [personaMenuOpen, setPersonaMenuOpen] = useState(false);
  const [createDocOpen, setCreateDocOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeWorkflowCount = workflows.filter(
    (w) => w.status === 'In Progress' || w.status === 'Awaiting Final Approval'
  ).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return documents
      .filter(
        (d) =>
          d.id.toLowerCase().includes(q) ||
          d.title.toLowerCase().includes(q) ||
          d.department.toLowerCase().includes(q) ||
          d.type.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [documents, searchQuery]);

  const filteredNotifs = useMemo(() => {
    return notifications.filter((n) => {
      if (notifFilter === 'unread') return !n.read;
      if (notifFilter === 'approval') return n.category === 'approval';
      if (notifFilter === 'compliance') return n.category === 'compliance';
      return true;
    });
  }, [notifications, notifFilter]);

  const navItems = [
    { label: 'Dashboard', to: '/app/dashboard', icon: LayoutDashboard, permitted: true },
    { label: 'Documents', to: '/app/documents', icon: FileText, permitted: hasPermission('view_documents') },
    {
      label: 'Approvals',
      to: '/app/approvals',
      icon: CheckSquare,
      badge: activeWorkflowCount,
      permitted: true,
    },
    {
      label: 'Audit Trail',
      to: '/app/audit-trail',
      icon: History,
      permitted: hasPermission('view_audit_trail'),
    },
    { label: 'Comparison', to: '/app/comparison', icon: FileDiff, permitted: hasPermission('view_documents') },
    {
      label: 'Users',
      to: '/app/users',
      icon: Users,
      permitted: hasPermission('manage_users') || hasPermission('manage_roles'),
    },
    {
      label: 'Roles & RBAC',
      to: '/app/roles',
      icon: ShieldCheck,
      permitted: true, // Always allow viewing RBAC so Read-Only users can still switch back or inspect permissions
    },
    { label: 'Settings', to: '/app/settings', icon: Settings, permitted: true },
  ];

  const defaultBreadcrumbs = useMemo(() => {
    if (breadcrumbs && breadcrumbs.length > 0) return breadcrumbs;
    const segments = location.pathname.split('/').filter(Boolean);
    const items: { label: string; onClick?: () => void }[] = [
      { label: 'Workspace', onClick: () => navigate('/app/dashboard') },
    ];
    if (segments[1]) {
      const map: Record<string, string> = {
        dashboard: 'Dashboard',
        documents: 'Controlled Documents',
        editor: 'Document Editor',
        approvals: 'Approval Workflows',
        'audit-trail': 'Audit Trail',
        comparison: 'Version Comparison',
        users: 'Users',
        roles: 'Roles & Permissions',
        settings: 'Settings',
      };
      items.push({
        label: map[segments[1]] ?? segments[1],
        onClick: segments[2] ? () => navigate(`/app/${segments[1]}`) : undefined,
      });
    }
    if (segments[2]) {
      items.push({ label: decodeURIComponent(segments[2]) });
    }
    return items;
  }, [breadcrumbs, location.pathname, navigate]);

  const SidebarBody = () => (
    <div className="flex flex-col h-full bg-[#FFFFFF] border-r border-[#E4E8E1]">
      {/* Brand + Org Selector */}
      <div className="px-4 pt-4 pb-3 border-b border-[#E4E8E1]">
        <div className="flex items-center justify-between mb-3">
          <Link to="/app/dashboard" className="focus:outline-none">
            <VeridianLogo size="sm" variant="dark" />
          </Link>
          <Link
            to="/"
            title="View public marketing site"
            className="text-[11px] text-[#69736E] hover:text-[#193D35] inline-flex items-center gap-1 transition-colors"
          >
            <span>Site</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>

        <div className="px-2.5 py-2 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1] flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-[5px] bg-[#193D35] text-[#F7F7F2] flex items-center justify-center shrink-0">
            <Building2 className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#193D35] truncate">{settings.organizationName}</p>
            <p className="text-[10px] text-[#69736E] truncate">{settings.department}</p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            location.pathname === item.to ||
            (item.to !== '/app/dashboard' && location.pathname.startsWith(item.to + '/'));
          return (
            <button
              key={item.to}
              type="button"
              onClick={() => {
                navigate(item.to);
                setMobileNavOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-[6px] text-[13px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#193D35] text-white'
                  : item.permitted
                    ? 'text-[#252D2A] hover:bg-[#E8EEE7]/70 hover:text-[#193D35]'
                    : 'text-[#69736E]/60 hover:bg-[#F7F7F2]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#E8EEE7]' : 'text-[#69736E]'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {!item.permitted ? (
                <Lock className="w-3 h-3 opacity-60 shrink-0" />
              ) : typeof item.badge === 'number' && item.badge > 0 ? (
                <span
                  className={`px-1.5 py-0.5 text-[10px] font-semibold rounded-full ${
                    active ? 'bg-white/20 text-white' : 'bg-[#E8EEE7] text-[#193D35]'
                  }`}
                >
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Bottom Help + Active Persona Switcher */}
      <div className="p-3 border-t border-[#E4E8E1] space-y-2 bg-[#F7F7F2]/50">
        <button
          type="button"
          onClick={() => {
            setScenariosOpen(true);
            setMobileNavOpen(false);
          }}
          className="w-full flex items-center justify-between px-3 py-2 rounded-[6px] text-xs font-medium text-[#193D35] bg-[#E8EEE7]/80 hover:bg-[#DCE6DA] transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Compass className="w-3.5 h-3.5" />
            <span>Demo Scenarios (6)</span>
          </span>
          <HelpCircle className="w-3.5 h-3.5 opacity-70" />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setPersonaMenuOpen((v) => !v)}
            className="w-full flex items-center gap-2.5 p-2 rounded-[6px] bg-white border border-[#E4E8E1] hover:border-[#A8B9A8] transition-colors text-left cursor-pointer"
            aria-expanded={personaMenuOpen}
          >
            <Avatar initials={currentUser.initials} name={currentUser.name} size="sm" tone="forest" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#252D2A] truncate">{currentUser.name}</p>
              <p className="text-[10px] text-[#69736E] truncate">{currentRole.name}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#69736E] shrink-0" />
          </button>

          {personaMenuOpen && (
            <div className="absolute bottom-full left-0 right-0 mb-1.5 bg-white border border-[#D4DCD2] rounded-[8px] shadow-[0_12px_28px_rgba(25,61,53,0.16)] p-1.5 z-50 max-h-72 overflow-y-auto animate-enter">
              <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#69736E]">
                Switch Active Persona / Role
              </p>
              {users
                .filter((u) => u.status === 'Active')
                .map((u) => {
                  const selected = u.id === currentUser.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        switchActiveUser(u.id);
                        setPersonaMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[6px] text-left transition-colors cursor-pointer ${
                        selected ? 'bg-[#E8EEE7] text-[#193D35]' : 'hover:bg-[#F7F7F2]'
                      }`}
                    >
                      <Avatar initials={u.initials} size="xs" tone={selected ? 'forest' : 'sage'} />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#252D2A] truncate">{u.name}</p>
                        <p className="text-[10px] text-[#69736E] truncate">{u.roleName}</p>
                      </div>
                    </button>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F7F2] text-[#252D2A] flex">
      {/* Desktop Fixed Sidebar (~250px) */}
      <aside className="hidden lg:block w-[252px] shrink-0 fixed inset-y-0 left-0 z-30">
        <SidebarBody />
      </aside>

      {/* Mobile/Tablet Slide-Over Sidebar */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-[#193D35]/40"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileNavOpen(false);
          }}
        >
          <div className="w-[264px] max-w-[85vw] h-full animate-enter">
            <SidebarBody />
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close menu"
            className="m-3 p-2 h-9 w-9 rounded-full bg-white text-[#193D35] flex items-center justify-center shadow cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 lg:pl-[252px] flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E4E8E1]">
          <div className="h-[60px] px-4 sm:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation"
                className="lg:hidden p-1.5 rounded-[6px] text-[#252D2A] hover:bg-[#E8EEE7] cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="hidden sm:block min-w-0">
                <Breadcrumbs items={defaultBreadcrumbs} />
              </div>
              <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E8EEE7] border border-[#C8D6C7] text-[10px] font-semibold uppercase tracking-[0.1em] text-[#193D35]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#42785B]" />
                Interactive Demo Environment
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Global Search */}
              <div className="relative hidden md:block w-56 xl:w-72">
                <Search className="w-3.5 h-3.5 text-[#69736E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search SOP-0042, policies..."
                  aria-label="Global document search"
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F7F7F2] border border-[#E4E8E1] rounded-[6px] focus:bg-white focus:border-[#193D35] focus:outline-none transition-colors"
                />
                {searchFocused && searchQuery.trim().length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-[#D4DCD2] rounded-[8px] shadow-[0_12px_28px_rgba(25,61,53,0.12)] py-1.5 z-50">
                    {searchResults.length === 0 ? (
                      <p className="px-3 py-2 text-xs text-[#69736E]">No matching controlled documents.</p>
                    ) : (
                      searchResults.map((doc) => (
                        <button
                          key={doc.id}
                          type="button"
                          onMouseDown={() => {
                            setSearchQuery('');
                            navigate(`/app/documents/${doc.id}`);
                          }}
                          className="w-full px-3 py-2 text-left hover:bg-[#F7F7F2] flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#193D35] truncate">
                              {doc.id} &middot; {doc.title}
                            </p>
                            <p className="text-[10px] text-[#69736E]">
                              v{doc.currentVersion} &middot; {doc.department}
                            </p>
                          </div>
                          <StatusBadge status={doc.status} />
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Guided Scenarios Button */}
              <Button
                variant="secondary"
                size="xs"
                onClick={() => setScenariosOpen(true)}
                leftIcon={<Compass className="w-3.5 h-3.5 text-[#193D35]" />}
                className="hidden sm:inline-flex"
              >
                Scenarios
              </Button>

              {/* Notifications */}
              <button
                type="button"
                onClick={() => setNotifOpen(true)}
                aria-label={`Notifications (${unreadCount} unread)`}
                className="relative p-2 rounded-[6px] text-[#252D2A] hover:bg-[#E8EEE7]/70 transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-[#A95752] text-white text-[9px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Quick Create Document */}
              <Button
                size="xs"
                variant="primary"
                disabled={!hasPermission('create_documents')}
                title={
                  hasPermission('create_documents')
                    ? 'Create controlled document'
                    : `Restricted for ${currentRole.name}`
                }
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                onClick={() => setCreateDocOpen(true)}
              >
                <span className="hidden sm:inline">New Document</span>
                <span className="sm:hidden">New</span>
              </Button>

              {/* Header Persona Avatar */}
              <button
                type="button"
                onClick={() => navigate('/app/roles')}
                title={`Signed in as ${currentUser.name} (${currentRole.name}) — click to inspect RBAC`}
                className="hidden sm:flex items-center gap-2 pl-2 border-l border-[#E4E8E1] cursor-pointer"
              >
                <Avatar initials={currentUser.initials} name={currentUser.name} size="sm" tone="forest" />
              </button>
            </div>
          </div>

          {/* Mobile Demo Banner */}
          <div className="xl:hidden px-4 py-1 bg-[#E8EEE7]/70 border-t border-[#E4E8E1] flex items-center justify-between text-[10px] text-[#193D35]">
            <span className="font-semibold uppercase tracking-[0.08em]">
              Interactive Demo &middot; {currentUser.name} ({currentRole.name})
            </span>
            <button
              type="button"
              onClick={() => setScenariosOpen(true)}
              className="underline font-medium cursor-pointer"
            >
              Scenarios
            </button>
          </div>
        </header>

        {/* Main Workspace Surface */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto min-w-0">
          {children}
        </main>
      </div>

      {/* ─── NOTIFICATION CENTER DRAWER ─────────────────────────────────── */}
      <Drawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="Notification Center"
        subtitle={`${unreadCount} unread alerts across Helixor Biopharmaceuticals`}
        footer={
          <div className="w-full flex items-center justify-between">
            <Button
              size="xs"
              variant="ghost"
              leftIcon={<CheckCheck className="w-3.5 h-3.5" />}
              onClick={markAllNotificationsRead}
              disabled={unreadCount === 0}
            >
              Mark all as read
            </Button>
            <Button size="xs" variant="secondary" onClick={() => setNotifOpen(false)}>
              Close
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'unread', label: `Unread (${unreadCount})` },
                { id: 'approval', label: 'Approvals' },
                { id: 'compliance', label: 'Compliance' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setNotifFilter(f.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                  notifFilter === f.id
                    ? 'bg-[#193D35] text-white'
                    : 'bg-[#F7F7F2] text-[#69736E] hover:bg-[#E8EEE7]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {filteredNotifs.length === 0 ? (
              <p className="text-xs text-[#69736E] py-8 text-center">No notifications in this view.</p>
            ) : (
              filteredNotifs.map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    markNotificationRead(n.id);
                    setNotifOpen(false);
                    navigate(n.linkTo);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      markNotificationRead(n.id);
                      setNotifOpen(false);
                      navigate(n.linkTo);
                    }
                  }}
                  className={`p-3.5 rounded-[8px] border transition-colors cursor-pointer ${
                    n.read
                      ? 'bg-white border-[#E4E8E1] hover:border-[#A8B9A8]'
                      : 'bg-[#E8EEE7]/45 border-[#A8B9A8] hover:bg-[#E8EEE7]/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-[#193D35]">{n.title}</p>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-[#193D35] mt-1 shrink-0" />}
                  </div>
                  <p className="text-xs text-[#69736E] mt-1 leading-relaxed">{n.message}</p>
                  <p className="text-[10px] text-[#69736E] mt-2 font-mono">{n.timestamp}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </Drawer>

      {/* ─── DEMO SCENARIOS & RESET DRAWER ──────────────────────────────── */}
      <Drawer
        open={scenariosOpen}
        onClose={() => setScenariosOpen(false)}
        title="Guided Demo Scenarios"
        subtitle="Jump directly into Veridian's primary pharmaceutical workflows"
        footer={
          <div className="w-full flex items-center justify-between gap-2">
            <Button
              size="xs"
              variant="secondary"
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={() => setResetConfirmOpen(true)}
            >
              Reset Demo Data
            </Button>
            <Button size="xs" variant="primary" onClick={() => setScenariosOpen(false)}>
              Done
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-[8px] bg-[#E8EEE7]/70 border border-[#C8D6C7] text-xs text-[#193D35]">
            All mutations persist locally in your browser via <code className="font-mono">localStorage</code>.
            Reset anytime to restore the clean initial dataset.
          </div>

          <div className="space-y-3">
            {DEMO_SCENARIOS.map((sc) => (
              <div
                key={sc.id}
                className="p-4 rounded-[8px] border border-[#E4E8E1] bg-white hover:border-[#A8B9A8] transition-colors space-y-2"
              >
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-semibold text-[#B39A6A]">
                    SCENARIO {sc.num}
                  </span>
                  <h3 className="text-sm font-semibold text-[#193D35]">{sc.title}</h3>
                </div>
                <p className="text-xs text-[#69736E] leading-relaxed">{sc.desc}</p>
                <Button
                  size="xs"
                  variant="subtle"
                  onClick={() => {
                    setScenariosOpen(false);
                    navigate(sc.route);
                  }}
                >
                  {sc.actionLabel} &rarr;
                </Button>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#E4E8E1]">
            <p className="text-xs font-semibold text-[#193D35] mb-2">Quick Role Switch</p>
            <div className="flex flex-wrap gap-1.5">
              {roles.map((r) => {
                const isCurrent = currentRole.id === r.id;
                const matchingUser = users.find((u) => u.roleId === r.id && u.status === 'Active');
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      if (matchingUser) switchActiveUser(matchingUser.id);
                    }}
                    className={`px-2.5 py-1 text-[11px] rounded-[6px] border transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[#193D35] text-white border-[#193D35]'
                        : 'bg-[#F7F7F2] text-[#252D2A] border-[#E4E8E1] hover:border-[#A8B9A8]'
                    }`}
                  >
                    {r.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Drawer>

      {/* Reset Confirmation Modal */}
      <Modal
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        title="Reset Interactive Demo Data?"
        subtitle="This restores all documents, approvals, signatures, users, and audit logs to their initial deterministic state."
        size="sm"
        footer={
          <>
            <Button size="sm" variant="secondary" onClick={() => setResetConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              variant="danger"
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={() => {
                resetDemoData();
                setResetConfirmOpen(false);
                setScenariosOpen(false);
                navigate('/app/dashboard');
              }}
            >
              Restore Initial Dataset
            </Button>
          </>
        }
      >
        <p className="text-xs text-[#69736E] leading-relaxed">
          Any documents created, versions saved, electronic signatures recorded, or role permissions
          changed during your current session will be cleared and restored to the baseline Helixor
          Biopharmaceuticals dataset.
        </p>
      </Modal>

      {/* Create Document Multi-Step Modal */}
      <CreateDocumentModal open={createDocOpen} onClose={() => setCreateDocOpen(false)} />

      {/* Global Toast Container */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
