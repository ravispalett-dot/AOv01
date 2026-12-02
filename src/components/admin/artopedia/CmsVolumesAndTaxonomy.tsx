import React, { useMemo, useState } from 'react';
import {
  roleHasPermission,
  type CmsBootstrapPayload,
  type CmsClassificationStatus,
} from '../../../types/artopediaCmsTypes';
import { artopediaCmsApi } from '../../../services/artopediaCmsApi';
import type {
  UnifiedDisciplineRecord,
  UnifiedVolumeRecord,
} from './cmsMergeHelpers';
import { Archive, GitMerge, Plus, RotateCcw, Search, Upload } from 'lucide-react';

interface Props {
  mode: 'volumes' | 'disciplines' | 'art-forms';
  cmsState: CmsBootstrapPayload;
  volumes: UnifiedVolumeRecord[];
  disciplines: UnifiedDisciplineRecord[];
  onMutated: (message: string) => Promise<void>;
  onError: (message: string) => void;
}

const PAGE_SIZE = 20;

export const CmsVolumesAndTaxonomy: React.FC<Props> = ({
  mode,
  cmsState,
  volumes,
  disciplines,
  onMutated,
  onError,
}) => {
  const actor = cmsState.currentUser;
  const canManageAllVolumes = roleHasPermission(actor.role, 'manage_all_volumes');
  const canManageAssignedVolumes = roleHasPermission(actor.role, 'manage_assigned_volumes');
  const canManageClassification = roleHasPermission(actor.role, 'manage_classification');

  // Volume state
  const [editingVolume, setEditingVolume] = useState<Partial<UnifiedVolumeRecord> | null>(null);
  const [volumeBusy, setVolumeBusy] = useState(false);

  // Taxonomy state
  const [searchQuery, setSearchQuery] = useState('');
  const [volumeFilter, setVolumeFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [editingDisc, setEditingDisc] = useState<Partial<UnifiedDisciplineRecord> | null>(null);
  const [altNamesInput, setAltNamesInput] = useState('');
  const [mergeSource, setMergeSource] = useState<UnifiedDisciplineRecord | null>(null);
  const [mergeTargetId, setMergeTargetId] = useState('');
  const [mergeReason, setMergeReason] = useState('');
  const [discBusy, setDiscBusy] = useState(false);

  const volumeEditorsPool = useMemo(
    () =>
      cmsState.contributors.filter(
        (c) =>
          c.status === 'active' &&
          (c.role === 'volume_editor' || c.role === 'editor_in_chief' || c.role === 'super_admin')
      ),
    [cmsState.contributors]
  );

  // =========================================================================
  // MODULE 2: VOLUME MANAGEMENT
  // =========================================================================
  const handleVolumeCoverUpload = async (file: File) => {
    if (!editingVolume) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      onError('Only JPEG, PNG, or WebP images are permitted for volume covers.');
      return;
    }
    if (file.size > 4.5 * 1024 * 1024) {
      onError('Volume cover image must be under 4.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        setVolumeBusy(true);
        const res = await artopediaCmsApi.uploadMedia({
          dataUrl: String(reader.result || ''),
          fileName: file.name,
          category: 'artwork_image',
          caption: `Representative cover for ${editingVolume.title || 'Artopedia Volume'}`,
          creatorOrPhotographer: actor.name,
          copyrightOwner: 'ArtistOcean Artopedia Editorial Archive',
          licenceType: 'Editorial Publication Licence',
          permissionStatus: canManageAllVolumes ? 'cleared_written_permission' : 'pending_clearance',
          altText: `Cover image for ${editingVolume.title || 'Artopedia Volume'}`,
        });
        setEditingVolume((prev) =>
          prev
            ? { ...prev, coverImageUrl: res.asset.url, coverMediaId: res.asset.id }
            : prev
        );
        await onMutated(`Uploaded cover image ${res.asset.id} to Media Library.`);
      } catch (err: any) {
        onError(err?.message || 'Failed to upload volume cover.');
      } finally {
        setVolumeBusy(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveVolume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVolume || !editingVolume.title?.trim()) {
      onError('Volume title is required.');
      return;
    }
    try {
      setVolumeBusy(true);
      await artopediaCmsApi.saveVolume({
        id: editingVolume.id,
        order: Number(editingVolume.order) || volumes.length + 1,
        romanNumeral: editingVolume.romanNumeral || String(volumes.length + 1),
        title: editingVolume.title.trim(),
        slug: editingVolume.slug,
        family: editingVolume.family || 'visual-spatial',
        description: editingVolume.description || '',
        academicIntroduction: editingVolume.academicIntroduction || '',
        scopeNote: editingVolume.scopeNote || '',
        coverImageUrl: editingVolume.coverImageUrl,
        coverMediaId: editingVolume.coverMediaId,
        assignedEditorIds: editingVolume.assignedEditorIds || [],
        visibility: editingVolume.visibility || 'public',
        archived: Boolean(editingVolume.archived),
        isCustom: editingVolume.isCustom ?? !editingVolume.id,
      });
      setEditingVolume(null);
      await onMutated('Saved encyclopedia volume configuration.');
    } catch (err: any) {
      onError(err?.message || 'Failed to save volume.');
    } finally {
      setVolumeBusy(false);
    }
  };

  const handleToggleArchiveVolume = async (vol: UnifiedVolumeRecord) => {
    try {
      setVolumeBusy(true);
      await artopediaCmsApi.archiveVolume(vol.id, {
        archived: !vol.archived,
        title: vol.title,
        order: vol.order,
        romanNumeral: vol.romanNumeral,
        slug: vol.slug,
        description: vol.description,
      });
      await onMutated(
        vol.archived
          ? `Restored Volume ${vol.romanNumeral}: ${vol.title}.`
          : `Archived Volume ${vol.romanNumeral}: ${vol.title}.`
      );
    } catch (err: any) {
      onError(err?.message || 'Failed to update archive status.');
    } finally {
      setVolumeBusy(false);
    }
  };

  if (mode === 'volumes') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Volume Management</h2>
            <p className="text-sm text-slate-600 mt-1">
              Manage all {volumes.length} encyclopedia volumes, ordering, visibility, cover imagery, and Volume Editor assignments. Hard-deletion is blocked to protect published references.
            </p>
          </div>
          {canManageAllVolumes && (
            <button
              type="button"
              onClick={() =>
                setEditingVolume({
                  order: volumes.length + 1,
                  romanNumeral: String(volumes.length + 1),
                  title: '',
                  family: 'visual-spatial',
                  description: '',
                  academicIntroduction: '',
                  scopeNote: '',
                  assignedEditorIds: [],
                  visibility: 'editorial_only',
                  archived: false,
                  isCustom: true,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Volume</span>
            </button>
          )}
        </div>

        {/* Inline Edit / Create Drawer */}
        {editingVolume && (
          <form
            onSubmit={handleSaveVolume}
            className="rounded-xl border border-slate-300 bg-white p-6 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingVolume.id ? `Edit Volume ${editingVolume.romanNumeral}: ${editingVolume.title}` : 'Create Additional Encyclopedia Volume'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingVolume(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Volume Title *</label>
                <input
                  type="text"
                  required
                  value={editingVolume.title || ''}
                  onChange={(e) => setEditingVolume({ ...editingVolume, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1E38]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Roman Numeral</label>
                <input
                  type="text"
                  value={editingVolume.romanNumeral || ''}
                  onChange={(e) => setEditingVolume({ ...editingVolume, romanNumeral: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1E38]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Display Order</label>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={editingVolume.order ?? 1}
                  onChange={(e) => setEditingVolume({ ...editingVolume, order: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0B1E38]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Discipline Family</label>
                <select
                  value={editingVolume.family || 'visual-spatial'}
                  onChange={(e) =>
                    setEditingVolume({
                      ...editingVolume,
                      family: e.target.value as UnifiedVolumeRecord['family'],
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
                >
                  <option value="visual-spatial">Visual & Spatial</option>
                  <option value="performing-literary">Performing & Literary</option>
                  <option value="craft-culture">Craft & Culture</option>
                  <option value="media-emerging">Media & Emerging</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Publication Visibility</label>
                <select
                  value={editingVolume.visibility || 'public'}
                  onChange={(e) =>
                    setEditingVolume({
                      ...editingVolume,
                      visibility: e.target.value as UnifiedVolumeRecord['visibility'],
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
                >
                  <option value="public">Public Encyclopedia</option>
                  <option value="editorial_only">Editorial Directory Only</option>
                  <option value="hidden">Hidden (Unpublished)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Cover Image Upload</label>
                <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload JPG / PNG / WebP</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleVolumeCoverUpload(f);
                    }}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Volume Description</label>
              <textarea
                rows={2}
                value={editingVolume.description || ''}
                onChange={(e) => setEditingVolume({ ...editingVolume, description: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1E38]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Introduction</label>
              <textarea
                rows={3}
                value={editingVolume.academicIntroduction || ''}
                onChange={(e) =>
                  setEditingVolume({ ...editingVolume, academicIntroduction: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1E38]"
              />
            </div>

            {canManageAllVolumes && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Assigned Volume Editors
                </label>
                <div className="flex flex-wrap gap-2">
                  {volumeEditorsPool.map((ed) => {
                    const selected = (editingVolume.assignedEditorIds || []).includes(ed.id);
                    return (
                      <button
                        key={ed.id}
                        type="button"
                        onClick={() => {
                          const current = editingVolume.assignedEditorIds || [];
                          const next = selected
                            ? current.filter((x) => x !== ed.id)
                            : [...current, ed.id];
                          setEditingVolume({ ...editingVolume, assignedEditorIds: next });
                        }}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#0B1E38] bg-[#0B1E38] text-white'
                            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {ed.name} ({ed.role.replace('_', ' ')})
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingVolume(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={volumeBusy}
                className="rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                {volumeBusy ? 'Saving…' : 'Save Volume'}
              </button>
            </div>
          </form>
        )}

        {/* Volume Registry Table */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 w-16">Order</th>
                  <th className="py-3 px-4">Volume</th>
                  <th className="py-3 px-4 text-right">Disciplines</th>
                  <th className="py-3 px-4 text-right">Articles</th>
                  <th className="py-3 px-4">Visibility</th>
                  <th className="py-3 px-4">Assigned Editors</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {volumes.map((vol) => {
                  const discCount = disciplines.filter(
                    (d) => d.status === 'active' && d.primaryVolumeId === vol.id
                  ).length;
                  const artCount = cmsState.articles.filter((a) => a.volumeId === vol.id).length;
                  const pubCount = cmsState.articles.filter(
                    (a) => a.volumeId === vol.id && a.workflowStage === 'published'
                  ).length;
                  const canEditThis =
                    canManageAllVolumes ||
                    (canManageAssignedVolumes && actor.assignedVolumeIds.includes(vol.id));
                  const editorNames = cmsState.contributors
                    .filter((c) => vol.assignedEditorIds.includes(c.id))
                    .map((c) => c.name);

                  return (
                    <tr key={vol.id} className={vol.archived ? 'bg-slate-50/70 opacity-75' : 'hover:bg-slate-50'}>
                      <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600">
                        {String(vol.order).padStart(2, '0')} · {vol.romanNumeral}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {vol.coverImageUrl ? (
                            <img
                              src={vol.coverImageUrl}
                              alt={vol.title}
                              referrerPolicy="no-referrer"
                              className="h-10 w-14 rounded object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="h-10 w-14 rounded bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-mono text-slate-500 shrink-0">
                              {vol.romanNumeral}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900">{vol.title}</div>
                            <div className="text-xs text-slate-500 truncate max-w-md">{vol.description}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                        {discCount}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                        {pubCount}/{artCount}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 whitespace-nowrap">
                        {vol.archived
                          ? 'Archived'
                          : vol.visibility === 'public'
                          ? 'Public'
                          : vol.visibility === 'editorial_only'
                          ? 'Editorial Only'
                          : 'Hidden'}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {editorNames.length > 0 ? editorNames.join(', ') : 'Unassigned'}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {canEditThis && (
                            <button
                              type="button"
                              onClick={() => setEditingVolume(vol)}
                              className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 cursor-pointer"
                            >
                              Edit
                            </button>
                          )}
                          {canManageAllVolumes && (
                            <button
                              type="button"
                              disabled={volumeBusy}
                              onClick={() => handleToggleArchiveVolume(vol)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 cursor-pointer"
                            >
                              {vol.archived ? (
                                <>
                                  <RotateCcw className="h-3 w-3" />
                                  <span>Restore</span>
                                </>
                              ) : (
                                <>
                                  <Archive className="h-3 w-3" />
                                  <span>Archive</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MODULES 3 & 4: DISCIPLINES & ART FORMS CLASSIFICATION MANAGEMENT
  // =========================================================================
  const isArtFormsMode = mode === 'art-forms';

  const filteredDisciplines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return disciplines.filter((d) => {
      if (isArtFormsMode) {
        const isArtFormLike =
          d.level === 'L4' ||
          d.level === 'L5' ||
          d.level === 'L6' ||
          d.entityKind !== 'discipline';
        if (!isArtFormLike) return false;
      } else {
        if (levelFilter === 'all' && d.level !== 'L2' && d.level !== 'L3' && d.entityKind !== 'discipline') {
          // Still show all when searching, otherwise focus on disciplines/sub-disciplines
          if (!q) return false;
        }
      }
      if (volumeFilter !== 'all' && d.primaryVolumeId !== volumeFilter && !d.relatedVolumeIds.includes(volumeFilter)) {
        return false;
      }
      if (levelFilter !== 'all' && d.level !== levelFilter) return false;
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (q) {
        const hay = `${d.id} ${d.code} ${d.title} ${d.alternativeNames.map((a) => a.term).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [disciplines, isArtFormsMode, searchQuery, volumeFilter, levelFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredDisciplines.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filteredDisciplines.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openDisciplineEditor = (rec?: UnifiedDisciplineRecord) => {
    if (rec) {
      setEditingDisc({ ...rec });
      setAltNamesInput(rec.alternativeNames.map((a) => a.term).join(', '));
    } else {
      const defaultVol =
        actor.role === 'volume_editor' && actor.assignedVolumeIds[0]
          ? actor.assignedVolumeIds[0]
          : volumes[0]?.id || 'artopedia-vol-01';
      setEditingDisc({
        title: '',
        level: isArtFormsMode ? 'L4' : 'L2',
        entityKind: isArtFormsMode ? 'art-form' : 'discipline',
        parentId: null,
        primaryVolumeId: defaultVol,
        relatedVolumeIds: [],
        introduction: '',
        scopeDefinition: '',
        traditions: [],
        status: 'active',
        researchStatus: 'Taxonomy Indexed — Academic Research Pending',
        isCustom: true,
      });
      setAltNamesInput('');
    }
  };

  const handleSaveDiscipline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDisc?.title?.trim() || !editingDisc.primaryVolumeId) {
      onError('Title and primary encyclopedia volume are required.');
      return;
    }
    try {
      setDiscBusy(true);
      const parsedAlts = altNamesInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((term) => ({ term, kind: 'alternative-name' as const }));

      await artopediaCmsApi.saveDiscipline({
        ...editingDisc,
        title: editingDisc.title.trim(),
        primaryVolumeId: editingDisc.primaryVolumeId,
        alternativeNames: parsedAlts,
      });
      setEditingDisc(null);
      await onMutated(`Saved classification record "${editingDisc.title.trim()}".`);
    } catch (err: any) {
      onError(err?.message || 'Failed to save classification record.');
    } finally {
      setDiscBusy(false);
    }
  };

  const handleConfirmMerge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mergeSource || !mergeTargetId) {
      onError('Select a canonical target record to merge into.');
      return;
    }
    const target = disciplines.find((d) => d.id === mergeTargetId);
    if (!target) return;
    try {
      setDiscBusy(true);
      const res = await artopediaCmsApi.mergeDiscipline({
        sourceId: mergeSource.id,
        targetId: target.id,
        sourceTitle: mergeSource.title,
        targetTitle: target.title,
        primaryVolumeId: mergeSource.primaryVolumeId,
        reason: mergeReason || `Merged duplicate "${mergeSource.title}" into "${target.title}"`,
      });
      setMergeSource(null);
      setMergeTargetId('');
      setMergeReason('');
      await onMutated(
        `Merged "${mergeSource.title}" into "${target.title}" (${res.remappedCount} references updated).`
      );
    } catch (err: any) {
      onError(err?.message || 'Failed to merge records.');
    } finally {
      setDiscBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {isArtFormsMode
              ? 'Art Forms, Styles, Techniques & Specialisations'
              : 'Discipline & Sub-discipline Classification'}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {isArtFormsMode
              ? 'Manage L4 Art Forms, L5 Styles & Traditions, L6 Specialisations, Movements, and Techniques with permanent canonical IDs.'
              : 'Manage L2 Major Disciplines and L3 Sub-disciplines, parent-child links, cross-volume assignments, duplicate merges, and disputed/obsolete flags.'}
          </p>
        </div>
        {canManageClassification && (
          <button
            type="button"
            onClick={() => openDisciplineEditor()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{isArtFormsMode ? 'Add Art Form / Technique' : 'Add Discipline'}</span>
          </button>
        )}
      </div>

      {/* Create / Edit Classification Form */}
      {editingDisc && (
        <form
          onSubmit={handleSaveDiscipline}
          className="rounded-xl border border-slate-300 bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-base font-bold text-slate-900">
              {editingDisc.id ? `Edit Record [${editingDisc.id}]` : 'New Classification Record'}
            </h3>
            <button
              type="button"
              onClick={() => setEditingDisc(null)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Canonical Title *</label>
              <input
                type="text"
                required
                value={editingDisc.title || ''}
                onChange={(e) => setEditingDisc({ ...editingDisc, title: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hierarchy Level</label>
              <select
                value={editingDisc.level || 'L2'}
                onChange={(e) =>
                  setEditingDisc({
                    ...editingDisc,
                    level: e.target.value as UnifiedDisciplineRecord['level'],
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="L2">L2 — Major Discipline</option>
                <option value="L3">L3 — Sub-discipline</option>
                <option value="L4">L4 — Art Form</option>
                <option value="L5">L5 — Style / Tradition</option>
                <option value="L6">L6 — Specialisation</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Entity Kind</label>
              <select
                value={editingDisc.entityKind || 'discipline'}
                onChange={(e) =>
                  setEditingDisc({
                    ...editingDisc,
                    entityKind: e.target.value as UnifiedDisciplineRecord['entityKind'],
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="discipline">Discipline</option>
                <option value="art-form">Art Form</option>
                <option value="style-tradition">Style / Tradition</option>
                <option value="movement">Historical Movement</option>
                <option value="technique">Technique / Methodology</option>
                <option value="professional-role">Professional Role</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Volume *</label>
              <select
                value={editingDisc.primaryVolumeId || ''}
                onChange={(e) => setEditingDisc({ ...editingDisc, primaryVolumeId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {volumes.map((v) => (
                  <option key={v.id} value={v.id}>
                    Vol. {v.romanNumeral} — {v.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Parent Classification (Optional)</label>
              <select
                value={editingDisc.parentId || ''}
                onChange={(e) =>
                  setEditingDisc({ ...editingDisc, parentId: e.target.value || null })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">None (Top-level in volume)</option>
                {disciplines
                  .filter((d) => d.status === 'active' && d.id !== editingDisc.id)
                  .map((d) => (
                    <option key={d.id} value={d.id}>
                      [{d.level}] {d.title} ({d.code})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Classification Status</label>
              <select
                value={editingDisc.status || 'active'}
                onChange={(e) =>
                  setEditingDisc({
                    ...editingDisc,
                    status: e.target.value as CmsClassificationStatus,
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="active">Active</option>
                <option value="disputed">Disputed Classification</option>
                <option value="obsolete">Obsolete / Deprecated</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Alternative Names / Translations (comma-separated)
              </label>
              <input
                type="text"
                value={altNamesInput}
                onChange={(e) => setAltNamesInput(e.target.value)}
                placeholder="e.g. Aquarelle, Jalrang, Water-colour"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Dispute / Obsolete Editorial Note (if applicable)
              </label>
              <input
                type="text"
                value={editingDisc.disputeOrObsoleteNote || ''}
                onChange={(e) =>
                  setEditingDisc({ ...editingDisc, disputeOrObsoleteNote: e.target.value })
                }
                placeholder="Scholarly rationale for disputed or obsolete status"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Additional Cross-Disciplinary Volumes
            </label>
            <div className="flex flex-wrap gap-1.5">
              {volumes
                .filter((v) => v.id !== editingDisc.primaryVolumeId)
                .map((v) => {
                  const selected = (editingDisc.relatedVolumeIds || []).includes(v.id);
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        const curr = editingDisc.relatedVolumeIds || [];
                        const next = selected ? curr.filter((x) => x !== v.id) : [...curr, v.id];
                        setEditingDisc({ ...editingDisc, relatedVolumeIds: next });
                      }}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                        selected
                          ? 'border-[#0B1E38] bg-[#0B1E38] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Vol. {v.romanNumeral}
                    </button>
                  );
                })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Scope Definition & Introduction</label>
            <textarea
              rows={2}
              value={editingDisc.scopeDefinition || ''}
              onChange={(e) => setEditingDisc({ ...editingDisc, scopeDefinition: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setEditingDisc(null)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={discBusy}
              className="rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              {discBusy ? 'Saving…' : 'Save Classification'}
            </button>
          </div>
        </form>
      )}

      {/* Merge Duplicate Modal Panel */}
      {mergeSource && (
        <form
          onSubmit={handleConfirmMerge}
          className="rounded-xl border border-amber-300 bg-amber-50/40 p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Merge Duplicate Record: {mergeSource.title} ({mergeSource.id})
            </h3>
            <button
              type="button"
              onClick={() => setMergeSource(null)}
              className="text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Close
            </button>
          </div>
          <p className="text-xs text-slate-700">
            Merging preserves the permanent ID ({mergeSource.id}) as status &ldquo;merged&rdquo; and remaps all child classifications and articles to the canonical target record.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Canonical Target Record *</label>
              <select
                required
                value={mergeTargetId}
                onChange={(e) => setMergeTargetId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">Select canonical target…</option>
                {disciplines
                  .filter((d) => d.status === 'active' && d.id !== mergeSource.id)
                  .map((d) => (
                    <option key={d.id} value={d.id}>
                      [{d.level}] {d.title} ({d.id})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Editorial Merge Reason</label>
              <input
                type="text"
                value={mergeReason}
                onChange={(e) => setMergeReason(e.target.value)}
                placeholder="Duplicate entry consolidated into canonical term"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setMergeSource(null)}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={discBusy}
              className="rounded-lg bg-[#0B1E38] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              Confirm Merge
            </button>
          </div>
        </form>
      )}

      {/* Filters Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by title, permanent ID, code, or alternative name…"
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0B1E38]"
          />
        </div>
        <select
          value={volumeFilter}
          onChange={(e) => {
            setVolumeFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800"
        >
          <option value="all">All Volumes</option>
          {volumes.map((v) => (
            <option key={v.id} value={v.id}>
              Vol. {v.romanNumeral} — {v.title}
            </option>
          ))}
        </select>
        <select
          value={levelFilter}
          onChange={(e) => {
            setLevelFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800"
        >
          <option value="all">All Levels</option>
          <option value="L2">L2 Major Discipline</option>
          <option value="L3">L3 Sub-discipline</option>
          <option value="L4">L4 Art Form</option>
          <option value="L5">L5 Style / Tradition</option>
          <option value="L6">L6 Specialisation</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="disputed">Disputed</option>
          <option value="obsolete">Obsolete</option>
          <option value="merged">Merged</option>
        </select>
      </div>

      {/* Classification Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span className="font-mono tabular-nums">
            Showing {paginatedRows.length} of {filteredDisciplines.length} records
          </span>
          <span className="font-mono tabular-nums">
            Page {safePage} / {totalPages}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Permanent ID</th>
                <th className="py-2.5 px-4">Title & Alternatives</th>
                <th className="py-2.5 px-4">Level / Kind</th>
                <th className="py-2.5 px-4">Primary Volume</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {paginatedRows.map((d) => {
                const vol = volumes.find((v) => v.id === d.primaryVolumeId);
                return (
                  <tr key={d.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-mono text-xs text-slate-500 whitespace-nowrap">
                      {d.id}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="font-semibold text-slate-900">{d.title}</div>
                      {d.alternativeNames.length > 0 && (
                        <div className="text-xs text-slate-500 mt-0.5">
                          Alt: {d.alternativeNames.map((a) => a.term).join(', ')}
                        </div>
                      )}
                      {d.mergedIntoId && (
                        <div className="text-xs text-amber-700 mt-0.5">
                          Merged into {d.mergedIntoId}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                      <span className="font-mono font-semibold">{d.level}</span>
                      <span className="mx-1.5 text-slate-400">·</span>
                      <span>{d.entityKind}</span>
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-700">
                      {vol ? `Vol. ${vol.romanNumeral}: ${vol.title}` : d.primaryVolumeId}
                      {d.relatedVolumeIds.length > 0 && (
                        <span className="text-slate-500"> (+{d.relatedVolumeIds.length} cross-vol)</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-xs font-medium whitespace-nowrap">
                      <span
                        className={
                          d.status === 'active'
                            ? 'text-emerald-700'
                            : d.status === 'disputed'
                            ? 'text-amber-700'
                            : 'text-slate-500'
                        }
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      {canManageClassification && (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDisciplineEditor(d)}
                            className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 cursor-pointer"
                          >
                            Edit
                          </button>
                          {d.status === 'active' && (
                            <button
                              type="button"
                              onClick={() => setMergeSource(d)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 cursor-pointer"
                              title="Merge duplicate into canonical record"
                            >
                              <GitMerge className="h-3 w-3" />
                              <span>Merge</span>
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-5 py-3 border-t border-slate-200 flex items-center justify-between">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <span className="text-xs font-mono tabular-nums text-slate-600">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
