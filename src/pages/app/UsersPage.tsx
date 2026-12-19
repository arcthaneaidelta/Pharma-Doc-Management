import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Edit3, History, UserCheck, Lock, Power } from 'lucide-react';
import { AppShell } from '../../components/app/AppShell';
import {
  Avatar,
  Button,
  Card,
  Drawer,
  EmptyState,
  Modal,
  StatusBadge,
} from '../../components/ui/DesignSystem';
import { useVeridianStore } from '../../store/useVeridianStore';
import type { User } from '../../types/dms';

export const UsersPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    users,
    roles,
    auditEvents,
    currentUserId,
    hasPermission,
    getCurrentRole,
    createUser,
    updateUser,
    switchActiveUser,
  } = useVeridianStore();
  const currentRole = getCurrentRole();
  const canManage = hasPermission('manage_users');

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [activityTarget, setActivityTarget] = useState<User | null>(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    department: 'Quality Assurance',
    roleId: 'role-qa-reviewer',
    title: 'Quality Specialist',
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    const role = roles.find((r) => r.id === form.roleId);
    createUser({
      name: form.name.trim(),
      email: form.email.trim(),
      department: form.department,
      roleId: form.roleId,
      roleName: role?.name ?? 'Quality Reviewer',
      title: form.title.trim() || role?.name || 'Specialist',
      status: 'Active',
    });
    setForm({
      name: '',
      email: '',
      department: 'Quality Assurance',
      roleId: 'role-qa-reviewer',
      title: 'Quality Specialist',
    });
    setCreateOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    updateUser(editTarget.id, {
      name: editTarget.name,
      email: editTarget.email,
      department: editTarget.department,
      roleId: editTarget.roleId,
      status: editTarget.status,
      title: editTarget.title,
    });
    setEditTarget(null);
  };

  const userActivity = activityTarget
    ? auditEvents.filter((ev) => ev.userId === activityTarget.id)
    : [];

  if (!canManage && !hasPermission('manage_roles')) {
    return (
      <AppShell
        breadcrumbs={[
          { label: 'Workspace', onClick: () => navigate('/app/dashboard') },
          { label: 'Users' },
        ]}
      >
        <Card className="p-8">
          <EmptyState
            icon={<Lock className="w-5 h-5" />}
            title="User Administration Restricted"
            description={`Active role "${currentRole.name}" cannot manage system user accounts. Switch to System Administrator or Quality Assurance Manager in Roles & RBAC to administer users.`}
            action={
              <Button size="sm" onClick={() => navigate('/app/roles')}>
                Open Roles &amp; Role Switcher
              </Button>
            }
          />
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell
      breadcrumbs={[
        { label: 'Workspace', onClick: () => navigate('/app/dashboard') },
        { label: 'Users' },
      ]}
    >
      <div className="space-y-5 animate-enter">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#193D35]">User Management</h1>
            <p className="text-sm text-[#69736E] mt-0.5">
              Manage fictional Helixor Biopharmaceuticals accounts, role assignments, and active personas.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => navigate('/app/roles')}>
              Permission Matrix
            </Button>
            <Button
              size="sm"
              variant="primary"
              disabled={!canManage}
              leftIcon={<UserPlus className="w-3.5 h-3.5" />}
              onClick={() => setCreateOpen(true)}
            >
              Create Demo User
            </Button>
          </div>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F7F2] border-b border-[#E4E8E1] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#69736E]">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-3">Email</th>
                  <th className="py-3 px-3">Department</th>
                  <th className="py-3 px-3">Assigned Role</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Last Login</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E8E1] text-xs">
                {users.map((u) => {
                  const isCurrent = u.id === currentUserId;
                  return (
                    <tr key={u.id} className="hover:bg-[#F7F7F2]/80">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <Avatar initials={u.initials} name={u.name} size="sm" tone={isCurrent ? 'forest' : 'sage'} />
                          <div>
                            <p className="font-semibold text-[#193D35]">
                              {u.name}
                              {isCurrent && (
                                <span className="ml-2 px-1.5 py-0.5 rounded bg-[#E8EEE7] text-[#193D35] text-[10px]">
                                  Active Session
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-[#69736E]">{u.title}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-[#69736E]">{u.email}</td>
                      <td className="py-3.5 px-3 text-[#252D2A]">{u.department}</td>
                      <td className="py-3.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-[#F7F7F2] border border-[#E4E8E1] font-medium text-[#193D35]">
                          {u.roleName}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <StatusBadge status={u.status} />
                      </td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-[#69736E] whitespace-nowrap">
                        {u.lastLogin}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {!isCurrent && u.status === 'Active' && (
                            <Button
                              size="xs"
                              variant="subtle"
                              leftIcon={<UserCheck className="w-3 h-3" />}
                              onClick={() => switchActiveUser(u.id)}
                            >
                              Act As
                            </Button>
                          )}
                          <Button
                            size="xs"
                            variant="ghost"
                            title="View activity history"
                            onClick={() => setActivityTarget(u)}
                          >
                            <History className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="xs"
                            variant="ghost"
                            disabled={!canManage}
                            title="Edit user"
                            onClick={() => setEditTarget(u)}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="xs"
                            variant="ghost"
                            disabled={!canManage || isCurrent}
                            title={u.status === 'Active' ? 'Deactivate account' : 'Activate account'}
                            onClick={() =>
                              updateUser(u.id, {
                                status: u.status === 'Active' ? 'Inactive' : 'Active',
                              })
                            }
                          >
                            <Power
                              className={`w-3.5 h-3.5 ${
                                u.status === 'Active' ? 'text-[#A95752]' : 'text-[#42785B]'
                              }`}
                            />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Create Demo User Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Demo User"
        subtitle="Add a fictional employee record to Helixor Biopharmaceuticals"
        size="sm"
        footer={
          <>
            <Button size="sm" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" variant="primary" onClick={handleCreate}>
              Create User
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-medium text-[#252D2A] mb-1">Full Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Dr. Marcus Vance"
              className="w-full px-3 py-2 border border-[#D4DCD2] rounded-[6px]"
            />
          </div>
          <div>
            <label className="block font-medium text-[#252D2A] mb-1">Demo Email</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="m.vance@helixor-demo.example"
              className="w-full px-3 py-2 border border-[#D4DCD2] rounded-[6px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-[#252D2A] mb-1">Department</label>
              <input
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-3 py-2 border border-[#D4DCD2] rounded-[6px]"
              />
            </div>
            <div>
              <label className="block font-medium text-[#252D2A] mb-1">Job Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 border border-[#D4DCD2] rounded-[6px]"
              />
            </div>
          </div>
          <div>
            <label className="block font-medium text-[#252D2A] mb-1">Assigned Role</label>
            <select
              value={form.roleId}
              onChange={(e) => setForm({ ...form, roleId: e.target.value })}
              className="w-full px-3 py-2 border border-[#D4DCD2] rounded-[6px] bg-white"
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        open={editTarget !== null}
        onClose={() => setEditTarget(null)}
        title={`Edit User — ${editTarget?.name ?? ''}`}
        subtitle="Changes are logged in the Audit Trail"
        size="sm"
        footer={
          <>
            <Button size="sm" variant="secondary" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button size="sm" variant="primary" onClick={handleSaveEdit}>
              Save User Changes
            </Button>
          </>
        }
      >
        {editTarget && (
          <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-medium text-[#252D2A] mb-1">Full Name</label>
              <input
                value={editTarget.name}
                onChange={(e) => setEditTarget({ ...editTarget, name: e.target.value })}
                className="w-full px-3 py-2 border border-[#D4DCD2] rounded-[6px]"
              />
            </div>
            <div>
              <label className="block font-medium text-[#252D2A] mb-1">Department</label>
              <input
                value={editTarget.department}
                onChange={(e) => setEditTarget({ ...editTarget, department: e.target.value })}
                className="w-full px-3 py-2 border border-[#D4DCD2] rounded-[6px]"
              />
            </div>
            <div>
              <label className="block font-medium text-[#252D2A] mb-1">Role</label>
              <select
                value={editTarget.roleId}
                onChange={(e) => setEditTarget({ ...editTarget, roleId: e.target.value })}
                className="w-full px-3 py-2 border border-[#D4DCD2] rounded-[6px] bg-white"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </form>
        )}
      </Modal>

      {/* Activity History Drawer */}
      <Drawer
        open={activityTarget !== null}
        onClose={() => setActivityTarget(null)}
        title={activityTarget ? `${activityTarget.name} — Activity History` : 'Activity'}
        subtitle={activityTarget ? `${activityTarget.roleName} · ${activityTarget.department}` : ''}
      >
        <div className="space-y-2.5 text-xs">
          {userActivity.length === 0 ? (
            <p className="text-[#69736E] py-6 text-center">No recorded events for this user yet.</p>
          ) : (
            userActivity.map((ev) => (
              <div
                key={ev.id}
                className="p-3 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1] space-y-1"
              >
                <div className="flex justify-between">
                  <span className="font-mono font-semibold text-[#193D35]">{ev.id}</span>
                  <span className="font-mono text-[10px] text-[#69736E]">{ev.timestamp}</span>
                </div>
                <p className="font-medium text-[#252D2A]">
                  {ev.action}
                  {ev.documentId ? ` — ${ev.documentId}` : ''}
                </p>
                <p className="text-[#69736E]">{ev.reason}</p>
              </div>
            ))
          )}
        </div>
      </Drawer>
    </AppShell>
  );
};
