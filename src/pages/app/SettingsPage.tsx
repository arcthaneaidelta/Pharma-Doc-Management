import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Sliders,
  GitBranch,
  Hash,
  Bell,
  Shield,
  Save,
  RotateCcw,
} from 'lucide-react';
import { AppShell } from '../../components/app/AppShell';
import { Button, Card, Tabs } from '../../components/ui/DesignSystem';
import { useVeridianStore } from '../../store/useVeridianStore';
import type { DocumentType, WorkflowType } from '../../types/dms';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { settings, updateSettings, resetDemoData, getCurrentUser, getCurrentRole } =
    useVeridianStore();
  const currentUser = getCurrentUser();
  const currentRole = getCurrentRole();

  const [activeTab, setActiveTab] = useState('organization');
  const [draft, setDraft] = useState(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(draft);
  };

  return (
    <AppShell
      breadcrumbs={[
        { label: 'Workspace', onClick: () => navigate('/app/dashboard') },
        { label: 'Settings' },
      ]}
    >
      <div className="space-y-5 animate-enter">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#193D35]">Workspace Settings</h1>
            <p className="text-sm text-[#69736E] mt-0.5">
              Configure demo organization preferences, workflow defaults, and document numbering rules.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={() => {
                resetDemoData();
                navigate('/app/dashboard');
              }}
            >
              Reset Demo Data
            </Button>
            <Button
              size="sm"
              variant="primary"
              leftIcon={<Save className="w-3.5 h-3.5" />}
              onClick={handleSave}
            >
              Save Changes
            </Button>
          </div>
        </div>

        <Card className="overflow-hidden">
          <div className="px-4 pt-2 border-b border-[#E4E8E1]">
            <Tabs
              activeTab={activeTab}
              onChange={setActiveTab}
              className="border-b-0"
              tabs={[
                { id: 'organization', label: 'Organization', icon: <Building2 className="w-3.5 h-3.5" /> },
                { id: 'preferences', label: 'User Preferences', icon: <Sliders className="w-3.5 h-3.5" /> },
                { id: 'workflows', label: 'Workflow Defaults', icon: <GitBranch className="w-3.5 h-3.5" /> },
                { id: 'numbering', label: 'Document Numbering', icon: <Hash className="w-3.5 h-3.5" /> },
                { id: 'notifications', label: 'Notifications', icon: <Bell className="w-3.5 h-3.5" /> },
                { id: 'security', label: 'Security Overview', icon: <Shield className="w-3.5 h-3.5" /> },
              ]}
            />
          </div>

          <form onSubmit={handleSave} className="p-6 space-y-5 max-w-3xl text-xs">
            {activeTab === 'organization' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-[#193D35] mb-1">Organization Name</label>
                    <input
                      value={draft.organizationName}
                      onChange={(e) => setDraft({ ...draft, organizationName: e.target.value })}
                      className="w-full px-3 py-2 border border-[#D4DCD2] rounded-[6px]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#193D35] mb-1">Primary Department</label>
                    <input
                      value={draft.department}
                      onChange={(e) => setDraft({ ...draft, department: e.target.value })}
                      className="w-full px-3 py-2 border border-[#D4DCD2] rounded-[6px]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-[#193D35] mb-1">Manufacturing Site Identifier</label>
                  <input
                    value={draft.siteName}
                    onChange={(e) => setDraft({ ...draft, siteName: e.target.value })}
                    className="w-full px-3 py-2 border border-[#D4DCD2] rounded-[6px]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-[#193D35] mb-1">Display Timezone</label>
                    <select
                      value={draft.timezone}
                      onChange={(e) => setDraft({ ...draft, timezone: e.target.value })}
                      className="w-full px-3 py-2 border border-[#D4DCD2] rounded-[6px] bg-white"
                    >
                      <option>UTC (Coordinated Universal Time)</option>
                      <option>CET (Europe/Zurich)</option>
                      <option>EST (America/New_York)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-[#193D35] mb-1">Controlled Date Format</label>
                    <select
                      value={draft.dateFormat}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          dateFormat: e.target.value as typeof draft.dateFormat,
                        })
                      }
                      className="w-full px-3 py-2 border border-[#D4DCD2] rounded-[6px] bg-white"
                    >
                      <option value="YYYY-MM-DD">YYYY-MM-DD (ISO 8601)</option>
                      <option value="DD MMM YYYY">DD MMM YYYY</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'preferences' && (
              <div className="space-y-4">
                <div className="p-4 rounded-[8px] bg-[#F7F7F2] border border-[#E4E8E1] space-y-1">
                  <p className="font-semibold text-[#193D35]">Active Demo Profile</p>
                  <p className="text-[#252D2A]">
                    {currentUser.name} &middot; {currentRole.name} ({currentUser.email})
                  </p>
                </div>
                <label className="flex items-center justify-between p-3.5 rounded-[6px] border border-[#E4E8E1] cursor-pointer">
                  <div>
                    <p className="font-semibold text-[#193D35]">Compact Data Tables by Default</p>
                    <p className="text-[#69736E] mt-0.5">
                      Use denser vertical row padding in the Document Library and Audit Trail.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={draft.compactTablesByDefault}
                    onChange={(e) =>
                      setDraft({ ...draft, compactTablesByDefault: e.target.checked })
                    }
                    className="accent-[#193D35]"
                  />
                </label>
              </div>
            )}

            {activeTab === 'workflows' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-[#193D35] mb-1">
                      Default Approval Workflow Type
                    </label>
                    <select
                      value={draft.defaultWorkflowType}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          defaultWorkflowType: e.target.value as WorkflowType,
                        })
                      }
                      className="w-full px-3 py-2 border border-[#D4DCD2] rounded-[6px] bg-white"
                    >
                      <option value="Parallel">Parallel Approval</option>
                      <option value="Sequential">Sequential Approval</option>
                      <option value="Hybrid">Hybrid Approval</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-[#193D35] mb-1">
                      Default Review Window (Days)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={draft.defaultReviewCycleDays}
                      onChange={(e) =>
                        setDraft({ ...draft, defaultReviewCycleDays: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 border border-[#D4DCD2] rounded-[6px]"
                    />
                  </div>
                </div>
                <label className="flex items-center justify-between p-3.5 rounded-[6px] border border-[#E4E8E1] cursor-pointer">
                  <div>
                    <p className="font-semibold text-[#193D35]">Require Re-Authentication at Signature</p>
                    <p className="text-[#69736E] mt-0.5">
                      Prompt signers for simulated credential re-entry when applying electronic approvals.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={draft.requireReauthenticationForSign}
                    onChange={(e) =>
                      setDraft({ ...draft, requireReauthenticationForSign: e.target.checked })
                    }
                    className="accent-[#193D35]"
                  />
                </label>
                <label className="flex items-center justify-between p-3.5 rounded-[6px] border border-[#E4E8E1] cursor-pointer">
                  <div>
                    <p className="font-semibold text-[#193D35]">Mandatory Rejection Reason</p>
                    <p className="text-[#69736E] mt-0.5">
                      Require reviewers to enter documented technical justification when rejecting.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={draft.requireRejectionReason}
                    onChange={(e) =>
                      setDraft({ ...draft, requireRejectionReason: e.target.checked })
                    }
                    className="accent-[#193D35]"
                  />
                </label>
              </div>
            )}

            {activeTab === 'numbering' && (
              <div className="space-y-4">
                <label className="flex items-center justify-between p-3.5 rounded-[6px] border border-[#E4E8E1] cursor-pointer">
                  <div>
                    <p className="font-semibold text-[#193D35]">Automatic Controlled Numbering</p>
                    <p className="text-[#69736E] mt-0.5">
                      Auto-generate sequential prefixes when creating new controlled documents.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={draft.autoNumberingEnabled}
                    onChange={(e) =>
                      setDraft({ ...draft, autoNumberingEnabled: e.target.checked })
                    }
                    className="accent-[#193D35]"
                  />
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(Object.keys(draft.numberingPrefixes) as DocumentType[]).map((docType) => (
                    <div key={docType} className="p-3 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1]">
                      <label className="block text-[11px] text-[#69736E] mb-1">{docType} Prefix</label>
                      <input
                        value={draft.numberingPrefixes[docType]}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            numberingPrefixes: {
                              ...draft.numberingPrefixes,
                              [docType]: e.target.value,
                            },
                          })
                        }
                        className="w-full px-2 py-1 font-mono bg-white border border-[#D4DCD2] rounded text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-3">
                <label className="flex items-center justify-between p-3.5 rounded-[6px] border border-[#E4E8E1] cursor-pointer">
                  <div>
                    <p className="font-semibold text-[#193D35]">Workflow Assignment Alerts</p>
                    <p className="text-[#69736E] mt-0.5">
                      Notify workspace when a new parallel or sequential review is launched.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={draft.notifyOnAssignment}
                    onChange={(e) => setDraft({ ...draft, notifyOnAssignment: e.target.checked })}
                    className="accent-[#193D35]"
                  />
                </label>
                <label className="flex items-center justify-between p-3.5 rounded-[6px] border border-[#E4E8E1] cursor-pointer">
                  <div>
                    <p className="font-semibold text-[#193D35]">Approval &amp; Final Release Alerts</p>
                    <p className="text-[#69736E] mt-0.5">
                      Notify participants whenever a reviewer approves, rejects, or finalizes a record.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={draft.notifyOnApproval}
                    onChange={(e) => setDraft({ ...draft, notifyOnApproval: e.target.checked })}
                    className="accent-[#193D35]"
                  />
                </label>
                <div>
                  <label className="block font-semibold text-[#193D35] mb-1">
                    Periodic Review Warning Lead Time (Days)
                  </label>
                  <input
                    type="number"
                    min={7}
                    max={90}
                    value={draft.notifyOnExpirationDays}
                    onChange={(e) =>
                      setDraft({ ...draft, notifyOnExpirationDays: Number(e.target.value) })
                    }
                    className="w-32 px-3 py-2 border border-[#D4DCD2] rounded-[6px]"
                  />
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-4">
                <div className="p-4 rounded-[8px] bg-[#E8EEE7]/70 border border-[#C8D6C7] text-[#193D35] space-y-1.5">
                  <p className="font-semibold">Interactive Demo Environment Notice</p>
                  <p className="leading-relaxed">
                    Settings shown on this page are stored exclusively in browser{' '}
                    <code className="font-mono">localStorage</code> for product evaluation. There is
                    no backend enforcement, external identity provider, or production cryptographic
                    signing in this frontend demonstration.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    ['Identity & SSO', 'Production: Enterprise SAML 2.0 / OIDC with MFA'],
                    ['Audit Storage', 'Production: Append-only server-side database & archival'],
                    ['Electronic Signatures', 'Production: Validated re-authentication & protected records'],
                    ['Validation Lifecycle', 'Production: Formal IQ / OQ / PQ Computer System Validation'],
                  ].map(([title, desc]) => (
                    <div key={title} className="p-3.5 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1]">
                      <p className="font-semibold text-[#193D35]">{title}</p>
                      <p className="text-[#69736E] mt-1">{desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </form>
        </Card>
      </div>
    </AppShell>
  );
};
