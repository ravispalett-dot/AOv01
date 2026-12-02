import React, { useMemo, useState } from 'react';
import { ARTOPEDIA_COUNTRIES } from '../../../data/artopediaCountries';
import {
  CMS_ARTICLE_TYPE_LABELS,
  CMS_ASSIGNMENT_STATUS_LABELS,
  CMS_CONTRIBUTOR_CATEGORY_LABELS,
  CMS_REFERENCE_TYPE_LABELS,
  CMS_ROLE_META,
  CMS_SOURCE_CATEGORY_LABELS,
  CMS_SOURCE_RELIABILITY_LABELS,
  CMS_WORKFLOW_STAGES,
  roleHasPermission,
  type CmsArticleRecord,
  type CmsArticleType,
  type CmsAssignmentStatus,
  type CmsBootstrapPayload,
  type CmsContributorCategory,
  type CmsReferenceSourceType,
  type CmsResearchAssignment,
  type CmsSourceCategory,
  type CmsSourceReliability,
  type CmsWorkflowStage,
} from '../../../types/artopediaCmsTypes';
import { artopediaCmsApi } from '../../../services/artopediaCmsApi';
import { formatAdminDateTime } from '../adminTypes';
import type { UnifiedDisciplineRecord, UnifiedVolumeRecord } from './cmsMergeHelpers';
import { Check, MessageSquare, Plus, Trash2 } from 'lucide-react';

interface Props {
  mode: 'references' | 'assignments' | 'reviews';
  cmsState: CmsBootstrapPayload;
  volumes: UnifiedVolumeRecord[];
  disciplines: UnifiedDisciplineRecord[];
  onMutated: (message: string) => Promise<void>;
  onError: (message: string) => void;
}

