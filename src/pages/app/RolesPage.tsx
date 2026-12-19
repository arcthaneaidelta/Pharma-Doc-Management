import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Check, X, UserCheck, Lock, Info } from 'lucide-react';
import { AppShell } from '../../components/app/AppShell';
import { Button, Card } from '../../components/ui/DesignSystem';
import { useVeridianStore } from '../../store/useVeridianStore';
import { ALL_PERMISSIONS } from '../../data/demoData';

export const RolesPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    roles,
    users,
    getCurrentUser,
    getCurrentRole,
    hasPermission,
    toggleRolePermission,
    switchActiveRoleDemo,
  } = useVeridianStore();

  const currentUser = getCurrentUser();
  const currentRole = getCurrentRole();
  const canEditRoles = hasPermission('manage_roles');

  const [selectedRoleId, setSelectedRoleId] = useState(currentRole.id);
  const inspectedRole = roles.find((r) => r.id === selectedRoleId) ?? roles[0];

  const permissionGroups = Array.from(new Set(ALL_PERMISSIONS.map((p) => p.group)));

  return (
    <AppShell
      breadcrumbs={[
        { label: 'Workspace', onClick: () => navigate('/app/dashboard') },
        { label: 'Roles & Permissions' },
      ]}
    >
      <div className="space-y-5 animate-enter">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#193D35]">Roles &amp; Access Control (RBAC)</h1>
            <p className="text-sm text-[#69736E] mt-0.5">
              Inspect role permissions, test live role switching, and simulate permission updates.
            </p>
          </div>
          {hasPermission('manage_users') && (
            <Button size="sm" variant="secondary" onClick={() => navigate('/app/users')}>
              Manage Users &rarr;
            </Button>
          )}
        </div>

        {/* Interactive Role-Switching Demo Panel */}
        <Card className="p-5 bg-[#193D35] text-[#F7F7F2] border-[#244A40] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#B39A6A]" />
              <h2 className="text-sm font-semibold">
                Live Role-Switching Demonstration (Active: {currentUser.name} — {currentRole.name})
              </h2>
            </div>
            <span className="text-[11px] text-[#A8B9A8]">Frontend permission simulation</span>
          </div>
          <p className="text-xs text-[#E8EEE7]/80">
            Select any predefined role below to experience immediate permission enforcement across
            navigation, document creation, editing, approvals, audit trail visibility, and administration.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {roles.map((r) => {
              const active = r.id === currentRole.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    switchActiveRoleDemo(r.id);
                    setSelectedRoleId(r.id);
                  }}
                  className={`px-3 py-1.5 rounded-[6px] text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#B39A6A] text-[#193D35] font-semibold'
                      : 'bg-white/10 text-[#F7F7F2] hover:bg-white/20 border border-white/15'
                  }`}
                >
                  {r.name}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Role Selector + Detailed Permission Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Predefined Roles List */}
          <Card className="lg:col-span-4 p-4 space-y-2">
            <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#69736E]">
              Predefined GMP Roles ({roles.length})
            </p>
            {roles.map((r) => {
              const selected = r.id === inspectedRole.id;
              const enabledCount = Object.values(r.permissions).filter(Boolean).length;
              const assignedUsers = users.filter((u) => u.roleId === r.id).length;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedRoleId(r.id)}
                  className={`w-full p-3 rounded-[6px] border text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#193D35] bg-[#E8EEE7]/60'
                      : 'border-[#E4E8E1] hover:bg-[#F7F7F2]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#193D35]">{r.name}</span>
                    <span className="text-[10px] font-mono text-[#69736E]">
                      {enabledCount}/{ALL_PERMISSIONS.length}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#69736E] mt-1 line-clamp-2">{r.description}</p>
                  <p className="text-[10px] text-[#69736E] mt-1.5">
                    {assignedUsers} assigned user{assignedUsers === 1 ? '' : 's'}
                  </p>
                </button>
              );
            })}
          </Card>

          {/* Inspected Role Permission Controls */}
          <Card className="lg:col-span-8 p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#E4E8E1]">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#193D35]" />
                  <h2 className="text-base font-semibold text-[#193D35]">{inspectedRole.name}</h2>
                </div>
                <p className="text-xs text-[#69736E] mt-1">{inspectedRole.description}</p>
              </div>
              {!canEditRoles && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1] text-[11px] text-[#69736E] shrink-0">
                  <Lock className="w-3 h-3" /> Switch to System Administrator to edit
                </span>
              )}
            </div>

            <div className="space-y-5">
              {permissionGroups.map((group) => (
                <div key={group} className="space-y-2">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#69736E]">
                    {group}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {ALL_PERMISSIONS.filter((p) => p.group === group).map((perm) => {
                      const enabled = inspectedRole.permissions[perm.key];
                      return (
                        <div
                          key={perm.key}
                          className={`px-3.5 py-2.5 rounded-[6px] border flex items-center justify-between gap-3 text-xs ${
                            enabled
                              ? 'bg-[#42785B]/[0.05] border-[#42785B]/30'
                              : 'bg-[#F7F7F2]/60 border-[#E4E8E1]'
                          }`}
                        >
                          <span className="font-medium text-[#252D2A]">{perm.label}</span>
                          <button
                            type="button"
                            disabled={!canEditRoles}
                            aria-pressed={enabled}
                            onClick={() => toggleRolePermission(inspectedRole.id, perm.key)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                              enabled
                                ? 'bg-[#42785B] text-white'
                                : 'bg-[#E4E8E1] text-[#69736E]'
                            }`}
                          >
                            {enabled ? (
                              <>
                                <Check className="w-3 h-3" /> Allowed
                              </>
                            ) : (
                              <>
                                <X className="w-3 h-3" /> Denied
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1] flex items-center gap-2 text-[11px] text-[#69736E]">
              <Info className="w-3.5 h-3.5 text-[#193D35] shrink-0" />
              <span>
                Every permission modification automatically appends a <strong>Permission Changed</strong>{' '}
                event with previous and new boolean values to the Audit Trail.
              </span>
            </div>
          </Card>
        </div>

        {/* Full Compact Comparison Matrix */}
        <Card className="overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E4E8E1] bg-[#F7F7F2]">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#193D35]">
              Organization-Wide Permission Matrix
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E4E8E1] text-[11px] text-[#69736E]">
                  <th className="py-2.5 px-4 font-semibold">Permission</th>
                  {roles.map((r) => (
                    <th key={r.id} className="py-2.5 px-2.5 text-center font-medium">
                      {r.name.replace(' Reviewer', '').replace(' Manager', ' Mgr')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E8E1]">
                {ALL_PERMISSIONS.map((perm) => (
                  <tr key={perm.key} className="hover:bg-[#F7F7F2]/60">
                    <td className="py-2.5 px-4 font-medium text-[#252D2A]">{perm.label}</td>
                    {roles.map((r) => {
                      const yes = r.permissions[perm.key];
                      return (
                        <td key={r.id} className="py-2.5 px-2.5 text-center">
                          {yes ? (
                            <span
                              aria-label="Allowed"
                              className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#42785B]/15 text-[#42785B]"
                            >
                              <Check className="w-3 h-3" />
                            </span>
                          ) : (
                            <span
                              aria-label="Denied"
                              className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#E4E8E1]/60 text-[#69736E]"
                            >
                              <X className="w-3 h-3" />
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppShell>
  );
};
