import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { diffLines } from 'diff';
import {
  FileDiff,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  Columns2,
  AlignJustify,
} from 'lucide-react';
import { AppShell } from '../../components/app/AppShell';
import { Button, Card, EmptyState, StatusBadge } from '../../components/ui/DesignSystem';
import { useVeridianStore } from '../../store/useVeridianStore';

interface DiffBlock {
  id: string;
  type: 'unchanged' | 'added' | 'removed' | 'modified';
  leftText: string;
  rightText: string;
  sectionHint: string;
}

export const ComparisonPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { documents, pushToast } = useVeridianStore();

  const docsWithHistory = useMemo(
    () => documents.filter((d) => d.versions.length >= 2),
    [documents]
  );

  const initialDocId =
    searchParams.get('doc') && documents.some((d) => d.id === searchParams.get('doc'))
      ? searchParams.get('doc')!
      : 'SOP-0042';

  const [selectedDocId, setSelectedDocId] = useState(initialDocId);
  const selectedDoc = documents.find((d) => d.id === selectedDocId) ?? documents[0];

  const [verA, setVerA] = useState<string>(searchParams.get('a') ?? '');
  const [verB, setVerB] = useState<string>(searchParams.get('b') ?? '');
  const [viewMode, setViewMode] = useState<'side-by-side' | 'unified'>('side-by-side');
  const [mobileSide, setMobileSide] = useState<'left' | 'right'>('right');
  const [showHighlights, setShowHighlights] = useState(true);
  const [activeChangeIdx, setActiveChangeIdx] = useState(0);

  const blockRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!selectedDoc) return;
    const versions = selectedDoc.versions;
    if (versions.length >= 2) {
      const hasA = versions.some((v) => v.versionNumber === verA);
      const hasB = versions.some((v) => v.versionNumber === verB);
      if (!hasA) setVerA(versions[versions.length - 2].versionNumber);
      if (!hasB) setVerB(versions[versions.length - 1].versionNumber);
    } else if (versions.length === 1) {
      setVerA(versions[0].versionNumber);
      setVerB(versions[0].versionNumber);
    }
    setActiveChangeIdx(0);
  }, [selectedDocId, selectedDoc?.versions.length]);

  const versionAObj = selectedDoc?.versions.find((v) => v.versionNumber === verA);
  const versionBObj = selectedDoc?.versions.find((v) => v.versionNumber === verB);

  // Build structured side-by-side and unified diff blocks from actual stored version text
  const blocks: DiffBlock[] = useMemo(() => {
    if (!versionAObj || !versionBObj) return [];
    const parts = diffLines(versionAObj.contentText.trim(), versionBObj.contentText.trim());
    const result: DiffBlock[] = [];
    let currentSection = 'Document Header';

    const detectSection = (txt: string) => {
      const m = txt.match(/(?:^|\n)(\d+\.\s+[^\n]+)/);
      if (m) currentSection = m[1].trim();
    };

    let i = 0;
    let idx = 0;
    while (i < parts.length) {
      const part = parts[i];
      const next = parts[i + 1];

      if (part.removed && next && next.added) {
        detectSection(next.value);
        result.push({
          id: `chg-${idx++}`,
          type: 'modified',
          leftText: part.value.trim(),
          rightText: next.value.trim(),
          sectionHint: currentSection,
        });
        i += 2;
      } else if (part.removed) {
        detectSection(part.value);
        result.push({
          id: `chg-${idx++}`,
          type: 'removed',
          leftText: part.value.trim(),
          rightText: '',
          sectionHint: currentSection,
        });
        i += 1;
      } else if (part.added) {
        detectSection(part.value);
        result.push({
          id: `chg-${idx++}`,
          type: 'added',
          leftText: '',
          rightText: part.value.trim(),
          sectionHint: currentSection,
        });
        i += 1;
      } else {
        detectSection(part.value);
        if (part.value.trim()) {
          result.push({
            id: `same-${idx++}`,
            type: 'unchanged',
            leftText: part.value.trim(),
            rightText: part.value.trim(),
            sectionHint: currentSection,
          });
        }
        i += 1;
      }
    }
    return result;
  }, [versionAObj, versionBObj]);

  const changes = useMemo(() => blocks.filter((b) => b.type !== 'unchanged'), [blocks]);
  const counts = useMemo(
    () => ({
      added: changes.filter((c) => c.type === 'added').length,
      removed: changes.filter((c) => c.type === 'removed').length,
      modified: changes.filter((c) => c.type === 'modified').length,
    }),
    [changes]
  );

  const jumpToChange = (index: number) => {
    if (changes.length === 0) return;
    const bounded = (index + changes.length) % changes.length;
    setActiveChangeIdx(bounded);
    const targetId = changes[bounded].id;
    blockRefs.current[targetId]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleExportReport = () => {
    if (!selectedDoc || !versionAObj || !versionBObj) return;
    const lines = [
      `VERIDIAN PHARMACEUTICAL DMS — DOCUMENT COMPARISON REPORT (DEMO)`,
      `Document: ${selectedDoc.id} — ${selectedDoc.title}`,
      `Comparing: Version ${versionAObj.versionNumber} (${versionAObj.createdAt}) -> Version ${versionBObj.versionNumber} (${versionBObj.createdAt})`,
      `Summary: ${counts.added} Additions | ${counts.removed} Deletions | ${counts.modified} Modified Sections`,
      `------------------------------------------------------------------------`,
      '',
      ...blocks.map((b) => {
        if (b.type === 'unchanged') return `  [UNCHANGED] ${b.leftText}`;
        if (b.type === 'added') return `+ [ADDED — ${b.sectionHint}]\n${b.rightText}`;
        if (b.type === 'removed') return `- [REMOVED — ${b.sectionHint}]\n${b.leftText}`;
        return `~ [MODIFIED — ${b.sectionHint}]\n  PREVIOUS:\n${b.leftText}\n  CURRENT:\n${b.rightText}`;
      }),
    ];
    const blob = new Blob([lines.join('\n\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedDoc.id}_v${versionAObj.versionNumber}_vs_v${versionBObj.versionNumber}_comparison.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    pushToast({
      title: 'Comparison report exported',
      description: `Saved redline summary for ${selectedDoc.id} v${versionAObj.versionNumber} vs v${versionBObj.versionNumber}.`,
      variant: 'success',
    });
  };

  return (
    <AppShell
      breadcrumbs={[
        { label: 'Workspace', onClick: () => navigate('/app/dashboard') },
        { label: 'Version Comparison' },
      ]}
    >
      <div className="space-y-5 animate-enter">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#193D35]">Compare Document Versions</h1>
            <p className="text-sm text-[#69736E] mt-0.5">
              Identify changes between revisions before approving controlled documentation.
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={handleExportReport}
          >
            Export Comparison Report
          </Button>
        </div>

        {/* Version Selection & Controls */}
        <Card className="p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#69736E] mb-1">
                Controlled Document
              </label>
              <select
                value={selectedDocId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setSelectedDocId(nextId);
                  const d = documents.find((x) => x.id === nextId);
                  if (d && d.versions.length >= 2) {
                    setVerA(d.versions[d.versions.length - 2].versionNumber);
                    setVerB(d.versions[d.versions.length - 1].versionNumber);
                  } else if (d && d.versions.length === 1) {
                    setVerA(d.versions[0].versionNumber);
                    setVerB(d.versions[0].versionNumber);
                  }
                }}
                className="w-full px-3 py-2 text-xs border border-[#D4DCD2] rounded-[6px] bg-white font-medium"
              >
                <optgroup label="Documents with Multiple Versions">
                  {docsWithHistory.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.id} — {d.title} ({d.versions.length} versions)
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Single-Version Documents">
                  {documents
                    .filter((d) => d.versions.length < 2)
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.id} — {d.title} (1 version)
                      </option>
                    ))}
                </optgroup>
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#69736E] mb-1">
                Version A (Previous)
              </label>
              <select
                value={verA}
                onChange={(e) => setVerA(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D4DCD2] rounded-[6px] bg-white font-mono"
              >
                {selectedDoc?.versions.map((v) => (
                  <option key={v.id} value={v.versionNumber}>
                    Version {v.versionNumber} ({v.status})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#69736E] mb-1">
                Version B (Current)
              </label>
              <select
                value={verB}
                onChange={(e) => setVerB(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D4DCD2] rounded-[6px] bg-white font-mono"
              >
                {selectedDoc?.versions.map((v) => (
                  <option key={v.id} value={v.versionNumber}>
                    Version {v.versionNumber} ({v.status})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-1">
              <Button
                size="sm"
                variant="primary"
                className="w-full"
                onClick={() => jumpToChange(0)}
              >
                Compare
              </Button>
            </div>
          </div>

          {/* Summary Bar + View Mode Controls */}
          <div className="pt-3 border-t border-[#E4E8E1] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-[#42785B]/12 text-[#2F5D44] font-semibold">
                +{counts.added} Additions
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#A95752]/12 text-[#87413D] font-semibold">
                -{counts.removed} Deletions
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#B18A43]/15 text-[#87672C] font-semibold">
                ~{counts.modified} Modified Sections
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-[6px] border border-[#E4E8E1] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setViewMode('side-by-side')}
                  className={`px-2.5 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                    viewMode === 'side-by-side'
                      ? 'bg-[#193D35] text-white'
                      : 'bg-white text-[#69736E] hover:bg-[#F7F7F2]'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" /> Side-by-Side
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('unified')}
                  className={`px-2.5 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                    viewMode === 'unified'
                      ? 'bg-[#193D35] text-white'
                      : 'bg-white text-[#69736E] hover:bg-[#F7F7F2]'
                  }`}
                >
                  <AlignJustify className="w-3.5 h-3.5" /> Unified
                </button>
              </div>

              <Button
                size="xs"
                variant="secondary"
                leftIcon={showHighlights ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                onClick={() => setShowHighlights((v) => !v)}
              >
                {showHighlights ? 'Highlights On' : 'Highlights Off'}
              </Button>

              <div className="inline-flex items-center gap-1">
                <Button
                  size="xs"
                  variant="secondary"
                  disabled={changes.length === 0}
                  onClick={() => jumpToChange(activeChangeIdx - 1)}
                  title="Previous change"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </Button>
                <span className="text-xs font-mono text-[#69736E] px-1">
                  {changes.length === 0 ? '0/0' : `${activeChangeIdx + 1}/${changes.length}`}
                </span>
                <Button
                  size="xs"
                  variant="secondary"
                  disabled={changes.length === 0}
                  onClick={() => jumpToChange(activeChangeIdx + 1)}
                  title="Next change"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Main Comparison Body + Change Navigator */}
        {verA === verB ? (
          <Card className="p-8">
            <EmptyState
              icon={<FileDiff className="w-5 h-5" />}
              title="Identical versions selected"
              description="Choose two different versions above (or save a new version in the Word-style Editor) to inspect line-by-line differences."
              action={
                <Button size="sm" onClick={() => navigate(`/app/editor/${selectedDoc.id}`)}>
                  Edit &amp; Save New Version
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Change Navigation Panel */}
            <Card className="xl:col-span-3 p-4 space-y-3 xl:sticky xl:top-20">
              <div className="flex items-center justify-between pb-2 border-b border-[#E4E8E1]">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#193D35]">
                  Change Navigator
                </h2>
                <span className="text-[11px] font-mono text-[#69736E]">{changes.length} items</span>
              </div>
              {changes.length === 0 ? (
                <p className="text-xs text-[#69736E] py-4">No textual differences detected.</p>
              ) : (
                <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1">
                  {changes.map((chg, idx) => {
                    const active = idx === activeChangeIdx;
                    return (
                      <button
                        key={chg.id}
                        type="button"
                        onClick={() => jumpToChange(idx)}
                        className={`w-full p-2.5 rounded-[6px] border text-left text-xs transition-colors cursor-pointer ${
                          active
                            ? 'border-[#193D35] bg-[#E8EEE7]/60'
                            : 'border-[#E4E8E1] hover:bg-[#F7F7F2]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span
                            className={`text-[10px] font-semibold uppercase tracking-wider ${
                              chg.type === 'added'
                                ? 'text-[#42785B]'
                                : chg.type === 'removed'
                                  ? 'text-[#A95752]'
                                  : 'text-[#B18A43]'
                            }`}
                          >
                            {chg.type}
                          </span>
                          <span className="font-mono text-[10px] text-[#69736E]">#{idx + 1}</span>
                        </div>
                        <p className="font-medium text-[#252D2A] truncate">{chg.sectionHint}</p>
                        <p className="text-[11px] text-[#69736E] line-clamp-2 mt-0.5">
                          {chg.rightText || chg.leftText}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </Card>

            {/* Diff Surface */}
            <Card className="xl:col-span-9 overflow-hidden">
              {/* Mobile side switcher when in side-by-side */}
              {viewMode === 'side-by-side' && (
                <div className="md:hidden flex border-b border-[#E4E8E1] bg-[#F7F7F2] p-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMobileSide('left')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-[5px] cursor-pointer ${
                      mobileSide === 'left' ? 'bg-[#193D35] text-white' : 'bg-white text-[#69736E]'
                    }`}
                  >
                    Previous (v{verA})
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileSide('right')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-[5px] cursor-pointer ${
                      mobileSide === 'right' ? 'bg-[#193D35] text-white' : 'bg-white text-[#69736E]'
                    }`}
                  >
                    Current (v{verB})
                  </button>
                </div>
              )}

              {/* Column Headers */}
              {viewMode === 'side-by-side' ? (
                <div className="hidden md:grid grid-cols-2 border-b border-[#E4E8E1] bg-[#F7F7F2] text-xs">
                  <div className="px-5 py-3 border-r border-[#E4E8E1] flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-[#193D35]">
                        Previous Version (v{versionAObj?.versionNumber})
                      </span>
                      <p className="text-[11px] text-[#69736E]">{versionAObj?.createdAt}</p>
                    </div>
                    {versionAObj && <StatusBadge status={versionAObj.status} />}
                  </div>
                  <div className="px-5 py-3 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-[#193D35]">
                        Current Version (v{versionBObj?.versionNumber})
                      </span>
                      <p className="text-[11px] text-[#69736E]">{versionBObj?.createdAt}</p>
                    </div>
                    {versionBObj && <StatusBadge status={versionBObj.status} />}
                  </div>
                </div>
              ) : (
                <div className="px-5 py-3 border-b border-[#E4E8E1] bg-[#F7F7F2] flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#193D35]">
                    Unified Redline View: v{verA} &rarr; v{verB}
                  </span>
                  <span className="text-[#69736E]">{selectedDoc.id}</span>
                </div>
              )}

              {/* Diff Blocks */}
              <div className="divide-y divide-[#E4E8E1] text-xs leading-relaxed">
                {blocks.map((block) => {
                  const isFocused = changes[activeChangeIdx]?.id === block.id;

                  const leftBg = !showHighlights
                    ? 'bg-white'
                    : block.type === 'removed'
                      ? 'bg-[#A95752]/10 text-[#6F2F2B]'
                      : block.type === 'modified'
                        ? 'bg-[#B18A43]/10 text-[#5C4519]'
                        : 'bg-white text-[#252D2A]';

                  const rightBg = !showHighlights
                    ? 'bg-white'
                    : block.type === 'added'
                      ? 'bg-[#42785B]/10 text-[#1F4A34]'
                      : block.type === 'modified'
                        ? 'bg-[#42785B]/10 text-[#1F4A34]'
                        : 'bg-white text-[#252D2A]';

                  if (viewMode === 'unified') {
                    return (
                      <div
                        key={block.id}
                        ref={(el) => {
                          blockRefs.current[block.id] = el;
                        }}
                        className={`p-4 whitespace-pre-wrap transition-all ${
                          isFocused ? 'ring-2 ring-inset ring-[#193D35]' : ''
                        }`}
                      >
                        {block.type === 'unchanged' && (
                          <div className="text-[#252D2A]">{block.leftText}</div>
                        )}
                        {(block.type === 'removed' || block.type === 'modified') && (
                          <div
                            className={`p-2.5 rounded-[5px] mb-1.5 ${
                              showHighlights
                                ? 'bg-[#A95752]/10 text-[#7A3531] line-through'
                                : 'text-[#69736E]'
                            }`}
                          >
                            - {block.leftText}
                          </div>
                        )}
                        {(block.type === 'added' || block.type === 'modified') && (
                          <div
                            className={`p-2.5 rounded-[5px] ${
                              showHighlights
                                ? 'bg-[#42785B]/12 text-[#214F38] font-medium'
                                : 'text-[#252D2A]'
                            }`}
                          >
                            + {block.rightText}
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div
                      key={block.id}
                      ref={(el) => {
                        blockRefs.current[block.id] = el;
                      }}
                      className={`grid grid-cols-1 md:grid-cols-2 transition-all ${
                        isFocused ? 'ring-2 ring-inset ring-[#193D35]' : ''
                      }`}
                    >
                      <div
                        className={`p-4 md:border-r border-[#E4E8E1] whitespace-pre-wrap ${leftBg} ${
                          mobileSide === 'right' ? 'hidden md:block' : ''
                        }`}
                      >
                        {block.leftText || (
                          <span className="text-[11px] italic text-[#69736E]/60">
                            (Not present in Version {verA})
                          </span>
                        )}
                      </div>
                      <div
                        className={`p-4 whitespace-pre-wrap ${rightBg} ${
                          mobileSide === 'left' ? 'hidden md:block' : ''
                        }`}
                      >
                        {block.rightText || (
                          <span className="text-[11px] italic text-[#69736E]/60">
                            (Removed in Version {verB})
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        )}
      </div>
    </AppShell>
  );
};
