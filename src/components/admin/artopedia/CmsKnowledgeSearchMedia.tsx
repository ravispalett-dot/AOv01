import React, { useMemo, useState } from 'react';
import {
  RELATIONSHIP_TYPE_LIST,
  generateAutomaticRelationshipSuggestions,
  getKnowledgeNodeRegistry,
} from '../../../data/artopediaRelationships';
import {
  CMS_MEDIA_CATEGORY_LABELS,
  CMS_MEDIA_PERMISSION_LABELS,
  roleHasPermission,
  type CmsBootstrapPayload,
  type CmsMediaCategory,
  type CmsMediaPermissionStatus,
} from '../../../types/artopediaCmsTypes';
import { artopediaCmsApi } from '../../../services/artopediaCmsApi';
import { formatAdminDateTime } from '../adminTypes';
import type { UnifiedDisciplineRecord, UnifiedVolumeRecord } from './cmsMergeHelpers';
import { Check, Plus, RefreshCw, Trash2, Upload, X } from 'lucide-react';

interface Props {
  mode: 'relationships' | 'search-index' | 'media';
  cmsState: CmsBootstrapPayload;
  volumes: UnifiedVolumeRecord[];
  disciplines: UnifiedDisciplineRecord[];
  onMutated: (message: string) => Promise<void>;
  onError: (message: string) => void;
}

