import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ARTOPEDIA_COUNTRIES } from '../../../data/artopediaCountries';
import {
  CMS_16_SECTION_TEMPLATES,
  CMS_ARTICLE_TYPE_LABELS,
  CMS_COMMUNITY_ACCESS_LABELS,
  CMS_WORKFLOW_STAGES,
  roleHasPermission,
  type CmsArticleCollaborator,
  type CmsArticleRecord,
  type CmsArticleSection,
  type CmsArticleType,
  type CmsBootstrapPayload,
  type CmsSeoIndexingStatus,
} from '../../../types/artopediaCmsTypes';
import {
  buildAbsoluteUrl,
  buildArtopediaJsonLd,
  buildCmsArticleSeo,
  resolveArticleSeoPageType,
} from '../../../data/artopediaSeoEngine';
import { artopediaCmsApi } from '../../../services/artopediaCmsApi';
import { formatAdminDateTime } from '../adminTypes';
import type { UnifiedDisciplineRecord, UnifiedVolumeRecord } from './cmsMergeHelpers';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Eye,
  Globe,
  History,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Search,
  Send,
  ShieldAlert,
  Table2,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';

interface Props {
  cmsState: CmsBootstrapPayload;
  volumes: UnifiedVolumeRecord[];
  disciplines: UnifiedDisciplineRecord[];
  onMutated: (message: string) => Promise<void>;
  onError: (message: string) => void;
}

function buildBlankSections(): CmsArticleSection[] {
  return CMS_16_SECTION_TEMPLATES.map((tpl, idx) => ({
    key: tpl.key,
    sectionNumber: tpl.sectionNumber,
    title: tpl.title,
    enabled: !tpl.optional || idx < 6,
    order: idx + 1,
    body: '',
    tables: [],
    mediaIds: [],
    citationIds: [],
    footnotes: [],
  }));
}

