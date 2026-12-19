import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Upload, LayoutTemplate, Check, ArrowLeft, ArrowRight } from 'lucide-react';
import { Modal, Button } from '../ui/DesignSystem';
import { useVeridianStore } from '../../store/useVeridianStore';
import { DOCUMENT_TEMPLATES } from '../../data/templates';
import type { ControlledDocument, DocumentType, WorkflowType } from '../../types/dms';

interface CreateDocumentModalProps {
  open: boolean;
  onClose: () => void;
  initialContentMode?: 'editor' | 'upload' | 'template';
}

const DOC_TYPES: DocumentType[] = ['SOP', 'WI', 'POL', 'FRM', 'SPEC', 'PROTOCOL', 'BMR'];
const DEPARTMENTS = [
  'Manufacturing',
  'Quality Assurance',
  'Quality Control',
  'Quality Operations',
  'Regulatory Affairs',
  'Validation',
  'Engineering',
  'QC Analytical Lab',
];

export const CreateDocumentModal: React.FC<CreateDocumentModalProps> = ({
  open,
  onClose,
  initialContentMode = 'template',
}) => {
  const navigate = useNavigate();
  const { users, documents, createDocument, getCurrentUser } = useVeridianStore();
  const currentUser = getCurrentUser();

  const [step, setStep] = useState(1);
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState<DocumentType>('SOP');
  const [docId, setDocId] = useState('');
  const [department, setDepartment] = useState('Quality Operations');
  const [ownerId, setOwnerId] = useState(currentUser.id);
  const [classification, setClassification] = useState<ControlledDocument['classification']>('GMP Critical');
  const [description, setDescription] = useState('');
  const [effectiveDate, setEffectiveDate] = useState('2027-01-15');
  const [nextReviewDate, setNextReviewDate] = useState('2028-01-15');

  const [contentMode, setContentMode] = useState<'editor' | 'upload' | 'template'>(initialContentMode);
  const [selectedTemplateId, setSelectedTemplateId] = useState(DOCUMENT_TEMPLATES[0].id);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [customDraftText, setCustomDraftText] = useState('');

  const [launchReviewNow, setLaunchReviewNow] = useState(false);
  const [workflowType, setWorkflowType] = useState<WorkflowType>('Parallel');
  const [reviewerIds, setReviewerIds] = useState<string[]>(['usr-sarah', 'usr-daniel', 'usr-emily']);

  useEffect(() => {
    if (open) {
      const nextNum = String(documents.length + 140).padStart(4, '0');
      setDocId(`${docType}-${nextNum}`);
      setContentMode(initialContentMode);
    }
  }, [open, docType, documents.length, initialContentMode]);

  const resetAndClose = () => {
    setStep(1);
    setTitle('');
    setDescription('');
    setUploadedFileName('');
    setCustomDraftText('');
    setLaunchReviewNow(false);
    onClose();
  };

  const toggleReviewer = (uid: string) => {
    setReviewerIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const handleFinish = () => {
    const tpl = DOCUMENT_TEMPLATES.find((t) => t.id === selectedTemplateId) ?? DOCUMENT_TEMPLATES[0];
    let contentHtml = tpl.html;
    if (contentMode === 'editor' && customDraftText.trim()) {
      contentHtml = `<h1>1. Purpose &amp; Scope</h1><p>${customDraftText.trim().replace(/\n/g, '</p><p>')}</p>`;
    } else if (contentMode === 'upload') {
      contentHtml = `<h1>1. Imported Controlled File (${uploadedFileName || 'Simulated_GMP_Document.docx'})</h1>
<p>This document record was initialized via simulated DOCX file upload in the Veridian Interactive Demo.</p>
${tpl.html}`;
    }

    const created = createDocument({
      id: docId.trim() || `${docType}-0200`,
      title: title.trim() || 'Untitled Controlled Procedure',
      type: docType,
      department,
      ownerId,
      classification,
      description: description.trim() || 'Controlled pharmaceutical documentation record.',
      effectiveDate,
      nextReviewDate,
      contentHtml,
      reviewerIds: launchReviewNow ? reviewerIds : undefined,
      workflowType,
    });

    resetAndClose();
    if (contentMode === 'editor') {
      navigate(`/app/editor/${created.id}`);
    } else {
      navigate(`/app/documents/${created.id}`);
    }
  };

  const canProceedStep1 = title.trim().length > 2 && docId.trim().length > 2;

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      title="Create Controlled Document"
      subtitle={`Step ${step} of 4 — ${
        step === 1
          ? 'Document Information'
          : step === 2
            ? 'Document Content'
            : step === 3
              ? 'Review Configuration'
              : 'Summary & Confirmation'
      }`}
      size="lg"
      footer={
        <div className="w-full flex items-center justify-between">
          <div>
            {step > 1 && (
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
                onClick={() => setStep((s) => s - 1)}
              >
                Back
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={resetAndClose}>
              Cancel
            </Button>
            {step < 4 ? (
              <Button
                size="sm"
                variant="primary"
                disabled={step === 1 && !canProceedStep1}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                onClick={() => setStep((s) => s + 1)}
              >
                Continue
              </Button>
            ) : (
              <Button
                size="sm"
                variant="primary"
                leftIcon={<Check className="w-3.5 h-3.5" />}
                onClick={handleFinish}
              >
                Create Controlled Document
              </Button>
            )}
          </div>
        </div>
      }
    >
      {/* Stepper Indicator */}
      <div className="grid grid-cols-4 gap-2 mb-6">
        {['Information', 'Content', 'Reviewers', 'Confirm'].map((label, idx) => {
          const num = idx + 1;
          const active = step === num;
          const completed = step > num;
          return (
            <div key={label} className="space-y-1">
              <div
                className={`h-1.5 rounded-full transition-colors ${
                  completed ? 'bg-[#42785B]' : active ? 'bg-[#193D35]' : 'bg-[#E4E8E1]'
                }`}
              />
              <p
                className={`text-[11px] font-medium ${
                  active ? 'text-[#193D35]' : completed ? 'text-[#42785B]' : 'text-[#69736E]'
                }`}
              >
                {num}. {label}
              </p>
            </div>
          );
        })}
      </div>

      {/* STEP 1: Metadata */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#252D2A] mb-1">
                Document Title <span className="text-[#A95752]">*</span>
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Sterile Isolator Glove Integrity Testing"
                className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px] focus:border-[#193D35] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#252D2A] mb-1">
                Document ID <span className="text-[#A95752]">*</span>
              </label>
              <input
                value={docId}
                onChange={(e) => setDocId(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-[#D4DCD2] rounded-[6px] focus:border-[#193D35] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#252D2A] mb-1">Document Type</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as DocumentType)}
                className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px] bg-white"
              >
                {DOC_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#252D2A] mb-1">Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px] bg-white"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#252D2A] mb-1">Document Owner</label>
              <select
                value={ownerId}
                onChange={(e) => setOwnerId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px] bg-white"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#252D2A] mb-1">Classification</label>
              <select
                value={classification}
                onChange={(e) => setClassification(e.target.value as ControlledDocument['classification'])}
                className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px] bg-white"
              >
                <option value="GMP Critical">GMP Critical</option>
                <option value="Quality Controlled">Quality Controlled</option>
                <option value="Regulatory">Regulatory</option>
                <option value="Laboratory">Laboratory</option>
                <option value="Operational">Operational</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#252D2A] mb-1">Target Effective Date</label>
              <input
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#252D2A] mb-1">Next Review Date</label>
              <input
                type="date"
                value={nextReviewDate}
                onChange={(e) => setNextReviewDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#252D2A] mb-1">Description / Summary</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe the operational scope and regulatory purpose..."
              className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px] focus:border-[#193D35] focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* STEP 2: Content */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                id: 'template' as const,
                icon: <LayoutTemplate className="w-4 h-4" />,
                title: 'Start from Template',
                desc: 'Use a validated GMP template.',
              },
              {
                id: 'editor' as const,
                icon: <FileText className="w-4 h-4" />,
                title: 'Create in Editor',
                desc: 'Draft directly in Word-style editor.',
              },
              {
                id: 'upload' as const,
                icon: <Upload className="w-4 h-4" />,
                title: 'Upload Simulated File',
                desc: 'Attach a local DOCX/PDF file.',
              },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setContentMode(opt.id)}
                className={`p-3.5 rounded-[8px] border text-left transition-colors cursor-pointer ${
                  contentMode === opt.id
                    ? 'border-[#193D35] bg-[#E8EEE7]/60'
                    : 'border-[#E4E8E1] hover:border-[#A8B9A8]'
                }`}
              >
                <div className="w-8 h-8 rounded-[6px] bg-white border border-[#E4E8E1] flex items-center justify-center text-[#193D35] mb-2">
                  {opt.icon}
                </div>
                <p className="text-xs font-semibold text-[#193D35]">{opt.title}</p>
                <p className="text-[11px] text-[#69736E] mt-0.5">{opt.desc}</p>
              </button>
            ))}
          </div>

          {contentMode === 'template' && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#252D2A]">Select Controlled Template</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {DOCUMENT_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(tpl.id)}
                    className={`p-3 rounded-[6px] border text-left transition-colors cursor-pointer ${
                      selectedTemplateId === tpl.id
                        ? 'border-[#193D35] bg-[#E8EEE7]/50'
                        : 'border-[#E4E8E1] hover:border-[#A8B9A8]'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#193D35]">{tpl.name}</p>
                    <p className="text-[11px] text-[#69736E] mt-0.5">{tpl.description}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {contentMode === 'editor' && (
            <div>
              <label className="block text-xs font-medium text-[#252D2A] mb-1">
                Initial Draft Outline (opens in full Word-style Editor after creation)
              </label>
              <textarea
                rows={5}
                value={customDraftText}
                onChange={(e) => setCustomDraftText(e.target.value)}
                placeholder="Enter initial procedural notes or leave blank to start from structured sections..."
                className="w-full px-3 py-2 text-sm border border-[#D4DCD2] rounded-[6px]"
              />
            </div>
          )}

          {contentMode === 'upload' && (
            <div className="p-6 rounded-[8px] border-2 border-dashed border-[#C8D6C7] bg-[#F7F7F2] text-center space-y-3">
              <Upload className="w-7 h-7 text-[#193D35] mx-auto" />
              <div>
                <p className="text-xs font-semibold text-[#193D35]">
                  Simulated Controlled File Upload (.DOCX / .PDF)
                </p>
                <p className="text-[11px] text-[#69736E] mt-0.5">
                  Files are processed locally in your browser — nothing is uploaded to any server.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[6px] bg-white border border-[#D4DCD2] text-xs font-medium text-[#193D35] hover:bg-[#E8EEE7] cursor-pointer">
                <span>Choose Local File</span>
                <input
                  type="file"
                  accept=".doc,.docx,.pdf,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setUploadedFileName(f.name);
                  }}
                />
              </label>
              {uploadedFileName && (
                <p className="text-xs font-medium text-[#42785B]">
                  Selected: {uploadedFileName}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* STEP 3: Review Configuration */}
      {step === 3 && (
        <div className="space-y-4">
          <label className="flex items-start gap-3 p-3.5 rounded-[8px] border border-[#E4E8E1] bg-[#F7F7F2]/60 cursor-pointer">
            <input
              type="checkbox"
              checked={launchReviewNow}
              onChange={(e) => setLaunchReviewNow(e.target.checked)}
              className="mt-0.5 accent-[#193D35]"
            />
            <div>
              <p className="text-xs font-semibold text-[#193D35]">
                Immediately launch an Approval Workflow after creation
              </p>
              <p className="text-[11px] text-[#69736E] mt-0.5">
                Leave unchecked to save as Draft v01 for further editing before review.
              </p>
            </div>
          </label>

          {launchReviewNow && (
            <div className="space-y-4 p-4 rounded-[8px] border border-[#E4E8E1] bg-white">
              <div>
                <label className="block text-xs font-medium text-[#252D2A] mb-1.5">Workflow Mode</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Parallel', 'Sequential', 'Hybrid'] as WorkflowType[]).map((wt) => (
                    <button
                      key={wt}
                      type="button"
                      onClick={() => setWorkflowType(wt)}
                      className={`px-3 py-2 text-xs font-medium rounded-[6px] border cursor-pointer ${
                        workflowType === wt
                          ? 'bg-[#193D35] text-white border-[#193D35]'
                          : 'bg-[#F7F7F2] text-[#252D2A] border-[#E4E8E1]'
                      }`}
                    >
                      {wt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-[#252D2A] mb-2">
                  Select Mandatory Reviewers ({reviewerIds.length} selected)
                </p>
                <div className="space-y-1.5">
                  {users
                    .filter((u) => u.status === 'Active' && u.roleId !== 'role-readonly')
                    .map((u) => {
                      const checked = reviewerIds.includes(u.id);
                      return (
                        <label
                          key={u.id}
                          className={`flex items-center justify-between px-3 py-2 rounded-[6px] border text-xs cursor-pointer ${
                            checked ? 'border-[#193D35] bg-[#E8EEE7]/40' : 'border-[#E4E8E1]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleReviewer(u.id)}
                              className="accent-[#193D35]"
                            />
                            <span className="font-medium text-[#252D2A]">{u.name}</span>
                            <span className="text-[#69736E]">&middot; {u.department}</span>
                          </span>
                          <span className="text-[11px] text-[#69736E]">{u.roleName}</span>
                        </label>
                      );
                    })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 4: Confirmation */}
      {step === 4 && (
        <div className="space-y-4">
          <div className="p-4 rounded-[8px] bg-[#F7F7F2] border border-[#E4E8E1] space-y-2.5 text-xs">
            <div className="flex justify-between pb-2 border-b border-[#E4E8E1]">
              <span className="text-[#69736E]">Document ID &amp; Initial Version</span>
              <span className="font-mono font-semibold text-[#193D35]">{docId} &middot; Version 01</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#69736E]">Title</span>
              <span className="font-semibold text-[#252D2A]">{title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#69736E]">Type / Classification</span>
              <span className="text-[#252D2A]">
                {docType} &middot; {classification}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#69736E]">Department &amp; Owner</span>
              <span className="text-[#252D2A]">
                {department} &middot; {users.find((u) => u.id === ownerId)?.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#69736E]">Content Source</span>
              <span className="text-[#252D2A] capitalize">{contentMode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#69736E]">Initial Status</span>
              <span className="font-semibold text-[#193D35]">
                {launchReviewNow && reviewerIds.length > 0
                  ? `Under Review (${workflowType}, ${reviewerIds.length} reviewers)`
                  : 'Draft'}
              </span>
            </div>
          </div>
          <p className="text-[11px] text-[#69736E]">
            Upon creation, Version 01 will be registered in the controlled library and an attributed
            audit event will be recorded automatically.
          </p>
        </div>
      )}
    </Modal>
  );
};