export const CmsKnowledgeSearchMedia: React.FC<Props> = ({
  mode,
  cmsState,
  volumes,
  disciplines,
  onMutated,
  onError,
}) => {
  const actor = cmsState.currentUser;
  const canManageRel = roleHasPermission(actor.role, 'manage_relationships');
  const canApproveRel = roleHasPermission(actor.role, 'approve_relationships');
  const canManageSearch = roleHasPermission(actor.role, 'manage_search_index');
  const canUploadMedia = roleHasPermission(actor.role, 'upload_media');
  const canApproveMedia = roleHasPermission(actor.role, 'approve_media_rights');

  const [busy, setBusy] = useState(false);

  // Knowledge Relationship form
  const [relForm, setRelForm] = useState({
    sourceId: '',
    sourceType: 'discipline',
    targetId: '',
    targetType: 'discipline',
    relationshipType: 'related-to',
    directional: true,
    description: '',
    sourceReferenceId: '',
  });

  // Search Index Synonym form
  const [synForm, setSynForm] = useState({
    canonicalTerm: '',
    synonymsText: '',
    targetRecordId: '',
  });
  const [excludeInputId, setExcludeInputId] = useState('');

  // Media Upload form
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [mediaFileDataUrl, setMediaFileDataUrl] = useState('');
  const [mediaForm, setMediaForm] = useState({
    fileName: '',
    category: 'artwork_image' as CmsMediaCategory,
    caption: '',
    creatorOrPhotographer: '',
    copyrightOwner: '',
    licenceType: 'Creative Commons CC BY-SA 4.0',
    sourceUrl: '',
    permissionStatus: 'pending_clearance' as CmsMediaPermissionStatus,
    altText: '',
  });

  const nodeOptions = useMemo(() => {
    const registry = getKnowledgeNodeRegistry();
    const list: Array<{ id: string; type: string; label: string }> = [];
    registry.forEach((node) => {
      list.push({ id: node.id, type: node.recordType, label: `[${node.recordType}] ${node.title}` });
    });
    for (const art of cmsState.articles) {
      if (!registry.has(art.id)) {
        list.push({ id: art.id, type: 'article', label: `[article] ${art.title}` });
      }
    }
    return list.slice(0, 450);
  }, [cmsState.articles]);

  const structuralSuggestions = useMemo(
    () => generateAutomaticRelationshipSuggestions().slice(0, 12),
    []
  );

  // =========================================================================
  // MODULE 10: KNOWLEDGE RELATIONSHIP MANAGEMENT
  // =========================================================================
  const handleCreateRelationship = async (e: React.FormEvent) => {
    e.preventDefault();
    const srcNode = nodeOptions.find((n) => n.id === relForm.sourceId);
    const tgtNode = nodeOptions.find((n) => n.id === relForm.targetId);
    try {
      setBusy(true);
      await artopediaCmsApi.saveRelationship({
        sourceId: relForm.sourceId,
        sourceType: srcNode?.type || relForm.sourceType,
        targetId: relForm.targetId,
        targetType: tgtNode?.type || relForm.targetType,
        relationshipType: relForm.relationshipType,
        directional: relForm.directional,
        description: relForm.description,
        sourceReferenceId: relForm.sourceReferenceId || undefined,
      });
      setRelForm({
        sourceId: '',
        sourceType: 'discipline',
        targetId: '',
        targetType: 'discipline',
        relationshipType: 'related-to',
        directional: true,
        description: '',
        sourceReferenceId: '',
      });
      await onMutated('Saved knowledge relationship.');
    } catch (err: any) {
      onError(err?.message || 'Failed to save relationship.');
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'relationships') {
    return (
      <div className="space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <h2 className="text-xl font-bold text-slate-900">Knowledge Relationship Management</h2>
          <p className="text-sm text-slate-600 mt-1">
            Connect disciplines, art forms, academic articles, countries, and historical movements across all 16 relationship types. Unverified suggestions never appear publicly until approved.
          </p>
        </div>

        {canManageRel && (
          <form onSubmit={handleCreateRelationship} className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Create Verified Knowledge Connection</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Source Record *</label>
                <select
                  required
                  value={relForm.sourceId}
                  onChange={(e) => setRelForm({ ...relForm, sourceId: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="">Select source…</option>
                  {nodeOptions.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Relationship Type *</label>
                <select
                  value={relForm.relationshipType}
                  onChange={(e) => setRelForm({ ...relForm, relationshipType: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  {RELATIONSHIP_TYPE_LIST.map((rt) => (
                    <option key={rt.type} value={rt.type}>
                      {rt.label} ({rt.inverseLabel})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Record *</label>
                <select
                  required
                  value={relForm.targetId}
                  onChange={(e) => setRelForm({ ...relForm, targetId: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="">Select target…</option>
                  {nodeOptions.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Relationship Description</label>
                <input
                  type="text"
                  value={relForm.description}
                  onChange={(e) => setRelForm({ ...relForm, description: e.target.value })}
                  placeholder="Concise scholarly basis for this connection"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Supporting Reference</label>
                <select
                  value={relForm.sourceReferenceId}
                  onChange={(e) => setRelForm({ ...relForm, sourceReferenceId: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="">Optional bibliography reference…</option>
                  {cmsState.references.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.id} — {r.publicationTitle.slice(0, 42)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={relForm.directional}
                  onChange={(e) => setRelForm({ ...relForm, directional: e.target.checked })}
                />
                <span>Directional relationship (source → target)</span>
              </label>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Relationship</span>
              </button>
            </div>
          </form>
        )}

        {/* Persisted Relationships Registry */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              CMS Knowledge Relationships ({cmsState.relationships.length})
            </h3>
          </div>
          {cmsState.relationships.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No custom editorial relationships stored yet. Create one above or approve structural suggestions below.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {cmsState.relationships.map((r) => (
                <div key={r.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">
                      <span className="font-mono">{r.sourceId}</span>
                      <span className="mx-2 text-[#0A2566]">[{r.relationshipType}]</span>
                      <span className="font-mono">{r.targetId}</span>
                    </div>
                    <div className="text-slate-500 mt-0.5">
                      <span>{r.editorialApprovalStatus}</span>
                      <span className="mx-1.5">·</span>
                      <span>{r.verificationStatus}</span>
                      {r.description && (
                        <>
                          <span className="mx-1.5">·</span>
                          <span>{r.description}</span>
                        </>
                      )}
                    </div>
                  </div>
                  {canApproveRel && (
                    <div className="flex items-center gap-1.5">
                      {r.editorialApprovalStatus !== 'approved' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await artopediaCmsApi.decideRelationship(r.id, 'approved');
                            await onMutated(`Approved relationship ${r.id}.`);
                          }}
                          className="inline-flex items-center gap-1 rounded border border-emerald-300 bg-emerald-50 px-2 py-1 font-semibold text-emerald-800 cursor-pointer"
                        >
                          <Check className="h-3 w-3" />
                          <span>Approve</span>
                        </button>
                      )}
                      {r.editorialApprovalStatus !== 'rejected' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await artopediaCmsApi.decideRelationship(r.id, 'rejected');
                            await onMutated(`Rejected relationship ${r.id}.`);
                          }}
                          className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 font-semibold text-slate-700 cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                          <span>Reject</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await artopediaCmsApi.deleteRelationship(r.id);
                          await onMutated(`Deleted relationship ${r.id}.`);
                        }}
                        className="p-1 text-slate-400 hover:text-red-700 cursor-pointer"
                        aria-label="Delete relationship"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Structural Suggestions Queue (Strictly Non-Public until Approved) */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">
              Unpublished Structural Suggestions ({structuralSuggestions.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Derived strictly from shared parent disciplines and cross-volume classifications. Hidden from public pages until approved by an authorised editor.
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {structuralSuggestions.map((s) => (
              <div key={s.suggestionId} className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-slate-900">
                    {s.sourceRecord.title} <span className="text-slate-400 mx-1">↔</span> {s.targetRecord.title}
                  </div>
                  <div className="text-slate-500 mt-0.5">{s.rationale}</div>
                </div>
                {canApproveRel && (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await artopediaCmsApi.saveRelationship({
                          sourceId: s.sourceRecord.id,
                          sourceType: s.sourceRecord.recordType,
                          targetId: s.targetRecord.id,
                          targetType: s.targetRecord.recordType,
                          relationshipType: s.relationshipType,
                          directional: s.directionality === 'directional',
                          description: s.rationale,
                          editorialApprovalStatus: 'approved',
                          verificationStatus: 'verified',
                        });
                        await onMutated(`Approved structural connection: ${s.sourceRecord.title} ↔ ${s.targetRecord.title}.`);
                      } catch (err: any) {
                        onError(err?.message);
                      }
                    }}
                    className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1 font-semibold text-slate-800 whitespace-nowrap cursor-pointer"
                  >
                    Approve & Publish Link
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MODULE 11: SEARCH INDEX MANAGEMENT
  // =========================================================================
  if (mode === 'search-index') {
    const idx = cmsState.searchIndex;
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Search Index Management</h2>
            <p className="text-sm text-slate-600 mt-1">
              Manage public Artopedia search indexing, synonyms, exclusions, and integrity diagnostics. Unpublished drafts are strictly excluded from public search.
            </p>
          </div>
          {canManageSearch && (
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                try {
                  setBusy(true);
                  await artopediaCmsApi.rebuildSearchIndex();
                  await onMutated('Rebuilt global Artopedia public search index.');
                } catch (err: any) {
                  onError(err?.message);
                } finally {
                  setBusy(false);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
              <span>Rebuild Public Index</span>
            </button>
          )}
        </div>

        {/* Real Public Index Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Indexed Volumes</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
              {idx.indexedVolumeCount}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Indexed Classifications</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
              {idx.indexedDisciplineCount}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Indexed Countries</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
              {idx.indexedCountryCount}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Indexed Published Articles</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
              {idx.indexedPublicArticleCount}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Last rebuilt: {formatAdminDateTime(idx.lastRebuiltAt)}
            </div>
          </div>
        </div>

        {/* Diagnostics */}
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Search Indexing Diagnostics & Integrity Checks ({idx.diagnostics.length})
            </h3>
          </div>
          {idx.diagnostics.length === 0 ? (
            <div className="p-5 text-xs text-emerald-800">
              Zero indexing errors, duplicate published titles, or uncleared public media conflicts detected.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {idx.diagnostics.map((d, i) => (
                <div key={`${d.recordId}-${i}`} className="px-5 py-3 text-xs flex items-center justify-between gap-3">
                  <div>
                    <span className={d.severity === 'error' ? 'font-bold text-red-700' : 'font-bold text-amber-700'}>
                      {d.severity.toUpperCase()} · {d.code}
                    </span>
                    <div className="text-slate-700 mt-0.5">{d.message}</div>
                  </div>
                  <span className="font-mono text-slate-500">{d.recordId}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Synonyms & Exclusions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Alternative Titles & Search Synonyms</h3>
            {canManageSearch && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await artopediaCmsApi.addSearchSynonym({
                      canonicalTerm: synForm.canonicalTerm,
                      synonyms: synForm.synonymsText.split(',').map((s) => s.trim()).filter(Boolean),
                      targetRecordId: synForm.targetRecordId || undefined,
                    });
                    setSynForm({ canonicalTerm: '', synonymsText: '', targetRecordId: '' });
                    await onMutated('Added search synonym mapping.');
                  } catch (err: any) {
                    onError(err?.message);
                  }
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  required
                  value={synForm.canonicalTerm}
                  onChange={(e) => setSynForm({ ...synForm, canonicalTerm: e.target.value })}
                  placeholder="Canonical term (e.g. Watercolour Painting)"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  value={synForm.synonymsText}
                  onChange={(e) => setSynForm({ ...synForm, synonymsText: e.target.value })}
                  placeholder="Synonyms / transliterations, comma-separated (e.g. Aquarelle, Watercolor)"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#0B1E38] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  Save Synonym Rule
                </button>
              </form>
            )}
            <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
              {idx.synonyms.length === 0 ? (
                <div className="text-xs text-slate-500 py-2">No custom synonym rules configured yet.</div>
              ) : (
                idx.synonyms.map((s) => (
                  <div key={s.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <strong className="text-slate-900">{s.canonicalTerm}</strong>
                      <span className="text-slate-400 mx-1.5">→</span>
                      <span className="text-slate-600">{s.synonyms.join(', ')}</span>
                    </div>
                    {canManageSearch && (
                      <button
                        type="button"
                        onClick={async () => {
                          await artopediaCmsApi.deleteSearchSynonym(s.id);
                          await onMutated('Removed synonym rule.');
                        }}
                        className="text-slate-400 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Excluded Records ({idx.excludedRecordIds.length})</h3>
            <p className="text-xs text-slate-500">
              Explicitly exclude specific record IDs from public search results (all non-published articles are automatically excluded).
            </p>
            {canManageSearch && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={excludeInputId}
                  onChange={(e) => setExcludeInputId(e.target.value)}
                  placeholder="Enter Record ID (e.g. AO-ART-...)"
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!excludeInputId.trim()) return;
                    try {
                      await artopediaCmsApi.toggleSearchExclusion(excludeInputId.trim(), true);
                      setExcludeInputId('');
                      await onMutated('Excluded record from public search index.');
                    } catch (err: any) {
                      onError(err?.message);
                    }
                  }}
                  className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  Exclude
                </button>
              </div>
            )}
            <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
              {idx.excludedRecordIds.length === 0 ? (
                <div className="text-xs text-slate-500 py-2">No explicit manual exclusions active.</div>
              ) : (
                idx.excludedRecordIds.map((id) => (
                  <div key={id} className="py-2 flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-800">{id}</span>
                    {canManageSearch && (
                      <button
                        type="button"
                        onClick={async () => {
                          await artopediaCmsApi.toggleSearchExclusion(id, false);
                          await onMutated(`Restored ${id} to search index.`);
                        }}
                        className="text-xs font-semibold text-[#0A2566] cursor-pointer"
                      >
                        Restore
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MODULE 12: MEDIA & IMAGE LIBRARY (Copyright & Licence Enforced)
  // =========================================================================
  const handleSelectMediaFile = (file: File) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      onError('Only JPEG, PNG, and WebP raster images are permitted.');
      return;
    }
    if (file.size > 4.5 * 1024 * 1024) {
      onError('Image exceeds the 4.5 MB upload limit.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setMediaFileDataUrl(String(reader.result || ''));
      setMediaForm((prev) => ({ ...prev, fileName: file.name }));
    };
    reader.readAsDataURL(file);
  };

  const handleUploadMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaFileDataUrl) {
      onError('Select a JPEG, PNG, or WebP file first.');
      return;
    }
    try {
      setBusy(true);
      const res = await artopediaCmsApi.uploadMedia({
        dataUrl: mediaFileDataUrl,
        ...mediaForm,
      });
      setShowUploadForm(false);
      setMediaFileDataUrl('');
      setMediaForm({
        fileName: '',
        category: 'artwork_image',
        caption: '',
        creatorOrPhotographer: '',
        copyrightOwner: '',
        licenceType: 'Creative Commons CC BY-SA 4.0',
        sourceUrl: '',
        permissionStatus: 'pending_clearance',
        altText: '',
      });
      await onMutated(`Uploaded media asset ${res.asset.id} to server media store.`);
    } catch (err: any) {
      onError(err?.message || 'Failed to upload media asset.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Artopedia Media & Image Library</h2>
          <p className="text-sm text-slate-600 mt-1">
            Central rights-managed repository for artworks, historical photographs, instruments, diagrams, and archival documents. Uncleared assets cannot be published publicly.
          </p>
        </div>
        {canUploadMedia && (
          <button
            type="button"
            onClick={() => setShowUploadForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload Media Asset</span>
          </button>
        )}
      </div>

      {showUploadForm && (
        <form onSubmit={handleUploadMedia} className="rounded-xl border border-slate-300 bg-white p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Upload Rights-Documented Image (JPG / PNG / WebP)</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Image File *</label>
              <input
                type="file"
                required
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleSelectMediaFile(f);
                }}
                className="w-full text-xs text-slate-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Media Category *</label>
              <select
                value={mediaForm.category}
                onChange={(e) =>
                  setMediaForm({ ...mediaForm, category: e.target.value as CmsMediaCategory })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {(Object.keys(CMS_MEDIA_CATEGORY_LABELS) as CmsMediaCategory[]).map((k) => (
                  <option key={k} value={k}>
                    {CMS_MEDIA_CATEGORY_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Permission Status</label>
              <select
                value={mediaForm.permissionStatus}
                onChange={(e) =>
                  setMediaForm({
                    ...mediaForm,
                    permissionStatus: e.target.value as CmsMediaPermissionStatus,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {(Object.keys(CMS_MEDIA_PERMISSION_LABELS) as CmsMediaPermissionStatus[]).map((k) => (
                  <option key={k} value={k}>
                    {CMS_MEDIA_PERMISSION_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Creator / Photographer *</label>
              <input
                type="text"
                required
                value={mediaForm.creatorOrPhotographer}
                onChange={(e) => setMediaForm({ ...mediaForm, creatorOrPhotographer: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Copyright Owner *</label>
              <input
                type="text"
                required
                value={mediaForm.copyrightOwner}
                onChange={(e) => setMediaForm({ ...mediaForm, copyrightOwner: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Licence Type *</label>
              <input
                type="text"
                required
                value={mediaForm.licenceType}
                onChange={(e) => setMediaForm({ ...mediaForm, licenceType: e.target.value })}
                placeholder="Public Domain / CC BY-SA 4.0 / Written Institutional Permission"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Caption *</label>
              <input
                type="text"
                required
                value={mediaForm.caption}
                onChange={(e) => setMediaForm({ ...mediaForm, caption: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Accessible Alt Text *</label>
              <input
                type="text"
                required
                value={mediaForm.altText}
                onChange={(e) => setMediaForm({ ...mediaForm, altText: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Source Archive URL (Optional)</label>
              <input
                type="url"
                value={mediaForm.sourceUrl}
                onChange={(e) => setMediaForm({ ...mediaForm, sourceUrl: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowUploadForm(false)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-[#0B1E38] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {busy ? 'Uploading…' : 'Upload & Register Media'}
            </button>
          </div>
        </form>
      )}

      {cmsState.media.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No media assets uploaded yet. Upload rights-documented artwork images, instruments, or diagrams to attach across articles.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cmsState.media.map((m) => (
            <div key={m.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
              <div className="h-40 bg-slate-100 border-b border-slate-200 flex items-center justify-center overflow-hidden">
                <img
                  src={m.url}
                  alt={m.altText}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4 space-y-1.5 text-xs flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="font-semibold text-slate-900 truncate">{m.fileName}</div>
                  <div className="text-slate-500">
                    <span className="font-mono">{m.id}</span>
                    <span className="mx-1.5">·</span>
                    <span>{CMS_MEDIA_CATEGORY_LABELS[m.category]}</span>
                  </div>
                  <div className="text-slate-700">{m.caption}</div>
                  <div className="text-slate-500">
                    © {m.copyrightOwner} · {m.licenceType}
                  </div>
                  <div className="font-medium text-slate-800 pt-1">
                    Rights: {CMS_MEDIA_PERMISSION_LABELS[m.permissionStatus]}
                  </div>
                </div>
                {canApproveMedia && (
                  <div className="pt-3 mt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <select
                      value={m.permissionStatus}
                      onChange={async (e) => {
                        try {
                          await artopediaCmsApi.updateMedia(m.id, {
                            permissionStatus: e.target.value as CmsMediaPermissionStatus,
                          });
                          await onMutated(`Updated rights status for ${m.id}.`);
                        } catch (err: any) {
                          onError(err?.message);
                        }
                      }}
                      className="flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                    >
                      {(Object.keys(CMS_MEDIA_PERMISSION_LABELS) as CmsMediaPermissionStatus[]).map((k) => (
                        <option key={k} value={k}>
                          {CMS_MEDIA_PERMISSION_LABELS[k]}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await artopediaCmsApi.deleteMedia(m.id);
                          await onMutated(`Deleted unreferenced media ${m.id}.`);
                        } catch (err: any) {
                          onError(err?.message);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-700 cursor-pointer"
                      aria-label="Delete media asset"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