export const CmsEditorialAndResearch: React.FC<Props> = ({
  mode,
  cmsState,
  volumes,
  disciplines,
  onMutated,
  onError,
}) => {
  const actor = cmsState.currentUser;
  const canManageRefs = roleHasPermission(actor.role, 'manage_references');
  const canVerifyRefs = roleHasPermission(actor.role, 'verify_references');
  const canManageAssignments = roleHasPermission(actor.role, 'manage_assignments');
  const canReviewAcademic = roleHasPermission(actor.role, 'review_academic');
  const canReviewCultural = roleHasPermission(actor.role, 'review_cultural');
  const canReviewEditorial = roleHasPermission(actor.role, 'review_editorial');
  const canPublish = roleHasPermission(actor.role, 'publish_articles') && actor.canPublish;

  const [busy, setBusy] = useState(false);

  // Reference Library form
  const [showRefForm, setShowRefForm] = useState(false);
  const [refForm, setRefForm] = useState({
    authorOrOrganization: '',
    publicationTitle: '',
    sourceType: 'book' as CmsReferenceSourceType,
    sourceCategory: 'academic_source' as CmsSourceCategory,
    reliabilityAssessment: 'peer_reviewed_scholarly' as CmsSourceReliability,
    linkedResearchRecordId: '',
    publisherOrJournal: '',
    publicationYear: '',
    identifier: '',
    url: '',
    accessDate: new Date().toISOString().slice(0, 10),
  });

  // Research Assignment form
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [assignForm, setAssignForm] = useState({
    title: '',
    scopeDescription: '',
    volumeId: volumes[0]?.id || '',
    disciplineId: '',
    countryId: '',
    regionScope: '',
    researchRecordId: '',
    articleTypeTarget: 'major-discipline' as CmsArticleType,
    priority: 'medium' as 'high' | 'medium' | 'low',
    assignedResearcherId: cmsState.contributors[0]?.id || '',
    assignedReviewerId: '',
    isOpenOpportunity: false,
    eligibleCategories: [] as CmsContributorCategory[],
    invitedContributorIds: [] as string[],
    deliverablesText: '',
    guidelines: '',
    targetDate: '',
  });

  // Editorial Review active article
  const [reviewArticleId, setReviewArticleId] = useState<string>('');
  const [commentText, setCommentText] = useState('');
  const [commentCategory, setCommentCategory] = useState<
    'academic' | 'cultural' | 'editorial' | 'correction_request' | 'sensitive_knowledge_flag'
  >(
    actor.role === 'cultural_consultant'
      ? 'cultural'
      : actor.role === 'academic_reviewer'
      ? 'academic'
      : 'editorial'
  );
  const [transitionNote, setTransitionNote] = useState('');

  const selectedReviewArticle = useMemo(
    () => cmsState.articles.find((a) => a.id === reviewArticleId) || cmsState.articles[0] || null,
    [cmsState.articles, reviewArticleId]
  );

  // =========================================================================
  // MODULE 7: CENTRAL REFERENCE LIBRARY
  // =========================================================================
  const handleCreateReference = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBusy(true);
      const res = await artopediaCmsApi.saveReference({
        authorOrOrganization: refForm.authorOrOrganization,
        publicationTitle: refForm.publicationTitle,
        sourceType: refForm.sourceType,
        sourceCategory: refForm.sourceCategory,
        reliabilityAssessment: refForm.reliabilityAssessment,
        researchRecordIds: refForm.linkedResearchRecordId ? [refForm.linkedResearchRecordId] : [],
        publisherOrJournal: refForm.publisherOrJournal,
        publicationYear: refForm.publicationYear,
        identifier: refForm.identifier,
        url: refForm.url,
        accessDate: refForm.accessDate,
      });
      setShowRefForm(false);
      setRefForm({
        authorOrOrganization: '',
        publicationTitle: '',
        sourceType: 'book',
        sourceCategory: 'academic_source',
        reliabilityAssessment: 'peer_reviewed_scholarly',
        linkedResearchRecordId: '',
        publisherOrJournal: '',
        publicationYear: '',
        identifier: '',
        url: '',
        accessDate: new Date().toISOString().slice(0, 10),
      });
      await onMutated(`Added verified-format reference ${res.reference.id} to central library.`);
    } catch (err: any) {
      onError(err?.message || 'Failed to save reference.');
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'references') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Research Reference Library</h2>
            <p className="text-sm text-slate-600 mt-1">
              Central reusable bibliography across all 11 scholarly source types. Duplicate ISBN/DOI/titles are blocked; unreferenced items only can be deleted.
            </p>
          </div>
          {canManageRefs && (
            <button
              type="button"
              onClick={() => setShowRefForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Source Reference</span>
            </button>
          )}
        </div>

        {showRefForm && (
          <form onSubmit={handleCreateReference} className="rounded-xl border border-slate-300 bg-white p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Register Real Scholarly Reference</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Author or Organisation *</label>
                <input
                  type="text"
                  required
                  value={refForm.authorOrOrganization}
                  onChange={(e) => setRefForm({ ...refForm, authorOrOrganization: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Publication Title *</label>
                <input
                  type="text"
                  required
                  value={refForm.publicationTitle}
                  onChange={(e) => setRefForm({ ...refForm, publicationTitle: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Source Type *</label>
                <select
                  value={refForm.sourceType}
                  onChange={(e) =>
                    setRefForm({ ...refForm, sourceType: e.target.value as CmsReferenceSourceType })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {(Object.keys(CMS_REFERENCE_TYPE_LABELS) as CmsReferenceSourceType[]).map((k) => (
                    <option key={k} value={k}>
                      {CMS_REFERENCE_TYPE_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Publisher / Journal</label>
                <input
                  type="text"
                  value={refForm.publisherOrJournal}
                  onChange={(e) => setRefForm({ ...refForm, publisherOrJournal: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Publication Year</label>
                <input
                  type="text"
                  value={refForm.publicationYear}
                  onChange={(e) => setRefForm({ ...refForm, publicationYear: e.target.value })}
                  placeholder="e.g. 2019"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ISBN / DOI / Archival ID</label>
                <input
                  type="text"
                  value={refForm.identifier}
                  onChange={(e) => setRefForm({ ...refForm, identifier: e.target.value })}
                  placeholder="Real ISBN, DOI, or catalogue code"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Source Category (4-Tier Standard)</label>
                <select
                  value={refForm.sourceCategory}
                  onChange={(e) => setRefForm({ ...refForm, sourceCategory: e.target.value as CmsSourceCategory })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {(Object.keys(CMS_SOURCE_CATEGORY_LABELS) as CmsSourceCategory[]).map((k) => (
                    <option key={k} value={k}>
                      {CMS_SOURCE_CATEGORY_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Reliability Assessment</label>
                <select
                  value={refForm.reliabilityAssessment}
                  onChange={(e) =>
                    setRefForm({ ...refForm, reliabilityAssessment: e.target.value as CmsSourceReliability })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {(Object.keys(CMS_SOURCE_RELIABILITY_LABELS) as CmsSourceReliability[]).map((k) => (
                    <option key={k} value={k}>
                      {CMS_SOURCE_RELIABILITY_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Link Research Record (Optional)</label>
                <select
                  value={refForm.linkedResearchRecordId}
                  onChange={(e) => setRefForm({ ...refForm, linkedResearchRecordId: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">General Library Reference</option>
                  {(cmsState.researchRecords || []).map((rec) => (
                    <option key={rec.id} value={rec.id}>
                      {rec.id} — {rec.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Source URL (https://)</label>
                <input
                  type="url"
                  value={refForm.url}
                  onChange={(e) => setRefForm({ ...refForm, url: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Access Date</label>
                <input
                  type="date"
                  value={refForm.accessDate}
                  onChange={(e) => setRefForm({ ...refForm, accessDate: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRefForm(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-[#0B1E38] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Save to Reference Library
              </button>
            </div>
          </form>
        )}

        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          {cmsState.references.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No scholarly references added yet. Register verified primary or secondary sources to reuse across articles.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-4">Reference ID</th>
                    <th className="py-2.5 px-4">Citation Details</th>
                    <th className="py-2.5 px-4">Type & Identifier</th>
                    <th className="py-2.5 px-4 text-right">Articles</th>
                    <th className="py-2.5 px-4">Verification</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {cmsState.references.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">{r.id}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 text-sm">{r.publicationTitle}</div>
                        <div className="text-slate-600 mt-0.5">
                          {r.authorOrOrganization} ({r.publicationYear || 'n.d.'})
                          {r.publisherOrJournal ? ` · ${r.publisherOrJournal}` : ''}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-slate-800">{CMS_REFERENCE_TYPE_LABELS[r.sourceType]}</div>
                        {r.sourceCategory && (
                          <div className="text-slate-500 mt-0.5">
                            {CMS_SOURCE_CATEGORY_LABELS[r.sourceCategory]}
                          </div>
                        )}
                        {r.identifier && <div className="font-mono text-slate-500 mt-0.5">{r.identifier}</div>}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                        <div>{r.articleIds.length} art</div>
                        {(r.researchRecordIds?.length || 0) > 0 && (
                          <div className="text-slate-500">{r.researchRecordIds?.length} rec</div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-semibold whitespace-nowrap">
                        <span
                          className={
                            r.verificationStatus === 'verified'
                              ? 'text-emerald-700'
                              : r.verificationStatus === 'flagged'
                              ? 'text-red-700'
                              : 'text-amber-700'
                          }
                        >
                          {r.verificationStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {canVerifyRefs && r.verificationStatus !== 'verified' && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await artopediaCmsApi.verifyReference(r.id, 'verified');
                                  await onMutated(`Verified citation ${r.id}.`);
                                } catch (e: any) {
                                  onError(e?.message);
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded border border-emerald-300 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800 cursor-pointer"
                            >
                              <Check className="h-3 w-3" />
                              <span>Verify</span>
                            </button>
                          )}
                          {canManageRefs && r.articleIds.length === 0 && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await artopediaCmsApi.deleteReference(r.id);
                                  await onMutated(`Deleted unreferenced item ${r.id}.`);
                                } catch (e: any) {
                                  onError(e?.message);
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-red-700 cursor-pointer"
                              aria-label="Delete reference"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // MODULE 8: RESEARCH ASSIGNMENTS
  // =========================================================================
  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBusy(true);
      await artopediaCmsApi.saveAssignment({
        title: assignForm.title,
        scopeDescription: assignForm.scopeDescription,
        volumeId: assignForm.volumeId || undefined,
        disciplineId: assignForm.disciplineId || undefined,
        countryId: assignForm.countryId || undefined,
        regionScope: assignForm.regionScope.trim() || undefined,
        researchRecordId: assignForm.researchRecordId || undefined,
        articleTypeTarget: assignForm.articleTypeTarget,
        priority: assignForm.priority,
        assignedResearcherId: assignForm.isOpenOpportunity ? '' : assignForm.assignedResearcherId,
        assignedReviewerId: assignForm.assignedReviewerId || undefined,
        isOpenOpportunity: assignForm.isOpenOpportunity,
        eligibleCategories: assignForm.eligibleCategories,
        invitedContributorIds: assignForm.invitedContributorIds,
        status: assignForm.isOpenOpportunity
          ? 'available'
          : assignForm.invitedContributorIds.length > 0
          ? 'invited'
          : 'planned',
        deliverables: assignForm.deliverablesText.split('\n').map((s) => s.trim()).filter(Boolean),
        guidelines: assignForm.guidelines,
        targetDate: assignForm.targetDate,
      });
      setShowAssignForm(false);
      setAssignForm({
        title: '',
        scopeDescription: '',
        volumeId: volumes[0]?.id || '',
        disciplineId: '',
        countryId: '',
        regionScope: '',
        researchRecordId: '',
        articleTypeTarget: 'major-discipline',
        priority: 'medium',
        assignedResearcherId: cmsState.contributors[0]?.id || '',
        assignedReviewerId: '',
        isOpenOpportunity: false,
        eligibleCategories: [],
        invitedContributorIds: [],
        deliverablesText: '',
        guidelines: '',
        targetDate: '',
      });
      await onMutated(
        assignForm.isOpenOpportunity
          ? 'Published Open Research Opportunity to Contributor Dashboard.'
          : 'Created research assignment.'
      );
    } catch (err: any) {
      onError(err?.message || 'Failed to save assignment.');
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'assignments') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Research Assignments & Projects</h2>
            <p className="text-sm text-slate-600 mt-1">
              Commission and monitor country, volume, and discipline research deliverables linked directly to Artopedia records.
            </p>
          </div>
          {canManageAssignments && (
            <button
              type="button"
              onClick={() => setShowAssignForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Assignment</span>
            </button>
          )}
        </div>

        {showAssignForm && (
          <form onSubmit={handleCreateAssignment} className="rounded-xl border border-slate-300 bg-white p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Commission New Research Project</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Assignment Title *</label>
                <input
                  type="text"
                  required
                  value={assignForm.title}
                  onChange={(e) => setAssignForm({ ...assignForm, title: e.target.value })}
                  placeholder="e.g. Document Traditional Painting Forms of India"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Completion Date *</label>
                <input
                  type="date"
                  required
                  value={assignForm.targetDate}
                  onChange={(e) => setAssignForm({ ...assignForm, targetDate: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Research Record ID</label>
                <select
                  value={assignForm.researchRecordId}
                  onChange={(e) => {
                    const rec = (cmsState.researchRecords || []).find((r) => r.id === e.target.value);
                    setAssignForm({
                      ...assignForm,
                      researchRecordId: e.target.value,
                      volumeId: rec?.primaryVolumeId || assignForm.volumeId,
                      title: assignForm.title || (rec ? `Research Dossier & Article: ${rec.title}` : ''),
                    });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">Standalone Project</option>
                  {(cmsState.researchRecords || []).map((rec) => (
                    <option key={rec.id} value={rec.id}>
                      {rec.id} — {rec.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Article Type</label>
                <select
                  value={assignForm.articleTypeTarget}
                  onChange={(e) => setAssignForm({ ...assignForm, articleTypeTarget: e.target.value as CmsArticleType })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {(Object.keys(CMS_ARTICLE_TYPE_LABELS) as CmsArticleType[]).map((t) => (
                    <option key={t} value={t}>
                      {CMS_ARTICLE_TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
                <select
                  value={assignForm.priority}
                  onChange={(e) =>
                    setAssignForm({ ...assignForm, priority: e.target.value as 'high' | 'medium' | 'low' })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="high">High Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="low">Low Priority</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Reviewer</label>
                <select
                  value={assignForm.assignedReviewerId}
                  onChange={(e) => setAssignForm({ ...assignForm, assignedReviewerId: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">Unassigned</option>
                  {cmsState.contributors.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({CMS_ROLE_META[c.role].shortLabel})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assigned Researcher {assignForm.isOpenOpportunity ? '(Open Claim)' : '*'}
                </label>
                <select
                  required={!assignForm.isOpenOpportunity && assignForm.invitedContributorIds.length === 0}
                  disabled={assignForm.isOpenOpportunity}
                  value={assignForm.assignedResearcherId}
                  onChange={(e) => setAssignForm({ ...assignForm, assignedResearcherId: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs disabled:opacity-50"
                >
                  <option value="">Select researcher / contributor…</option>
                  {cmsState.contributors.map((c) => (
                    <option key={c.id} value={c.id}>
                      [CMS] {c.name} ({CMS_ROLE_META[c.role].shortLabel})
                    </option>
                  ))}
                  {(cmsState.contributorProfiles || []).map((p) => (
                    <option key={p.id} value={p.id}>
                      [Contributor] {p.fullName} ({p.country || 'Global'})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Volume Scope</label>
                <select
                  value={assignForm.volumeId}
                  onChange={(e) => setAssignForm({ ...assignForm, volumeId: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">Cross-Volume</option>
                  {volumes.map((v) => (
                    <option key={v.id} value={v.id}>
                      Vol. {v.romanNumeral} — {v.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Discipline Scope</label>
                <select
                  value={assignForm.disciplineId}
                  onChange={(e) => setAssignForm({ ...assignForm, disciplineId: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">General Volume Scope</option>
                  {disciplines
                    .filter((d) => d.status === 'active')
                    .slice(0, 120)
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        [{d.level}] {d.title}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Country Scope</label>
                <select
                  value={assignForm.countryId}
                  onChange={(e) => setAssignForm({ ...assignForm, countryId: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">Global / Multi-Country</option>
                  {ARTOPEDIA_COUNTRIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.commonName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Region Scope</label>
                <input
                  type="text"
                  value={assignForm.regionScope}
                  onChange={(e) => setAssignForm({ ...assignForm, regionScope: e.target.value })}
                  placeholder="e.g. South Asia, East Africa"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-3">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={assignForm.isOpenOpportunity}
                  onChange={(e) =>
                    setAssignForm({ ...assignForm, isOpenOpportunity: e.target.checked })
                  }
                />
                <span>
                  Publish as Open Research Opportunity (allows qualified contributors to apply/claim via Contributor Dashboard)
                </span>
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Eligible Contributor Categories (optional filter)
                  </label>
                  <select
                    multiple
                    size={4}
                    value={assignForm.eligibleCategories}
                    onChange={(e) => {
                      const vals = Array.from(e.target.selectedOptions).map(
                        (o) => o.value as CmsContributorCategory
                      );
                      setAssignForm({ ...assignForm, eligibleCategories: vals });
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                  >
                    {(Object.keys(CMS_CONTRIBUTOR_CATEGORY_LABELS) as CmsContributorCategory[]).map(
                      (cat) => (
                        <option key={cat} value={cat}>
                          {CMS_CONTRIBUTOR_CATEGORY_LABELS[cat]}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Direct Invitations to Global Contributors (triggers notification)
                  </label>
                  <select
                    multiple
                    size={4}
                    value={assignForm.invitedContributorIds}
                    onChange={(e) => {
                      const vals = Array.from(e.target.selectedOptions).map((o) => o.value);
                      setAssignForm({ ...assignForm, invitedContributorIds: vals });
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                  >
                    {(cmsState.contributorProfiles || []).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.fullName} ({p.country || 'International'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Expected Deliverables (one per line)</label>
                <textarea
                  rows={3}
                  value={assignForm.deliverablesText}
                  onChange={(e) => setAssignForm({ ...assignForm, deliverablesText: e.target.value })}
                  placeholder="16-section academic manuscript&#10;Minimum 8 verified primary references"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Research Guidelines & Scope Notes</label>
                <textarea
                  rows={3}
                  value={assignForm.guidelines}
                  onChange={(e) => setAssignForm({ ...assignForm, guidelines: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAssignForm(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-[#0B1E38] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Assign Research Project
              </button>
            </div>
          </form>
        )}

        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          {cmsState.assignments.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No research assignments commissioned yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {cmsState.assignments.map((a) => {
                const researcher =
                  cmsState.contributors.find((c) => c.id === a.assignedResearcherId)?.name ||
                  (cmsState.contributorProfiles || []).find((p) => p.id === a.assignedResearcherId)
                    ?.fullName ||
                  a.assignedResearcherId ||
                  'Unclaimed';
                const vol = volumes.find((v) => v.id === a.volumeId);
                const country = ARTOPEDIA_COUNTRIES.find((c) => c.id === a.countryId);
                return (
                  <div key={a.id} className="p-5 flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{a.title}</span>
                        {a.isOpenOpportunity && (
                          <span className="text-xs font-semibold text-[#0E7490]">
                            [Open Opportunity]
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        <span className="font-mono">{a.id}</span>
                        {a.researchRecordId && (
                          <>
                            <span className="mx-1.5">·</span>
                            <span className="font-mono text-slate-700">{a.researchRecordId}</span>
                          </>
                        )}
                        {a.priority && (
                          <>
                            <span className="mx-1.5">·</span>
                            <span className="font-semibold text-slate-700">Priority: {a.priority}</span>
                          </>
                        )}
                        <span className="mx-1.5">·</span>
                        <span>Researcher: {researcher}</span>
                        {a.assignedReviewerId && (
                          <>
                            <span className="mx-1.5">·</span>
                            <span>
                              Reviewer:{' '}
                              {cmsState.contributors.find((c) => c.id === a.assignedReviewerId)?.name ||
                                a.assignedReviewerId}
                            </span>
                          </>
                        )}
                        {vol && (
                          <>
                            <span className="mx-1.5">·</span>
                            <span>Vol. {vol.romanNumeral}</span>
                          </>
                        )}
                        {country && (
                          <>
                            <span className="mx-1.5">·</span>
                            <span>{country.commonName}</span>
                          </>
                        )}
                        {a.regionScope && (
                          <>
                            <span className="mx-1.5">·</span>
                            <span>{a.regionScope}</span>
                          </>
                        )}
                        <span className="mx-1.5">·</span>
                        <span>Target: {a.targetDate}</span>
                      </div>
                      {a.deliverables.length > 0 && (
                        <div className="text-xs text-slate-700 pt-1">
                          Deliverables: {a.deliverables.join(' · ')}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={a.status}
                        onChange={async (e) => {
                          try {
                            await artopediaCmsApi.updateAssignmentProgress(a.id, {
                              status: e.target.value as CmsAssignmentStatus,
                            });
                            await onMutated(`Updated assignment ${a.id} status.`);
                          } catch (err: any) {
                            onError(err?.message);
                          }
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                      >
                        {(Object.keys(CMS_ASSIGNMENT_STATUS_LABELS) as CmsAssignmentStatus[]).map(
                          (st) => (
                            <option key={st} value={st}>
                              {CMS_ASSIGNMENT_STATUS_LABELS[st]}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // MODULE 9: EDITORIAL WORKFLOW & PEER REVIEW QUEUE
  // =========================================================================
  const handleAddReviewComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReviewArticle || !commentText.trim()) return;
    try {
      setBusy(true);
      await artopediaCmsApi.addArticleComment(selectedReviewArticle.id, {
        message: commentText.trim(),
        category: commentCategory,
      });
      setCommentText('');
      await onMutated('Recorded editorial review comment.');
    } catch (err: any) {
      onError(err?.message || 'Failed to add review comment.');
    } finally {
      setBusy(false);
    }
  };

  const handleStageAction = async (targetStage: CmsWorkflowStage) => {
    if (!selectedReviewArticle) return;
    try {
      setBusy(true);
      await artopediaCmsApi.transitionArticle(selectedReviewArticle.id, {
        targetStage,
        note: transitionNote.trim() || undefined,
      });
      setTransitionNote('');
      await onMutated(`Article "${selectedReviewArticle.title}" moved to ${targetStage.replace('_', ' ')}.`);
    } catch (err: any) {
      onError(err?.message || 'Transition blocked by backend editorial policy.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900">Editorial Workflow & Peer Review</h2>
        <p className="text-sm text-slate-600 mt-1">
          Enforced lifecycle: Research Planned → Research in Progress → Draft Completed → Academic Review → Cultural Review → Editorial Review → Approved → Published → Periodic Review → Revised / Archived.
        </p>
      </div>

      {cmsState.articles.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No articles in the editorial pipeline yet. Create an article in Article Management to initiate review workflows.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Article Queue List */}
          <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-800">
              Editorial Pipeline ({cmsState.articles.length})
            </div>
            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
              {cmsState.articles.map((art) => {
                const isSelected = selectedReviewArticle?.id === art.id;
                const st = CMS_WORKFLOW_STAGES.find((s) => s.stage === art.workflowStage);
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => setReviewArticleId(art.id)}
                    className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                      isSelected ? 'bg-slate-100' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900 truncate">{art.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      <span>{st?.shortLabel || art.workflowStage}</span>
                      <span className="mx-1.5">·</span>
                      <span>v{art.versionNumber}</span>
                      {art.requiresCulturalReview && (
                        <>
                          <span className="mx-1.5">·</span>
                          <span className="text-amber-700 font-medium">Cultural Review Required</span>
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Article Review Workspace */}
          {selectedReviewArticle && (
            <div className="lg:col-span-8 space-y-5">
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{selectedReviewArticle.title}</h3>
                    <div className="text-xs text-slate-500 mt-0.5">
                      <span className="font-mono">{selectedReviewArticle.id}</span>
                      <span className="mx-1.5">·</span>
                      <span>Current Stage: {CMS_WORKFLOW_STAGES.find((s) => s.stage === selectedReviewArticle.workflowStage)?.label}</span>
                      <span className="mx-1.5">·</span>
                      <span>{selectedReviewArticle.approvals.length} recorded approvals</span>
                    </div>
                  </div>
                </div>

                {selectedReviewArticle.culturalSensitivityFlag && (
                  <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                    <strong>Cultural Sensitivity Flag:</strong> {selectedReviewArticle.culturalSensitivityFlag}
                  </div>
                )}

                {/* Stage Transition Controls */}
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-slate-700">
                    Decision Rationale / Approval Note
                  </label>
                  <input
                    type="text"
                    value={transitionNote}
                    onChange={(e) => setTransitionNote(e.target.value)}
                    placeholder="Record rationale for approval, revision request, or publication…"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <div className="flex flex-wrap gap-2">
                    {(canReviewAcademic || canReviewEditorial) && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStageAction('academic_review')}
                        className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
                      >
                        Academic Review
                      </button>
                    )}
                    {(canReviewCultural || canReviewEditorial) && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStageAction('cultural_review')}
                        className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
                      >
                        Cultural Review
                      </button>
                    )}
                    {(canReviewAcademic || canReviewCultural || canReviewEditorial) && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStageAction('editorial_review')}
                        className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
                      >
                        Recommend for Editorial Review
                      </button>
                    )}
                    {(canReviewAcademic || canReviewCultural || canReviewEditorial) && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStageAction('requires_revision')}
                        className="rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900 cursor-pointer"
                      >
                        Request Revision
                      </button>
                    )}
                    {canReviewEditorial && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStageAction('approved')}
                        className="rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        Approve Draft
                      </button>
                    )}
                    {canPublish && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStageAction('published')}
                        className="rounded-lg bg-emerald-700 hover:bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        Publish to Artopedia
                      </button>
                    )}
                  </div>
                </div>

                {/* Approval Audit Trail */}
                {selectedReviewArticle.approvals.length > 0 && (
                  <div className="border-t border-slate-200 pt-4 space-y-2">
                    <h4 className="text-xs font-bold text-slate-800">Recorded Approval History</h4>
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                      {selectedReviewArticle.approvals.map((apr) => (
                        <div key={apr.id} className="px-3.5 py-2.5 text-xs">
                          <span className="font-semibold text-slate-900">{apr.actorName}</span>
                          <span className="mx-1.5 text-slate-400">·</span>
                          <span className="text-slate-600">{apr.stage.replace('_', ' ')}</span>
                          <span className="mx-1.5 text-slate-400">·</span>
                          <span className="font-semibold text-slate-800">{apr.decision}</span>
                          <span className="mx-1.5 text-slate-400">·</span>
                          <span className="text-slate-500">{formatAdminDateTime(apr.timestamp)}</span>
                          <div className="text-slate-600 mt-0.5">{apr.notes}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Reviewer Comments & Cultural Flags */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-slate-500" />
                  <span>Review Comments, Corrections & Cultural Flags ({selectedReviewArticle.comments.length})</span>
                </h4>
                <form onSubmit={handleAddReviewComment} className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={commentCategory}
                      onChange={(e) => setCommentCategory(e.target.value as any)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium"
                    >
                      <option value="academic">Academic Accuracy Comment</option>
                      <option value="cultural">Cultural Review Note</option>
                      <option value="editorial">Editorial Note</option>
                      <option value="correction_request">Correction Request</option>
                      <option value="sensitive_knowledge_flag">Flag Sensitive / Restricted Knowledge</option>
                    </select>
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add citation verification notes, terminology corrections, or cultural representation guidance…"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busy}
                      className="rounded-lg bg-[#0B1E38] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      Post Review Note
                    </button>
                  </div>
                </form>

                {selectedReviewArticle.comments.length > 0 && (
                  <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
                    {selectedReviewArticle.comments.map((c) => (
                      <div key={c.id} className="py-3 text-xs space-y-1">
                        <div className="flex items-center justify-between text-slate-500">
                          <span>
                            <strong className="text-slate-900">{c.authorName}</strong> ·{' '}
                            {CMS_ROLE_META[c.authorRole]?.shortLabel} · {c.category.replace(/_/g, ' ')}
                          </span>
                          <span>{formatAdminDateTime(c.createdAt)}</span>
                        </div>
                        <p className="text-slate-800 leading-relaxed">{c.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
