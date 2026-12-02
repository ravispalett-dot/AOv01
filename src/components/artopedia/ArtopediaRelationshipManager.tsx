import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Edit3,
  Link2,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  ArtopediaRelationship,
  AutomaticRelationshipSuggestion,
  KNOWLEDGE_RECORD_TYPE_LABELS,
  KnowledgeNodeRecord,
  RELATIONSHIP_TYPE_LIST,
  RELATIONSHIP_TYPE_MAP,
  RelationshipApprovalStatus,
  RelationshipDirectionality,
  RelationshipType,
  dismissSuggestionId,
  generateAutomaticRelationshipSuggestions,
  getKnowledgeNodeRegistry,
  getSystemDerivedRelationships,
  loadEditorRelationships,
  saveEditorRelationships,
  validateRelationshipCandidate,
} from '../../data/artopediaRelationships';

interface ArtopediaRelationshipManagerProps {
  onNavigateNode: (node: KnowledgeNodeRecord) => void;
  onNavigateArtopediaHome: () => void;
  onNavigateSiteHome: () => void;
}

type ManagerTab = 'registry' | 'create' | 'suggestions';

const STATUS_STYLE: Record<RelationshipApprovalStatus, string> = {
  approved: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  'pending-review': 'text-amber-800 bg-amber-50 border-amber-200',
  rejected: 'text-rose-800 bg-rose-50 border-rose-200',
  draft: 'text-stone-700 bg-stone-100 border-stone-300',
};

const STATUS_LABEL: Record<RelationshipApprovalStatus, string> = {
  approved: 'Approved & Public',
  'pending-review': 'Pending Editorial Review',
  rejected: 'Rejected',
  draft: 'Draft',
};

