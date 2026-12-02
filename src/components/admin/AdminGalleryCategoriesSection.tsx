import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Images,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getSchoolGalleryImages } from '../../utils/schoolGallery';
import { isArtSchoolProfile } from '../../utils/schoolHeroGallery';

export const AdminGalleryCategoriesSection: React.FC = () => {
  const {
    creators,
    schoolGalleryCategories,
    addSchoolGalleryCategory,
    updateSchoolGalleryCategory,
    deleteSchoolGalleryCategory,
    reorderSchoolGalleryCategory,
    resetSchoolGalleryCategories,
  } = useApp();

  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');

  // Count how many Art School photographs currently use each category
  const usageStats = useMemo(() => {
    const schoolProfiles = creators.filter((c) => isArtSchoolProfile(c));
    const countsByCategory = new Map<string, number>();
    let totalImages = 0;
    let totalPublished = 0;

    for (const school of schoolProfiles) {
      const imgs = getSchoolGalleryImages(school);
      totalImages += imgs.length;
      for (const img of imgs) {
        if (img.isPublished) totalPublished += 1;
        countsByCategory.set(
          img.category,
          (countsByCategory.get(img.category) || 0) + 1
        );
      }
    }

    return {
      schoolCount: schoolProfiles.length,
      totalImages,
      totalPublished,
      countsByCategory,
    };
  }, [creators]);

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const created = addSchoolGalleryCategory(newName, newDescription);
    if (created) {
      setNewName('');
      setNewDescription('');
    }
  };

  const startEditing = (id: string, name: string, description?: string) => {
    setEditingId(id);
    setEditName(name);
    setEditDescription(description || '');
  };

  const handleSaveEdit = (id: string) => {
    updateSchoolGalleryCategory(id, {
      name: editName,
      description: editDescription,
    });
    setEditingId(null);
  };

  const activeCount = schoolGalleryCategories.filter((c) => c.isActive).length;

  return (
    <div className="space-y-6">
      {/* Header & Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0A2566]">
              <Images className="h-4 w-4" />
              <span>Art School Image Gallery Governance</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Gallery Categories
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
              Manage the official categories Art Schools use to organise campus infrastructure, studio classrooms, exhibitions, workshops, and student artwork. Renaming a category updates existing photos automatically.
            </p>
          </div>

          <button
            type="button"
            onClick={resetSchoolGalleryCategories}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors cursor-pointer self-start sm:self-center whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restore Defaults</span>
          </button>
        </div>

        {/* Clean Unboxed Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5">
          <div>
            <div className="text-xs text-slate-500">Active Categories</div>
            <div className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
              {activeCount} / {schoolGalleryCategories.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Art Schools</div>
            <div className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
              {usageStats.schoolCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Total Gallery Photos</div>
            <div className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
              {usageStats.totalImages}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Published Publicly</div>
            <div className="text-xl font-bold text-emerald-700 tabular-nums mt-0.5">
              {usageStats.totalPublished}
            </div>
          </div>
        </div>
      </div>

      {/* Add New Category Form */}
      <form
        onSubmit={handleAddCategory}
        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
      >
        <div>
          <h3 className="text-sm font-bold text-slate-900">Add New Gallery Category</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            New categories become immediately available in every Art School&apos;s Image Gallery manager.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Category Name *
            </label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g., Campus Library & Archives"
              maxLength={60}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0A2566]"
            />
          </div>
          <div className="md:col-span-6">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Short Description (Optional)
            </label>
            <input
              type="text"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Brief guidance on what photographs belong in this category"
              maxLength={140}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0A2566]"
            />
          </div>
          <div className="md:col-span-2 flex items-end">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0A2566] hover:bg-[#071A48] px-4 py-2.5 text-xs font-bold text-white onboarding-white-text transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>Add Category</span>
            </button>
          </div>
        </div>
      </form>

      {/* Category List Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900">
            Configured Categories ({schoolGalleryCategories.length})
          </h3>
          <span className="text-xs text-slate-500">
            Order controls dropdown and filter presentation
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {schoolGalleryCategories.map((cat, idx) => {
            const photoCount = usageStats.countsByCategory.get(cat.name) || 0;
            const isEditing = editingId === cat.id;

            return (
              <div
                key={cat.id}
                className={`px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  cat.isActive ? 'bg-white' : 'bg-slate-50/75'
                }`}
              >
                {isEditing ? (
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      maxLength={60}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:outline-none focus:border-[#0A2566]"
                      aria-label="Category name"
                    />
                    <input
                      type="text"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      maxLength={140}
                      placeholder="Short description"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-[#0A2566]"
                      aria-label="Category description"
                    />
                  </div>
                ) : (
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <span className="text-xs font-mono text-slate-400 tabular-nums w-5">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className={!cat.isActive ? 'line-through text-slate-400' : ''}>
                        {cat.name}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span
                        className={`text-xs font-medium ${
                          cat.isActive ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        {cat.isActive ? 'Active' : 'Hidden'}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-xs text-slate-500 tabular-nums">
                        {photoCount} {photoCount === 1 ? 'photo' : 'photos'}
                      </span>
                    </div>
                    {cat.description && (
                      <p className="text-xs text-slate-500 pl-7">{cat.description}</p>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(cat.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0A2566] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Save</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Cancel</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => reorderSchoolGalleryCategory(cat.id, 'up')}
                        disabled={idx === 0}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        title="Move up"
                        aria-label={`Move ${cat.name} up`}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => reorderSchoolGalleryCategory(cat.id, 'down')}
                        disabled={idx === schoolGalleryCategories.length - 1}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        title="Move down"
                        aria-label={`Move ${cat.name} down`}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSchoolGalleryCategory(cat.id, { isActive: !cat.isActive })
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                        title={cat.isActive ? 'Hide from new uploads' : 'Activate category'}
                        aria-label={cat.isActive ? `Hide ${cat.name}` : `Activate ${cat.name}`}
                      >
                        {cat.isActive ? (
                          <Eye className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditing(cat.id, cat.name, cat.description)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                        title="Edit category"
                        aria-label={`Edit ${cat.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSchoolGalleryCategory(cat.id)}
                        disabled={schoolGalleryCategories.length <= 1}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-rose-600 hover:bg-rose-50 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        title="Delete category"
                        aria-label={`Delete ${cat.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
