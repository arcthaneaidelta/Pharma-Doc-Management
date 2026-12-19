export type DocumentType = 'SOP' | 'WI' | 'POL' | 'FRM' | 'SPEC' | 'PROTOCOL' | 'BMR';

export type DocumentStatus =
  | 'Draft'
  | 'Under Review'
  | 'Awaiting Approval'
  | 'Effective'
  | 'Rejected'
  | 'Expired'
  | 'Archived';

export type WorkflowType = 'Parallel' | 'Sequential' | 'Hybrid';

export type WorkflowStatus =
  | 'In Progress'
  | 'Awaiting Final Approval'
  | 'Completed'
  | 'Rejected';

export type ApprovalRule = 'all_must_approve' | 'any_one' | 'minimum_required';

export type ReviewerDecision = 'Pending' | 'Approved' | 'Rejected';

export type SignatureMeaning =
  | 'I have reviewed this document and approve its content.'
  | 'I grant final quality release approval for this controlled document.'
  | 'I have reviewed this document and confirm technical accuracy.'
  | 'I reject this document version pending mandatory revisions.';

export type PermissionKey =
  | 'view_documents'
  | 'create_documents'
  | 'edit_documents'
  | 'delete_drafts'
  | 'start_workflows'
  | 'approve_documents'
  | 'reject_documents'
  | 'apply_signatures'
  | 'view_audit_trail'
  | 'export_audit_records'
  | 'manage_users'
  | 'manage_roles'
  | 'archive_documents';

export interface RoleDefinition {
  id: string;
  name: string;
  description: string;
  permissions: Record<PermissionKey, boolean>;
}

export interface User {
  id: string;
  name: string;
  email: string;
  department: string;
  roleId: string;
  roleName: string;
  title: string;
  status: 'Active' | 'Inactive';
  lastLogin: string;
  initials: string;
}

export interface DocumentComment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  section: string;
  text: string;
  timestamp: string;
  resolved: boolean;
  type: 'comment' | 'suggestion';
  suggestionText?: string;
  suggestionStatus?: 'open' | 'accepted' | 'rejected';
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  versionNumber: string; // e.g., "01", "02", "03", "04"
  authorId: string;
  authorName: string;
  createdAt: string;
  changeSummary: string;
  status: DocumentStatus;
  contentHtml: string;
  contentText: string; // structured plain text sections for accurate diffing
  comments: DocumentComment[];
}

export interface ControlledDocument {
  id: string; // e.g., "SOP-0042"
  title: string;
  type: DocumentType;
  department: string;
  ownerId: string;
  ownerName: string;
  classification: 'GMP Critical' | 'Quality Controlled' | 'Regulatory' | 'Laboratory' | 'Operational';
  currentVersion: string;
  status: DocumentStatus;
  description: string;
  createdAt: string;
  lastModified: string;
  effectiveDate: string;
  nextReviewDate: string;
  reviewPeriodMonths: number;
  relatedDocumentIds: string[];
  fileFormat: 'DOCX' | 'PDF';
  versions: DocumentVersion[];
}

export interface ElectronicSignatureRecord {
  id: string;
  signerId: string;
  signerName: string;
  signerRole: string;
  documentId: string;
  documentTitle: string;
  documentVersion: string;
  workflowId: string;
  meaning: SignatureMeaning;
  decision: 'Approved' | 'Final Approved' | 'Rejected';
  timestamp: string;
  authMethod: string;
  comment?: string;
  illustrativeChecksum: string;
}

export interface WorkflowReviewer {
  userId: string;
  userName: string;
  userRole: string;
  department: string;
  order: number; // used in sequential/hybrid
  decision: ReviewerDecision;
  decidedAt?: string;
  comment?: string;
  signatureId?: string;
  isMandatory: boolean;
}

export interface WorkflowTimelineEntry {
  id: string;
  label: string;
  detail: string;
  timestamp: string;
  actorName: string;
  kind: 'created' | 'assigned' | 'started' | 'approved' | 'rejected' | 'ready' | 'finalized';
}

export interface ApprovalWorkflow {
  id: string;
  documentId: string;
  documentTitle: string;
  documentVersion: string;
  type: WorkflowType;
  approvalRule: ApprovalRule;
  minimumApprovals?: number;
  status: WorkflowStatus;
  initiatedById: string;
  initiatedByName: string;
  initiatedAt: string;
  dueDate: string;
  reviewers: WorkflowReviewer[];
  finalApproverId?: string;
  finalApproverName?: string;
  finalApproverRole?: string;
  finalApprovedAt?: string;
  finalSignatureId?: string;
  rejectionReason?: string;
  timeline: WorkflowTimelineEntry[];
}

export type AuditActionType =
  | 'Document Created'
  | 'Document Viewed'
  | 'Document Edited'
  | 'Document Saved'
  | 'Version Created'
  | 'Reviewer Assigned'
  | 'Review Started'
  | 'Comment Added'
  | 'Approval Granted'
  | 'Approval Rejected'
  | 'Electronic Signature Applied'
  | 'Document Released'
  | 'Document Archived'
  | 'Permission Changed'
  | 'User Created'
  | 'User Updated'
  | 'Login Successful'
  | 'Login Failed';

export interface AuditEvent {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: string;
  action: AuditActionType;
  documentId?: string;
  documentTitle?: string;
  documentVersion?: string;
  workflowId?: string;
  previousValue?: string;
  newValue?: string;
  reason: string;
  source: 'Web Workspace' | 'Word Editor' | 'Approval Engine' | 'Access Control' | 'System Demo';
  illustrativeHash: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  category: 'approval' | 'document' | 'compliance' | 'system';
  linkTo: string;
  priority: 'normal' | 'high';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

export interface OrganizationSettings {
  organizationName: string;
  siteName: string;
  department: string;
  timezone: string;
  dateFormat: 'YYYY-MM-DD' | 'DD MMM YYYY' | 'MM/DD/YYYY';
  defaultWorkflowType: WorkflowType;
  defaultReviewCycleDays: number;
  requireReauthenticationForSign: boolean;
  requireRejectionReason: boolean;
  autoNumberingEnabled: boolean;
  numberingPrefixes: Record<DocumentType, string>;
  notifyOnAssignment: boolean;
  notifyOnApproval: boolean;
  notifyOnExpirationDays: number;
  compactTablesByDefault: boolean;
}