export const ArtopediaRelationshipManager: React.FC<ArtopediaRelationshipManagerProps> = ({
  onNavigateNode,
  onNavigateArtopediaHome,
  onNavigateSiteHome,
}) => {
  const [activeTab, setActiveTab] = useState<ManagerTab>('registry');
  const [editorRels, setEditorRels] = useState<ArtopediaRelationship[]>(() =>
    loadEditorRelationships()
  );
  const [suggestionVersion, setSuggestionVersion] = useState(0);

  // Registry filters
  const [registrySearch, setRegistrySearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<RelationshipApprovalStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<RelationshipType | 'all'>('all');
  const [scopeFilter, setScopeFilter] = useState<'all' | 'editor' | 'system'>('all');

  // Create / Edit Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [sourceSearch, setSourceSearch] = useState('');
  const [targetSearch, setTargetSearch] = useState('');
  const [sourceId, setSourceId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [relationshipType, setRelationshipType] = useState<RelationshipType>('related-to');
  const [directionality, setDirectionality] =
    useState<RelationshipDirectionality>('bidirectional');
  const [description, setDescription] = useState('');
  const [sourceReference, setSourceReference] = useState('');
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const registry = useMemo(() => getKnowledgeNodeRegistry(), []);
  const allRecordsList = useMemo(
    () =>
      Array.from(registry.values()).sort((a, b) => a.title.localeCompare(b.title)),
    [registry]
  );
  const systemRels = useMemo(() => getSystemDerivedRelationships(), []);
  const allRelationships = useMemo(
    () => [...editorRels, ...systemRels],
    [editorRels, systemRels]
  );

  const suggestions = useMemo<AutomaticRelationshipSuggestion[]>(() => {
    void suggestionVersion;
    return generateAutomaticRelationshipSuggestions(16);
  }, [editorRels, suggestionVersion]);

  const filteredSourceOptions = useMemo(() => {
    const q = sourceSearch.trim().toLowerCase();
    if (!q) return allRecordsList.slice(0, 40);
    return allRecordsList
      .filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q) ||
          KNOWLEDGE_RECORD_TYPE_LABELS[r.recordType].toLowerCase().includes(q)
      )
      .slice(0, 40);
  }, [allRecordsList, sourceSearch]);

  const filteredTargetOptions = useMemo(() => {
    const q = targetSearch.trim().toLowerCase();
    if (!q) return allRecordsList.slice(0, 40);
    return allRecordsList
      .filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q) ||
          KNOWLEDGE_RECORD_TYPE_LABELS[r.recordType].toLowerCase().includes(q)
      )
      .slice(0, 40);
  }, [allRecordsList, targetSearch]);

  const filteredRegistry = useMemo(() => {
    const q = registrySearch.trim().toLowerCase();
    return allRelationships.filter((rel) => {
      if (scopeFilter === 'editor' && rel.isSystemDerived) return false;
      if (scopeFilter === 'system' && !rel.isSystemDerived) return false;
      if (statusFilter !== 'all' && rel.approvalStatus !== statusFilter) return false;
      if (typeFilter !== 'all' && rel.relationshipType !== typeFilter) return false;
      if (!q) return true;
      const srcTitle = registry.get(rel.sourceRecordId)?.title || rel.sourceRecordId;
      const tgtTitle = registry.get(rel.targetRecordId)?.title || rel.targetRecordId;
      const hay = `${rel.id} ${srcTitle} ${tgtTitle} ${rel.description} ${RELATIONSHIP_TYPE_MAP[rel.relationshipType].label}`.toLowerCase();
      return hay.includes(q);
    });
  }, [allRelationships, scopeFilter, statusFilter, typeFilter, registrySearch, registry]);

  const persistEditorRels = (next: ArtopediaRelationship[]) => {
    setEditorRels(next);
    saveEditorRelationships(next);
  };

  const resetForm = () => {
    setEditingId(null);
    setSourceId('');
    setTargetId('');
    setSourceSearch('');
    setTargetSearch('');
    setRelationshipType('related-to');
    setDirectionality('bidirectional');
    setDescription('');
    setSourceReference('');
    setFormErrors([]);
  };

  const handleRelationshipTypeChange = (nextType: RelationshipType) => {
    setRelationshipType(nextType);
    setDirectionality(RELATIONSHIP_TYPE_MAP[nextType].defaultDirectionality);
  };

  const handleSaveRelationship = (submitStatus: 'pending-review' | 'approved') => {
    const validation = validateRelationshipCandidate(
      {
        id: editingId || undefined,
        sourceRecordId: sourceId,
        targetRecordId: targetId,
        relationshipType,
        directionality,
        description,
      },
      allRelationships
    );

    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    const srcNode = registry.get(sourceId)!;
    const tgtNode = registry.get(targetId)!;
    const today = new Date().toISOString().slice(0, 10);

    if (editingId) {
      const updated = editorRels.map((r) =>
        r.id === editingId
          ? {
              ...r,
              sourceRecordId: srcNode.id,
              sourceRecordType: srcNode.recordType,
              targetRecordId: tgtNode.id,
              targetRecordType: tgtNode.recordType,
              relationshipType,
              directionality,
              description: description.trim(),
              sourceReference: sourceReference.trim() || undefined,
              approvalStatus: submitStatus,
              verificationStatus:
                submitStatus === 'approved' ? ('verified' as const) : ('editorial-review' as const),
              lastUpdatedDate: today,
            }
          : r
      );
      persistEditorRels(updated);
      setFeedbackMessage(`Updated relationship ${editingId} (${STATUS_LABEL[submitStatus]}).`);
    } else {
      const newId = `AO-REL-ED-${Date.now().toString().slice(-6)}`;
      const created: ArtopediaRelationship = {
        id: newId,
        sourceRecordId: srcNode.id,
        sourceRecordType: srcNode.recordType,
        targetRecordId: tgtNode.id,
        targetRecordType: tgtNode.recordType,
        relationshipType,
        directionality,
        description: description.trim(),
        sourceReference: sourceReference.trim() || undefined,
        verificationStatus: submitStatus === 'approved' ? 'verified' : 'editorial-review',
        approvalStatus: submitStatus,
        isSystemDerived: false,
        createdDate: today,
        lastUpdatedDate: today,
      };
      persistEditorRels([created, ...editorRels]);
      setFeedbackMessage(
        `Created relationship ${newId} between "${srcNode.title}" and "${tgtNode.title}" (${STATUS_LABEL[submitStatus]}).`
      );
    }

    resetForm();
    setActiveTab('registry');
    setScopeFilter('editor');
  };

  const handleEditRelationship = (rel: ArtopediaRelationship) => {
    setEditingId(rel.id);
    setSourceId(rel.sourceRecordId);
    setTargetId(rel.targetRecordId);
    setSourceSearch(registry.get(rel.sourceRecordId)?.title || '');
    setTargetSearch(registry.get(rel.targetRecordId)?.title || '');
    setRelationshipType(rel.relationshipType);
    setDirectionality(rel.directionality);
    setDescription(rel.description);
    setSourceReference(rel.sourceReference || '');
    setFormErrors([]);
    setActiveTab('create');
  };

  const handleUpdateApproval = (id: string, nextStatus: RelationshipApprovalStatus) => {
    const today = new Date().toISOString().slice(0, 10);
    const updated = editorRels.map((r) =>
      r.id === id
        ? {
            ...r,
            approvalStatus: nextStatus,
            verificationStatus:
              nextStatus === 'approved' ? ('verified' as const) : ('editorial-review' as const),
            lastUpdatedDate: today,
          }
        : r
    );
    persistEditorRels(updated);
    setFeedbackMessage(`Relationship ${id} marked as ${STATUS_LABEL[nextStatus]}.`);
  };

  const handleRemoveRelationship = (id: string) => {
    persistEditorRels(editorRels.filter((r) => r.id !== id));
    setFeedbackMessage(`Removed relationship ${id} from editorial registry.`);
  };

  const handleAcceptSuggestion = (
    sug: AutomaticRelationshipSuggestion,
    approvalStatus: 'pending-review' | 'approved'
  ) => {
    const validation = validateRelationshipCandidate(
      {
        sourceRecordId: sug.sourceRecord.id,
        targetRecordId: sug.targetRecord.id,
        relationshipType: sug.relationshipType,
        directionality: sug.directionality,
        description: sug.rationale,
      },
      allRelationships
    );
    if (!validation.valid) {
      setFeedbackMessage(validation.errors[0]);
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    const created: ArtopediaRelationship = {
      id: `AO-REL-SUG-${Date.now().toString().slice(-6)}`,
      sourceRecordId: sug.sourceRecord.id,
      sourceRecordType: sug.sourceRecord.recordType,
      targetRecordId: sug.targetRecord.id,
      targetRecordType: sug.targetRecord.recordType,
      relationshipType: sug.relationshipType,
      directionality: sug.directionality,
      description: sug.rationale,
      sourceReference: 'Editorial Review of Automated Structural Signal',
      verificationStatus: approvalStatus === 'approved' ? 'verified' : 'editorial-review',
      approvalStatus,
      isSystemDerived: false,
      createdDate: today,
      lastUpdatedDate: today,
    };
    persistEditorRels([created, ...editorRels]);
    setFeedbackMessage(
      `Suggestion promoted to ${created.id} (${STATUS_LABEL[approvalStatus]}).`
    );
  };

  const handleDismissSuggestion = (suggestionId: string) => {
    dismissSuggestionId(suggestionId);
    setSuggestionVersion((v) => v + 1);
  };

  const approvedCount = allRelationships.filter((r) => r.approvalStatus === 'approved').length;
  const pendingCount = editorRels.filter((r) => r.approvalStatus === 'pending-review').length;

  return (
    <div className="w-full bg-[#F8F6F1] text-[#0B1E38] min-h-screen">
      {/* Breadcrumb Bar */}
      <div className="w-full border-b border-stone-200/90 bg-[#F2EFE8]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-stone-600">
            <button
              type="button"
              onClick={onNavigateSiteHome}
              className="hover:text-[#0B1E38] cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
            <button
              type="button"
              onClick={onNavigateArtopediaHome}
              className="hover:text-[#0B1E38] cursor-pointer"
            >
              Artopedia
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
            <span className="font-bold text-[#0B1E38]" aria-current="page">
              Knowledge Connection &amp; Relationship Manager
            </span>
          </nav>

          <button
            type="button"
            onClick={onNavigateArtopediaHome}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Artopedia</span>
          </button>
        </div>
      </div>

      {/* Header */}
      <header className="w-full bg-white border-b border-stone-200/90">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
                <Link2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Authorized Editorial Workspace · Knowledge Graph Governance</span>
              </div>
              <h1 className="mt-2 fredericka-the-great-regular font-fredericka text-3xl sm:text-4xl text-[#0B1E38]">
                Related Articles &amp; Knowledge Connection Manager
              </h1>
              <p className="mt-2.5 text-sm text-stone-600 leading-relaxed max-w-3xl">
                Create, review, verify, and govern directional or bidirectional relationships across Artopedia&apos;s volumes, disciplines, art forms, countries, and academic articles. Integrity checks automatically block self-references, duplicate connections, invalid targets, and circular hierarchical loops.
              </p>
            </div>

            <div className="lg:col-span-4 bg-[#FAF9F6] border border-stone-200 p-4 grid grid-cols-3 gap-3 text-center tabular-nums">
              <div>
                <p className="text-xl font-bold text-[#0B1E38]">{approvedCount}</p>
                <p className="text-[11px] text-stone-500">Approved Links</p>
              </div>
              <div className="border-x border-stone-200">
                <p className="text-xl font-bold text-[#9A5B32]">{pendingCount}</p>
                <p className="text-[11px] text-stone-500">Pending Review</p>
              </div>
              <div>
                <p className="text-xl font-bold text-[#0E7490]">{suggestions.length}</p>
                <p className="text-[11px] text-stone-500">Suggestions</p>
              </div>
            </div>
          </div>

          {/* Workspace Tabs */}
          <div className="mt-6 pt-4 border-t border-stone-200 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('registry')}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-[0.13em] border cursor-pointer transition-colors ${
                activeTab === 'registry'
                  ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text'
                  : 'border-stone-300 bg-white text-stone-700 hover:border-[#0B1E38]'
              }`}
            >
              Relationship Registry ({allRelationships.length})
            </button>
            <button
              type="button"
              onClick={() => {
                if (activeTab !== 'create') resetForm();
                setActiveTab('create');
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-[0.13em] border cursor-pointer transition-colors ${
                activeTab === 'create'
                  ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text'
                  : 'border-stone-300 bg-white text-stone-700 hover:border-[#0B1E38]'
              }`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{editingId ? `Edit ${editingId}` : 'Add Relationship'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('suggestions')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-[0.13em] border cursor-pointer transition-colors ${
                activeTab === 'suggestions'
                  ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text'
                  : 'border-stone-300 bg-white text-stone-700 hover:border-[#0B1E38]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Automatic Editorial Suggestions ({suggestions.length})</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 space-y-6">
        {feedbackMessage && (
          <div className="bg-white border border-[#0E7490] px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm text-[#0B1E38]">
            <span className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 text-[#0E7490] shrink-0" aria-hidden="true" />
              <span>{feedbackMessage}</span>
            </span>
            <button
              type="button"
              onClick={() => setFeedbackMessage(null)}
              className="text-xs font-bold text-stone-500 hover:text-[#0B1E38] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 1: RELATIONSHIP REGISTRY                                      */}
        {/* ================================================================= */}
        {activeTab === 'registry' && (
          <section className="space-y-4">
            <div className="bg-white border border-stone-200/90 p-4 flex flex-col lg:flex-row lg:items-center gap-3">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="text"
                  value={registrySearch}
                  onChange={(e) => setRegistrySearch(e.target.value)}
                  placeholder="Filter relationships by record title, ID, or explanation..."
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-[#FAF9F6] border border-stone-300 focus:outline-none focus:border-[#0B1E38]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter by origin scope"
                  value={scopeFilter}
                  onChange={(e) => setScopeFilter(e.target.value as 'all' | 'editor' | 'system')}
                  className="px-3 py-2 text-xs font-semibold bg-[#FAF9F6] border border-stone-300 cursor-pointer"
                >
                  <option value="all">All Sources ({allRelationships.length})</option>
                  <option value="editor">Editor-Managed ({editorRels.length})</option>
                  <option value="system">Canonical Taxonomy ({systemRels.length})</option>
                </select>

                <select
                  aria-label="Filter by approval status"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as RelationshipApprovalStatus | 'all')
                  }
                  className="px-3 py-2 text-xs font-semibold bg-[#FAF9F6] border border-stone-300 cursor-pointer"
                >
                  <option value="all">All Approval Statuses</option>
                  <option value="approved">Approved</option>
                  <option value="pending-review">Pending Review</option>
                  <option value="rejected">Rejected</option>
                  <option value="draft">Draft</option>
                </select>

                <select
                  aria-label="Filter by relationship type"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as RelationshipType | 'all')}
                  className="px-3 py-2 text-xs font-semibold bg-[#FAF9F6] border border-stone-300 cursor-pointer"
                >
                  <option value="all">All 16 Relationship Types</option>
                  {RELATIONSHIP_TYPE_LIST.map((t) => (
                    <option key={t.type} value={t.type}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-white border border-stone-200/90 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[940px] text-xs">
                <thead>
                  <tr className="bg-[#F2EFE8] border-b border-stone-200 text-[11px] font-bold uppercase tracking-[0.13em] text-stone-600">
                    <th className="py-3 px-4">ID &amp; Status</th>
                    <th className="py-3 px-4">Source Record</th>
                    <th className="py-3 px-4">Relationship</th>
                    <th className="py-3 px-4">Target Record</th>
                    <th className="py-3 px-4">Explanation &amp; Reference</th>
                    <th className="py-3 px-4 text-right">Editorial Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredRegistry.slice(0, 60).map((rel) => {
                    const src = registry.get(rel.sourceRecordId);
                    const tgt = registry.get(rel.targetRecordId);
                    return (
                      <tr key={rel.id} className="hover:bg-[#FAF9F6]">
                        <td className="py-3 px-4 align-top whitespace-nowrap">
                          <p className="font-mono text-stone-500">{rel.id}</p>
                          <span
                            className={`mt-1 inline-block px-2 py-0.5 text-[10px] font-bold border ${STATUS_STYLE[rel.approvalStatus]}`}
                          >
                            {STATUS_LABEL[rel.approvalStatus]}
                          </span>
                        </td>
                        <td className="py-3 px-4 align-top">
                          {src ? (
                            <button
                              type="button"
                              onClick={() => onNavigateNode(src)}
                              className="text-left font-bold text-[#0B1E38] hover:text-[#0E7490] cursor-pointer"
                            >
                              {src.title}
                            </button>
                          ) : (
                            <span>{rel.sourceRecordId}</span>
                          )}
                          <p className="text-[11px] text-stone-500">
                            {KNOWLEDGE_RECORD_TYPE_LABELS[rel.sourceRecordType]}
                          </p>
                        </td>
                        <td className="py-3 px-4 align-top whitespace-nowrap">
                          <p className="font-bold text-[#0E7490]">
                            {rel.directionality === 'bidirectional' ? '↔ ' : '→ '}
                            {RELATIONSHIP_TYPE_MAP[rel.relationshipType].label}
                          </p>
                          <p className="text-[10px] text-stone-400 uppercase">
                            {rel.directionality}
                          </p>
                        </td>
                        <td className="py-3 px-4 align-top">
                          {tgt ? (
                            <button
                              type="button"
                              onClick={() => onNavigateNode(tgt)}
                              className="text-left font-bold text-[#0B1E38] hover:text-[#0E7490] cursor-pointer"
                            >
                              {tgt.title}
                            </button>
                          ) : (
                            <span>{rel.targetRecordId}</span>
                          )}
                          <p className="text-[11px] text-stone-500">
                            {KNOWLEDGE_RECORD_TYPE_LABELS[rel.targetRecordType]}
                          </p>
                        </td>
                        <td className="py-3 px-4 align-top max-w-[280px]">
                          <p className="text-stone-700 leading-relaxed">{rel.description}</p>
                          {rel.sourceReference && (
                            <p className="mt-1 text-[11px] text-stone-500">
                              Ref: {rel.sourceReference}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                          {rel.isSystemDerived ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-stone-400">
                              <ShieldCheck className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
                              <span>Canonical Verified</span>
                            </span>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              {rel.approvalStatus !== 'approved' && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateApproval(rel.id, 'approved')}
                                  title="Approve relationship"
                                  className="px-2 py-1 border border-emerald-300 bg-emerald-50 text-emerald-800 font-bold hover:bg-emerald-100 cursor-pointer"
                                >
                                  Approve
                                </button>
                              )}
                              {rel.approvalStatus !== 'rejected' && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateApproval(rel.id, 'rejected')}
                                  title="Reject relationship"
                                  className="px-2 py-1 border border-rose-300 bg-rose-50 text-rose-800 font-bold hover:bg-rose-100 cursor-pointer"
                                >
                                  Reject
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleEditRelationship(rel)}
                                aria-label={`Edit ${rel.id}`}
                                className="p-1.5 border border-stone-200 text-stone-600 hover:text-[#0B1E38] cursor-pointer"
                              >
                                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveRelationship(rel.id)}
                                aria-label={`Remove ${rel.id}`}
                                className="p-1.5 border border-stone-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredRegistry.length > 60 && (
                <div className="px-4 py-3 bg-[#FAF9F6] border-t border-stone-200 text-xs text-stone-500">
                  Displaying first 60 of {filteredRegistry.length} matching relationships. Use search or filters above to narrow results.
                </div>
              )}
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* TAB 2: ADD / EDIT RELATIONSHIP FORM                               */}
        {/* ================================================================= */}
        {activeTab === 'create' && (
          <section className="bg-white border border-stone-200/90 p-6 sm:p-8 max-w-4xl space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                {editingId ? `Editing ${editingId}` : 'New Verified Knowledge Connection'}
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[#0B1E38]">
                Define Source, Relationship Type &amp; Target Record
              </h2>
            </div>

            {formErrors.length > 0 && (
              <div
                role="alert"
                className="border border-rose-300 bg-rose-50 p-4 space-y-1 text-xs text-rose-900"
              >
                <div className="flex items-center gap-2 font-bold">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Integrity Validation Blocked Submission</span>
                </div>
                <ul className="list-disc pl-6 space-y-0.5">
                  {formErrors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Source Record Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38]">
                  Source Record
                </label>
                <input
                  type="text"
                  value={sourceSearch}
                  onChange={(e) => setSourceSearch(e.target.value)}
                  placeholder="Filter source records (e.g., Painting, India)..."
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-stone-300 focus:outline-none focus:border-[#0B1E38]"
                />
                <select
                  value={sourceId}
                  onChange={(e) => setSourceId(e.target.value)}
                  size={6}
                  className="w-full p-1.5 text-xs border border-stone-300 bg-white focus:outline-none focus:border-[#0B1E38]"
                >
                  {filteredSourceOptions.map((rec) => (
                    <option key={rec.id} value={rec.id} className="py-1">
                      [{KNOWLEDGE_RECORD_TYPE_LABELS[rec.recordType]}] {rec.title} ({rec.id})
                    </option>
                  ))}
                </select>
              </div>

              {/* Target Record Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38]">
                  Target Record
                </label>
                <input
                  type="text"
                  value={targetSearch}
                  onChange={(e) => setTargetSearch(e.target.value)}
                  placeholder="Filter target records (e.g., Watercolour, Japan)..."
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-stone-300 focus:outline-none focus:border-[#0B1E38]"
                />
                <select
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  size={6}
                  className="w-full p-1.5 text-xs border border-stone-300 bg-white focus:outline-none focus:border-[#0B1E38]"
                >
                  {filteredTargetOptions.map((rec) => (
                    <option key={rec.id} value={rec.id} className="py-1">
                      [{KNOWLEDGE_RECORD_TYPE_LABELS[rec.recordType]}] {rec.title} ({rec.id})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="rel-type-select"
                  className="block text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] mb-1.5"
                >
                  Relationship Type (16 Supported)
                </label>
                <select
                  id="rel-type-select"
                  value={relationshipType}
                  onChange={(e) =>
                    handleRelationshipTypeChange(e.target.value as RelationshipType)
                  }
                  className="w-full px-3 py-2.5 text-sm bg-[#FAF9F6] border border-stone-300 focus:outline-none focus:border-[#0B1E38]"
                >
                  {RELATIONSHIP_TYPE_LIST.map((t) => (
                    <option key={t.type} value={t.type}>
                      {t.label} (Inverse: {t.inverseLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] mb-1.5">
                  Directionality
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDirectionality('directional')}
                    className={`px-3 py-2.5 text-xs font-bold border cursor-pointer ${
                      directionality === 'directional'
                        ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text'
                        : 'border-stone-300 bg-[#FAF9F6] text-stone-700'
                    }`}
                  >
                    → Directional
                  </button>
                  <button
                    type="button"
                    onClick={() => setDirectionality('bidirectional')}
                    className={`px-3 py-2.5 text-xs font-bold border cursor-pointer ${
                      directionality === 'bidirectional'
                        ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text'
                        : 'border-stone-300 bg-[#FAF9F6] text-stone-700'
                    }`}
                  >
                    ↔ Bidirectional
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="rel-explanation"
                className="block text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] mb-1.5"
              >
                Relationship Explanation (Required)
              </label>
              <textarea
                id="rel-explanation"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain the scholarly, technical, or historical basis for linking these two records..."
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-stone-300 focus:outline-none focus:border-[#0B1E38]"
              />
            </div>

            <div>
              <label
                htmlFor="rel-source-ref"
                className="block text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] mb-1.5"
              >
                Supporting Reference / Source Citation (Optional)
              </label>
              <input
                id="rel-source-ref"
                type="text"
                value={sourceReference}
                onChange={(e) => setSourceReference(e.target.value)}
                placeholder="e.g., Archive catalog, peer-reviewed treatise, or museum reference..."
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-stone-300 focus:outline-none focus:border-[#0B1E38]"
              />
            </div>

            <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleSaveRelationship('pending-review')}
                className="px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] border border-[#0B1E38] bg-white text-[#0B1E38] hover:bg-[#F2EFE8] cursor-pointer"
              >
                Submit for Editorial Review
              </button>
              <button
                type="button"
                onClick={() => handleSaveRelationship('approved')}
                className="px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] bg-[#0B1E38] hover:bg-[#071A48] text-white onboarding-white-text cursor-pointer"
              >
                Approve &amp; Publish Relationship
              </button>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setActiveTab('registry');
                }}
                className="px-4 py-2.5 text-xs font-semibold text-stone-600 hover:text-[#0B1E38] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* TAB 3: AUTOMATIC EDITORIAL SUGGESTIONS (UNPUBLISHED UNTIL REVIEW) */}
        {/* ================================================================= */}
        {activeTab === 'suggestions' && (
          <section className="space-y-4">
            <div className="bg-white border border-amber-200 bg-amber-50/50 px-5 py-4 text-xs text-stone-700 leading-relaxed">
              <strong className="text-[#9A5B32] uppercase tracking-[0.12em]">
                Unpublished Editorial Queue:
              </strong>{' '}
              Suggestions below are detected strictly from structural taxonomy signals (shared parent discipline, shared volume/tradition, or explicit article tags). None are visible publicly until reviewed and approved by an authorized Artopedia editor.
            </div>

            {suggestions.length === 0 ? (
              <div className="bg-white border border-stone-200 p-8 text-center text-sm text-stone-600">
                No pending structural suggestions at this time.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {suggestions.map((sug) => (
                  <article
                    key={sug.suggestionId}
                    className="bg-white border border-stone-200/90 p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-bold uppercase tracking-[0.13em] text-[#9A5B32]">
                          Unpublished Suggestion · {sug.detectionSignal.replace(/-/g, ' ')}
                        </span>
                        <span className="font-semibold text-[#0E7490]">
                          {sug.directionality === 'bidirectional' ? '↔ ' : '→ '}
                          {RELATIONSHIP_TYPE_MAP[sug.relationshipType].label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#0B1E38]">
                        <span>{sug.sourceRecord.title}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
                        <span>{sug.targetRecord.title}</span>
                      </div>

                      <p className="text-xs text-stone-600 leading-relaxed">{sug.rationale}</p>
                    </div>

                    <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAcceptSuggestion(sug, 'approved')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] bg-[#0B1E38] text-white onboarding-white-text hover:bg-[#071A48] cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Approve &amp; Publish</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAcceptSuggestion(sug, 'pending-review')}
                        className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] border border-stone-300 bg-[#FAF9F6] text-[#0B1E38] hover:border-[#0B1E38] cursor-pointer"
                      >
                        Queue for Review
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDismissSuggestion(sug.suggestionId)}
                        className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500 hover:text-rose-700 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Dismiss</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};
