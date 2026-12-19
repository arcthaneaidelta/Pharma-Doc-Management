import React, { useEffect, useState } from 'react';
import { PenTool, ShieldCheck, AlertTriangle, Lock, CheckCircle2 } from 'lucide-react';
import { Modal, Button } from '../ui/DesignSystem';
import type { SignatureMeaning } from '../../types/dms';

interface ElectronicSignatureModalProps {
  open: boolean;
  onClose: () => void;
  mode: 'approve' | 'finalize' | 'reject';
  signerName: string;
  signerId: string;
  signerRole: string;
  documentId: string;
  documentTitle: string;
  documentVersion: string;
  onConfirm: (payload: { meaning: SignatureMeaning; comment: string }) => void;
}

const DEFAULT_MEANING: Record<ElectronicSignatureModalProps['mode'], SignatureMeaning> = {
  approve: 'I have reviewed this document and approve its content.',
  finalize: 'I grant final quality release approval for this controlled document.',
  reject: 'I reject this document version pending mandatory revisions.',
};

export const ElectronicSignatureModal: React.FC<ElectronicSignatureModalProps> = ({
  open,
  onClose,
  mode,
  signerName,
  signerId,
  signerRole,
  documentId,
  documentTitle,
  documentVersion,
  onConfirm,
}) => {
  const [meaning, setMeaning] = useState<SignatureMeaning>(DEFAULT_MEANING[mode]);
  const [password, setPassword] = useState('');
  const [comment, setComment] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setMeaning(DEFAULT_MEANING[mode]);
      setPassword('');
      setComment('');
      setConfirmed(false);
      setError('');
    }
  }, [open, mode]);

  const nowDisplay = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'reject' && !comment.trim()) {
      setError('A clear rejection reason is mandatory before rejecting a controlled document.');
      return;
    }
    if (!password.trim()) {
      setError('Enter any demo password to complete the simulated re-authentication step.');
      return;
    }
    if (!confirmed) {
      setError('Please check the explicit signature confirmation box.');
      return;
    }
    onConfirm({ meaning, comment: comment.trim() });
    onClose();
  };

  const modeMeta = {
    approve: {
      title: 'Electronic Signature Confirmation — Approval',
      badge: 'Approval Signature',
      btnLabel: 'Confirm & Apply Approval Signature',
      btnVariant: 'primary' as const,
      accentBg: 'bg-[#E8EEE7]/70 border-[#C8D6C7] text-[#193D35]',
    },
    finalize: {
      title: 'Electronic Signature Confirmation — Final QA Release',
      badge: 'Final Release Signature',
      btnLabel: 'Sign & Release Document as Effective',
      btnVariant: 'primary' as const,
      accentBg: 'bg-[#42785B]/10 border-[#42785B]/30 text-[#2F5D44]',
    },
    reject: {
      title: 'Electronic Signature Confirmation — Rejection',
      badge: 'Rejection Record',
      btnLabel: 'Sign & Reject Document Version',
      btnVariant: 'danger' as const,
      accentBg: 'bg-[#A95752]/10 border-[#A95752]/30 text-[#87413D]',
    },
  }[mode];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={modeMeta.title}
      subtitle="Simulated electronic signature capture with signer attribution and signature meaning"
      size="md"
      footer={
        <>
          <Button size="sm" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            size="sm"
            variant={modeMeta.btnVariant}
            leftIcon={<PenTool className="w-3.5 h-3.5" />}
            onClick={handleSubmit}
          >
            {modeMeta.btnLabel}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Action Distinction Banner */}
        <div className={`px-3.5 py-2.5 rounded-[6px] border flex items-center justify-between text-xs ${modeMeta.accentBg}`}>
          <span className="font-semibold flex items-center gap-2">
            {mode === 'reject' ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : (
              <ShieldCheck className="w-4 h-4 shrink-0" />
            )}
            {modeMeta.badge}
          </span>
          <span className="font-mono text-[11px]">{nowDisplay}</span>
        </div>

        {/* Signer & Document Attribution Record */}
        <div className="grid grid-cols-2 gap-3 p-3.5 rounded-[8px] bg-[#F7F7F2] border border-[#E4E8E1] text-xs">
          <div>
            <span className="text-[11px] text-[#69736E] block">Signer Identity</span>
            <span className="font-semibold text-[#193D35]">{signerName}</span>
            <span className="block text-[10px] font-mono text-[#69736E]">{signerId}</span>
          </div>
          <div>
            <span className="text-[11px] text-[#69736E] block">Signer Role</span>
            <span className="font-medium text-[#252D2A]">{signerRole}</span>
          </div>
          <div>
            <span className="text-[11px] text-[#69736E] block">Controlled Document</span>
            <span className="font-mono font-semibold text-[#193D35]">
              {documentId} &middot; Version {documentVersion}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-[#69736E] block">Document Title</span>
            <span className="font-medium text-[#252D2A] line-clamp-1">{documentTitle}</span>
          </div>
        </div>

        {/* Signature Meaning */}
        <div>
          <label className="block text-xs font-semibold text-[#193D35] mb-1.5">
            Meaning of Signature
          </label>
          {mode === 'approve' ? (
            <select
              value={meaning}
              onChange={(e) => setMeaning(e.target.value as SignatureMeaning)}
              className="w-full px-3 py-2 text-xs border border-[#D4DCD2] rounded-[6px] bg-white text-[#252D2A]"
            >
              <option value="I have reviewed this document and approve its content.">
                I have reviewed this document and approve its content.
              </option>
              <option value="I have reviewed this document and confirm technical accuracy.">
                I have reviewed this document and confirm technical accuracy.
              </option>
            </select>
          ) : (
            <div className="px-3 py-2.5 rounded-[6px] border border-[#D4DCD2] bg-[#F7F7F2] text-xs font-medium text-[#252D2A] italic">
              &ldquo;{meaning}&rdquo;
            </div>
          )}
        </div>

        {/* Comment or Mandatory Rejection Reason */}
        <div>
          <label className="block text-xs font-semibold text-[#193D35] mb-1.5">
            {mode === 'reject' ? (
              <>
                Rejection Reason <span className="text-[#A95752]">* (Mandatory)</span>
              </>
            ) : (
              'Review Comment (Optional)'
            )}
          </label>
          <textarea
            rows={2}
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              setError('');
            }}
            placeholder={
              mode === 'reject'
                ? 'Specify the required revisions or compliance gaps preventing approval...'
                : 'Optional quality note to attach to the approval record...'
            }
            className="w-full px-3 py-2 text-xs border border-[#D4DCD2] rounded-[6px] focus:border-[#193D35] focus:outline-none"
          />
        </div>

        {/* Simulated Re-Authentication */}
        <div>
          <label className="block text-xs font-semibold text-[#193D35] mb-1.5 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#69736E]" />
            <span>Re-Authentication Step (Simulated Demo Password)</span>
          </label>
          <div className="flex gap-2">
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              placeholder="Enter any demo password (e.g., veridian-demo)"
              className="flex-1 px-3 py-2 text-xs border border-[#D4DCD2] rounded-[6px] focus:border-[#193D35] focus:outline-none"
            />
            <Button
              type="button"
              size="xs"
              variant="subtle"
              onClick={() => {
                setPassword('veridian-demo');
                setConfirmed(true);
                setError('');
              }}
            >
              Auto-fill Demo
            </Button>
          </div>
        </div>

        {/* Explicit Confirmation Checkbox */}
        <label className="flex items-start gap-2.5 p-3 rounded-[6px] border border-[#E4E8E1] bg-white cursor-pointer text-xs">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => {
              setConfirmed(e.target.checked);
              setError('');
            }}
            className="mt-0.5 accent-[#193D35]"
          />
          <span className="text-[#252D2A] leading-relaxed">
            I confirm that I am signing as <strong>{signerName}</strong> ({signerRole}) with the
            stated signature meaning for <strong>{documentId} v{documentVersion}</strong>.
          </span>
        </label>

        {error && (
          <div className="p-2.5 rounded-[6px] bg-[#A95752]/10 border border-[#A95752]/30 text-xs text-[#87413D]">
            {error}
          </div>
        )}

        <p className="text-[11px] text-[#69736E] leading-relaxed border-t border-[#E4E8E1] pt-3">
          <strong>Simulation Notice:</strong> This dialog demonstrates electronic signature concepts
          in a frontend-only environment. Signatures generated here are illustrative and not legally
          binding or validated Part 11 signatures.
        </p>
      </form>
    </Modal>
  );
};
