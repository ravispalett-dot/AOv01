import React, { useEffect, useMemo, useState } from 'react';
import { ARTOPEDIA_COUNTRIES } from '../../../data/artopediaCountries';
import {
  CMS_ARTICLE_DEPTH_TARGETS,
  CMS_ARTICLE_TYPE_LABELS,
  CMS_INVENTORY_CATEGORY_LABELS,
  CMS_REFERENCE_TYPE_LABELS,
  CMS_RESEARCH_STATUS_META,
  CMS_SOURCE_CATEGORY_LABELS,
  CMS_SOURCE_RELIABILITY_LABELS,
  COUNTRY_ASSOCIATION_TYPE_LABELS,
  computeResearchQualityScore,
  roleHasPermission,
  type CmsArticleType,
  type CmsBootstrapPayload,
  type CmsInventoryCategory,
  type CmsModuleId,
  type CmsReferenceSourceType,
  type CmsResearchClaimEvidence,
  type CmsResearchCountryLink,
  type CmsResearchDossier,
  type CmsResearchQualityAssessment,
  type CmsResearchRecord,
  type CmsResearchStatus,
  type CmsResearchVerification,
  type CmsSourceCategory,
  type CmsSourceReliability,
  type CountryArtAssociationType,
} from '../../../types/artopediaCmsTypes';
import { artopediaCmsApi } from '../../../services/artopediaCmsApi';
import type { UnifiedDisciplineRecord, UnifiedVolumeRecord } from './cmsMergeHelpers';
import { BookOpen, Check, FileText, Globe2, Plus, Save, Search, ShieldCheck, Trash2 } from 'lucide-react';

interface Props {
  cmsState: CmsBootstrapPayload;
  volumes: UnifiedVolumeRecord[];
  disciplines: UnifiedDisciplineRecord[];
  onMutated: (message: string) => Promise<void>;
  onError: (message: string) => void;
  onNavigateModule: (mod: CmsModuleId) => void;
}

const DOSSIER_SECTION_DEFS: Array<{
  key: keyof Pick<
    CmsResearchDossier,
    | 'subjectAndScope'
    | 'workingDefinition'
    | 'historicalBackground'
    | 'geographicCulturalContext'
    | 'historicalTimeline'
    | 'classificationAndVariations'
    | 'importantTerminology'
    | 'techniquesAndMethodologies'
    | 'materialsAndInstruments'
    | 'importantPractitioners'
    | 'professionalApplications'
    | 'contemporaryDevelopments'
    | 'unresolvedResearchQuestions'
    | 'expertCulturalValidationAreas'
  >;
  num: string;
  label: string;
  placeholder: string;
}> = [
  { key: 'subjectAndScope', num: '01', label: 'Research Subject & Scope', placeholder: 'Define disciplinary boundaries, inclusion criteria, and encyclopedic scope.' },
  { key: 'workingDefinition', num: '02', label: 'Working Definition', placeholder: 'Scholarly working definition grounded in established art-historical terminology.' },
  { key: 'historicalBackground', num: '03', label: 'Historical Background', placeholder: 'Documented historical origins and earliest verifiable evidence (cite sources, never invent dates).' },
  { key: 'geographicCulturalContext', num: '04', label: 'Geographic & Cultural Context', placeholder: 'Regions, communities, patronage environments, and transnational lineages.' },
  { key: 'historicalTimeline', num: '05', label: 'Historical Timeline (Where Applicable)', placeholder: 'Verified chronological phases with explicit primary or peer-reviewed attributions.' },
  { key: 'classificationAndVariations', num: '06', label: 'Classification & Variations', placeholder: 'Sub-disciplines, regional schools, stylistic classifications, and typologies.' },
  { key: 'importantTerminology', num: '07', label: 'Important Terminology', placeholder: 'Indigenous, technical, and multilingual terms with exact orthographic notes.' },
  { key: 'techniquesAndMethodologies', num: '08', label: 'Techniques & Methodologies', placeholder: 'Verified execution procedures, preparatory steps, and studio processes.' },
  { key: 'materialsAndInstruments', num: '09', label: 'Materials & Instruments', placeholder: 'Pigments, substrates, tools, musical instruments, kilns, looms, or software.' },
  { key: 'importantPractitioners', num: '10', label: 'Important Practitioners & Contributions', placeholder: 'Historically verified masters, lineages, or documented contemporary practitioners only.' },
  { key: 'professionalApplications', num: '11', label: 'Professional Applications', placeholder: 'Atelier, museum conservation, pedagogy, performing ensembles, and applied industries.' },
  { key: 'contemporaryDevelopments', num: '12', label: 'Contemporary Developments', placeholder: 'Present-day institutional initiatives, revitalisation movements, and cross-media evolutions.' },
  { key: 'unresolvedResearchQuestions', num: '13', label: 'Research Questions & Unresolved Issues', placeholder: 'Open scholarly debates, competing interpretations, and evidence gaps requiring verification.' },
  { key: 'expertCulturalValidationAreas', num: '15', label: 'Areas Requiring Expert or Cultural Validation', placeholder: 'Terms, sacred/restricted knowledge protocols, or community consultations needed before publication.' },
];

