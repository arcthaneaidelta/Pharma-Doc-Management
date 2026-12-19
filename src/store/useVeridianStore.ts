import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ApprovalRule,
  ApprovalWorkflow,
  AppNotification,
  AuditActionType,
  AuditEvent,
  ControlledDocument,
  DocumentComment,
  DocumentStatus,
  DocumentType,
  DocumentVersion,
  ElectronicSignatureRecord,
  OrganizationSettings,
  PermissionKey,
  RoleDefinition,
  SignatureMeaning,
  ToastMessage,
  User,
  WorkflowStatus,
  WorkflowType,
} from '../types/dms';
import {
  createInitialAuditEvents,
  createInitialDocuments,
  createInitialNotifications,
  createInitialRoles,
  createInitialSettings,
  createInitialSignatures,
  createInitialUsers,
  createInitialWorkflows,
} from '../data/demoData';
import { htmlToPlainText } from '../data/templates';

function formatDemoTimestamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm} UTC`;
}

function formatDemoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function makeHash(seed: string): string {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `DEMO-SHA256-${(hash >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
}

export interface CreateDocumentPayload {
  id: string;
  title: string;
  type: DocumentType;
  department: string;
  ownerId: string;
  classification: ControlledDocument['classification'];
  description: string;
  effectiveDate: string;
  nextReviewDate: string;
  contentHtml: string;
  reviewerIds?: string[];
  workflowType?: WorkflowType;
}

export interface CreateWorkflowPayload {
  documentId: string;
  type: WorkflowType;
  approvalRule: ApprovalRule;
  minimumApprovals?: number;
  reviewerIds: string[];
  finalApproverId?: string;
  dueDate: string;
}

interface VeridianState {
  currentUserId: string;
  documents: ControlledDocument[];
  workflows: ApprovalWorkflow[];
  signatures: ElectronicSignatureRecord[];
  auditEvents: AuditEvent[];
  notifications: AppNotification[];
  users: User[];
  roles: RoleDefinition[];
  settings: OrganizationSettings;
  toasts: ToastMessage[];
  eventCounter: number;
  signatureCounter: number;

  // Derived helpers
  getCurrentUser: () => User;
  getCurrentRole: () => RoleDefinition;
  hasPermission: (perm: PermissionKey) => boolean;

  // Toasts
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Role & User switching
  switchActiveUser: (userId: string) => void;
  switchActiveRoleDemo: (roleId: string) => void;

  // Document mutations
  createDocument: (payload: CreateDocumentPayload) => ControlledDocument;
  saveDocumentRevision: (params: {
    documentId: string;
    contentHtml: string;
    changeSummary: string;
    createNewVersion: boolean;
  }) => DocumentVersion | null;
  updateDocumentMetadata: (
    documentId: string,
    updates: Partial<Pick<ControlledDocument, 'title' | 'department' | 'description' | 'reviewPeriodMonths' | 'nextReviewDate' | 'effectiveDate'>>,
    reason: string
  ) => void;
  archiveDocument: (documentId: string) => void;
  addDocumentComment: (
    documentId: string,
    versionNumber: string,
    comment: Omit<DocumentComment, 'id' | 'timestamp'>
  ) => void;
  updateSuggestionStatus: (
    documentId: string,
    versionNumber: string,
    commentId: string,
    status: 'accepted' | 'rejected'
  ) => void;
  resolveComment: (documentId: string, versionNumber: string, commentId: string) => void;
  recordDocumentViewed: (documentId: string) => void;

  // Workflow & Signature mutations
  createWorkflow: (payload: CreateWorkflowPayload) => ApprovalWorkflow | null;
  submitReviewerDecision: (params: {
    workflowId: string;
    reviewerUserId: string;
    decision: 'Approved' | 'Rejected';
    meaning: SignatureMeaning;
    comment?: string;
  }) => { ok: boolean; error?: string; signature?: ElectronicSignatureRecord };
  finalizeWorkflow: (params: {
    workflowId: string;
    meaning: SignatureMeaning;
    comment?: string;
  }) => { ok: boolean; error?: string; signature?: ElectronicSignatureRecord };

  // Users & Roles mutations
  createUser: (user: Omit<User, 'id' | 'lastLogin' | 'initials'>) => User;
  updateUser: (userId: string, updates: Partial<Pick<User, 'name' | 'email' | 'department' | 'roleId' | 'status' | 'title'>>) => void;
  toggleRolePermission: (roleId: string, perm: PermissionKey) => void;

  // Notifications & Settings
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (updates: Partial<OrganizationSettings>) => void;

  // Demo Scenarios & Reset
  resetDemoData: () => void;
}

const buildInitialData = () => ({
  currentUserId: 'usr-alex',
  documents: createInitialDocuments(),
  workflows: createInitialWorkflows(),
  signatures: createInitialSignatures(),
  auditEvents: createInitialAuditEvents(),
  notifications: createInitialNotifications(),
  users: createInitialUsers(),
  roles: createInitialRoles(),
  settings: createInitialSettings(),
  toasts: [] as ToastMessage[],
  eventCounter: 1033,
  signatureCounter: 84,
});

export const useVeridianStore = create<VeridianState>()(
  persist(
    (set, get) => {
      const appendAudit = (
        state: VeridianState,
        entry: Omit<AuditEvent, 'id' | 'timestamp' | 'illustrativeHash' | 'userId' | 'userName' | 'userRole'> & {
          actor?: User;
        }
      ): { auditEvents: AuditEvent[]; eventCounter: number } => {
        const actor = entry.actor ?? state.users.find((u) => u.id === state.currentUserId) ?? state.users[0];
        const ts = formatDemoTimestamp();
        const id = `AUD-${state.eventCounter}`;
        const newEvent: AuditEvent = {
          id,
          timestamp: ts,
          userId: actor.id,
          userName: actor.name,
          userRole: actor.roleName,
          action: entry.action,
          documentId: entry.documentId,
          documentTitle: entry.documentTitle,
          documentVersion: entry.documentVersion,
          workflowId: entry.workflowId,
          previousValue: entry.previousValue,
          newValue: entry.newValue,
          reason: entry.reason,
          source: entry.source,
          illustrativeHash: makeHash(`${id}|${ts}|${actor.id}|${entry.action}|${entry.documentId ?? ''}`),
        };
        return {
          auditEvents: [newEvent, ...state.auditEvents],
          eventCounter: state.eventCounter + 1,
        };
      };

      const appendNotification = (
        state: VeridianState,
        ntf: Omit<AppNotification, 'id' | 'timestamp' | 'read'>
      ): AppNotification[] => {
        const created: AppNotification = {
          ...ntf,
          id: `ntf-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          timestamp: formatDemoTimestamp(),
          read: false,
        };
        return [created, ...state.notifications];
      };

      return {
        ...buildInitialData(),

        getCurrentUser: () => {
          const s = get();
          return s.users.find((u) => u.id === s.currentUserId) ?? s.users[0];
        },

        getCurrentRole: () => {
          const s = get();
          const user = s.getCurrentUser();
          return s.roles.find((r) => r.id === user.roleId) ?? s.roles[0];
        },

        hasPermission: (perm) => {
          const role = get().getCurrentRole();
          return Boolean(role?.permissions[perm]);
        },

        pushToast: (toast) => {
          const id = `toast-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
          set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
          window.setTimeout(() => {
            get().dismissToast(id);
          }, 4200);
        },

        dismissToast: (id) => {
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
        },

        switchActiveUser: (userId) => {
          const s = get();
          const target = s.users.find((u) => u.id === userId);
          if (!target) return;
          const audit = appendAudit(s, {
            actor: target,
            action: 'Login Successful',
            reason: `Demo persona switched to ${target.name} (${target.roleName}).`,
            source: 'Access Control',
          });
          set({
            currentUserId: userId,
            ...audit,
          });
          get().pushToast({
            title: `Active persona: ${target.name}`,
            description: `Role permissions updated to ${target.roleName}.`,
            variant: 'info',
          });
        },

        switchActiveRoleDemo: (roleId) => {
          const s = get();
          const role = s.roles.find((r) => r.id === roleId);
          if (!role) return;
          // Prefer a user who naturally holds this role, otherwise update current user's simulated role
          const existingUser = s.users.find((u) => u.roleId === roleId && u.status === 'Active');
          if (existingUser) {
            get().switchActiveUser(existingUser.id);
            return;
          }
          const updatedUsers = s.users.map((u) =>
            u.id === s.currentUserId ? { ...u, roleId: role.id, roleName: role.name } : u
          );
          const actor = updatedUsers.find((u) => u.id === s.currentUserId)!;
          const audit = appendAudit(
            { ...s, users: updatedUsers },
            {
              actor,
              action: 'Permission Changed',
              newValue: `Active Demo Role: ${role.name}`,
              reason: 'Simulated role switch for RBAC demonstration.',
              source: 'Access Control',
            }
          );
          set({ users: updatedUsers, ...audit });
          get().pushToast({
            title: `Switched role to ${role.name}`,
            description: 'Navigation and action permissions updated immediately.',
            variant: 'info',
          });
        },

        createDocument: (payload) => {
          const s = get();
          const owner = s.users.find((u) => u.id === payload.ownerId) ?? s.getCurrentUser();
          const today = formatDemoDate();
          const ts = formatDemoTimestamp();
          const plain = htmlToPlainText(payload.contentHtml);
          const initialStatus: DocumentStatus =
            payload.reviewerIds && payload.reviewerIds.length > 0 ? 'Under Review' : 'Draft';

          const version: DocumentVersion = {
            id: `ver-${payload.id}-01`,
            documentId: payload.id,
            versionNumber: '01',
            authorId: owner.id,
            authorName: owner.name,
            createdAt: ts,
            changeSummary: 'Initial controlled document draft created.',
            status: initialStatus,
            contentHtml: payload.contentHtml,
            contentText: plain,
            comments: [],
          };

          const doc: ControlledDocument = {
            id: payload.id,
            title: payload.title,
            type: payload.type,
            department: payload.department,
            ownerId: owner.id,
            ownerName: owner.name,
            classification: payload.classification,
            currentVersion: '01',
            status: initialStatus,
            description: payload.description,
            createdAt: today,
            lastModified: today,
            effectiveDate: payload.effectiveDate || 'Pending',
            nextReviewDate: payload.nextReviewDate || '2027-12-19',
            reviewPeriodMonths: 12,
            relatedDocumentIds: ['POL-0009'],
            fileFormat: 'DOCX',
            versions: [version],
          };

          const audit = appendAudit(s, {
            action: 'Document Created',
            documentId: doc.id,
            documentTitle: doc.title,
            documentVersion: '01',
            newValue: `${doc.id} v01 (${doc.status})`,
            reason: 'Created via Controlled Document Wizard.',
            source: 'Web Workspace',
          });

          const notifications = appendNotification(s, {
            title: `Document Created — ${doc.id}`,
            message: `${doc.title} (Version 01) was added to the controlled library.`,
            category: 'document',
            linkTo: `/app/documents/${doc.id}`,
            priority: 'normal',
          });

          set({
            documents: [doc, ...s.documents],
            notifications,
            ...audit,
          });

          if (payload.reviewerIds && payload.reviewerIds.length > 0) {
            get().createWorkflow({
              documentId: doc.id,
              type: payload.workflowType ?? 'Parallel',
              approvalRule: 'all_must_approve',
              reviewerIds: payload.reviewerIds,
              finalApproverId: 'usr-alex',
              dueDate: '2026-12-28',
            });
          }

          get().pushToast({
            title: `${doc.id} created`,
            description: `${doc.title} (Version 01) saved to controlled library.`,
            variant: 'success',
          });
          return doc;
        },

        saveDocumentRevision: ({ documentId, contentHtml, changeSummary, createNewVersion }) => {
          const s = get();
          const doc = s.documents.find((d) => d.id === documentId);
          if (!doc) return null;
          const actor = s.getCurrentUser();
          const ts = formatDemoTimestamp();
          const today = formatDemoDate();
          const plain = htmlToPlainText(contentHtml);

          let savedVersion: DocumentVersion;
          let updatedDoc: ControlledDocument;

          if (createNewVersion) {
            const nextNum = String(parseInt(doc.currentVersion, 10) + 1).padStart(2, '0');
            savedVersion = {
              id: `ver-${doc.id}-${nextNum}`,
              documentId: doc.id,
              versionNumber: nextNum,
              authorId: actor.id,
              authorName: actor.name,
              createdAt: ts,
              changeSummary: changeSummary || `Revision saved by ${actor.name}.`,
              status: 'Draft',
              contentHtml,
              contentText: plain,
              comments: [],
            };
            updatedDoc = {
              ...doc,
              currentVersion: nextNum,
              status: 'Draft',
              lastModified: today,
              versions: [...doc.versions, savedVersion],
            };
          } else {
            const versions = doc.versions.map((v) => {
              if (v.versionNumber === doc.currentVersion) {
                savedVersion = {
                  ...v,
                  contentHtml,
                  contentText: plain,
                  changeSummary: changeSummary || v.changeSummary,
                };
                return savedVersion;
              }
              return v;
            });
            savedVersion = versions.find((v) => v.versionNumber === doc.currentVersion)!;
            updatedDoc = {
              ...doc,
              lastModified: today,
              versions,
            };
          }

          const audit = appendAudit(s, {
            action: createNewVersion ? 'Version Created' : 'Document Saved',
            documentId: doc.id,
            documentTitle: doc.title,
            documentVersion: updatedDoc.currentVersion,
            previousValue: createNewVersion ? `Version ${doc.currentVersion}` : undefined,
            newValue: `Version ${updatedDoc.currentVersion} — ${changeSummary || 'Content updated'}`,
            reason: changeSummary || 'Edited in Veridian Word-style document editor.',
            source: 'Word Editor',
          });

          const notifications = createNewVersion
            ? appendNotification(s, {
                title: `New Version Created — ${doc.id} v${updatedDoc.currentVersion}`,
                message: `${actor.name} saved Version ${updatedDoc.currentVersion} of ${doc.title}.`,
                category: 'document',
                linkTo: `/app/documents/${doc.id}`,
                priority: 'normal',
              })
            : s.notifications;

          set({
            documents: s.documents.map((d) => (d.id === doc.id ? updatedDoc : d)),
            notifications,
            ...audit,
          });

          get().pushToast({
            title: createNewVersion
              ? `Version ${updatedDoc.currentVersion} created`
              : `Changes saved to ${doc.id}`,
            description: createNewVersion
              ? `Previous Version ${doc.currentVersion} preserved for comparison.`
              : 'Local document content updated.',
            variant: 'success',
          });

          return savedVersion;
        },

        updateDocumentMetadata: (documentId, updates, reason) => {
          const s = get();
          const doc = s.documents.find((d) => d.id === documentId);
          if (!doc) return;
          const prevParts: string[] = [];
          const nextParts: string[] = [];
          (Object.keys(updates) as (keyof typeof updates)[]).forEach((k) => {
            if (updates[k] !== undefined && updates[k] !== doc[k]) {
              prevParts.push(`${String(k)}: ${String(doc[k])}`);
              nextParts.push(`${String(k)}: ${String(updates[k])}`);
            }
          });
          const updatedDoc: ControlledDocument = {
            ...doc,
            ...updates,
            lastModified: formatDemoDate(),
          };
          const audit = appendAudit(s, {
            action: 'Document Edited',
            documentId: doc.id,
            documentTitle: updatedDoc.title,
            documentVersion: doc.currentVersion,
            previousValue: prevParts.join('; ') || undefined,
            newValue: nextParts.join('; ') || 'Metadata updated',
            reason: reason || 'Document metadata updated.',
            source: 'Web Workspace',
          });
          set({
            documents: s.documents.map((d) => (d.id === documentId ? updatedDoc : d)),
            ...audit,
          });
          get().pushToast({
            title: `${doc.id} metadata updated`,
            description: 'Audit trail entry recorded with before/after values.',
            variant: 'success',
          });
        },

        archiveDocument: (documentId) => {
          const s = get();
          const doc = s.documents.find((d) => d.id === documentId);
          if (!doc) return;
          const updated: ControlledDocument = {
            ...doc,
            status: 'Archived',
            lastModified: formatDemoDate(),
          };
          const audit = appendAudit(s, {
            action: 'Document Archived',
            documentId: doc.id,
            documentTitle: doc.title,
            documentVersion: doc.currentVersion,
            previousValue: `Status: ${doc.status}`,
            newValue: 'Status: Archived',
            reason: 'Archived via controlled document action.',
            source: 'Web Workspace',
          });
          set({
            documents: s.documents.map((d) => (d.id === documentId ? updated : d)),
            ...audit,
          });
          get().pushToast({
            title: `${doc.id} archived`,
            description: 'Document status changed to Archived and recorded in audit trail.',
            variant: 'info',
          });
        },

        addDocumentComment: (documentId, versionNumber, comment) => {
          const s = get();
          const doc = s.documents.find((d) => d.id === documentId);
          if (!doc) return;
          const newComment: DocumentComment = {
            ...comment,
            id: `cmt-${Date.now()}`,
            timestamp: formatDemoTimestamp(),
          };
          const updatedDoc: ControlledDocument = {
            ...doc,
            versions: doc.versions.map((v) =>
              v.versionNumber === versionNumber ? { ...v, comments: [newComment, ...v.comments] } : v
            ),
          };
          const audit = appendAudit(s, {
            action: 'Comment Added',
            documentId: doc.id,
            documentTitle: doc.title,
            documentVersion: versionNumber,
            newValue: `[${comment.section}] ${comment.text}`,
            reason: comment.type === 'suggestion' ? 'Suggested edit added in Review Mode.' : 'Review annotation added.',
            source: 'Word Editor',
          });
          set({
            documents: s.documents.map((d) => (d.id === documentId ? updatedDoc : d)),
            ...audit,
          });
        },

        updateSuggestionStatus: (documentId, versionNumber, commentId, status) => {
          const s = get();
          const doc = s.documents.find((d) => d.id === documentId);
          if (!doc) return;
          const updatedDoc: ControlledDocument = {
            ...doc,
            versions: doc.versions.map((v) =>
              v.versionNumber === versionNumber
                ? {
                    ...v,
                    comments: v.comments.map((c) =>
                      c.id === commentId ? { ...c, suggestionStatus: status, resolved: true } : c
                    ),
                  }
                : v
            ),
          };
          const audit = appendAudit(s, {
            action: 'Document Edited',
            documentId: doc.id,
            documentTitle: doc.title,
            documentVersion: versionNumber,
            newValue: `Suggested change ${status}.`,
            reason: `Reviewer suggestion ${status} in Review Mode.`,
            source: 'Word Editor',
          });
          set({
            documents: s.documents.map((d) => (d.id === documentId ? updatedDoc : d)),
            ...audit,
          });
        },

        resolveComment: (documentId, versionNumber, commentId) => {
          const s = get();
          set({
            documents: s.documents.map((d) =>
              d.id === documentId
                ? {
                    ...d,
                    versions: d.versions.map((v) =>
                      v.versionNumber === versionNumber
                        ? {
                            ...v,
                            comments: v.comments.map((c) =>
                              c.id === commentId ? { ...c, resolved: !c.resolved } : c
                            ),
                          }
                        : v
                    ),
                  }
                : d
            ),
          });
        },

        recordDocumentViewed: (documentId) => {
          const s = get();
          const doc = s.documents.find((d) => d.id === documentId);
          if (!doc) return;
          // Avoid flooding audit log if the top event is already a view of the same doc by same user
          const latest = s.auditEvents[0];
          if (
            latest &&
            latest.action === 'Document Viewed' &&
            latest.documentId === doc.id &&
            latest.userId === s.currentUserId
          ) {
            return;
          }
          const audit = appendAudit(s, {
            action: 'Document Viewed',
            documentId: doc.id,
            documentTitle: doc.title,
            documentVersion: doc.currentVersion,
            reason: 'Controlled document record opened in workspace.',
            source: 'Web Workspace',
          });
          set({ ...audit });
        },

        createWorkflow: (payload) => {
          const s = get();
          const doc = s.documents.find((d) => d.id === payload.documentId);
          if (!doc) return null;
          const actor = s.getCurrentUser();
          const ts = formatDemoTimestamp();
          const wfId = `WF-2026-${String(s.workflows.length + 140)}`;
          const reviewers = payload.reviewerIds
            .map((uid, idx) => {
              const u = s.users.find((user) => user.id === uid);
              if (!u) return null;
              return {
                userId: u.id,
                userName: u.name,
                userRole: u.roleName,
                department: u.department,
                order: payload.type === 'Sequential' ? idx + 1 : 1,
                decision: 'Pending' as const,
                isMandatory: true,
              };
            })
            .filter((r): r is NonNullable<typeof r> => r !== null);

          const finalApprover = payload.finalApproverId
            ? s.users.find((u) => u.id === payload.finalApproverId)
            : undefined;

          const workflow: ApprovalWorkflow = {
            id: wfId,
            documentId: doc.id,
            documentTitle: doc.title,
            documentVersion: doc.currentVersion,
            type: payload.type,
            approvalRule: payload.approvalRule,
            minimumApprovals: payload.minimumApprovals,
            status: 'In Progress',
            initiatedById: actor.id,
            initiatedByName: actor.name,
            initiatedAt: ts,
            dueDate: payload.dueDate,
            reviewers,
            finalApproverId: finalApprover?.id,
            finalApproverName: finalApprover?.name,
            finalApproverRole: finalApprover?.roleName,
            timeline: [
              {
                id: `tl-${wfId}-1`,
                label: 'Workflow Created',
                detail: `${payload.type} approval workflow initiated for ${doc.id} Version ${doc.currentVersion}.`,
                timestamp: ts,
                actorName: actor.name,
                kind: 'created',
              },
              {
                id: `tl-${wfId}-2`,
                label: 'Reviewers Assigned',
                detail: `Assigned ${reviewers.map((r) => `${r.userName} (${r.department})`).join(', ')}.`,
                timestamp: ts,
                actorName: actor.name,
                kind: 'assigned',
              },
              {
                id: `tl-${wfId}-3`,
                label: `${payload.type} Review Started`,
                detail:
                  payload.type === 'Parallel'
                    ? 'All reviewers may inspect and approve simultaneously.'
                    : payload.type === 'Sequential'
                      ? `Stage 1 unlocked for ${reviewers[0]?.userName ?? 'first reviewer'}.`
                      : 'Parallel review stage initiated prior to designated final approval.',
                timestamp: ts,
                actorName: 'System',
                kind: 'started',
              },
            ],
          };

          const updatedDocs = s.documents.map((d) =>
            d.id === doc.id
              ? {
                  ...d,
                  status: 'Under Review' as DocumentStatus,
                  lastModified: formatDemoDate(),
                  versions: d.versions.map((v) =>
                    v.versionNumber === d.currentVersion ? { ...v, status: 'Under Review' as DocumentStatus } : v
                  ),
                }
              : d
          );

          const audit = appendAudit(s, {
            action: 'Review Started',
            documentId: doc.id,
            documentTitle: doc.title,
            documentVersion: doc.currentVersion,
            workflowId: wfId,
            previousValue: `Status: ${doc.status}`,
            newValue: `Status: Under Review (${payload.type}, ${reviewers.length} reviewers)`,
            reason: `Launched ${payload.type.toLowerCase()} approval workflow ${wfId}.`,
            source: 'Approval Engine',
          });

          const notifications = appendNotification(s, {
            title: `Workflow Launched — ${doc.id}`,
            message: `${payload.type} review started for ${doc.title} (v${doc.currentVersion}) with ${reviewers.length} reviewers.`,
            category: 'approval',
            linkTo: `/app/approvals/${wfId}`,
            priority: 'high',
          });

          set({
            workflows: [workflow, ...s.workflows],
            documents: updatedDocs,
            notifications,
            ...audit,
          });

          get().pushToast({
            title: `Approval workflow ${wfId} started`,
            description: `${reviewers.length} reviewers assigned to ${doc.id} v${doc.currentVersion}.`,
            variant: 'success',
          });
          return workflow;
        },

        submitReviewerDecision: ({ workflowId, reviewerUserId, decision, meaning, comment }) => {
          const s = get();
          const wf = s.workflows.find((w) => w.id === workflowId);
          if (!wf) return { ok: false, error: 'Workflow not found.' };
          if (wf.status === 'Rejected' || wf.status === 'Completed') {
            return { ok: false, error: 'This workflow is already closed.' };
          }
          const reviewer = wf.reviewers.find((r) => r.userId === reviewerUserId);
          if (!reviewer) return { ok: false, error: 'Reviewer not assigned to this workflow.' };
          if (reviewer.decision !== 'Pending') {
            return { ok: false, error: 'Reviewer has already submitted a decision.' };
          }

          // Sequential order enforcement
          if (wf.type === 'Sequential') {
            const earlierPending = wf.reviewers.some(
              (r) => r.order < reviewer.order && r.decision !== 'Approved'
            );
            if (earlierPending) {
              return {
                ok: false,
                error: 'Sequential rule: previous reviewer in sequence must approve first.',
              };
            }
          }

          if (decision === 'Rejected' && !comment?.trim()) {
            return { ok: false, error: 'A rejection reason is required.' };
          }

          const signerUser = s.users.find((u) => u.id === reviewerUserId);
          const ts = formatDemoTimestamp();
          const sigId = `SIG-2026-${String(s.signatureCounter).padStart(4, '0')}`;

          const signature: ElectronicSignatureRecord = {
            id: sigId,
            signerId: reviewer.userId,
            signerName: reviewer.userName,
            signerRole: reviewer.userRole,
            documentId: wf.documentId,
            documentTitle: wf.documentTitle,
            documentVersion: wf.documentVersion,
            workflowId: wf.id,
            meaning,
            decision,
            timestamp: ts,
            authMethod: 'Simulated Password Re-Entry (Demo)',
            comment: comment?.trim() || undefined,
            illustrativeChecksum: makeHash(`${sigId}|${reviewer.userId}|${wf.documentId}|${wf.documentVersion}|${ts}`),
          };

          const updatedReviewers = wf.reviewers.map((r) =>
            r.userId === reviewerUserId
              ? { ...r, decision, decidedAt: ts, comment: comment?.trim(), signatureId: sigId }
              : r
          );

          const approvedCount = updatedReviewers.filter((r) => r.decision === 'Approved').length;
          const totalReviewers = updatedReviewers.length;

          const requiredMet =
            decision === 'Approved' &&
            (wf.approvalRule === 'any_one'
              ? approvedCount >= 1
              : wf.approvalRule === 'minimum_required'
                ? approvedCount >= (wf.minimumApprovals ?? totalReviewers)
                : updatedReviewers.every((r) => !r.isMandatory || r.decision === 'Approved'));

          let nextWfStatus: WorkflowStatus = wf.status;
          let nextDocStatus: DocumentStatus = 'Under Review';
          const newTimeline = [...wf.timeline];

          if (decision === 'Rejected') {
            nextWfStatus = 'Rejected';
            nextDocStatus = 'Rejected';
            newTimeline.push({
              id: `tl-${Date.now()}-rej`,
              label: `${reviewer.userName} Rejected`,
              detail: `Reason: ${comment?.trim()} (${sigId}). Final approval is blocked.`,
              timestamp: ts,
              actorName: reviewer.userName,
              kind: 'rejected',
            });
          } else {
            newTimeline.push({
              id: `tl-${Date.now()}-app`,
              label: `${reviewer.userName} Approved`,
              detail: `${reviewer.department} approval recorded with signature ${sigId}.`,
              timestamp: ts,
              actorName: reviewer.userName,
              kind: 'approved',
            });

            if (requiredMet) {
              nextWfStatus = 'Awaiting Final Approval';
              nextDocStatus = 'Awaiting Approval';
              newTimeline.push({
                id: `tl-${Date.now()}-ready`,
                label: 'All Required Approvals Completed',
                detail: `All mandatory reviewers (${approvedCount}/${totalReviewers}) have approved. Ready for final release by ${wf.finalApproverName ?? 'Quality Assurance Manager'}.`,
                timestamp: ts,
                actorName: 'System',
                kind: 'ready',
              });
            }
          }

          const updatedWorkflow: ApprovalWorkflow = {
            ...wf,
            status: nextWfStatus,
            reviewers: updatedReviewers,
            rejectionReason: decision === 'Rejected' ? comment?.trim() : wf.rejectionReason,
            timeline: newTimeline,
          };

          const updatedDocs = s.documents.map((d) =>
            d.id === wf.documentId
              ? {
                  ...d,
                  status: nextDocStatus,
                  lastModified: formatDemoDate(),
                  versions: d.versions.map((v) =>
                    v.versionNumber === wf.documentVersion ? { ...v, status: nextDocStatus } : v
                  ),
                }
              : d
          );

          // Record BOTH the approval/rejection event and the electronic signature event
          const audit1 = appendAudit(s, {
            actor: signerUser,
            action: decision === 'Approved' ? 'Approval Granted' : 'Approval Rejected',
            documentId: wf.documentId,
            documentTitle: wf.documentTitle,
            documentVersion: wf.documentVersion,
            workflowId: wf.id,
            previousValue: 'Reviewer Decision: Pending',
            newValue: `Reviewer Decision: ${decision} (${sigId})`,
            reason: comment?.trim() || meaning,
            source: 'Approval Engine',
          });

          const audit2 = appendAudit(
            { ...s, ...audit1 },
            {
              actor: signerUser,
              action: 'Electronic Signature Applied',
              documentId: wf.documentId,
              documentTitle: wf.documentTitle,
              documentVersion: wf.documentVersion,
              workflowId: wf.id,
              newValue: `${sigId} — ${meaning}`,
              reason: `Simulated e-signature applied by ${reviewer.userName}.`,
              source: 'Approval Engine',
            }
          );

          let notifications = appendNotification(s, {
            title:
              decision === 'Approved'
                ? `${reviewer.userName} approved ${wf.documentId}`
                : `${reviewer.userName} rejected ${wf.documentId}`,
            message:
              decision === 'Approved'
                ? `${reviewer.department} review completed (${approvedCount}/${totalReviewers} approved).`
                : `Workflow halted: ${comment?.trim()}`,
            category: 'approval',
            linkTo: `/app/approvals/${wf.id}`,
            priority: decision === 'Rejected' ? 'high' : 'normal',
          });

          if (requiredMet) {
            notifications = [
              {
                id: `ntf-ready-${Date.now()}`,
                title: `All required reviewers approved ${wf.documentId}`,
                message: `${wf.documentTitle} (v${wf.documentVersion}) is now ready for final release approval.`,
                timestamp: ts,
                read: false,
                category: 'approval',
                linkTo: `/app/approvals/${wf.id}`,
                priority: 'high',
              },
              ...notifications,
            ];
          }

          set({
            workflows: s.workflows.map((w) => (w.id === wf.id ? updatedWorkflow : w)),
            documents: updatedDocs,
            signatures: [signature, ...s.signatures],
            signatureCounter: s.signatureCounter + 1,
            notifications,
            ...audit2,
          });

          get().pushToast({
            title:
              decision === 'Approved'
                ? `${reviewer.userName} approved ${wf.documentId}`
                : `${wf.documentId} rejected`,
            description: requiredMet
              ? 'All mandatory reviewers have approved. Final release is now unlocked.'
              : decision === 'Approved'
                ? `${approvedCount} of ${totalReviewers} reviewers approved. Final release remains locked until all required reviewers approve.`
                : 'Workflow halted and participants notified.',
            variant: decision === 'Approved' ? 'success' : 'warning',
          });

          return { ok: true, signature };
        },

        finalizeWorkflow: ({ workflowId, meaning, comment }) => {
          const s = get();
          const wf = s.workflows.find((w) => w.id === workflowId);
          if (!wf) return { ok: false, error: 'Workflow not found.' };
          if (wf.status === 'Rejected') {
            return { ok: false, error: 'Rejected workflows cannot be finalized.' };
          }
          const anyMandatoryPending =
            wf.approvalRule === 'all_must_approve' &&
            wf.reviewers.some((r) => r.isMandatory && r.decision !== 'Approved');

          if (anyMandatoryPending || wf.status !== 'Awaiting Final Approval') {
            return {
              ok: false,
              error: 'Final approval is blocked until all mandatory reviewers have approved.',
            };
          }

          const actor = s.getCurrentUser();
          const ts = formatDemoTimestamp();
          const today = formatDemoDate();
          const sigId = `SIG-2026-${String(s.signatureCounter).padStart(4, '0')}`;

          const signature: ElectronicSignatureRecord = {
            id: sigId,
            signerId: actor.id,
            signerName: actor.name,
            signerRole: actor.roleName,
            documentId: wf.documentId,
            documentTitle: wf.documentTitle,
            documentVersion: wf.documentVersion,
            workflowId: wf.id,
            meaning,
            decision: 'Final Approved',
            timestamp: ts,
            authMethod: 'Simulated Password Re-Entry (Demo)',
            comment: comment?.trim() || 'Final quality release approval completed.',
            illustrativeChecksum: makeHash(`${sigId}|FINAL|${actor.id}|${wf.documentId}|${ts}`),
          };

          const updatedWf: ApprovalWorkflow = {
            ...wf,
            status: 'Completed',
            finalApprovedAt: ts,
            finalSignatureId: sigId,
            timeline: [
              ...wf.timeline,
              {
                id: `tl-${Date.now()}-final`,
                label: 'Final Approval & Document Effective',
                detail: `${actor.name} (${actor.roleName}) completed final release (${sigId}). ${wf.documentId} v${wf.documentVersion} is now Effective.`,
                timestamp: ts,
                actorName: actor.name,
                kind: 'finalized',
              },
            ],
          };

          const updatedDocs = s.documents.map((d) =>
            d.id === wf.documentId
              ? {
                  ...d,
                  status: 'Effective' as DocumentStatus,
                  effectiveDate: today,
                  lastModified: today,
                  versions: d.versions.map((v) =>
                    v.versionNumber === wf.documentVersion
                      ? { ...v, status: 'Effective' as DocumentStatus }
                      : v.status === 'Effective'
                        ? { ...v, status: 'Archived' as DocumentStatus }
                        : v
                  ),
                }
              : d
          );

          const audit1 = appendAudit(s, {
            action: 'Electronic Signature Applied',
            documentId: wf.documentId,
            documentTitle: wf.documentTitle,
            documentVersion: wf.documentVersion,
            workflowId: wf.id,
            newValue: `${sigId} — ${meaning}`,
            reason: comment?.trim() || 'Final quality release signature.',
            source: 'Approval Engine',
          });

          const audit2 = appendAudit(
            { ...s, ...audit1 },
            {
              action: 'Document Released',
              documentId: wf.documentId,
              documentTitle: wf.documentTitle,
              documentVersion: wf.documentVersion,
              workflowId: wf.id,
              previousValue: 'Status: Awaiting Approval',
              newValue: `Status: Effective (Effective Date: ${today})`,
              reason: 'All mandatory approvals completed and final QA release signed.',
              source: 'Approval Engine',
            }
          );

          const notifications = appendNotification(s, {
            title: `${wf.documentId} v${wf.documentVersion} is now Effective`,
            message: `Final approval completed by ${actor.name}. Prior effective version superseded.`,
            category: 'document',
            linkTo: `/app/documents/${wf.documentId}`,
            priority: 'high',
          });

          set({
            workflows: s.workflows.map((w) => (w.id === wf.id ? updatedWf : w)),
            documents: updatedDocs,
            signatures: [signature, ...s.signatures],
            signatureCounter: s.signatureCounter + 1,
            notifications,
            ...audit2,
          });

          get().pushToast({
            title: `${wf.documentId} released as Effective`,
            description: `Final signature ${sigId} recorded and audit trail updated.`,
            variant: 'success',
          });

          return { ok: true, signature };
        },

        createUser: (userInput) => {
          const s = get();
          const role = s.roles.find((r) => r.id === userInput.roleId);
          const initials = userInput.name
            .split(' ')
            .map((p) => p[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
          const newUser: User = {
            ...userInput,
            id: `usr-${Date.now()}`,
            roleName: role?.name ?? userInput.roleName,
            lastLogin: 'Never (Demo Account)',
            initials,
          };
          const audit = appendAudit(s, {
            action: 'User Created',
            newValue: `${newUser.name} (${newUser.roleName} — ${newUser.department})`,
            reason: 'Created demo user in Access Control.',
            source: 'Access Control',
          });
          set({
            users: [...s.users, newUser],
            ...audit,
          });
          get().pushToast({
            title: `User ${newUser.name} created`,
            description: `Assigned role: ${newUser.roleName}.`,
            variant: 'success',
          });
          return newUser;
        },

        updateUser: (userId, updates) => {
          const s = get();
          const target = s.users.find((u) => u.id === userId);
          if (!target) return;
          const nextRole = updates.roleId ? s.roles.find((r) => r.id === updates.roleId) : undefined;
          const updatedUser: User = {
            ...target,
            ...updates,
            roleName: nextRole?.name ?? target.roleName,
          };
          const audit = appendAudit(s, {
            action: 'User Updated',
            previousValue: `${target.name} | Role: ${target.roleName} | Status: ${target.status}`,
            newValue: `${updatedUser.name} | Role: ${updatedUser.roleName} | Status: ${updatedUser.status}`,
            reason: 'User account updated via Access Control.',
            source: 'Access Control',
          });
          set({
            users: s.users.map((u) => (u.id === userId ? updatedUser : u)),
            ...audit,
          });
          get().pushToast({
            title: `Updated ${updatedUser.name}`,
            description: `Role: ${updatedUser.roleName} · Status: ${updatedUser.status}`,
            variant: 'success',
          });
        },

        toggleRolePermission: (roleId, perm) => {
          const s = get();
          const role = s.roles.find((r) => r.id === roleId);
          if (!role) return;
          const prev = role.permissions[perm];
          const next = !prev;
          const updatedRoles = s.roles.map((r) =>
            r.id === roleId ? { ...r, permissions: { ...r.permissions, [perm]: next } } : r
          );
          const audit = appendAudit(s, {
            action: 'Permission Changed',
            previousValue: `${role.name}: ${perm} = ${String(prev)}`,
            newValue: `${role.name}: ${perm} = ${String(next)}`,
            reason: 'Modified role permission matrix in RBAC governance.',
            source: 'Access Control',
          });
          set({ roles: updatedRoles, ...audit });
          get().pushToast({
            title: `Permission updated for ${role.name}`,
            description: `${perm.replace(/_/g, ' ')} set to ${next ? 'Enabled' : 'Disabled'}.`,
            variant: 'info',
          });
        },

        markNotificationRead: (id) => {
          set((s) => ({
            notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
          }));
        },

        markAllNotificationsRead: () => {
          set((s) => ({
            notifications: s.notifications.map((n) => ({ ...n, read: true })),
          }));
        },

        updateSettings: (updates) => {
          set((s) => ({ settings: { ...s.settings, ...updates } }));
          get().pushToast({
            title: 'Workspace settings saved',
            description: 'Preferences stored in local demo environment.',
            variant: 'success',
          });
        },

        resetDemoData: () => {
          const fresh = buildInitialData();
          set({
            ...fresh,
            toasts: [
              {
                id: `toast-reset-${Date.now()}`,
                title: 'Demo dataset restored',
                description: 'All documents, approvals, signatures, and audit logs reset to initial state.',
                variant: 'info',
              },
            ],
          });
        },
      };
    },
    {
      name: 'veridian-dms-demo-state-v1',
      partialize: (state) => ({
        currentUserId: state.currentUserId,
        documents: state.documents,
        workflows: state.workflows,
        signatures: state.signatures,
        auditEvents: state.auditEvents,
        notifications: state.notifications,
        users: state.users,
        roles: state.roles,
        settings: state.settings,
        eventCounter: state.eventCounter,
        signatureCounter: state.signatureCounter,
      }),
    }
  )
);