export const CmsArticleEditorModule: React.FC<Props> = ({
  cmsState,
  volumes,
  disciplines,
  onMutated,
  onError,
}) => {
  const actor = cmsState.currentUser;
  const canDraft = roleHasPermission(actor.role, 'draft_articles');
  const canPublish = roleHasPermission(actor.role, 'publish_articles') && actor.canPublish;
  const canArchive = roleHasPermission(actor.role, 'archive_articles');
  const canManageSeo = roleHasPermission(actor.role, 'manage_seo');
  const canRestore =
    roleHasPermission(actor.role, 'review_editorial') ||
    roleHasPermission(actor.role, 'publish_articles');

  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [volumeFilter, setVolumeFilter] = useState('all');

  // Active editor state
  const [selectedArticleId, setSelectedArticleId] = useState<string | 'NEW' | null>(null);
  const [editorTab, setEditorTab] = useState<
    'metadata' | 'sections' | 'collaboration' | 'seo' | 'preview' | 'versions'
  >('sections');
  const [activeSectionKey, setActiveSectionKey] = useState<string>('abstract');
  const [loadedVersionNumber, setLoadedVersionNumber] = useState<string>('');
  const [collabInvite, setCollabInvite] = useState<{
    contributorId: string;
    role: CmsArticleCollaborator['role'];
    assignedSectionKeys: string[];
  }>({
    contributorId: (cmsState.contributorProfiles || [])[0]?.id || '',
    role: 'co_author',
    assignedSectionKeys: [],
  });

  const [draft, setDraft] = useState<{
    title: string;
    subtitle: string;
    alternativeNamesText: string;
    articleType: CmsArticleType;
    volumeId: string;
    parentDisciplineId: string;
    countryIds: string[];
    culturalTraditionsText: string;
    keywordsText: string;
    requiresCulturalReview: boolean;
    sections: CmsArticleSection[];
    referenceIds: string[];
    mediaIds: string[];
    changeSummary: string;
  } | null>(null);

  const [seoForm, setSeoForm] = useState<{
    seoTitle: string;
    metaDescription: string;
    canonicalUrl: string;
    primaryKeyword: string;
    secondaryKeywordsText: string;
    authorOrResearcher: string;
    featuredImage: string;
    imageAltText: string;
    indexingStatusOverride: 'auto' | CmsSeoIndexingStatus;
  }>({
    seoTitle: '',
    metaDescription: '',
    canonicalUrl: '',
    primaryKeyword: '',
    secondaryKeywordsText: '',
    authorOrResearcher: '',
    featuredImage: '',
    imageAltText: '',
    indexingStatusOverride: 'auto',
  });

  const [autosaveStatus, setAutosaveStatus] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [compareVersionA, setCompareVersionA] = useState<string>('');
  const [compareVersionB, setCompareVersionB] = useState<string>('');
  const dirtyRef = useRef(false);

  const selectedArticle = useMemo(
    () =>
      selectedArticleId && selectedArticleId !== 'NEW'
        ? cmsState.articles.find((a) => a.id === selectedArticleId) || null
        : null,
    [cmsState.articles, selectedArticleId]
  );

  const versionMismatch = Boolean(
    selectedArticle && loadedVersionNumber && selectedArticle.versionNumber !== loadedVersionNumber
  );

  useEffect(() => {
    if (!selectedArticle) {
      setSeoForm({
        seoTitle: '',
        metaDescription: '',
        canonicalUrl: '',
        primaryKeyword: '',
        secondaryKeywordsText: '',
        authorOrResearcher: '',
        featuredImage: '',
        imageAltText: '',
        indexingStatusOverride: 'auto',
      });
      return;
    }
    const existingOv =
      cmsState.seoOverrides?.find((o) => o.entityKey === `article:${selectedArticle.id}`) ||
      selectedArticle.seoOverride;
    setSeoForm({
      seoTitle: existingOv?.seoTitle || '',
      metaDescription: existingOv?.metaDescription || '',
      canonicalUrl: existingOv?.canonicalUrl || '',
      primaryKeyword: existingOv?.primaryKeyword || '',
      secondaryKeywordsText: (existingOv?.secondaryKeywords || []).join(', '),
      authorOrResearcher: existingOv?.authorOrResearcher || '',
      featuredImage: existingOv?.featuredImage || '',
      imageAltText: existingOv?.imageAltText || '',
      indexingStatusOverride: existingOv?.indexingStatusOverride || 'auto',
    });
  }, [selectedArticle, cmsState.seoOverrides]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cmsState.articles.filter((a) => {
      if (stageFilter !== 'all' && a.workflowStage !== stageFilter) return false;
      if (volumeFilter !== 'all' && a.volumeId !== volumeFilter) return false;
      if (q) {
        const hay = `${a.id} ${a.title} ${a.keywords.join(' ')} ${a.updatedBy}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [cmsState.articles, searchQuery, stageFilter, volumeFilter]);

  const openNewArticle = () => {
    const defaultVol =
      actor.role === 'volume_editor' && actor.assignedVolumeIds[0]
        ? actor.assignedVolumeIds[0]
        : volumes[0]?.id || 'artopedia-vol-01';
    setSelectedArticleId('NEW');
    setEditorTab('metadata');
    setActiveSectionKey('abstract');
    setLoadedVersionNumber('');
    setAutosaveStatus('');
    dirtyRef.current = false;
    setDraft({
      title: '',
      subtitle: '',
      alternativeNamesText: '',
      articleType: 'individual-art-form',
      volumeId: defaultVol,
      parentDisciplineId: '',
      countryIds: [],
      culturalTraditionsText: '',
      keywordsText: '',
      requiresCulturalReview: false,
      sections: buildBlankSections(),
      referenceIds: [],
      mediaIds: [],
      changeSummary: 'Initial academic manuscript creation',
    });
  };

  const openExistingArticle = (art: CmsArticleRecord) => {
    setSelectedArticleId(art.id);
    setEditorTab('sections');
    setActiveSectionKey(art.sections[0]?.key || 'abstract');
    setLoadedVersionNumber(art.versionNumber);
    setAutosaveStatus(`Loaded v${art.versionNumber}`);
    dirtyRef.current = false;
    setDraft({
      title: art.title,
      subtitle: art.subtitle,
      alternativeNamesText: art.alternativeNames.join(', '),
      articleType: art.articleType,
      volumeId: art.volumeId,
      parentDisciplineId: art.parentDisciplineId,
      countryIds: art.countryIds,
      culturalTraditionsText: art.culturalTraditions.join(', '),
      keywordsText: art.keywords.join(', '),
      requiresCulturalReview: art.requiresCulturalReview,
      sections: JSON.parse(JSON.stringify(art.sections)),
      referenceIds: [...art.referenceIds],
      mediaIds: [...art.mediaIds],
      changeSummary: '',
    });
    if (art.versionHistory.length >= 2) {
      setCompareVersionA(art.versionHistory[0].versionNumber);
      setCompareVersionB(art.versionHistory[1].versionNumber);
    } else if (art.versionHistory.length === 1) {
      setCompareVersionA(art.versionHistory[0].versionNumber);
      setCompareVersionB(art.versionHistory[0].versionNumber);
    }
  };

  const updateDraftField = <K extends keyof NonNullable<typeof draft>>(
    key: K,
    value: NonNullable<typeof draft>[K]
  ) => {
    dirtyRef.current = true;
    setAutosaveStatus('Unsaved changes…');
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  // Debounced autosave for existing articles
  useEffect(() => {
    if (!selectedArticle || !draft || !canDraft || !dirtyRef.current) return;
    const timer = window.setTimeout(async () => {
      try {
        setAutosaveStatus('Autosaving draft…');
        await artopediaCmsApi.updateArticle(selectedArticle.id, {
          title: draft.title,
          subtitle: draft.subtitle,
          alternativeNames: draft.alternativeNamesText.split(',').map((s) => s.trim()).filter(Boolean),
          articleType: draft.articleType,
          volumeId: draft.volumeId,
          parentDisciplineId: draft.parentDisciplineId,
          countryIds: draft.countryIds,
          culturalTraditions: draft.culturalTraditionsText.split(',').map((s) => s.trim()).filter(Boolean),
          keywords: draft.keywordsText.split(',').map((s) => s.trim()).filter(Boolean),
          requiresCulturalReview: draft.requiresCulturalReview,
          sections: draft.sections,
          referenceIds: draft.referenceIds,
          mediaIds: draft.mediaIds,
          isAutosave: true,
        });
        dirtyRef.current = false;
        setAutosaveStatus(
          `Draft autosaved at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
        );
      } catch {
        setAutosaveStatus('Autosave failed — use Save Revision to retry');
      }
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [draft, selectedArticle, canDraft]);

  const handleSaveManualRevision = async () => {
    if (!draft) return;
    if (!draft.title.trim()) {
      onError('Article title is required before saving.');
      return;
    }
    try {
      setBusy(true);
      const payload = {
        title: draft.title.trim(),
        subtitle: draft.subtitle.trim(),
        alternativeNames: draft.alternativeNamesText.split(',').map((s) => s.trim()).filter(Boolean),
        articleType: draft.articleType,
        volumeId: draft.volumeId,
        parentDisciplineId: draft.parentDisciplineId,
        countryIds: draft.countryIds,
        culturalTraditions: draft.culturalTraditionsText.split(',').map((s) => s.trim()).filter(Boolean),
        keywords: draft.keywordsText.split(',').map((s) => s.trim()).filter(Boolean),
        requiresCulturalReview: draft.requiresCulturalReview,
        sections: draft.sections,
        referenceIds: draft.referenceIds,
        mediaIds: draft.mediaIds,
        changeSummary: draft.changeSummary.trim() || 'Editorial manuscript revision saved',
      };

      if (selectedArticleId === 'NEW') {
        const res = await artopediaCmsApi.createArticle(payload);
        dirtyRef.current = false;
        await onMutated(`Created article "${res.article.title}" (${res.article.id}).`);
        openExistingArticle(res.article);
      } else if (selectedArticle) {
        const res = await artopediaCmsApi.updateArticle(selectedArticle.id, {
          ...payload,
          isAutosave: false,
        });
        dirtyRef.current = false;
        setLoadedVersionNumber(res.article.versionNumber);
        setAutosaveStatus(`Saved revision v${res.article.versionNumber}`);
        await onMutated(`Saved immutable snapshot v${res.article.versionNumber} of "${res.article.title}".`);
      }
    } catch (err: any) {
      onError(err?.message || 'Failed to save article.');
    } finally {
      setBusy(false);
    }
  };

  const handleWorkflowTransition = async (targetStage: CmsArticleRecord['workflowStage'], label: string) => {
    if (!selectedArticle) return;
    try {
      setBusy(true);
      await artopediaCmsApi.transitionArticle(selectedArticle.id, {
        targetStage,
        note: `Editorial action: ${label}`,
      });
      await onMutated(`Article "${selectedArticle.title}" transitioned to ${label}.`);
    } catch (err: any) {
      onError(err?.message || 'Workflow transition blocked by policy or permissions.');
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreVersion = async (versionNumber: string) => {
    if (!selectedArticle) return;
    try {
      setBusy(true);
      const res = await artopediaCmsApi.restoreArticleVersion(selectedArticle.id, versionNumber);
      await onMutated(
        `Restored content from v${versionNumber} into new revision v${res.article.versionNumber} (history preserved).`
      );
      openExistingArticle(res.article);
    } catch (err: any) {
      onError(err?.message || 'Failed to restore previous version.');
    } finally {
      setBusy(false);
    }
  };

  // Section manipulation helpers
  const moveSection = (index: number, delta: -1 | 1) => {
    if (!draft) return;
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= draft.sections.length) return;
    const copy = [...draft.sections];
    const [item] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, item);
    const reordered = copy.map((s, i) => ({
      ...s,
      order: i + 1,
      sectionNumber: String(i + 1).padStart(2, '0'),
    }));
    updateDraftField('sections', reordered);
  };

  const updateActiveSection = (updater: (sec: CmsArticleSection) => CmsArticleSection) => {
    if (!draft) return;
    const updated = draft.sections.map((s) => (s.key === activeSectionKey ? updater(s) : s));
    updateDraftField('sections', updated);
  };

  const activeSection = draft?.sections.find((s) => s.key === activeSectionKey) || draft?.sections[0];

  // =========================================================================
  // ARTICLE EDITOR VIEW
  // =========================================================================
  if (draft && selectedArticleId) {
    const snapA = selectedArticle?.versionHistory.find((v) => v.versionNumber === compareVersionA);
    const snapB = selectedArticle?.versionHistory.find((v) => v.versionNumber === compareVersionB);

    return (
      <div className="space-y-5">
        {/* Top Editor Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <button
                type="button"
                onClick={() => {
                  setSelectedArticleId(null);
                  setDraft(null);
                }}
                className="font-semibold text-[#0A2566] hover:underline cursor-pointer"
              >
                All Articles
              </button>
              <span>/</span>
              <span className="font-mono">{selectedArticle ? selectedArticle.id : 'New Manuscript'}</span>
              {selectedArticle && (
                <>
                  <span>·</span>
                  <span>v{selectedArticle.versionNumber}</span>
                  <span>·</span>
                  <span>
                    {CMS_WORKFLOW_STAGES.find((s) => s.stage === selectedArticle.workflowStage)?.label}
                  </span>
                </>
              )}
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-1 truncate">
              {draft.title || 'Untitled Academic Article'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {autosaveStatus && (
              <span className="text-xs text-slate-500 mr-1">{autosaveStatus}</span>
            )}
            {canDraft && (
              <button
                type="button"
                disabled={busy}
                onClick={handleSaveManualRevision}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{selectedArticleId === 'NEW' ? 'Create Article' : 'Save Revision'}</span>
              </button>
            )}
            {selectedArticle && selectedArticle.workflowStage !== 'published' && canDraft && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleWorkflowTransition('academic_review', 'Academic Review')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 whitespace-nowrap cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Submit for Review</span>
              </button>
            )}
            {selectedArticle && canPublish && selectedArticle.workflowStage !== 'published' && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleWorkflowTransition('published', 'Published')}
                className="rounded-lg bg-emerald-700 hover:bg-emerald-800 px-3 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
              >
                Publish Approved
              </button>
            )}
            {selectedArticle && canArchive && selectedArticle.workflowStage !== 'archived' && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleWorkflowTransition('archived', 'Archived')}
                className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 whitespace-nowrap cursor-pointer"
              >
                Archive
              </button>
            )}
          </div>
        </div>

        {versionMismatch && selectedArticle && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
              Server revision updated to v{selectedArticle.versionNumber} while you had v{loadedVersionNumber} open.
            </span>
            <button
              type="button"
              onClick={() => openExistingArticle(selectedArticle)}
              className="rounded border border-amber-400 bg-white px-2.5 py-1 font-semibold text-amber-950 cursor-pointer"
            >
              Reload v{selectedArticle.versionNumber}
            </button>
          </div>
        )}

        {/* Workspace Sub-tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {(
            [
              { id: 'sections', label: '16-Section Manuscript', icon: BookOpen },
              { id: 'metadata', label: 'Metadata & Taxonomy', icon: Save },
              ...(selectedArticle
                ? [
                    {
                      id: 'collaboration' as const,
                      label: `Collaboration & Safeguards (${selectedArticle.collaborators?.length || 0})`,
                      icon: Users,
                    },
                  ]
                : []),
              { id: 'seo', label: 'SEO & Discoverability', icon: Globe },
              { id: 'preview', label: 'Academic Preview', icon: Eye },
              ...(selectedArticle
                ? [{ id: 'versions' as const, label: `Versions (${selectedArticle.versionHistory.length})`, icon: History }]
                : []),
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setEditorTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                editorTab === t.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1B: COLLABORATION, SECTION ATTRIBUTION & COMMUNITY SAFEGUARDS */}
        {editorTab === 'collaboration' && selectedArticle && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Multi-Author Collaboration, Attribution & Cultural Safeguards
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Invite ArtistOcean co-authors and section contributors, track attribution acknowledgements, and review Community Knowledge clearance before publication.
                </p>
              </div>
            </div>

            {/* Authorship Disputes Alert */}
            {(cmsState.authorshipDisputes || [])
              .filter((d) => d.articleId === selectedArticle.id)
              .map((disp) => (
                <div
                  key={disp.id}
                  className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-900 space-y-1"
                >
                  <div className="font-bold flex items-center gap-1.5">
                    <ShieldAlert className="h-4 w-4 text-red-700" />
                    Authorship Dispute ({disp.status}) — Raised by {disp.raisedByName}
                  </div>
                  <p>{disp.summary}</p>
                </div>
              ))}

            {/* Community Knowledge Summary */}
            {selectedArticle.communityKnowledge?.isCommunityKnowledge && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 space-y-1">
                <div className="font-bold">
                  Community & Indigenous Knowledge Protocol · Review:{' '}
                  {selectedArticle.communityKnowledge.communityReviewStatus} · Access:{' '}
                  {CMS_COMMUNITY_ACCESS_LABELS[selectedArticle.communityKnowledge.accessRestriction]}
                </div>
                {selectedArticle.communityKnowledge.communityAttribution && (
                  <div>Attribution: {selectedArticle.communityKnowledge.communityAttribution}</div>
                )}
                {selectedArticle.communityKnowledge.permissionAndConsentRecord && (
                  <div>Consent Record: {selectedArticle.communityKnowledge.permissionAndConsentRecord}</div>
                )}
              </div>
            )}

            {/* Invite Co-Author / Collaborator */}
            {(cmsState.contributorProfiles || []).length > 0 && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const targetId =
                    collabInvite.contributorId || (cmsState.contributorProfiles || [])[0]?.id;
                  if (!targetId) return;
                  try {
                    setBusy(true);
                    await artopediaCmsApi.inviteArticleCollaborator(
                      selectedArticle.id,
                      {
                        contributorId: targetId,
                        role: collabInvite.role,
                        assignedSectionKeys: collabInvite.assignedSectionKeys,
                      },
                      'cms'
                    );
                    await onMutated('Invited collaborator to article.');
                  } catch (err: any) {
                    onError(err?.message || 'Unable to invite collaborator.');
                  } finally {
                    setBusy(false);
                  }
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3"
              >
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Invite Co-Author or Section Contributor</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Contributor *</label>
                    <select
                      value={collabInvite.contributorId || (cmsState.contributorProfiles || [])[0]?.id || ''}
                      onChange={(e) =>
                        setCollabInvite({ ...collabInvite, contributorId: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      {(cmsState.contributorProfiles || []).map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.fullName} ({p.country || 'Global'})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Role *</label>
                    <select
                      value={collabInvite.role}
                      onChange={(e) =>
                        setCollabInvite({
                          ...collabInvite,
                          role: e.target.value as CmsArticleCollaborator['role'],
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="co_author">Co-Author</option>
                      <option value="research_collaborator">Research Collaborator</option>
                      <option value="section_contributor">Section Contributor</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full rounded-lg bg-[#0B1E38] px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      Send Collaboration Invitation
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Current Collaborators List */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-800">
                Registered Article Collaborators ({selectedArticle.collaborators?.length || 0})
              </div>
              {(selectedArticle.collaborators || []).length === 0 ? (
                <div className="text-xs text-slate-500">No external co-authors invited yet.</div>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                  {(selectedArticle.collaborators || []).map((col) => (
                    <div
                      key={col.contributorId}
                      className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-900">{col.name}</span>
                        <span className="mx-1.5 text-slate-400">·</span>
                        <span className="text-slate-700">{col.role.replace(/_/g, ' ')}</span>
                        {col.assignedSectionKeys.length > 0 && (
                          <>
                            <span className="mx-1.5 text-slate-400">·</span>
                            <span className="text-slate-500">
                              Sections: {col.assignedSectionKeys.join(', ')}
                            </span>
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-slate-700">Invite: {col.status}</span>
                        <span
                          className={
                            col.acknowledged
                              ? 'text-emerald-700 font-semibold'
                              : 'text-amber-700'
                          }
                        >
                          {col.acknowledged ? 'Attribution Acknowledged' : 'Pending Acknowledgement'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 1: METADATA & TAXONOMY */}
        {editorTab === 'metadata' && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Article Title *</label>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => updateDraftField('title', e.target.value)}
                  placeholder="e.g. Carnatic Vocal Music: Raga Architecture and Performance Lineage"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Article Type *</label>
                <select
                  value={draft.articleType}
                  onChange={(e) => updateDraftField('articleType', e.target.value as CmsArticleType)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {(Object.keys(CMS_ARTICLE_TYPE_LABELS) as CmsArticleType[]).map((k) => (
                    <option key={k} value={k}>
                      {CMS_ARTICLE_TYPE_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Subtitle / Academic Scope Line</label>
              <input
                type="text"
                value={draft.subtitle}
                onChange={(e) => updateDraftField('subtitle', e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Encyclopedia Volume *</label>
                <select
                  value={draft.volumeId}
                  onChange={(e) => updateDraftField('volumeId', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {volumes.map((v) => (
                    <option key={v.id} value={v.id}>
                      Vol. {v.romanNumeral} — {v.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Parent Discipline</label>
                <select
                  value={draft.parentDisciplineId}
                  onChange={(e) => updateDraftField('parentDisciplineId', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Select primary discipline…</option>
                  {disciplines
                    .filter((d) => d.status === 'active' && d.primaryVolumeId === draft.volumeId)
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        [{d.level}] {d.title}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Alternative Names / Spellings (comma-separated)
                </label>
                <input
                  type="text"
                  value={draft.alternativeNamesText}
                  onChange={(e) => updateDraftField('alternativeNamesText', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cultural Traditions (comma-separated)
                </label>
                <input
                  type="text"
                  value={draft.culturalTraditionsText}
                  onChange={(e) => updateDraftField('culturalTraditionsText', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Keywords & Search Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={draft.keywordsText}
                  onChange={(e) => updateDraftField('keywordsText', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Associated Countries</label>
                <select
                  multiple
                  size={5}
                  value={draft.countryIds}
                  onChange={(e) => {
                    const vals = Array.from(e.target.selectedOptions).map((o) => o.value);
                    updateDraftField('countryIds', vals);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                >
                  {ARTOPEDIA_COUNTRIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.commonName} ({c.iso2})
                    </option>
                  ))}
                </select>
                <div className="text-xs text-slate-500 mt-1">
                  Hold Ctrl/Cmd to select multiple countries. Selected: {draft.countryIds.length}
                </div>
              </div>
              <div className="space-y-3">
                <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.requiresCulturalReview}
                    onChange={(e) => updateDraftField('requiresCulturalReview', e.target.checked)}
                    className="mt-0.5"
                  />
                  <span className="text-xs text-slate-700">
                    <strong className="block text-slate-900">Require Cultural Consultant Review</strong>
                    Flag this article for community terminology, indigenous knowledge, and cultural representation clearance prior to publication.
                  </span>
                </label>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Revision Change Note (recorded in Version History)
                  </label>
                  <input
                    type="text"
                    value={draft.changeSummary}
                    onChange={(e) => updateDraftField('changeSummary', e.target.value)}
                    placeholder="Briefly describe changes in this revision…"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: 16-SECTION ACADEMIC EDITOR */}
        {editorTab === 'sections' && activeSection && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Section Outline & Reordering Rail */}
            <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-800">
                16-Section Template (Reorder & Toggle Optional)
              </div>
              <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
                {draft.sections.map((sec, idx) => {
                  const isActive = sec.key === activeSection.key;
                  const tpl = CMS_16_SECTION_TEMPLATES.find((t) => t.key === sec.key);
                  return (
                    <div
                      key={sec.key}
                      className={`px-3 py-2.5 flex items-center justify-between gap-2 ${
                        isActive ? 'bg-slate-100' : 'hover:bg-slate-50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveSectionKey(sec.key)}
                        className="text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          <span className="font-mono text-slate-500 mr-1.5">{sec.sectionNumber}.</span>
                          {sec.title}
                        </div>
                        <div className="text-xs text-slate-500">
                          {sec.enabled ? (sec.body.trim() ? `${sec.body.trim().split(/\s+/).length} words` : 'Empty') : 'Disabled'}
                        </div>
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        {tpl?.optional !== false && (
                          <input
                            type="checkbox"
                            checked={sec.enabled}
                            title="Enable or disable optional section"
                            onChange={(e) => {
                              const next = draft.sections.map((s) =>
                                s.key === sec.key ? { ...s, enabled: e.target.checked } : s
                              );
                              updateDraftField('sections', next);
                            }}
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => moveSection(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                          aria-label="Move section up"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, 1)}
                          disabled={idx === draft.sections.length - 1}
                          className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                          aria-label="Move section down"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Section Rich Content Editor */}
            <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Section {activeSection.sectionNumber} — {activeSection.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {CMS_16_SECTION_TEMPLATES.find((t) => t.key === activeSection.key)?.guidance ||
                      'Authoritative scholarly prose supported by citations and tables.'}
                  </p>
                  {(activeSection.lastEditedByName || (activeSection.contributorCredits?.length || 0) > 0) && (
                    <p className="text-xs text-[#0E7490] mt-1 font-medium">
                      {activeSection.lastEditedByName
                        ? `Last edited by ${activeSection.lastEditedByName}`
                        : ''}
                      {activeSection.contributorCredits && activeSection.contributorCredits.length > 0
                        ? ` · Credits: ${activeSection.contributorCredits.join(', ')}`
                        : ''}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Section Prose (supports paragraph breaks and inline citation markers like [AO-REF-...])
                </label>
                <textarea
                  rows={10}
                  value={activeSection.body}
                  onChange={(e) =>
                    updateActiveSection((sec) => ({ ...sec, body: e.target.value }))
                  }
                  placeholder="Write verified academic prose based on documented primary and secondary sources…"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:outline-none focus:border-[#0B1E38]"
                />
              </div>

              {/* Inline Citations Picker from Reference Library */}
              <div className="border-t border-slate-100 pt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800">
                    Inline Citations Linked to This Section
                  </label>
                  <select
                    value=""
                    onChange={(e) => {
                      const refId = e.target.value;
                      if (!refId) return;
                      updateActiveSection((sec) => ({
                        ...sec,
                        citationIds: Array.from(new Set([...sec.citationIds, refId])),
                        body: sec.body ? `${sec.body} [${refId}]` : `[${refId}]`,
                      }));
                      if (!draft.referenceIds.includes(refId)) {
                        updateDraftField('referenceIds', [...draft.referenceIds, refId]);
                      }
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="">+ Insert Citation from Reference Library…</option>
                    {cmsState.references.map((r) => (
                      <option key={r.id} value={r.id}>
                        [{r.id}] {r.authorOrOrganization} ({r.publicationYear}) — {r.publicationTitle.slice(0, 48)}
                      </option>
                    ))}
                  </select>
                </div>
                {activeSection.citationIds.length > 0 && (
                  <div className="flex flex-wrap gap-2 text-xs text-slate-700">
                    {activeSection.citationIds.map((cid) => (
                      <span key={cid} className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-700">
                        {cid}
                        <button
                          type="button"
                          onClick={() =>
                            updateActiveSection((sec) => ({
                              ...sec,
                              citationIds: sec.citationIds.filter((x) => x !== cid),
                            }))
                          }
                          className="text-slate-400 hover:text-red-700 cursor-pointer"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Structured Tables */}
              <div className="border-t border-slate-100 pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800">Structured Research Tables</label>
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveSection((sec) => ({
                        ...sec,
                        tables: [
                          ...sec.tables,
                          {
                            id: `tbl-${Date.now()}`,
                            caption: 'Comparative Classification Table',
                            headers: ['Feature', 'Historical Tradition', 'Notes'],
                            rows: [['', '', '']],
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    <Table2 className="h-3.5 w-3.5" />
                    <span>Add Table</span>
                  </button>
                </div>
                {activeSection.tables.map((tbl, tIdx) => (
                  <div key={tbl.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={tbl.caption}
                        onChange={(e) =>
                          updateActiveSection((sec) => ({
                            ...sec,
                            tables: sec.tables.map((x, i) =>
                              i === tIdx ? { ...x, caption: e.target.value } : x
                            ),
                          }))
                        }
                        className="flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveSection((sec) => ({
                            ...sec,
                            tables: sec.tables.map((x, i) =>
                              i === tIdx
                                ? { ...x, rows: [...x.rows, x.headers.map(() => '')] }
                                : x
                            ),
                          }))
                        }
                        className="text-xs font-semibold text-[#0A2566] cursor-pointer"
                      >
                        + Row
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveSection((sec) => ({
                            ...sec,
                            tables: sec.tables.filter((_, i) => i !== tIdx),
                          }))
                        }
                        className="text-slate-400 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {tbl.headers.map((h, hIdx) => (
                        <input
                          key={hIdx}
                          type="text"
                          value={h}
                          onChange={(e) =>
                            updateActiveSection((sec) => ({
                              ...sec,
                              tables: sec.tables.map((x, i) =>
                                i === tIdx
                                  ? {
                                      ...x,
                                      headers: x.headers.map((hh, hi) =>
                                        hi === hIdx ? e.target.value : hh
                                      ),
                                    }
                                  : x
                              ),
                            }))
                          }
                          className="rounded border border-slate-300 bg-slate-100 px-2 py-1 text-xs font-bold"
                        />
                      ))}
                      {tbl.rows.map((row, rIdx) =>
                        row.map((cell, cIdx) => (
                          <input
                            key={`${rIdx}-${cIdx}`}
                            type="text"
                            value={cell}
                            onChange={(e) =>
                              updateActiveSection((sec) => ({
                                ...sec,
                                tables: sec.tables.map((x, i) =>
                                  i === tIdx
                                    ? {
                                        ...x,
                                        rows: x.rows.map((rr, ri) =>
                                          ri === rIdx
                                            ? rr.map((cc, ci) =>
                                                ci === cIdx ? e.target.value : cc
                                              )
                                            : rr
                                        ),
                                      }
                                    : x
                                ),
                              }))
                            }
                            placeholder={`Row ${rIdx + 1}, Col ${cIdx + 1}`}
                            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                          />
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Attach Rights-Managed Media & Footnotes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-800">Attach Media from Library</label>
                  <select
                    value=""
                    onChange={(e) => {
                      const mid = e.target.value;
                      if (!mid) return;
                      updateActiveSection((sec) => ({
                        ...sec,
                        mediaIds: Array.from(new Set([...sec.mediaIds, mid])),
                      }));
                      if (!draft.mediaIds.includes(mid)) {
                        updateDraftField('mediaIds', [...draft.mediaIds, mid]);
                      }
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="">+ Attach Figure / Diagram…</option>
                    {cmsState.media.map((m) => (
                      <option key={m.id} value={m.id}>
                        [{m.id}] {m.fileName} ({m.permissionStatus})
                      </option>
                    ))}
                  </select>
                  <div className="space-y-1">
                    {activeSection.mediaIds.map((mid) => {
                      const asset = cmsState.media.find((m) => m.id === mid);
                      return (
                        <div key={mid} className="flex items-center justify-between text-xs text-slate-700">
                          <span className="truncate">{asset ? `${asset.fileName} (${asset.licenceType})` : mid}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveSection((sec) => ({
                                ...sec,
                                mediaIds: sec.mediaIds.filter((x) => x !== mid),
                              }))
                            }
                            className="text-slate-400 hover:text-red-700 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800">Footnotes</label>
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveSection((sec) => ({
                          ...sec,
                          footnotes: [
                            ...sec.footnotes,
                            { id: `fn-${sec.footnotes.length + 1}`, text: '' },
                          ],
                        }))
                      }
                      className="text-xs font-semibold text-[#0A2566] cursor-pointer"
                    >
                      + Add Footnote
                    </button>
                  </div>
                  {activeSection.footnotes.map((fn, fIdx) => (
                    <div key={fn.id} className="flex items-center gap-1.5">
                      <span className="text-xs font-mono text-slate-500">[{fIdx + 1}]</span>
                      <input
                        type="text"
                        value={fn.text}
                        onChange={(e) =>
                          updateActiveSection((sec) => ({
                            ...sec,
                            footnotes: sec.footnotes.map((x, i) =>
                              i === fIdx ? { ...x, text: e.target.value } : x
                            ),
                          }))
                        }
                        placeholder="Explanatory scholarly footnote…"
                        className="flex-1 rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: LIVE ACADEMIC PREVIEW */}
        {editorTab === 'preview' && (
          <article className="rounded-xl border border-slate-200 bg-white p-8 max-w-4xl space-y-6">
            <header className="border-b border-slate-200 pb-5">
              <div className="text-xs text-slate-500">
                <span>{CMS_ARTICLE_TYPE_LABELS[draft.articleType]}</span>
                <span className="mx-1.5">·</span>
                <span>{volumes.find((v) => v.id === draft.volumeId)?.title || draft.volumeId}</span>
                {selectedArticle && (
                  <>
                    <span className="mx-1.5">·</span>
                    <span>Version {selectedArticle.versionNumber}</span>
                  </>
                )}
              </div>
              <h1 className="text-2xl font-serif font-bold text-slate-900 mt-2">
                {draft.title || 'Untitled Article'}
              </h1>
              {draft.subtitle && <p className="text-sm text-slate-600 mt-1">{draft.subtitle}</p>}
            </header>

            {draft.sections
              .filter((s) => s.enabled)
              .map((sec) => (
                <section key={sec.key} className="space-y-3">
                  <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-1">
                    {sec.sectionNumber}. {sec.title}
                  </h2>
                  {sec.body.trim() ? (
                    <div className="text-sm leading-7 text-slate-800 whitespace-pre-line">
                      {sec.body}
                    </div>
                  ) : (
                    <p className="text-xs italic text-slate-400">Section body pending editorial drafting.</p>
                  )}
                  {sec.tables.map((tbl) => (
                    <div key={tbl.id} className="overflow-x-auto border border-slate-200 rounded-lg">
                      <div className="px-3 py-1.5 bg-slate-50 text-xs font-semibold text-slate-700 border-b border-slate-200">
                        {tbl.caption}
                      </div>
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200">
                            {tbl.headers.map((h, i) => (
                              <th key={i} className="py-1.5 px-3 font-semibold text-slate-700">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {tbl.rows.map((r, ri) => (
                            <tr key={ri}>
                              {r.map((c, ci) => (
                                <td key={ci} className="py-1.5 px-3 text-slate-700">
                                  {c}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))}
                  {sec.mediaIds.map((mid) => {
                    const asset = cmsState.media.find((m) => m.id === mid);
                    if (!asset) return null;
                    return (
                      <figure key={mid} className="border border-slate-200 rounded-lg p-3 bg-slate-50">
                        <img
                          src={asset.url}
                          alt={asset.altText}
                          referrerPolicy="no-referrer"
                          className="max-h-72 rounded object-contain mx-auto"
                        />
                        <figcaption className="text-xs text-slate-600 mt-2">
                          {asset.caption} — © {asset.copyrightOwner} ({asset.licenceType})
                        </figcaption>
                      </figure>
                    );
                  })}
                  {sec.footnotes.length > 0 && (
                    <ol className="text-xs text-slate-500 list-decimal pl-5 space-y-0.5">
                      {sec.footnotes.map((fn) => (
                        <li key={fn.id}>{fn.text}</li>
                      ))}
                    </ol>
                  )}
                </section>
              ))}
          </article>
        )}

        {/* TAB 3B: SEO & DISCOVERABILITY */}
        {editorTab === 'seo' && (() => {
          const vol = volumes.find((v) => v.id === draft.volumeId);
          const authorNames = selectedArticle
            ? selectedArticle.authorIds
                .map((id) => cmsState.contributors.find((c) => c.id === id)?.name || id)
                .filter(Boolean)
            : [actor.name];
          const firstMedia = draft.mediaIds[0]
            ? cmsState.media.find((m) => m.id === draft.mediaIds[0])
            : undefined;
          const isExcluded = selectedArticle
            ? cmsState.searchIndex.excludedRecordIds.includes(selectedArticle.id)
            : false;
          const syntheticArticle: CmsArticleRecord = selectedArticle
            ? {
                ...selectedArticle,
                title: draft.title || selectedArticle.title,
                subtitle: draft.subtitle,
                articleType: draft.articleType,
                keywords: draft.keywordsText.split(',').map((s) => s.trim()).filter(Boolean),
                sections: draft.sections,
                mediaIds: draft.mediaIds,
              }
            : {
                id: 'NEW-DRAFT',
                slug: (draft.title || 'untitled-article').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                title: draft.title || 'Untitled Article',
                subtitle: draft.subtitle,
                alternativeNames: [],
                articleType: draft.articleType,
                volumeId: draft.volumeId,
                parentDisciplineId: draft.parentDisciplineId,
                associatedArtFormIds: [],
                countryIds: draft.countryIds,
                culturalTraditions: [],
                keywords: draft.keywordsText.split(',').map((s) => s.trim()).filter(Boolean),
                requiresCulturalReview: draft.requiresCulturalReview,
                workflowStage: 'research_in_progress',
                authorIds: [actor.id],
                assignedReviewerIds: [],
                assignedCulturalConsultantIds: [],
                sections: draft.sections,
                referenceIds: draft.referenceIds,
                mediaIds: draft.mediaIds,
                comments: [],
                approvals: [],
                versionNumber: '0.1',
                versionHistory: [],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                updatedBy: actor.name,
              };

          const existingOv = selectedArticle
            ? cmsState.seoOverrides?.find((o) => o.entityKey === `article:${selectedArticle.id}`) ||
              selectedArticle.seoOverride
            : undefined;

          const computedSeo = buildCmsArticleSeo(
            syntheticArticle,
            vol?.title || 'Artopedia',
            authorNames,
            firstMedia?.url || '',
            firstMedia?.altText || '',
            isExcluded,
            existingOv
          );

          const policyLocked =
            !selectedArticle ||
            selectedArticle.workflowStage !== 'published' ||
            isExcluded;
          const origin =
            typeof window !== 'undefined' ? window.location.origin : 'https://artistocean.com';
          const effectiveTitle = seoForm.seoTitle.trim() || computedSeo.seoTitle;
          const effectiveDesc = seoForm.metaDescription.trim() || computedSeo.metaDescription;
          const effectiveCanonical = seoForm.canonicalUrl.trim() || computedSeo.canonicalUrl;
          const previewLd = buildArtopediaJsonLd(computedSeo, origin, {
            articleIdentifier: syntheticArticle.id,
            versionNumber: syntheticArticle.versionNumber,
            volumeTitle: vol?.title,
          });

          const handleSaveSeo = async (e: React.FormEvent) => {
            e.preventDefault();
            if (!selectedArticle) {
              onError('Save the article first before persisting SEO metadata overrides.');
              return;
            }
            try {
              setBusy(true);
              await artopediaCmsApi.saveSeoOverride({
                entityKey: `article:${selectedArticle.id}`,
                contentType: resolveArticleSeoPageType(draft.articleType),
                seoTitle: seoForm.seoTitle.trim() || undefined,
                metaDescription: seoForm.metaDescription.trim() || undefined,
                canonicalUrl: seoForm.canonicalUrl.trim() || undefined,
                primaryKeyword: seoForm.primaryKeyword.trim() || undefined,
                secondaryKeywords: seoForm.secondaryKeywordsText
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
                authorOrResearcher: seoForm.authorOrResearcher.trim() || undefined,
                featuredImage: seoForm.featuredImage.trim() || undefined,
                imageAltText: seoForm.imageAltText.trim() || undefined,
                indexingStatusOverride: policyLocked
                  ? 'noindex'
                  : seoForm.indexingStatusOverride,
              });
              await onMutated(`Saved SEO metadata for "${selectedArticle.title}".`);
            } catch (err: any) {
              onError(err?.message || 'Failed to save article SEO metadata.');
            } finally {
              setBusy(false);
            }
          };

          const handleResetSeo = async () => {
            if (!selectedArticle) return;
            try {
              setBusy(true);
              await artopediaCmsApi.resetSeoOverride(
                `article:${selectedArticle.id}`,
                resolveArticleSeoPageType(draft.articleType)
              );
              await onMutated(
                `Reset "${selectedArticle.title}" SEO fields to automatic article generation.`
              );
            } catch (err: any) {
              onError(err?.message || 'Failed to reset article SEO override.');
            } finally {
              setBusy(false);
            }
          };

          return (
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 max-w-4xl">
              <div
                className={`rounded-lg border px-3.5 py-2.5 flex items-start gap-2.5 text-xs ${
                  computedSeo.indexingStatus === 'index'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
              >
                {computedSeo.indexingStatus === 'index' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                ) : (
                  <Lock className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-semibold">
                    Search Indexing Gate:{' '}
                    <span className="font-mono">{computedSeo.robotsDirective}</span>
                  </div>
                  <div className="mt-0.5">{computedSeo.indexingReason}</div>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1">
                <div className="text-xs font-semibold text-slate-500">
                  Google Search Result Preview
                </div>
                <div className="text-xs font-mono text-emerald-800 truncate">
                  {buildAbsoluteUrl(origin, effectiveCanonical)}
                </div>
                <div className="text-base font-semibold text-[#0A2566]">{effectiveTitle}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{effectiveDesc}</p>
              </div>

              <form onSubmit={handleSaveSeo} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    Article SEO Metadata Overrides
                  </h3>
                  {computedSeo.isOverridden && canManageSeo && selectedArticle && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleResetSeo()}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-red-700 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset to Auto</span>
                    </button>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">SEO Title</label>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {effectiveTitle.length} chars (target 30–60)
                    </span>
                  </div>
                  <input
                    type="text"
                    disabled={!canManageSeo || !selectedArticle}
                    value={seoForm.seoTitle}
                    onChange={(e) => setSeoForm((s) => ({ ...s, seoTitle: e.target.value }))}
                    placeholder={computedSeo.seoTitle}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Meta Description
                    </label>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {effectiveDesc.length} chars (target 120–160)
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    disabled={!canManageSeo || !selectedArticle}
                    value={seoForm.metaDescription}
                    onChange={(e) =>
                      setSeoForm((s) => ({ ...s, metaDescription: e.target.value }))
                    }
                    placeholder={computedSeo.metaDescription}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-50"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Canonical URL Path
                    </label>
                    <input
                      type="text"
                      disabled={!canManageSeo || !selectedArticle}
                      value={seoForm.canonicalUrl}
                      onChange={(e) =>
                        setSeoForm((s) => ({ ...s, canonicalUrl: e.target.value }))
                      }
                      placeholder={computedSeo.canonicalUrl}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono disabled:bg-slate-50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Indexing Policy Override
                    </label>
                    <select
                      disabled={!canManageSeo || policyLocked}
                      value={policyLocked ? 'noindex' : seoForm.indexingStatusOverride}
                      onChange={(e) =>
                        setSeoForm((s) => ({
                          ...s,
                          indexingStatusOverride: e.target.value as
                            | 'auto'
                            | CmsSeoIndexingStatus,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs disabled:bg-slate-100"
                    >
                      {!policyLocked && (
                        <>
                          <option value="auto">Automatic (index, follow when published)</option>
                          <option value="index">Index &amp; Follow</option>
                        </>
                      )}
                      <option value="noindex">Noindex, Nofollow</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Primary Keyword
                    </label>
                    <input
                      type="text"
                      disabled={!canManageSeo || !selectedArticle}
                      value={seoForm.primaryKeyword}
                      onChange={(e) =>
                        setSeoForm((s) => ({ ...s, primaryKeyword: e.target.value }))
                      }
                      placeholder={computedSeo.primaryKeyword}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Secondary Keywords (comma-separated)
                    </label>
                    <input
                      type="text"
                      disabled={!canManageSeo || !selectedArticle}
                      value={seoForm.secondaryKeywordsText}
                      onChange={(e) =>
                        setSeoForm((s) => ({ ...s, secondaryKeywordsText: e.target.value }))
                      }
                      placeholder={computedSeo.secondaryKeywords.join(', ')}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Featured Image URL
                    </label>
                    <input
                      type="text"
                      disabled={!canManageSeo || !selectedArticle}
                      value={seoForm.featuredImage}
                      onChange={(e) =>
                        setSeoForm((s) => ({ ...s, featuredImage: e.target.value }))
                      }
                      placeholder={computedSeo.featuredImage || '/api/artopedia/media/…'}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Image Alternative Text
                    </label>
                    <input
                      type="text"
                      disabled={!canManageSeo || !selectedArticle}
                      value={seoForm.imageAltText}
                      onChange={(e) =>
                        setSeoForm((s) => ({ ...s, imageAltText: e.target.value }))
                      }
                      placeholder={computedSeo.imageAltText}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-50"
                    />
                  </div>
                </div>

                {previewLd && (
                  <div>
                    <div className="text-xs font-semibold text-slate-700 mb-1">
                      Schema.org ScholarlyArticle JSON-LD
                    </div>
                    <pre className="rounded-lg border border-slate-200 bg-slate-900 text-slate-100 p-3 text-xs font-mono overflow-x-auto max-h-52">
                      {JSON.stringify(previewLd, null, 2)}
                    </pre>
                  </div>
                )}

                {selectedArticle && canManageSeo ? (
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save Article SEO Override</span>
                    </button>
                  </div>
                ) : (
                  <div className="text-xs text-slate-500">
                    {!selectedArticle
                      ? 'Save this new manuscript first to enable persistent SEO overrides.'
                      : 'Only Volume Editors, Editors-in-Chief, and Super Administrators may save SEO overrides.'}
                  </div>
                )}
              </form>
            </div>
          );
        })()}

        {/* TAB 4: VERSION HISTORY, COMPARISON & RESTORE */}
        {editorTab === 'versions' && selectedArticle && (
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200">
                <h3 className="text-sm font-bold text-slate-900">
                  Immutable Article Version History ({selectedArticle.versionHistory.length} snapshots)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Published and editorial revisions are permanently preserved. Restoring a previous version creates a new revision without overwriting history.
                </p>
              </div>
              <div className="divide-y divide-slate-100">
                {selectedArticle.versionHistory.map((snap) => (
                  <div key={`${snap.versionNumber}-${snap.savedAt}`} className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="font-mono font-bold text-slate-900">v{snap.versionNumber}</span>
                      <span className="mx-1.5 text-slate-400">·</span>
                      <span className="font-medium text-slate-800">{snap.changeSummary}</span>
                      <div className="text-slate-500 mt-0.5">
                        Saved by {snap.savedByName} ({snap.savedByRole}) · {formatAdminDateTime(snap.savedAt)} · Stage: {snap.stageAtSave}
                      </div>
                    </div>
                    {canRestore && snap.versionNumber !== selectedArticle.versionNumber && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleRestoreVersion(snap.versionNumber)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Restore as New Revision</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Side-by-Side Version Comparison */}
            {selectedArticle.versionHistory.length >= 2 && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="text-sm font-bold text-slate-900">Compare Two Versions</h4>
                  <div className="flex items-center gap-2 text-xs">
                    <select
                      value={compareVersionA}
                      onChange={(e) => setCompareVersionA(e.target.value)}
                      className="rounded border border-slate-300 bg-white px-2 py-1"
                    >
                      {selectedArticle.versionHistory.map((v) => (
                        <option key={v.versionNumber} value={v.versionNumber}>
                          Version v{v.versionNumber}
                        </option>
                      ))}
                    </select>
                    <span className="text-slate-400">vs.</span>
                    <select
                      value={compareVersionB}
                      onChange={(e) => setCompareVersionB(e.target.value)}
                      className="rounded border border-slate-300 bg-white px-2 py-1"
                    >
                      {selectedArticle.versionHistory.map((v) => (
                        <option key={v.versionNumber} value={v.versionNumber}>
                          Version v{v.versionNumber}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                {snapA && snapB && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="rounded-lg border border-slate-200 p-3.5 bg-slate-50 space-y-2">
                      <div className="font-bold text-slate-900">v{snapA.versionNumber} — {snapA.title}</div>
                      <div className="text-slate-600 whitespace-pre-line">
                        {snapA.abstractText || '(Empty abstract)'}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3.5 bg-slate-50 space-y-2">
                      <div className="font-bold text-slate-900">v{snapB.versionNumber} — {snapB.title}</div>
                      <div className="text-slate-600 whitespace-pre-line">
                        {snapB.abstractText || '(Empty abstract)'}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // ARTICLE DIRECTORY LIST
  // =========================================================================
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Academic Article Management</h2>
          <p className="text-sm text-slate-600 mt-1">
            Author, revise, preview, and version scholarly encyclopedia articles using the reusable 16-section academic template.
          </p>
        </div>
        {canDraft && (
          <button
            type="button"
            onClick={openNewArticle}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create Academic Article</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles by title, ID, keyword, or editor…"
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs"
          />
        </div>
        <select
          value={volumeFilter}
          onChange={(e) => setVolumeFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
        >
          <option value="all">All Volumes</option>
          {volumes.map((v) => (
            <option key={v.id} value={v.id}>
              Vol. {v.romanNumeral} — {v.title}
            </option>
          ))}
        </select>
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
        >
          <option value="all">All Workflow Stages</option>
          {CMS_WORKFLOW_STAGES.map((st) => (
            <option key={st.stage} value={st.stage}>
              {st.label}
            </option>
          ))}
        </select>
      </div>

      {/* Articles Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {filteredArticles.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <div className="text-sm font-semibold text-slate-900">No academic articles recorded yet</div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Create your first structured 16-section article to begin drafting, peer-reviewing, and publishing verified Artopedia scholarship.
            </p>
            {canDraft && (
              <button
                type="button"
                onClick={openNewArticle}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create First Article</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-4">Article ID & Title</th>
                  <th className="py-2.5 px-4">Type & Volume</th>
                  <th className="py-2.5 px-4">Workflow Stage</th>
                  <th className="py-2.5 px-4 text-right">Version</th>
                  <th className="py-2.5 px-4">Updated</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredArticles.map((art) => {
                  const vol = volumes.find((v) => v.id === art.volumeId);
                  const st = CMS_WORKFLOW_STAGES.find((s) => s.stage === art.workflowStage);
                  return (
                    <tr key={art.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{art.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          <span className="font-mono">{art.id}</span>
                          <span className="mx-1.5">·</span>
                          <span>{art.referenceIds.length} refs</span>
                          <span className="mx-1.5">·</span>
                          <span>{art.comments.length} review notes</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700">
                        <div>{CMS_ARTICLE_TYPE_LABELS[art.articleType]}</div>
                        <div className="text-slate-500">
                          {vol ? `Vol. ${vol.romanNumeral}: ${vol.title}` : art.volumeId}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-slate-800 whitespace-nowrap">
                        {st?.label || art.workflowStage}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-700">
                        v{art.versionNumber}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {formatAdminDateTime(art.updatedAt)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openExistingArticle(art)}
                          className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-800 whitespace-nowrap cursor-pointer"
                        >
                          Open Editor
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