export const CmsResearchInventoryDossier: React.FC<Props> = ({
  cmsState,
  volumes,
  disciplines,
  onMutated,
  onError,
  onNavigateModule,
}) => {
  const actor = cmsState.currentUser;
  const canDraft = roleHasPermission(actor.role, 'draft_articles');
  const canManageRefs = roleHasPermission(actor.role, 'manage_references');
  const canVerifyRefs = roleHasPermission(actor.role, 'verify_references');
  const canPublish = roleHasPermission(actor.role, 'publish_articles') && actor.canPublish;

  const [volumeFilter, setVolumeFilter] = useState<string>('artopedia-vol-01');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(
    cmsState.researchRecords[0]?.id || ''
  );
  const [workspaceTab, setWorkspaceTab] = useState<'inventory' | 'dossier' | 'sources' | 'verification'>('inventory');
  const [busy, setBusy] = useState(false);

  // New Research Record form
  const [showNewForm, setShowNewForm] = useState(false);
  const [newRec, setNewRec] = useState({
    title: '',
    category: 'individual_art_form' as CmsInventoryCategory,
    primaryVolumeId: 'artopedia-vol-01',
    extraVolumeIds: [] as string[],
    articleTypeTarget: 'individual-art-form' as CmsArticleType,
    linkedDisciplineId: '',
    scopeNote: '',
    requiresCulturalValidation: false,
    restrictedSacredKnowledge: false,
  });

  // Editable states synced from selectedRecord
  const records = cmsState.researchRecords || [];
  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((r) => {
      if (volumeFilter !== 'all' && r.primaryVolumeId !== volumeFilter && !r.volumeIds.includes(volumeFilter)) {
        return false;
      }
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (q) {
        const hay = `${r.id} ${r.title} ${r.slug} ${r.inventoryBranches.subDisciplines.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [records, volumeFilter, categoryFilter, searchQuery]);

  const selectedRecord = useMemo(
    () => records.find((r) => r.id === selectedId) || filteredRecords[0] || records[0] || null,
    [records, filteredRecords, selectedId]
  );

  // Local editable copies for active record
  const [branchesDraft, setBranchesDraft] = useState<CmsResearchRecord['inventoryBranches'] | null>(null);
  const [countryLinksDraft, setCountryLinksDraft] = useState<CmsResearchCountryLink[]>([]);
  const [extraVolsDraft, setExtraVolsDraft] = useState<string[]>([]);
  const [dossierDraft, setDossierDraft] = useState<CmsResearchDossier | null>(null);
  const [verificationDraft, setVerificationDraft] = useState<CmsResearchVerification | null>(null);
  const [qaDraft, setQaDraft] = useState<CmsResearchQualityAssessment | null>(null);
  const [statusDraft, setStatusDraft] = useState<CmsResearchStatus>('research_planned');

  // New country link helper
  const [newCountryLink, setNewCountryLink] = useState({
    countryId: ARTOPEDIA_COUNTRIES[0]?.id || '',
    associationType: 'country_of_origin' as CountryArtAssociationType,
    culturalCommunity: '',
    traditionNote: '',
  });

  // New claim evidence helper
  const [newClaim, setNewClaim] = useState({
    dossierSection: 'Historical Background',
    claimSummary: '',
    supportingReferenceIds: [] as string[],
    scholarlyConsensus: 'established' as CmsResearchClaimEvidence['scholarlyConsensus'],
    competingInterpretationsNote: '',
  });

  // Quick source collection helper
  const [quickSource, setQuickSource] = useState({
    authorOrOrganization: '',
    publicationTitle: '',
    sourceCategory: 'academic_source' as CmsSourceCategory,
    sourceSubCategory: 'Peer-Reviewed Journal',
    sourceType: 'academic_journal' as CmsReferenceSourceType,
    publisherOrJournal: '',
    publicationYear: '',
    identifier: '',
    url: '',
    reliabilityAssessment: 'peer_reviewed_scholarly' as CmsSourceReliability,
    claimNotes: '',
  });

  useEffect(() => {
    if (!selectedRecord) return;
    setBranchesDraft(JSON.parse(JSON.stringify(selectedRecord.inventoryBranches)));
    setCountryLinksDraft(JSON.parse(JSON.stringify(selectedRecord.countryLinks)));
    setExtraVolsDraft([...selectedRecord.volumeIds]);
    setDossierDraft(JSON.parse(JSON.stringify(selectedRecord.dossier)));
    setVerificationDraft(JSON.parse(JSON.stringify(selectedRecord.verification)));
    setQaDraft(JSON.parse(JSON.stringify(selectedRecord.qualityAssessment)));
    setStatusDraft(selectedRecord.status);
  }, [selectedRecord?.id, selectedRecord?.updatedAt]);

  const handleCreateResearchRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBusy(true);
      const res = await artopediaCmsApi.saveResearchRecord({
        title: newRec.title,
        category: newRec.category,
        primaryVolumeId: newRec.primaryVolumeId,
        volumeIds: [newRec.primaryVolumeId, ...newRec.extraVolumeIds],
        articleTypeTarget: newRec.articleTypeTarget,
        linkedDisciplineId: newRec.linkedDisciplineId || undefined,
        scopeNote: newRec.scopeNote,
        requiresCulturalValidation: newRec.requiresCulturalValidation,
        restrictedSacredKnowledge: newRec.restrictedSacredKnowledge,
      });
      setShowNewForm(false);
      setNewRec({
        title: '',
        category: 'individual_art_form',
        primaryVolumeId: volumeFilter !== 'all' ? volumeFilter : 'artopedia-vol-01',
        extraVolumeIds: [],
        articleTypeTarget: 'individual-art-form',
        linkedDisciplineId: '',
        scopeNote: '',
        requiresCulturalValidation: false,
        restrictedSacredKnowledge: false,
      });
      setSelectedId(res.record.id);
      await onMutated(`Created canonical research inventory record ${res.record.id} ("${res.record.title}").`);
    } catch (err: any) {
      onError(err?.message || 'Failed to create research record.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveInventoryAndCountries = async () => {
    if (!selectedRecord || !branchesDraft) return;
    try {
      setBusy(true);
      await artopediaCmsApi.saveResearchRecord({
        id: selectedRecord.id,
        title: selectedRecord.title,
        category: selectedRecord.category,
        primaryVolumeId: selectedRecord.primaryVolumeId,
        volumeIds: extraVolsDraft,
        articleTypeTarget: selectedRecord.articleTypeTarget,
        inventoryBranches: branchesDraft,
        countryLinks: countryLinksDraft,
      });
      await onMutated(`Saved expandable inventory branches & country traditions for ${selectedRecord.id}.`);
    } catch (err: any) {
      onError(err?.message || 'Failed to save inventory branches.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveDossier = async (markDossierCompleted = false) => {
    if (!selectedRecord || !dossierDraft) return;
    try {
      setBusy(true);
      await artopediaCmsApi.saveResearchDossier(selectedRecord.id, {
        dossier: dossierDraft,
        markDossierCompleted,
      });
      await onMutated(
        markDossierCompleted
          ? `Marked 15-section Academic Research Dossier complete for ${selectedRecord.id}.`
          : `Saved 15-section Academic Research Dossier for ${selectedRecord.id}.`
      );
    } catch (err: any) {
      onError(err?.message || 'Failed to save research dossier.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveVerificationAndScore = async (overrideStatus?: CmsResearchStatus) => {
    if (!selectedRecord || !verificationDraft || !qaDraft) return;
    try {
      setBusy(true);
      const nextStatus = overrideStatus || statusDraft;
      await artopediaCmsApi.saveResearchVerification(selectedRecord.id, {
        verification: verificationDraft,
        qualityAssessment: qaDraft,
        status: nextStatus,
      });
      await onMutated(`Saved verification & quality assessment (${qaDraft.weightedScore}/100) for ${selectedRecord.id}.`);
    } catch (err: any) {
      onError(err?.message || 'Verification/quality update blocked.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateAndAttachSource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;
    try {
      setBusy(true);
      const res = await artopediaCmsApi.saveReference({
        ...quickSource,
        accessDate: new Date().toISOString().slice(0, 10),
        researchRecordIds: [selectedRecord.id],
      });
      setQuickSource({
        authorOrOrganization: '',
        publicationTitle: '',
        sourceCategory: 'academic_source',
        sourceSubCategory: 'Peer-Reviewed Journal',
        sourceType: 'academic_journal',
        publisherOrJournal: '',
        publicationYear: '',
        identifier: '',
        url: '',
        reliabilityAssessment: 'peer_reviewed_scholarly',
        claimNotes: '',
      });
      await onMutated(`Collected source ${res.reference.id} and linked it to ${selectedRecord.id}.`);
    } catch (err: any) {
      onError(err?.message || 'Failed to collect source reference.');
    } finally {
      setBusy(false);
    }
  };

  const handlePromoteToArticle = async () => {
    if (!selectedRecord) return;
    try {
      setBusy(true);
      const res = await artopediaCmsApi.promoteDossierToArticle(selectedRecord.id);
      await onMutated(
        res.alreadyLinked
          ? `Opened existing linked article ${res.article.id}.`
          : `Created 16-section Academic Article draft ${res.article.id} from dossier ${selectedRecord.id}.`
      );
      onNavigateModule('articles');
    } catch (err: any) {
      onError(err?.message || 'Failed to promote dossier to 16-section article.');
    } finally {
      setBusy(false);
    }
  };

  const liveWeightedScore = qaDraft ? computeResearchQualityScore(qaDraft) : 0;
  const hasCriticalFailure = qaDraft
    ? Boolean(
        qaDraft.criticalFailures.sourceIntegrityFailure ||
          qaDraft.criticalFailures.historicalAccuracyFailure ||
          qaDraft.criticalFailures.attributionFailure ||
          qaDraft.criticalFailures.culturalPermissionFailure
      )
    : false;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Research Inventory, 15-Section Dossiers & Verification
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Expandable cross-volume research inventory (Categories A–L), structured 15-section academic dossiers, country-wise heritage tracking, and 7-dimension quality gates.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNewForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Research Topic</span>
          </button>
        </div>
      </div>

      {/* New Research Record Modal/Drawer */}
      {showNewForm && (
        <form onSubmit={handleCreateResearchRecord} className="rounded-xl border border-slate-300 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Register Canonical Research Topic (Cross-Volume Duplicate Detection Enabled)
            </h3>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Topic / Art Form / Tradition Title *</label>
              <input
                type="text"
                required
                value={newRec.title}
                onChange={(e) => setNewRec({ ...newRec, title: e.target.value })}
                placeholder="e.g. Tempera Painting, Dhrupad Vocal Tradition, Stone Carving of Odisha…"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Inventory Category (A–L) *</label>
              <select
                value={newRec.category}
                onChange={(e) => setNewRec({ ...newRec, category: e.target.value as CmsInventoryCategory })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {(Object.keys(CMS_INVENTORY_CATEGORY_LABELS) as CmsInventoryCategory[]).map((k) => (
                  <option key={k} value={k}>
                    {CMS_INVENTORY_CATEGORY_LABELS[k].code}. {CMS_INVENTORY_CATEGORY_LABELS[k].label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Volume *</label>
              <select
                value={newRec.primaryVolumeId}
                onChange={(e) => setNewRec({ ...newRec, primaryVolumeId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {volumes.map((v) => (
                  <option key={v.id} value={v.id}>
                    Vol. {String(v.order).padStart(2, '0')} — {v.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target Article Depth Profile</label>
              <select
                value={newRec.articleTypeTarget}
                onChange={(e) => setNewRec({ ...newRec, articleTypeTarget: e.target.value as CmsArticleType })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {(Object.keys(CMS_ARTICLE_TYPE_LABELS) as CmsArticleType[]).map((k) => (
                  <option key={k} value={k}>
                    {CMS_ARTICLE_TYPE_LABELS[k]}
                    {CMS_ARTICLE_DEPTH_TARGETS[k] ? ` (${CMS_ARTICLE_DEPTH_TARGETS[k].wordRange})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Link Existing Canonical Taxonomy Node</label>
              <select
                value={newRec.linkedDisciplineId}
                onChange={(e) => setNewRec({ ...newRec, linkedDisciplineId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                <option value="">Independent / Emerging Topic</option>
                {disciplines
                  .filter((d) => d.status === 'active')
                  .slice(0, 150)
                  .map((d) => (
                    <option key={d.id} value={d.id}>
                      [{d.level}] {d.title}
                    </option>
                  ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Research Scope</label>
            <textarea
              rows={2}
              value={newRec.scopeNote}
              onChange={(e) => setNewRec({ ...newRec, scopeNote: e.target.value })}
              placeholder="Outline subject boundaries and required primary/academic source discovery."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-700">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newRec.requiresCulturalValidation}
                onChange={(e) => setNewRec({ ...newRec, requiresCulturalValidation: e.target.checked })}
              />
              <span>Requires community / cultural consultation</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newRec.restrictedSacredKnowledge}
                onChange={(e) => setNewRec({ ...newRec, restrictedSacredKnowledge: e.target.checked })}
              />
              <span>May involve restricted or sacred cultural knowledge</span>
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-[#0B1E38] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Create Research Record
            </button>
          </div>
        </form>
      )}

      {/* Volume & Category Filter Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter inventory by ID, title, or sub-discipline…"
            className="w-full rounded-lg border border-slate-300 pl-8 pr-3 py-1.5 text-xs"
          />
        </div>
        <select
          value={volumeFilter}
          onChange={(e) => setVolumeFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
        >
          <option value="all">All 15 Volumes ({records.length})</option>
          {(cmsState.researchProgramVolumes || []).map((pv) => (
            <option key={pv.volumeId} value={pv.volumeId}>
              Vol. {String(pv.order).padStart(2, '0')} — {pv.title} (
              {pv.programStatus === 'active' ? 'ACTIVE' : pv.programStatus === 'completed' ? 'DONE' : 'QUEUED'})
            </option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
        >
          <option value="all">All Inventory Categories (A–L)</option>
          {(Object.keys(CMS_INVENTORY_CATEGORY_LABELS) as CmsInventoryCategory[]).map((k) => (
            <option key={k} value={k}>
              {CMS_INVENTORY_CATEGORY_LABELS[k].code}. {CMS_INVENTORY_CATEGORY_LABELS[k].label}
            </option>
          ))}
        </select>
      </div>

      {/* Main Split: Inventory List + Active Research Record Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Rail */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between text-xs font-bold text-slate-800">
            <span>Research Inventory ({filteredRecords.length})</span>
            <span className="font-mono text-slate-500">Canonical IDs</span>
          </div>
          {filteredRecords.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No research inventory records match this volume/category filter. Add a research topic above or switch to Volume 01.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[720px] overflow-y-auto">
              {filteredRecords.map((rec) => {
                const isSelected = selectedRecord?.id === rec.id;
                const stMeta = CMS_RESEARCH_STATUS_META.find((s) => s.status === rec.status);
                const catMeta = CMS_INVENTORY_CATEGORY_LABELS[rec.category];
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => setSelectedId(rec.id)}
                    className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                      isSelected ? 'bg-slate-100' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 truncate">{rec.title}</span>
                      <span className="font-mono tabular-nums text-xs text-slate-600 shrink-0">
                        {rec.qualityAssessment.weightedScore}/100
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      <span className="font-mono">{rec.id}</span>
                      <span className="mx-1.5">·</span>
                      <span>{catMeta.code}. {catMeta.label}</span>
                      <span className="mx-1.5">·</span>
                      <span>{stMeta?.shortLabel || rec.status}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Workspace */}
        {selectedRecord && dossierDraft && verificationDraft && qaDraft && branchesDraft && (
          <div className="lg:col-span-8 space-y-5">
            {/* Record Header + Workspace Tabs */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{selectedRecord.title}</h3>
                  <div className="text-xs text-slate-500 mt-1">
                    <span className="font-mono">{selectedRecord.id}</span>
                    <span className="mx-1.5">·</span>
                    <span>
                      {CMS_INVENTORY_CATEGORY_LABELS[selectedRecord.category].code}.{' '}
                      {CMS_INVENTORY_CATEGORY_LABELS[selectedRecord.category].label}
                    </span>
                    <span className="mx-1.5">·</span>
                    <span>
                      Status: {CMS_RESEARCH_STATUS_META.find((s) => s.status === selectedRecord.status)?.label}
                    </span>
                    {selectedRecord.isPilotTopic && (
                      <>
                        <span className="mx-1.5">·</span>
                        <span className="font-semibold text-[#0B1E38]">Volume 01 Initial Pilot Topic</span>
                      </>
                    )}
                    {selectedRecord.aiAssistedOutlineUsed && (
                      <>
                        <span className="mx-1.5">·</span>
                        <span className="font-semibold text-amber-700">AI Outline Assisted (Unverified)</span>
                      </>
                    )}
                  </div>
                </div>
                {canDraft && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handlePromoteToArticle}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B1E38] bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#0B1E38] whitespace-nowrap cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>
                      {selectedRecord.linkedArticleId
                        ? `Open Linked Article (${selectedRecord.linkedArticleId})`
                        : 'Create 16-Section Article Draft'}
                    </span>
                  </button>
                )}
              </div>

              {/* Segmented Workspace Switch */}
              <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {[
                  { id: 'inventory' as const, label: 'Inventory & Country Traditions' },
                  { id: 'dossier' as const, label: '15-Section Research Dossier' },
                  { id: 'sources' as const, label: `Sources & Citations (${selectedRecord.referenceIds.length})` },
                  { id: 'verification' as const, label: `Verification & Quality (${liveWeightedScore}/100)` },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setWorkspaceTab(t.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      workspaceTab === t.id
                        ? 'bg-white text-slate-900 font-semibold shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* TAB 1: INVENTORY & COUNTRY TRADITIONS */}
            {workspaceTab === 'inventory' && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Canonical Volume Associations & Expandable Inventory Branches
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      One canonical record may belong to multiple encyclopedia volumes without duplicating content.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy || !canDraft}
                    onClick={handleSaveInventoryAndCountries}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Inventory & Countries</span>
                  </button>
                </div>

                {/* Multi-volume checkboxes */}
                <div>
                  <div className="text-xs font-semibold text-slate-700 mb-2">Associated Encyclopedia Volumes</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {volumes.map((v) => {
                      const isPrimary = v.id === selectedRecord.primaryVolumeId;
                      const checked = extraVolsDraft.includes(v.id);
                      return (
                        <label key={v.id} className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            disabled={isPrimary}
                            checked={checked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setExtraVolsDraft(Array.from(new Set([...extraVolsDraft, v.id])));
                              } else {
                                setExtraVolsDraft(extraVolsDraft.filter((id) => id !== v.id));
                              }
                            }}
                          />
                          <span className="truncate">
                            Vol. {String(v.order).padStart(2, '0')} · {v.title} {isPrimary ? '(Primary)' : ''}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Expandable 10 Branches */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(
                    [
                      ['subDisciplines', 'B. Sub-disciplines (one per line)'],
                      ['individualArtForms', 'C. Individual Art Forms'],
                      ['stylesAndMovements', 'D. Styles & Movements'],
                      ['techniquesAndMethods', 'E. Techniques & Methodologies'],
                      ['materialsAndTools', 'F. Materials, Instruments & Tools'],
                      ['historicalPeriods', 'G. Historical Periods & Developments'],
                      ['regionalIndigenousPractices', 'I. Regional & Indigenous Practices'],
                      ['notablePractitioners', 'J. Historical & Contemporary Practitioners'],
                      ['professionalSpecialisations', 'K. Professional Specialisations'],
                      ['relatedAcademicSubjects', 'L. Related Academic Subjects'],
                    ] as const
                  ).map(([field, label]) => (
                    <div key={field}>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
                      <textarea
                        rows={3}
                        value={branchesDraft[field].join('\n')}
                        onChange={(e) =>
                          setBranchesDraft({
                            ...branchesDraft,
                            [field]: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                          })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                  ))}
                </div>

                {/* Country-wise Associations (Origin vs Historical vs Current vs Diaspora vs Transnational) */}
                <div className="border-t border-slate-200 pt-5 space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Globe2 className="h-4 w-4 text-[#0B1E38]" />
                      <span>Country-Wise Research Associations ({countryLinksDraft.length})</span>
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Record country of origin separately from historical, current, diaspora, and multinational cultural practice. Never assign exclusively based on current practice alone.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Country (195 Register)</label>
                      <select
                        value={newCountryLink.countryId}
                        onChange={(e) => setNewCountryLink({ ...newCountryLink, countryId: e.target.value })}
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      >
                        {ARTOPEDIA_COUNTRIES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.commonName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Association Distinction</label>
                      <select
                        value={newCountryLink.associationType}
                        onChange={(e) =>
                          setNewCountryLink({
                            ...newCountryLink,
                            associationType: e.target.value as CountryArtAssociationType,
                          })
                        }
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      >
                        {(Object.keys(COUNTRY_ASSOCIATION_TYPE_LABELS) as CountryArtAssociationType[]).map((k) => (
                          <option key={k} value={k}>
                            {COUNTRY_ASSOCIATION_TYPE_LABELS[k]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Cultural Community</label>
                      <input
                        type="text"
                        value={newCountryLink.culturalCommunity}
                        onChange={(e) => setNewCountryLink({ ...newCountryLink, culturalCommunity: e.target.value })}
                        placeholder="e.g. Regional guild / indigenous community"
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={() => {
                          if (!newCountryLink.countryId) return;
                          setCountryLinksDraft([
                            ...countryLinksDraft,
                            {
                              id: `CL-${Date.now()}`,
                              countryId: newCountryLink.countryId,
                              associationType: newCountryLink.associationType,
                              culturalCommunity: newCountryLink.culturalCommunity.trim(),
                              traditionNote: newCountryLink.traditionNote.trim(),
                              verified: false,
                            },
                          ]);
                          setNewCountryLink({ ...newCountryLink, culturalCommunity: '', traditionNote: '' });
                        }}
                        className="w-full rounded bg-[#0B1E38] hover:bg-[#132F55] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        Add Country Link
                      </button>
                    </div>
                    <div className="md:col-span-4">
                      <input
                        type="text"
                        value={newCountryLink.traditionNote}
                        onChange={(e) => setNewCountryLink({ ...newCountryLink, traditionNote: e.target.value })}
                        placeholder="Historical boundary / diaspora / provenance note (for verification)…"
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  {countryLinksDraft.length > 0 && (
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                      {countryLinksDraft.map((cl) => {
                        const country = ARTOPEDIA_COUNTRIES.find((c) => c.id === cl.countryId);
                        return (
                          <div key={cl.id} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                            <div>
                              <span className="font-semibold text-slate-900">
                                {country?.commonName || cl.countryId}
                              </span>
                              <span className="mx-1.5 text-slate-400">·</span>
                              <span className="text-slate-700">
                                {COUNTRY_ASSOCIATION_TYPE_LABELS[cl.associationType]}
                              </span>
                              {cl.culturalCommunity && (
                                <>
                                  <span className="mx-1.5 text-slate-400">·</span>
                                  <span className="text-slate-600">{cl.culturalCommunity}</span>
                                </>
                              )}
                              {cl.traditionNote && (
                                <div className="text-slate-500 mt-0.5">{cl.traditionNote}</div>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setCountryLinksDraft(countryLinksDraft.filter((item) => item.id !== cl.id))
                              }
                              className="p-1 text-slate-400 hover:text-red-700 cursor-pointer"
                              aria-label="Remove country link"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: 15-SECTION ACADEMIC RESEARCH DOSSIER */}
            {workspaceTab === 'dossier' && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">15-Section Academic Research Dossier</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Complete structured evidence before drafting the 16-section Artopedia article. Target depth:{' '}
                      {CMS_ARTICLE_DEPTH_TARGETS[selectedRecord.articleTypeTarget]?.wordRange || 'Editorial review scope'}.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busy || !canDraft}
                      onClick={() => handleSaveDossier(false)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save Dossier Draft</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy || !canDraft}
                      onClick={() => handleSaveDossier(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Mark Dossier Completed</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {DOSSIER_SECTION_DEFS.map((sec) => (
                    <div key={sec.key}>
                      <label className="block text-xs font-semibold text-slate-800 mb-1">
                        {sec.num}. {sec.label}
                      </label>
                      <textarea
                        rows={3}
                        value={dossierDraft[sec.key]}
                        onChange={(e) =>
                          setDossierDraft({
                            ...dossierDraft,
                            [sec.key]: e.target.value,
                          })
                        }
                        placeholder={sec.placeholder}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs leading-relaxed"
                      />
                    </div>
                  ))}
                </div>

                {/* Section 14: Supporting References & Claim-Evidence Traceability */}
                <div className="border-t border-slate-200 pt-5 space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      14. Traceable Claim-to-Evidence & Competing Scholarly Interpretations ({dossierDraft.claimEvidence.length})
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Link specific factual claims directly to collected reference IDs and document scholarly disagreements transparently.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Dossier Section</label>
                      <input
                        type="text"
                        value={newClaim.dossierSection}
                        onChange={(e) => setNewClaim({ ...newClaim, dossierSection: e.target.value })}
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Scholarly Consensus</label>
                      <select
                        value={newClaim.scholarlyConsensus}
                        onChange={(e) =>
                          setNewClaim({
                            ...newClaim,
                            scholarlyConsensus: e.target.value as CmsResearchClaimEvidence['scholarlyConsensus'],
                          })
                        }
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      >
                        <option value="established">Established by Sources</option>
                        <option value="competing_interpretations">Competing Scholarly Interpretations</option>
                        <option value="requires_validation">Requires Expert / Community Validation</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Supporting Reference</label>
                      <select
                        value={newClaim.supportingReferenceIds[0] || ''}
                        onChange={(e) =>
                          setNewClaim({
                            ...newClaim,
                            supportingReferenceIds: e.target.value ? [e.target.value] : [],
                          })
                        }
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      >
                        <option value="">Select collected source…</option>
                        {cmsState.references.map((ref) => (
                          <option key={ref.id} value={ref.id}>
                            {ref.id} — {ref.publicationTitle.slice(0, 48)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-3">
                      <input
                        type="text"
                        value={newClaim.claimSummary}
                        onChange={(e) => setNewClaim({ ...newClaim, claimSummary: e.target.value })}
                        placeholder="State specific historical date, attribution, technique, or origin claim…"
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <input
                        type="text"
                        value={newClaim.competingInterpretationsNote}
                        onChange={(e) => setNewClaim({ ...newClaim, competingInterpretationsNote: e.target.value })}
                        placeholder="Document competing scholarly interpretations if consensus differs…"
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!newClaim.claimSummary.trim()) return;
                          setDossierDraft({
                            ...dossierDraft,
                            claimEvidence: [
                              ...dossierDraft.claimEvidence,
                              {
                                id: `CLM-${Date.now()}`,
                                dossierSection: newClaim.dossierSection,
                                claimSummary: newClaim.claimSummary.trim(),
                                supportingReferenceIds: newClaim.supportingReferenceIds,
                                scholarlyConsensus: newClaim.scholarlyConsensus,
                                competingInterpretationsNote: newClaim.competingInterpretationsNote.trim(),
                              },
                            ],
                          });
                          setNewClaim({ ...newClaim, claimSummary: '', competingInterpretationsNote: '' });
                        }}
                        className="w-full rounded bg-[#0B1E38] hover:bg-[#132F55] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        Log Traceable Claim
                      </button>
                    </div>
                  </div>

                  {dossierDraft.claimEvidence.length > 0 && (
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                      {dossierDraft.claimEvidence.map((ce) => (
                        <div key={ce.id} className="px-4 py-2.5 flex items-start justify-between gap-3 text-xs">
                          <div className="space-y-0.5">
                            <div className="font-semibold text-slate-900">{ce.claimSummary}</div>
                            <div className="text-slate-500">
                              <span>{ce.dossierSection}</span>
                              <span className="mx-1.5">·</span>
                              <span>{ce.scholarlyConsensus.replace(/_/g, ' ')}</span>
                              <span className="mx-1.5">·</span>
                              <span className="font-mono">
                                Sources: {ce.supportingReferenceIds.join(', ') || 'Pending citation'}
                              </span>
                            </div>
                            {ce.competingInterpretationsNote && (
                              <div className="text-amber-800">
                                Competing view: {ce.competingInterpretationsNote}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setDossierDraft({
                                ...dossierDraft,
                                claimEvidence: dossierDraft.claimEvidence.filter((item) => item.id !== ce.id),
                              })
                            }
                            className="p-1 text-slate-400 hover:text-red-700 cursor-pointer"
                            aria-label="Remove claim"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: SOURCE DISCOVERY & COLLECTION */}
            {workspaceTab === 'sources' && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
                <div className="border-b border-slate-200 pb-3">
                  <h4 className="text-sm font-bold text-slate-900">
                    Structured Source Discovery & Collection
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Collect authoritative evidence from International Organisations (UNESCO, ICOM, ICCROM, WIPO), Academic Sources, National/Regional Institutions, or Primary Sources. General web pages and AI summaries are excluded.
                  </p>
                </div>

                {canManageRefs && (
                  <form onSubmit={handleCreateAndAttachSource} className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
                    <div className="text-xs font-bold text-slate-900">
                      Register & Attach Source to {selectedRecord.id}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Source Category *</label>
                        <select
                          value={quickSource.sourceCategory}
                          onChange={(e) =>
                            setQuickSource({
                              ...quickSource,
                              sourceCategory: e.target.value as CmsSourceCategory,
                            })
                          }
                          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          {(Object.keys(CMS_SOURCE_CATEGORY_LABELS) as CmsSourceCategory[]).map((k) => (
                            <option key={k} value={k}>
                              {CMS_SOURCE_CATEGORY_LABELS[k]}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Specific Source Type *</label>
                        <select
                          value={quickSource.sourceType}
                          onChange={(e) =>
                            setQuickSource({
                              ...quickSource,
                              sourceType: e.target.value as CmsReferenceSourceType,
                            })
                          }
                          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          {(Object.keys(CMS_REFERENCE_TYPE_LABELS) as CmsReferenceSourceType[]).map((k) => (
                            <option key={k} value={k}>
                              {CMS_REFERENCE_TYPE_LABELS[k]}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Author or Issuing Organisation *</label>
                        <input
                          type="text"
                          required
                          value={quickSource.authorOrOrganization}
                          onChange={(e) => setQuickSource({ ...quickSource, authorOrOrganization: e.target.value })}
                          placeholder="e.g. UNESCO, ICOM, Ministry of Culture, or Scholar Name"
                          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Document Title *</label>
                        <input
                          type="text"
                          required
                          value={quickSource.publicationTitle}
                          onChange={(e) => setQuickSource({ ...quickSource, publicationTitle: e.target.value })}
                          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Publisher / Journal</label>
                        <input
                          type="text"
                          value={quickSource.publisherOrJournal}
                          onChange={(e) => setQuickSource({ ...quickSource, publisherOrJournal: e.target.value })}
                          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Pub. Year</label>
                          <input
                            type="text"
                            value={quickSource.publicationYear}
                            onChange={(e) => setQuickSource({ ...quickSource, publicationYear: e.target.value })}
                            placeholder="YYYY"
                            className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">DOI / ISBN / Archive ID</label>
                          <input
                            type="text"
                            value={quickSource.identifier}
                            onChange={(e) => setQuickSource({ ...quickSource, identifier: e.target.value })}
                            className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Original URL (https://)</label>
                        <input
                          type="url"
                          value={quickSource.url}
                          onChange={(e) => setQuickSource({ ...quickSource, url: e.target.value })}
                          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Reliability Assessment</label>
                        <select
                          value={quickSource.reliabilityAssessment}
                          onChange={(e) =>
                            setQuickSource({
                              ...quickSource,
                              reliabilityAssessment: e.target.value as CmsSourceReliability,
                            })
                          }
                          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          {(Object.keys(CMS_SOURCE_RELIABILITY_LABELS) as CmsSourceReliability[]).map((k) => (
                            <option key={k} value={k}>
                              {CMS_SOURCE_RELIABILITY_LABELS[k]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={busy}
                        className="rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                      >
                        Collect & Attach Source
                      </button>
                    </div>
                  </form>
                )}

                {/* Linked & Available References */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-800">
                    Central Reference Library Links ({cmsState.references.length} total sources)
                  </div>
                  {cmsState.references.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500 border border-slate-200 rounded-lg">
                      No scholarly or primary sources collected yet. Use the form above to register verified UNESCO, ICOM, academic, or archival sources.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                      {cmsState.references.map((ref) => {
                        const attached = selectedRecord.referenceIds.includes(ref.id);
                        return (
                          <div key={ref.id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                            <div className="min-w-0 flex-1">
                              <div className="font-semibold text-slate-900">{ref.publicationTitle}</div>
                              <div className="text-slate-500 mt-0.5">
                                <span className="font-mono">{ref.id}</span>
                                <span className="mx-1.5">·</span>
                                <span>{ref.authorOrOrganization} ({ref.publicationYear || 'n.d.'})</span>
                                <span className="mx-1.5">·</span>
                                <span>{ref.verificationStatus}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {canVerifyRefs && ref.verificationStatus !== 'verified' && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      await artopediaCmsApi.verifyReference(ref.id, 'verified');
                                      await onMutated(`Verified source reference ${ref.id}.`);
                                    } catch (err: any) {
                                      onError(err?.message);
                                    }
                                  }}
                                  className="rounded border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 cursor-pointer"
                                >
                                  Verify Source
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={async () => {
                                  const nextRefs = attached
                                    ? selectedRecord.referenceIds.filter((id) => id !== ref.id)
                                    : [...selectedRecord.referenceIds, ref.id];
                                  await artopediaCmsApi.saveResearchDossier(selectedRecord.id, {
                                    dossier: { ...dossierDraft, supportingReferenceIds: nextRefs },
                                  });
                                  await onMutated(
                                    attached
                                      ? `Unlinked ${ref.id} from ${selectedRecord.id}.`
                                      : `Linked ${ref.id} to ${selectedRecord.id}.`
                                  );
                                }}
                                className={`rounded px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                                  attached
                                    ? 'bg-[#0B1E38] text-white'
                                    : 'border border-slate-300 bg-white text-slate-800'
                                }`}
                              >
                                {attached ? 'Linked to Record' : 'Link Source'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: VERIFICATION & QUALITY ASSESSMENT (7 WEIGHTED RUBRICS) */}
            {workspaceTab === 'verification' && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-[#0B1E38]" />
                      <span>Research Verification Framework & Quality Scoring (Target ≥ 85/100)</span>
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Quality scores assist editorial review and never replace human academic/cultural validation. Any critical failure blocks publication.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-xs text-slate-500">Weighted Score</div>
                      <div
                        className={`text-xl font-bold font-mono tabular-nums ${
                          hasCriticalFailure
                            ? 'text-red-700'
                            : liveWeightedScore >= 85
                            ? 'text-emerald-700'
                            : 'text-slate-900'
                        }`}
                      >
                        {liveWeightedScore}/100
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleSaveVerificationAndScore()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save Verification & Score</span>
                    </button>
                  </div>
                </div>

                {/* 4 Verification Domains */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    {
                      domain: 'source' as const,
                      title: '1. Source Verification',
                      fields: [
                        ['sourcesCollected', 'Sources collected'],
                        ['primarySourcesIdentified', 'Primary sources identified'],
                        ['academicSourcesChecked', 'Academic sources checked'],
                        ['referencesVerified', 'References verified'],
                      ] as const,
                    },
                    {
                      domain: 'historical' as const,
                      title: '2. Historical Verification',
                      fields: [
                        ['originClaimsVerified', 'Origin claims verified'],
                        ['datesChecked', 'Dates checked'],
                        ['attributionsReviewed', 'Historical attributions reviewed'],
                        ['conflictingInterpretationsDocumented', 'Conflicting interpretations documented'],
                      ] as const,
                    },
                    {
                      domain: 'cultural' as const,
                      title: '3. Cultural Verification',
                      fields: [
                        ['communityTerminologyChecked', 'Community terminology checked'],
                        ['culturalContextReviewed', 'Cultural context reviewed'],
                        ['sensitiveKnowledgeIdentified', 'Sensitive knowledge identified'],
                        ['communityValidationCompleted', 'Community validation completed'],
                      ] as const,
                    },
                    {
                      domain: 'editorial' as const,
                      title: '4. Editorial Verification',
                      fields: [
                        ['articleStructureChecked', 'Article structure checked'],
                        ['technicalAccuracyReviewed', 'Technical accuracy reviewed'],
                        ['citationsCompleted', 'Citations completed'],
                        ['languageReviewed', 'Language reviewed'],
                      ] as const,
                    },
                  ].map((group) => (
                    <div key={group.domain} className="rounded-lg border border-slate-200 p-4 space-y-2.5">
                      <div className="text-xs font-bold text-slate-900">{group.title}</div>
                      {group.fields.map(([key, label]) => {
                        const checked = (verificationDraft[group.domain] as Record<string, boolean>)[key];
                        return (
                          <label key={key} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setVerificationDraft({
                                  ...verificationDraft,
                                  [group.domain]: {
                                    ...verificationDraft[group.domain],
                                    [key]: e.target.checked,
                                  },
                                })
                              }
                            />
                            <span>{label}</span>
                          </label>
                        );
                      })}
                    </div>
                  ))}
                </div>

                {/* 7-Dimension Weighted Quality Scoring */}
                <div className="border-t border-slate-200 pt-4 space-y-3">
                  <div className="text-xs font-bold text-slate-900">7-Dimension Weighted Quality Rubric</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {(
                      [
                        ['historicalAccuracy', 'Historical accuracy (20%)'],
                        ['academicSourceQuality', 'Academic source quality (20%)'],
                        ['technicalCompleteness', 'Technical completeness (15%)'],
                        ['geographicCulturalCoverage', 'Geographic & cultural (15%)'],
                        ['culturalSensitivity', 'Cultural sensitivity (10%)'],
                        ['classificationAccuracy', 'Classification accuracy (10%)'],
                        ['editorialQuality', 'Editorial quality (10%)'],
                      ] as const
                    ).map(([field, label]) => (
                      <div key={field}>
                        <label className="block text-xs font-medium text-slate-700 mb-1">{label}</label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={qaDraft[field]}
                          onChange={(e) => {
                            const updated = {
                              ...qaDraft,
                              [field]: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                            };
                            updated.weightedScore = computeResearchQualityScore(updated);
                            setQaDraft(updated);
                          }}
                          className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs font-mono tabular-nums"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Critical Failure Gates */}
                  <div className="rounded-lg border border-red-200 bg-red-50/60 p-3.5 space-y-2">
                    <div className="text-xs font-bold text-red-900">
                      Critical Failure Gates (Blocks Publication Regardless of Score)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-red-900">
                      {(
                        [
                          ['sourceIntegrityFailure', 'Critical failure in source integrity / unverified citations'],
                          ['historicalAccuracyFailure', 'Critical failure in historical accuracy / unverified dates'],
                          ['attributionFailure', 'Critical failure in attribution / unverified practitioner claims'],
                          ['culturalPermissionFailure', 'Critical failure in cultural permissions / sacred knowledge'],
                        ] as const
                      ).map(([fKey, fLabel]) => (
                        <label key={fKey} className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={qaDraft.criticalFailures[fKey]}
                            onChange={(e) =>
                              setQaDraft({
                                ...qaDraft,
                                criticalFailures: {
                                  ...qaDraft.criticalFailures,
                                  [fKey]: e.target.checked,
                                },
                              })
                            }
                          />
                          <span>{fLabel}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Research Status Transition */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        12-Stage Research Status
                      </label>
                      <select
                        value={statusDraft}
                        onChange={(e) => setStatusDraft(e.target.value as CmsResearchStatus)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
                      >
                        {CMS_RESEARCH_STATUS_META.map((st) => (
                          <option
                            key={st.status}
                            value={st.status}
                            disabled={st.status === 'published' && (!canPublish || hasCriticalFailure || liveWeightedScore < 85)}
                          >
                            {String(st.order).padStart(2, '0')}. {st.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Reviewer Assessment Notes
                      </label>
                      <input
                        type="text"
                        value={qaDraft.reviewerNotes}
                        onChange={(e) => setQaDraft({ ...qaDraft, reviewerNotes: e.target.value })}
                        placeholder="Record human academic/cultural verification summary…"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
