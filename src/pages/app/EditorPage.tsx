import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Save,
  Undo2,
  Redo2,
  Printer,
  Download,
  FileDiff,
  GitBranch,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  List,
  ListOrdered,
  Highlighter,
  Table2,
  LayoutTemplate,
  MessageSquare,
  Check,
  X,
  FileText,
  Info,
  Lock,
  Plus,
} from 'lucide-react';
import { AppShell } from '../../components/app/AppShell';
import { Avatar, Button, Card, EmptyState, Modal, StatusBadge } from '../../components/ui/DesignSystem';
import { useVeridianStore } from '../../store/useVeridianStore';
import { DOCUMENT_TEMPLATES, htmlToPlainText } from '../../data/templates';
import { exportDocumentToDocx } from '../../utils/docxExport';

type RibbonTab = 'home' | 'insert' | 'layout' | 'review';

export const EditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    documents,
    getCurrentUser,
    getCurrentRole,
    hasPermission,
    saveDocumentRevision,
    addDocumentComment,
    updateSuggestionStatus,
    resolveComment,
    pushToast,
  } = useVeridianStore();

  const currentUser = getCurrentUser();
  const currentRole = getCurrentRole();
  const canEdit = hasPermission('edit_documents');

  const doc = documents.find((d) => d.id === id) ?? documents[0];
  const currentVersionObj =
    doc?.versions.find((v) => v.versionNumber === doc.currentVersion) ??
    doc?.versions[doc.versions.length - 1];

  const editorRef = useRef<HTMLDivElement>(null);

  const [ribbonTab, setRibbonTab] = useState<RibbonTab>('home');
  const [hasUnsaved, setHasUnsaved] = useState(false);
  const [lastSavedLabel, setLastSavedLabel] = useState('All changes saved');
  const [fontFamily, setFontFamily] = useState('Inter');
  const [fontSize, setFontSize] = useState('3');
  const [showHeaderBanner, setShowHeaderBanner] = useState(true);
  const [wideLayout, setWideLayout] = useState(false);
  const [reviewPanelOpen, setReviewPanelOpen] = useState(true);

  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [saveCreateNewVer, setSaveCreateNewVer] = useState(true);
  const [changeSummary, setChangeSummary] = useState('');
  const [archModalOpen, setArchModalOpen] = useState(false);

  // New comment / suggestion form
  const [newCommentType, setNewCommentType] = useState<'comment' | 'suggestion'>('comment');
  const [newCommentSection, setNewCommentSection] = useState('Section 4 — Procedure');
  const [newCommentText, setNewCommentText] = useState('');

  // Load initial document HTML into contentEditable
  useEffect(() => {
    if (editorRef.current && currentVersionObj) {
      editorRef.current.innerHTML = currentVersionObj.contentHtml;
      setHasUnsaved(false);
      setLastSavedLabel('All changes saved');
    }
  }, [doc?.id, currentVersionObj?.id]);

  if (!doc || !currentVersionObj) {
    return (
      <AppShell>
        <EmptyState
          icon={<FileText className="w-5 h-5" />}
          title="Document not found"
          description="Select a controlled document from the library to open it in the editor."
          action={<Button onClick={() => navigate('/app/documents')}>Document Library</Button>}
        />
      </AppShell>
    );
  }

  const exec = (cmd: string, value?: string) => {
    if (!canEdit) return;
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    setHasUnsaved(true);
    setLastSavedLabel('Unsaved changes');
  };

  const insertTable = () => {
    if (!canEdit) return;
    const tableHtml = `<table><thead><tr><th>Parameter</th><th>Specification</th><th>Verification Method</th></tr></thead><tbody><tr><td>Critical Parameter 01</td><td>Within validated range</td><td>Calibrated inline sensor</td></tr><tr><td>Critical Parameter 02</td><td>Zero visual residue</td><td>600 lux visual inspection</td></tr></tbody></table><p></p>`;
    exec('insertHTML', tableHtml);
  };

  const insertSectionBlock = () => {
    if (!canEdit) return;
    const html = `<h2>New Controlled Section</h2><p>Enter regulated procedural instructions, acceptance criteria, and operator verification responsibilities here.</p>`;
    exec('insertHTML', html);
  };

  const applyTemplate = (templateId: string) => {
    if (!canEdit || !editorRef.current) return;
    const tpl = DOCUMENT_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    editorRef.current.innerHTML = tpl.html;
    setHasUnsaved(true);
    setLastSavedLabel('Unsaved changes (Template applied)');
    pushToast({
      title: `Template applied: ${tpl.name}`,
      description: 'Save changes to preserve this content in document version history.',
      variant: 'info',
    });
  };

  const handleQuickSave = () => {
    if (!canEdit || !editorRef.current) return;
    saveDocumentRevision({
      documentId: doc.id,
      contentHtml: editorRef.current.innerHTML,
      changeSummary: 'Updated draft text in Word-style editor.',
      createNewVersion: false,
    });
    setHasUnsaved(false);
    setLastSavedLabel('All changes saved');
  };

  const handleConfirmVersionSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !editorRef.current) return;
    saveDocumentRevision({
      documentId: doc.id,
      contentHtml: editorRef.current.innerHTML,
      changeSummary:
        changeSummary.trim() ||
        (saveCreateNewVer
          ? `Controlled revision created by ${currentUser.name}.`
          : 'Saved changes to current version.'),
      createNewVersion: saveCreateNewVer,
    });
    setHasUnsaved(false);
    setLastSavedLabel('All changes saved');
    setChangeSummary('');
    setSaveModalOpen(false);
  };

  const handleDownloadDocx = async () => {
    const liveHtml = editorRef.current?.innerHTML ?? currentVersionObj.contentHtml;
    const liveVer = {
      ...currentVersionObj,
      contentHtml: liveHtml,
      contentText: htmlToPlainText(liveHtml),
    };
    await exportDocumentToDocx(doc, liveVer);
    pushToast({
      title: `Exported ${doc.id}_v${doc.currentVersion}.docx`,
      description: 'Microsoft Word (.docx) file generated locally.',
      variant: 'success',
    });
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    addDocumentComment(doc.id, doc.currentVersion, {
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorRole: currentRole.name,
      section: newCommentSection,
      text: newCommentText.trim(),
      resolved: false,
      type: newCommentType,
      suggestionText: newCommentType === 'suggestion' ? newCommentText.trim() : undefined,
      suggestionStatus: newCommentType === 'suggestion' ? 'open' : undefined,
    });
    setNewCommentText('');
    pushToast({
      title: newCommentType === 'suggestion' ? 'Suggested edit recorded' : 'Review comment added',
      description: `Attached to ${newCommentSection}.`,
      variant: 'success',
    });
  };

  const handleAcceptSuggestion = (commentId: string, suggestionText?: string) => {
    if (canEdit && suggestionText && editorRef.current) {
      editorRef.current.innerHTML += `<p><em>[Accepted Revision]</em> ${suggestionText}</p>`;
      setHasUnsaved(true);
      setLastSavedLabel('Unsaved changes');
    }
    updateSuggestionStatus(doc.id, doc.currentVersion, commentId, 'accepted');
    pushToast({
      title: 'Suggested change accepted',
      description: 'Inserted into document draft and logged in audit trail.',
      variant: 'success',
    });
  };

  const nextVersionNumber = String(parseInt(doc.currentVersion, 10) + 1).padStart(2, '0');

  return (
    <AppShell
      breadcrumbs={[
        { label: 'Workspace', onClick: () => navigate('/app/dashboard') },
        { label: 'Documents', onClick: () => navigate('/app/documents') },
        { label: doc.id, onClick: () => navigate(`/app/documents/${doc.id}`) },
        { label: 'Word-Style Editor' },
      ]}
    >
      <div className="space-y-4 animate-enter">
        {/* Top Editor Action Bar */}
        <Card className="p-3.5 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span className="px-2 py-0.5 rounded bg-[#193D35] text-white font-mono text-xs font-semibold">
              {doc.id}
            </span>
            <h1 className="text-sm sm:text-base font-semibold text-[#193D35] truncate">
              {doc.title}
            </h1>
            <span className="px-2 py-0.5 rounded bg-[#F7F7F2] border border-[#E4E8E1] font-mono text-[11px] text-[#252D2A]">
              v{doc.currentVersion}
            </span>
            <StatusBadge status={doc.status} />
            <span
              className={`text-xs font-medium inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full ${
                hasUnsaved
                  ? 'bg-[#B18A43]/15 text-[#87672C]'
                  : 'bg-[#42785B]/10 text-[#2F5D44]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  hasUnsaved ? 'bg-[#B18A43]' : 'bg-[#42785B]'
                }`}
              />
              {lastSavedLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              size="xs"
              variant="ghost"
              disabled={!canEdit}
              onClick={() => exec('undo')}
              title="Undo"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="xs"
              variant="ghost"
              disabled={!canEdit}
              onClick={() => exec('redo')}
              title="Redo"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="xs"
              variant="ghost"
              onClick={() => window.print()}
              leftIcon={<Printer className="w-3.5 h-3.5" />}
            >
              Print
            </Button>
            <Button
              size="xs"
              variant="secondary"
              onClick={handleDownloadDocx}
              leftIcon={<Download className="w-3.5 h-3.5" />}
            >
              DOCX
            </Button>
            <Button
              size="xs"
              variant="secondary"
              onClick={() => navigate(`/app/comparison?doc=${doc.id}`)}
              leftIcon={<FileDiff className="w-3.5 h-3.5" />}
            >
              Compare
            </Button>
            <Button
              size="xs"
              variant="secondary"
              disabled={!canEdit}
              onClick={handleQuickSave}
            >
              Save Draft
            </Button>
            <Button
              size="xs"
              variant="primary"
              disabled={!canEdit}
              leftIcon={<Save className="w-3.5 h-3.5" />}
              onClick={() => {
                setSaveCreateNewVer(true);
                setSaveModalOpen(true);
              }}
            >
              Save New Version (v{nextVersionNumber})
            </Button>
            <Button
              size="xs"
              variant="brass"
              disabled={!hasPermission('start_workflows')}
              leftIcon={<GitBranch className="w-3.5 h-3.5" />}
              onClick={() => navigate(`/app/approvals?new=1&doc=${doc.id}`)}
            >
              Start Review
            </Button>
          </div>
        </Card>

        {!canEdit && (
          <div className="px-4 py-2.5 rounded-[6px] bg-[#B18A43]/12 border border-[#B18A43]/30 text-xs text-[#87672C] flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0" />
            <span>
              Read-Only Mode active for role <strong>{currentRole.name}</strong>. Editing and
              version creation are restricted.
            </span>
          </div>
        )}

        {/* Microsoft Word-Style Ribbon */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between px-4 bg-[#F7F7F2] border-b border-[#E4E8E1]">
            <div className="flex items-center gap-1" role="tablist">
              {(
                [
                  { id: 'home', label: 'Home' },
                  { id: 'insert', label: 'Insert' },
                  { id: 'layout', label: 'Layout' },
                  { id: 'review', label: 'Review' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={ribbonTab === t.id}
                  onClick={() => setRibbonTab(t.id)}
                  className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                    ribbonTab === t.id
                      ? 'border-[#193D35] text-[#193D35] bg-white'
                      : 'border-transparent text-[#69736E] hover:text-[#193D35]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setArchModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-[#69736E] hover:text-[#193D35] cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
              <span>Microsoft Word Integration Architecture</span>
            </button>
          </div>

          {/* Ribbon Tool Strip */}
          <div className="px-4 py-2.5 bg-white flex flex-wrap items-center gap-2 text-xs">
            {ribbonTab === 'home' && (
              <>
                <select
                  aria-label="Font family"
                  disabled={!canEdit}
                  value={fontFamily}
                  onChange={(e) => {
                    setFontFamily(e.target.value);
                    exec('fontName', e.target.value);
                  }}
                  className="px-2 py-1 border border-[#E4E8E1] rounded-[5px] bg-[#F7F7F2] text-xs"
                >
                  <option value="Inter">Inter</option>
                  <option value="Calibri">Calibri</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Arial">Arial</option>
                </select>

                <select
                  aria-label="Font size"
                  disabled={!canEdit}
                  value={fontSize}
                  onChange={(e) => {
                    setFontSize(e.target.value);
                    exec('fontSize', e.target.value);
                  }}
                  className="px-2 py-1 border border-[#E4E8E1] rounded-[5px] bg-[#F7F7F2] text-xs"
                >
                  <option value="2">11 pt</option>
                  <option value="3">12 pt</option>
                  <option value="4">14 pt</option>
                  <option value="5">18 pt</option>
                </select>

                <span className="h-5 w-px bg-[#E4E8E1] mx-0.5" />

                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => exec('bold')}
                  title="Bold"
                  className="p-1.5 rounded hover:bg-[#E8EEE7] disabled:opacity-40 cursor-pointer"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => exec('italic')}
                  title="Italic"
                  className="p-1.5 rounded hover:bg-[#E8EEE7] disabled:opacity-40 cursor-pointer"
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => exec('underline')}
                  title="Underline"
                  className="p-1.5 rounded hover:bg-[#E8EEE7] disabled:opacity-40 cursor-pointer"
                >
                  <Underline className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => exec('hiliteColor', '#E8EEE7')}
                  title="Highlight"
                  className="p-1.5 rounded hover:bg-[#E8EEE7] disabled:opacity-40 cursor-pointer"
                >
                  <Highlighter className="w-3.5 h-3.5 text-[#193D35]" />
                </button>

                <span className="h-5 w-px bg-[#E4E8E1] mx-0.5" />

                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => exec('justifyLeft')}
                  title="Align Left"
                  className="p-1.5 rounded hover:bg-[#E8EEE7] disabled:opacity-40 cursor-pointer"
                >
                  <AlignLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => exec('justifyCenter')}
                  title="Align Center"
                  className="p-1.5 rounded hover:bg-[#E8EEE7] disabled:opacity-40 cursor-pointer"
                >
                  <AlignCenter className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => exec('justifyRight')}
                  title="Align Right"
                  className="p-1.5 rounded hover:bg-[#E8EEE7] disabled:opacity-40 cursor-pointer"
                >
                  <AlignRight className="w-3.5 h-3.5" />
                </button>

                <span className="h-5 w-px bg-[#E4E8E1] mx-0.5" />

                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => exec('insertUnorderedList')}
                  title="Bulleted list"
                  className="p-1.5 rounded hover:bg-[#E8EEE7] disabled:opacity-40 cursor-pointer"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => exec('insertOrderedList')}
                  title="Numbered list"
                  className="p-1.5 rounded hover:bg-[#E8EEE7] disabled:opacity-40 cursor-pointer"
                >
                  <ListOrdered className="w-3.5 h-3.5" />
                </button>

                <span className="h-5 w-px bg-[#E4E8E1] mx-0.5" />

                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => exec('formatBlock', 'H1')}
                  className="px-2 py-1 rounded border border-[#E4E8E1] hover:bg-[#E8EEE7] font-semibold text-[#193D35] disabled:opacity-40 cursor-pointer"
                >
                  H1
                </button>
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => exec('formatBlock', 'H2')}
                  className="px-2 py-1 rounded border border-[#E4E8E1] hover:bg-[#E8EEE7] font-semibold text-[#244A40] disabled:opacity-40 cursor-pointer"
                >
                  H2
                </button>
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => exec('formatBlock', 'P')}
                  className="px-2 py-1 rounded border border-[#E4E8E1] hover:bg-[#E8EEE7] text-[#69736E] disabled:opacity-40 cursor-pointer"
                >
                  Body
                </button>
              </>
            )}

            {ribbonTab === 'insert' && (
              <>
                <Button
                  size="xs"
                  variant="secondary"
                  disabled={!canEdit}
                  leftIcon={<Table2 className="w-3.5 h-3.5" />}
                  onClick={insertTable}
                >
                  Insert GMP Parameter Table
                </Button>
                <Button
                  size="xs"
                  variant="secondary"
                  disabled={!canEdit}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  onClick={insertSectionBlock}
                >
                  Insert Section Heading
                </Button>
                <span className="h-5 w-px bg-[#E4E8E1] mx-1" />
                <span className="text-[11px] font-medium text-[#69736E] inline-flex items-center gap-1">
                  <LayoutTemplate className="w-3.5 h-3.5" /> Load Template:
                </span>
                {DOCUMENT_TEMPLATES.map((tpl) => (
                  <Button
                    key={tpl.id}
                    size="xs"
                    variant="subtle"
                    disabled={!canEdit}
                    onClick={() => applyTemplate(tpl.id)}
                  >
                    {tpl.docType}
                  </Button>
                ))}
              </>
            )}

            {ribbonTab === 'layout' && (
              <>
                <Button
                  size="xs"
                  variant={showHeaderBanner ? 'primary' : 'secondary'}
                  onClick={() => setShowHeaderBanner((v) => !v)}
                >
                  Controlled SOP Header: {showHeaderBanner ? 'Visible' : 'Hidden'}
                </Button>
                <Button
                  size="xs"
                  variant={wideLayout ? 'primary' : 'secondary'}
                  onClick={() => setWideLayout((v) => !v)}
                >
                  Page Width: {wideLayout ? 'Wide' : 'Standard A4'}
                </Button>
                <Button size="xs" variant="ghost" onClick={() => setArchModalOpen(true)}>
                  WOPI / Microsoft Graph Notes
                </Button>
              </>
            )}

            {ribbonTab === 'review' && (
              <>
                <Button
                  size="xs"
                  variant={reviewPanelOpen ? 'primary' : 'secondary'}
                  leftIcon={<MessageSquare className="w-3.5 h-3.5" />}
                  onClick={() => setReviewPanelOpen((v) => !v)}
                >
                  {reviewPanelOpen ? 'Hide Review Panel' : 'Show Review Panel'} (
                  {currentVersionObj.comments.length})
                </Button>
                <Button
                  size="xs"
                  variant="secondary"
                  leftIcon={<FileDiff className="w-3.5 h-3.5" />}
                  onClick={() => navigate(`/app/comparison?doc=${doc.id}`)}
                >
                  Compare Against Previous Version
                </Button>
              </>
            )}
          </div>
        </Card>

        {/* Main Editor Workspace + Review Mode Sidebar */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Paper Document Surface */}
          <div className={reviewPanelOpen ? 'xl:col-span-8' : 'xl:col-span-12'}>
            <div
              className={`bg-white border border-[#D4DCD2] rounded-[4px] shadow-[0_6px_24px_rgba(25,61,53,0.06)] mx-auto p-6 sm:p-10 min-h-[640px] ${
                wideLayout ? 'max-w-5xl' : 'max-w-[820px]'
              }`}
            >
              {showHeaderBanner && (
                <div className="border border-[#193D35]/30 rounded-[4px] mb-7 bg-[#F7F7F2]/60 overflow-hidden select-none">
                  <div className="grid grid-cols-1 sm:grid-cols-12 border-b border-[#E4E8E1]">
                    <div className="sm:col-span-8 p-3.5 sm:border-r border-[#E4E8E1]">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#193D35]">
                        Helixor Biopharmaceuticals &middot; Controlled Document
                      </p>
                      <p className="text-base font-semibold text-[#193D35] mt-0.5">{doc.title}</p>
                    </div>
                    <div className="sm:col-span-4 p-3.5 text-[11px] space-y-0.5 font-mono">
                      <p>
                        <span className="text-[#69736E]">ID:</span> <strong>{doc.id}</strong>
                      </p>
                      <p>
                        <span className="text-[#69736E]">Version:</span>{' '}
                        <strong>{doc.currentVersion}</strong>
                      </p>
                      <p>
                        <span className="text-[#69736E]">Status:</span> {doc.status}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div
                ref={editorRef}
                contentEditable={canEdit}
                suppressContentEditableWarning
                onInput={() => {
                  setHasUnsaved(true);
                  setLastSavedLabel('Unsaved changes');
                }}
                aria-label="Controlled document content editor"
                className="doc-page-editor outline-none min-h-[480px]"
              />
            </div>
          </div>

          {/* Review Mode Sidebar (Comments & Suggested Changes) */}
          {reviewPanelOpen && (
            <Card className="xl:col-span-4 p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E4E8E1]">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#193D35]" />
                  <h2 className="text-sm font-semibold text-[#193D35]">
                    Review Mode &amp; Annotations
                  </h2>
                </div>
                <span className="text-xs font-mono text-[#69736E]">
                  {currentVersionObj.comments.length}
                </span>
              </div>

              {/* Add Comment / Suggested Change */}
              <form onSubmit={handleAddComment} className="space-y-2.5 p-3 rounded-[8px] bg-[#F7F7F2] border border-[#E4E8E1]">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setNewCommentType('comment')}
                    className={`flex-1 py-1 text-[11px] font-medium rounded-[5px] cursor-pointer ${
                      newCommentType === 'comment'
                        ? 'bg-[#193D35] text-white'
                        : 'bg-white border border-[#E4E8E1] text-[#69736E]'
                    }`}
                  >
                    Comment
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewCommentType('suggestion')}
                    className={`flex-1 py-1 text-[11px] font-medium rounded-[5px] cursor-pointer ${
                      newCommentType === 'suggestion'
                        ? 'bg-[#193D35] text-white'
                        : 'bg-white border border-[#E4E8E1] text-[#69736E]'
                    }`}
                  >
                    Suggested Edit
                  </button>
                </div>
                <input
                  value={newCommentSection}
                  onChange={(e) => setNewCommentSection(e.target.value)}
                  placeholder="Section reference"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D4DCD2] rounded-[5px]"
                />
                <textarea
                  rows={2}
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder={
                    newCommentType === 'suggestion'
                      ? 'Propose specific wording to insert if accepted...'
                      : 'Add reviewer annotation for this version...'
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D4DCD2] rounded-[5px]"
                />
                <Button size="xs" variant="primary" type="submit" className="w-full">
                  {newCommentType === 'suggestion' ? 'Post Suggested Change' : 'Add Review Comment'}
                </Button>
              </form>

              {/* Existing Comments & Suggestions */}
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                {currentVersionObj.comments.length === 0 ? (
                  <p className="text-xs text-[#69736E] text-center py-6">
                    No annotations yet on Version {doc.currentVersion}.
                  </p>
                ) : (
                  currentVersionObj.comments.map((c) => (
                    <div
                      key={c.id}
                      className={`p-3 rounded-[8px] border text-xs space-y-2 ${
                        c.resolved
                          ? 'bg-[#F7F7F2]/60 border-[#E4E8E1] opacity-75'
                          : 'bg-white border-[#D4DCD2]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Avatar
                            initials={c.authorName
                              .split(' ')
                              .map((p) => p[0])
                              .join('')}
                            size="xs"
                            tone="sage"
                          />
                          <div>
                            <p className="font-semibold text-[#193D35]">{c.authorName}</p>
                            <p className="text-[10px] text-[#69736E]">{c.section}</p>
                          </div>
                        </div>
                        <span className="px-1.5 py-0.5 rounded bg-[#E8EEE7] text-[#193D35] text-[10px] font-medium capitalize">
                          {c.type}
                        </span>
                      </div>

                      <p className="text-[#252D2A] leading-relaxed">{c.text}</p>

                      {c.type === 'suggestion' && (
                        <div className="pt-1">
                          {c.suggestionStatus === 'open' ? (
                            <div className="flex gap-1.5">
                              <Button
                                size="xs"
                                variant="primary"
                                disabled={!canEdit}
                                leftIcon={<Check className="w-3 h-3" />}
                                onClick={() => handleAcceptSuggestion(c.id, c.suggestionText)}
                              >
                                Accept
                              </Button>
                              <Button
                                size="xs"
                                variant="secondary"
                                disabled={!canEdit}
                                leftIcon={<X className="w-3 h-3" />}
                                onClick={() =>
                                  updateSuggestionStatus(doc.id, doc.currentVersion, c.id, 'rejected')
                                }
                              >
                                Reject
                              </Button>
                            </div>
                          ) : (
                            <span
                              className={`text-[11px] font-semibold uppercase tracking-wider ${
                                c.suggestionStatus === 'accepted'
                                  ? 'text-[#42785B]'
                                  : 'text-[#A95752]'
                              }`}
                            >
                              Suggestion {c.suggestionStatus}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[10px] text-[#69736E] pt-1 border-t border-[#E4E8E1]">
                        <span className="font-mono">{c.timestamp}</span>
                        <button
                          type="button"
                          onClick={() => resolveComment(doc.id, doc.currentVersion, c.id)}
                          className="text-[#193D35] hover:underline cursor-pointer"
                        >
                          {c.resolved ? 'Reopen' : 'Mark Resolved'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Save Version Modal */}
      <Modal
        open={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        title={`Save Document Revision — ${doc.id}`}
        subtitle="Preserve prior version snapshot and record revision metadata in the audit trail."
        size="sm"
        footer={
          <>
            <Button size="sm" variant="secondary" onClick={() => setSaveModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" variant="primary" onClick={handleConfirmVersionSave}>
              {saveCreateNewVer ? `Create Version ${nextVersionNumber}` : `Update Version ${doc.currentVersion}`}
            </Button>
          </>
        }
      >
        <form onSubmit={handleConfirmVersionSave} className="space-y-4">
          <div className="space-y-2 text-xs">
            <label className="flex items-start gap-2.5 p-3 rounded-[6px] border border-[#E4E8E1] cursor-pointer">
              <input
                type="radio"
                checked={saveCreateNewVer}
                onChange={() => setSaveCreateNewVer(true)}
                className="mt-0.5 accent-[#193D35]"
              />
              <span>
                <strong className="text-[#193D35]">Create New Version (Version {nextVersionNumber})</strong>
                <span className="block text-[#69736E] mt-0.5">
                  Preserves Version {doc.currentVersion} intact for side-by-side comparison.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-2.5 p-3 rounded-[6px] border border-[#E4E8E1] cursor-pointer">
              <input
                type="radio"
                checked={!saveCreateNewVer}
                onChange={() => setSaveCreateNewVer(false)}
                className="mt-0.5 accent-[#193D35]"
              />
              <span>
                <strong className="text-[#252D2A]">Overwrite Current Draft (Version {doc.currentVersion})</strong>
                <span className="block text-[#69736E] mt-0.5">
                  Saves edits in-place without incrementing the version number.
                </span>
              </span>
            </label>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#193D35] mb-1">
              Change Summary (Recorded in Version History &amp; Audit Trail)
            </label>
            <textarea
              rows={3}
              value={changeSummary}
              onChange={(e) => setChangeSummary(e.target.value)}
              placeholder="e.g., Added spray-ball rotation verification step per Manufacturing feedback..."
              className="w-full px-3 py-2 text-xs border border-[#D4DCD2] rounded-[6px]"
            />
          </div>
        </form>
      </Modal>

      {/* Microsoft Word Integration Architecture Modal */}
      <Modal
        open={archModalOpen}
        onClose={() => setArchModalOpen(false)}
        title="Microsoft Word Integration — Production Architecture"
        subtitle="How Veridian approaches enterprise Microsoft Word editing beyond this frontend demo"
        footer={
          <Button size="sm" variant="primary" onClick={() => setArchModalOpen(false)}>
            Understood
          </Button>
        }
      >
        <div className="space-y-3 text-xs text-[#252D2A] leading-relaxed">
          <p>
            This demonstration provides a browser-native Word-style editing environment with local
            version snapshots and client-side <code className="font-mono">.docx</code> export —
            requiring no Microsoft credentials or external APIs.
          </p>
          <div className="p-3.5 rounded-[6px] bg-[#F7F7F2] border border-[#E4E8E1] space-y-2">
            <p className="font-semibold text-[#193D35]">Recommended Production Architecture:</p>
            <ul className="list-disc pl-4 space-y-1 text-[#69736E]">
              <li>
                <strong>Microsoft 365 Word for the Web (WOPI):</strong> Embedded browser editing via
                a supported Web Application Open Platform Interface (WOPI) hosting integration.
              </li>
              <li>
                <strong>Microsoft Graph API:</strong> Controlled file creation, SharePoint/OneDrive
                storage synchronization, metadata operations, and lifecycle hooks where supported.
              </li>
              <li>
                <strong>Microsoft Word Desktop:</strong> Controlled check-out / check-in editing route
                for complex regulatory submissions.
              </li>
            </ul>
          </div>
          <p className="text-[11px] text-[#69736E]">
            Note: Microsoft Graph alone does not provide a complete embedded Word editing surface;
            a production deployment requires appropriate Microsoft 365 licensing, WOPI integration,
            access governance, and formal security/CSV review.
          </p>
        </div>
      </Modal>
    </AppShell>
  );
};
