import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  Plus,
  MoreHorizontal,
  Eye,
  Edit3,
  FileDiff,
  GitBranch,
  History,
  Download,
  Archive,
  SlidersHorizontal,
  ArrowUpDown,
  FileText,
  Columns,
} from 'lucide-react';
import { AppShell } from '../../components/app/AppShell';
import { CreateDocumentModal } from '../../components/app/CreateDocumentModal';
import { Button, Card, EmptyState, StatusBadge } from '../../components/ui/DesignSystem';
import { useVeridianStore } from '../../store/useVeridianStore';
import { exportDocumentToDocx } from '../../utils/docxExport';
import type { ControlledDocument, DocumentStatus, DocumentType } from '../../types/dms';

type SortField = 'id' | 'title' | 'lastModified' | 'nextReviewDate' | 'status';

export const DocumentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    documents,
    users,
    settings,
    hasPermission,
    archiveDocument,
    pushToast,
    getCurrentRole,
  } = useVeridianStore();
  const currentRole = getCurrentRole();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') ?? 'All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [ownerFilter, setOwnerFilter] = useState<string>('All');
  const [sortField, setSortField] = useState<SortField>('lastModified');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [compact, setCompact] = useState(settings.compactTablesByDefault);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [visibleCols, setVisibleCols] = useState({
    type: true,
    department: true,
    version: true,
    owner: true,
    status: true,
    lastModified: true,
    nextReview: true,
  });

  const pageSize = 10;

  const departments = useMemo(
    () => Array.from(new Set(documents.map((d) => d.department))).sort(),
    [documents]
  );

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents
      .filter((d) => {
        if (q && !d.id.toLowerCase().includes(q) && !d.title.toLowerCase().includes(q) && !d.department.toLowerCase().includes(q)) {
          return false;
        }
        if (statusFilter !== 'All' && d.status !== statusFilter) return false;
        if (typeFilter !== 'All' && d.type !== typeFilter) return false;
        if (deptFilter !== 'All' && d.department !== deptFilter) return false;
        if (ownerFilter !== 'All' && d.ownerId !== ownerFilter) return false;
        return true;
      })
      .sort((a, b) => {
        const av = a[sortField];
        const bv = b[sortField];
        const cmp = String(av).localeCompare(String(bv));
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [documents, query, statusFilter, typeFilter, deptFilter, ownerFilter, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredDocs.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedDocs = filteredDocs.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllOnPage = () => {
    const pageIds = paginatedDocs.map((d) => d.id);
    const allSelected = pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleBulkArchive = () => {
    if (!hasPermission('archive_documents')) return;
    selectedIds.forEach((id) => archiveDocument(id));
    setSelectedIds([]);
  };

  const handleDownload = async (doc: ControlledDocument) => {
    await exportDocumentToDocx(doc);
    pushToast({
      title: `Downloaded ${doc.id}_v${doc.currentVersion}.docx`,
      description: 'Generated locally as a Microsoft Word (.docx) demo artifact.',
      variant: 'success',
    });
  };

  const clearFilters = () => {
    setQuery('');
    setStatusFilter('All');
    setTypeFilter('All');
    setDeptFilter('All');
    setOwnerFilter('All');
    setSearchParams({});
    setPage(1);
  };

  const hasActiveFilters =
    query !== '' ||
    statusFilter !== 'All' ||
    typeFilter !== 'All' ||
    deptFilter !== 'All' ||
    ownerFilter !== 'All';

  return (
    <AppShell breadcrumbs={[{ label: 'Workspace', onClick: () => navigate('/app/dashboard') }, { label: 'Controlled Documents' }]}>
      <div className="space-y-5 animate-enter">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#193D35]">Controlled Documents</h1>
            <p className="text-sm text-[#69736E] mt-0.5">
              Manage, review, and maintain your organization&apos;s controlled documentation.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<FileDiff className="w-3.5 h-3.5" />}
              onClick={() => navigate('/app/comparison')}
            >
              Compare
            </Button>
            <Button
              size="sm"
              variant="primary"
              disabled={!hasPermission('create_documents')}
              title={
                hasPermission('create_documents')
                  ? 'Create new controlled document'
                  : `Restricted for ${currentRole.name}`
              }
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setCreateOpen(true)}
            >
              Create Document
            </Button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <Card className="p-4 space-y-3">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#69736E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by Document ID (e.g., SOP-0042), title, or department..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-[#F7F7F2] border border-[#E4E8E1] rounded-[6px] focus:bg-white focus:border-[#193D35] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="px-2.5 py-2 text-xs border border-[#E4E8E1] rounded-[6px] bg-white text-[#252D2A]"
              >
                <option value="All">All Statuses</option>
                {(['Draft', 'Under Review', 'Awaiting Approval', 'Effective', 'Rejected', 'Expired', 'Archived'] as DocumentStatus[]).map(
                  (st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  )
                )}
              </select>

              <select
                aria-label="Filter by document type"
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setPage(1);
                }}
                className="px-2.5 py-2 text-xs border border-[#E4E8E1] rounded-[6px] bg-white text-[#252D2A]"
              >
                <option value="All">All Types</option>
                {(['SOP', 'WI', 'POL', 'FRM', 'SPEC', 'PROTOCOL', 'BMR'] as DocumentType[]).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by department"
                value={deptFilter}
                onChange={(e) => {
                  setDeptFilter(e.target.value);
                  setPage(1);
                }}
                className="px-2.5 py-2 text-xs border border-[#E4E8E1] rounded-[6px] bg-white text-[#252D2A]"
              >
                <option value="All">All Departments</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by owner"
                value={ownerFilter}
                onChange={(e) => {
                  setOwnerFilter(e.target.value);
                  setPage(1);
                }}
                className="px-2.5 py-2 text-xs border border-[#E4E8E1] rounded-[6px] bg-white text-[#252D2A]"
              >
                <option value="All">All Owners</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>

              {/* Density Toggle */}
              <button
                type="button"
                onClick={() => setCompact((c) => !c)}
                title="Toggle table density"
                className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs border border-[#E4E8E1] rounded-[6px] bg-white hover:bg-[#F7F7F2] text-[#252D2A] cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#69736E]" />
                <span>{compact ? 'Compact' : 'Comfortable'}</span>
              </button>

              {/* Column Visibility */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setColMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs border border-[#E4E8E1] rounded-[6px] bg-white hover:bg-[#F7F7F2] text-[#252D2A] cursor-pointer"
                >
                  <Columns className="w-3.5 h-3.5 text-[#69736E]" />
                  <span>Columns</span>
                </button>
                {colMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-44 bg-white border border-[#D4DCD2] rounded-[8px] shadow-lg p-2 z-30 space-y-1">
                    {(Object.keys(visibleCols) as (keyof typeof visibleCols)[]).map((key) => (
                      <label key={key} className="flex items-center gap-2 px-2 py-1 text-xs capitalize cursor-pointer hover:bg-[#F7F7F2] rounded">
                        <input
                          type="checkbox"
                          checked={visibleCols[key]}
                          onChange={() =>
                            setVisibleCols((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                          className="accent-[#193D35]"
                        />
                        <span>{key.replace(/([A-Z])/g, ' $1')}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {hasActiveFilters && (
                <Button size="xs" variant="ghost" onClick={clearFilters}>
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* Bulk Action Bar */}
          {selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#E4E8E1] text-xs">
              <span className="font-medium text-[#193D35]">
                {selectedIds.length} document{selectedIds.length > 1 ? 's' : ''} selected
              </span>
              <div className="flex items-center gap-2">
                {selectedIds.length === 1 && (
                  <Button
                    size="xs"
                    variant="secondary"
                    onClick={() => navigate(`/app/comparison?doc=${selectedIds[0]}`)}
                  >
                    Compare Revisions
                  </Button>
                )}
                <Button
                  size="xs"
                  variant="secondary"
                  disabled={!hasPermission('archive_documents')}
                  leftIcon={<Archive className="w-3.5 h-3.5" />}
                  onClick={handleBulkArchive}
                >
                  Archive Selected
                </Button>
                <Button size="xs" variant="ghost" onClick={() => setSelectedIds([])}>
                  Deselect
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Data Table */}
        <Card className="overflow-hidden">
          {paginatedDocs.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<FileText className="w-5 h-5" />}
                title="No controlled documents match your filters"
                description="Try clearing search criteria or creating a new controlled document."
                action={
                  <Button size="sm" variant="secondary" onClick={clearFilters}>
                    Reset Filters
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F7F2] border-b border-[#E4E8E1] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#69736E]">
                    <th className="py-3 pl-4 pr-2 w-9">
                      <input
                        type="checkbox"
                        aria-label="Select all documents on page"
                        checked={
                          paginatedDocs.length > 0 &&
                          paginatedDocs.every((d) => selectedIds.includes(d.id))
                        }
                        onChange={toggleSelectAllOnPage}
                        className="accent-[#193D35]"
                      />
                    </th>
                    <th className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => toggleSort('id')}
                        className="inline-flex items-center gap-1 hover:text-[#193D35] cursor-pointer"
                      >
                        Doc ID <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => toggleSort('title')}
                        className="inline-flex items-center gap-1 hover:text-[#193D35] cursor-pointer"
                      >
                        Document Title <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    {visibleCols.type && <th className="py-3 px-3">Type</th>}
                    {visibleCols.department && <th className="py-3 px-3">Department</th>}
                    {visibleCols.version && <th className="py-3 px-3">Version</th>}
                    {visibleCols.owner && <th className="py-3 px-3">Owner</th>}
                    {visibleCols.status && (
                      <th className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => toggleSort('status')}
                          className="inline-flex items-center gap-1 hover:text-[#193D35] cursor-pointer"
                        >
                          Status <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                    )}
                    {visibleCols.lastModified && (
                      <th className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => toggleSort('lastModified')}
                          className="inline-flex items-center gap-1 hover:text-[#193D35] cursor-pointer"
                        >
                          Last Modified <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                    )}
                    {visibleCols.nextReview && (
                      <th className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => toggleSort('nextReviewDate')}
                          className="inline-flex items-center gap-1 hover:text-[#193D35] cursor-pointer"
                        >
                          Next Review <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                    )}
                    <th className="py-3 pl-2 pr-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E8E1] text-xs">
                  {paginatedDocs.map((doc) => {
                    const pad = compact ? 'py-2' : 'py-3.5';
                    const isSelected = selectedIds.includes(doc.id);
                    return (
                      <tr
                        key={doc.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-[#E8EEE7]/35' : 'hover:bg-[#F7F7F2]/80'
                        }`}
                      >
                        <td className={`${pad} pl-4 pr-2`}>
                          <input
                            type="checkbox"
                            aria-label={`Select ${doc.id}`}
                            checked={isSelected}
                            onChange={() => toggleSelect(doc.id)}
                            className="accent-[#193D35]"
                          />
                        </td>
                        <td className={`${pad} px-3 font-mono font-semibold text-[#193D35] whitespace-nowrap`}>
                          <button
                            type="button"
                            onClick={() => navigate(`/app/documents/${doc.id}`)}
                            className="hover:underline cursor-pointer"
                          >
                            {doc.id}
                          </button>
                        </td>
                        <td className={`${pad} px-3 min-w-[210px]`}>
                          <button
                            type="button"
                            onClick={() => navigate(`/app/documents/${doc.id}`)}
                            className="text-left font-medium text-[#252D2A] hover:text-[#193D35] cursor-pointer"
                          >
                            {doc.title}
                          </button>
                        </td>
                        {visibleCols.type && (
                          <td className={`${pad} px-3 whitespace-nowrap`}>
                            <span className="px-2 py-0.5 rounded bg-[#F7F7F2] border border-[#E4E8E1] text-[11px] font-mono text-[#252D2A]">
                              {doc.type}
                            </span>
                          </td>
                        )}
                        {visibleCols.department && (
                          <td className={`${pad} px-3 text-[#69736E] whitespace-nowrap`}>
                            {doc.department}
                          </td>
                        )}
                        {visibleCols.version && (
                          <td className={`${pad} px-3 font-mono text-[#252D2A] whitespace-nowrap`}>
                            v{doc.currentVersion}
                          </td>
                        )}
                        {visibleCols.owner && (
                          <td className={`${pad} px-3 text-[#252D2A] whitespace-nowrap`}>
                            {doc.ownerName}
                          </td>
                        )}
                        {visibleCols.status && (
                          <td className={`${pad} px-3 whitespace-nowrap`}>
                            <StatusBadge status={doc.status} />
                          </td>
                        )}
                        {visibleCols.lastModified && (
                          <td className={`${pad} px-3 font-mono text-[#69736E] whitespace-nowrap`}>
                            {doc.lastModified}
                          </td>
                        )}
                        {visibleCols.nextReview && (
                          <td className={`${pad} px-3 font-mono text-[#69736E] whitespace-nowrap`}>
                            {doc.nextReviewDate}
                          </td>
                        )}
                        <td className={`${pad} pl-2 pr-4 text-right relative`}>
                          <button
                            type="button"
                            aria-label={`Actions for ${doc.id}`}
                            onClick={() =>
                              setOpenMenuId((prev) => (prev === doc.id ? null : doc.id))
                            }
                            className="p-1.5 rounded-[6px] text-[#69736E] hover:text-[#193D35] hover:bg-[#E8EEE7] cursor-pointer"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>

                          {openMenuId === doc.id && (
                            <div
                              onMouseLeave={() => setOpenMenuId(null)}
                              className="absolute right-4 mt-1 w-48 bg-white border border-[#D4DCD2] rounded-[8px] shadow-[0_12px_28px_rgba(25,61,53,0.14)] py-1.5 z-30 text-left animate-enter"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  navigate(`/app/documents/${doc.id}`);
                                }}
                                className="w-full px-3 py-1.5 text-xs flex items-center gap-2 hover:bg-[#F7F7F2] text-[#252D2A] cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-[#69736E]" /> View Record
                              </button>
                              <button
                                type="button"
                                disabled={!hasPermission('edit_documents')}
                                onClick={() => {
                                  setOpenMenuId(null);
                                  navigate(`/app/editor/${doc.id}`);
                                }}
                                className="w-full px-3 py-1.5 text-xs flex items-center gap-2 hover:bg-[#F7F7F2] text-[#252D2A] disabled:opacity-40 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-[#69736E]" /> Edit in Word Editor
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  navigate(`/app/comparison?doc=${doc.id}`);
                                }}
                                className="w-full px-3 py-1.5 text-xs flex items-center gap-2 hover:bg-[#F7F7F2] text-[#252D2A] cursor-pointer"
                              >
                                <FileDiff className="w-3.5 h-3.5 text-[#69736E]" /> Compare Versions
                              </button>
                              <button
                                type="button"
                                disabled={!hasPermission('start_workflows')}
                                onClick={() => {
                                  setOpenMenuId(null);
                                  navigate(`/app/approvals?new=1&doc=${doc.id}`);
                                }}
                                className="w-full px-3 py-1.5 text-xs flex items-center gap-2 hover:bg-[#F7F7F2] text-[#252D2A] disabled:opacity-40 cursor-pointer"
                              >
                                <GitBranch className="w-3.5 h-3.5 text-[#69736E]" /> Start Review
                              </button>
                              <button
                                type="button"
                                disabled={!hasPermission('view_audit_trail')}
                                onClick={() => {
                                  setOpenMenuId(null);
                                  navigate(`/app/audit-trail?doc=${doc.id}`);
                                }}
                                className="w-full px-3 py-1.5 text-xs flex items-center gap-2 hover:bg-[#F7F7F2] text-[#252D2A] disabled:opacity-40 cursor-pointer"
                              >
                                <History className="w-3.5 h-3.5 text-[#69736E]" /> View Audit History
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  handleDownload(doc);
                                }}
                                className="w-full px-3 py-1.5 text-xs flex items-center gap-2 hover:bg-[#F7F7F2] text-[#252D2A] cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5 text-[#69736E]" /> Download Demo DOCX
                              </button>
                              <div className="my-1 border-t border-[#E4E8E1]" />
                              <button
                                type="button"
                                disabled={!hasPermission('archive_documents') || doc.status === 'Archived'}
                                onClick={() => {
                                  setOpenMenuId(null);
                                  archiveDocument(doc.id);
                                }}
                                className="w-full px-3 py-1.5 text-xs flex items-center gap-2 hover:bg-[#A95752]/10 text-[#A95752] disabled:opacity-40 cursor-pointer"
                              >
                                <Archive className="w-3.5 h-3.5" /> Archive Document
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          <div className="px-4 py-3 border-t border-[#E4E8E1] bg-[#F7F7F2]/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#69736E]">
            <span>
              Showing{' '}
              <strong className="text-[#252D2A]">
                {filteredDocs.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, filteredDocs.length)}
              </strong>{' '}
              of <strong className="text-[#252D2A]">{filteredDocs.length}</strong> controlled documents
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                size="xs"
                variant="secondary"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="px-2 font-medium text-[#252D2A]">
                Page {safePage} of {totalPages}
              </span>
              <Button
                size="xs"
                variant="secondary"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <CreateDocumentModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </AppShell>
  );
};
