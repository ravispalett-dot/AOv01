import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckSquare,
  Expand,
  Eye,
  EyeOff,
  GripVertical,
  Images,
  Pencil,
  Plus,
  Search,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ArtSchoolGalleryImage, CreatorProfile } from '../types';
import { useApp } from '../context/AppContext';
import {
  getSchoolGalleryImages,
  MAX_GALLERY_FILE_SIZE_MB,
  optimizeGalleryImageFile,
  validateGalleryItemFields,
} from '../utils/schoolGallery';
import { SchoolGalleryLightbox } from './SchoolGalleryLightbox';

interface SchoolGalleryManagerTabProps {
  creator: CreatorProfile;
  accentColor?: string;
  onOpenPublicProfile?: () => void;
}

interface StagedGalleryUpload {
  tempId: string;
  imageUrl: string;
  aspectRatio: 'landscape' | 'portrait' | 'square';
  sizeKb: number;
  title: string;
  description: string;
  category: string;
  isPublished: boolean;
}

type StatusFilter = 'all' | 'published' | 'unpublished';
type SortOption = 'custom' | 'newest' | 'oldest' | 'title';

export const SchoolGalleryManagerTab: React.FC<SchoolGalleryManagerTabProps> = ({
  creator,
  accentColor = '#192868',
  onOpenPublicProfile,
}) => {
  const { updateCreatorProfile, schoolGalleryCategories, showToast } = useApp();
  const multiUploadInputRef = useRef<HTMLInputElement>(null);
  const replaceImageInputRef = useRef<HTMLInputElement>(null);

  const schoolName =
    creator.schoolDetails?.institutionName || creator.artistName || creator.name;

  const activeCategoryNames = useMemo(() => {
    const active = schoolGalleryCategories
      .filter((c) => c.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((c) => c.name);
    return active.length > 0 ? active : ['School Infrastructure'];
  }, [schoolGalleryCategories]);

  const galleryImages = useMemo(() => getSchoolGalleryImages(creator), [creator]);

  // Include any legacy/archived category still used by an existing photo so filters never hide items
  const allFilterCategories = useMemo(() => {
    const set = new Set<string>(activeCategoryNames);
    for (const img of galleryImages) {
      if (img.category) set.add(img.category);
    }
    return Array.from(set);
  }, [activeCategoryNames, galleryImages]);

  const publishedCount = useMemo(
    () => galleryImages.filter((i) => i.isPublished).length,
    [galleryImages]
  );
  const unpublishedCount = galleryImages.length - publishedCount;
  const usedCategoriesCount = useMemo(
    () => new Set(galleryImages.map((i) => i.category).filter(Boolean)).size,
    [galleryImages]
  );

  // Filters, search, sort & selection
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('custom');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkCategory, setBulkCategory] = useState<string>('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Multi-image upload & pre-publish staging state
  const [isUploadPanelOpen, setIsUploadPanelOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    active: boolean;
    completed: number;
    total: number;
    percent: number;
  }>({ active: false, completed: 0, total: 0, percent: 0 });
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [stagedUploads, setStagedUploads] = useState<StagedGalleryUpload[]>([]);
  const [batchCategoryForStaged, setBatchCategoryForStaged] = useState<string>(
    activeCategoryNames[0] || 'School Infrastructure'
  );

  // Drag-and-drop reorder state
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  // Edit modal state
  const [editingImage, setEditingImage] = useState<ArtSchoolGalleryImage | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editAspectRatio, setEditAspectRatio] = useState<
    'landscape' | 'portrait' | 'square'
  >('landscape');
  const [editIsPublished, setEditIsPublished] = useState(true);
  const [editErrors, setEditErrors] = useState<{
    title?: string;
    category?: string;
    description?: string;
  }>({});
  const [isReplacingPhoto, setIsReplacingPhoto] = useState(false);

  // Delete confirmation & Lightbox state
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[] | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const persistGallery = (nextImages: ArtSchoolGalleryImage[]) => {
    const normalized = nextImages.map((img, idx) => ({
      ...img,
      schoolProfileId: creator.id,
      sortOrder: idx,
    }));
    updateCreatorProfile(creator.id, {
      galleryImages: normalized,
      ...(creator.schoolDetails
        ? {
            schoolDetails: {
              ...creator.schoolDetails,
              galleryImages: normalized,
            },
          }
        : {}),
    });
  };

  // Filtered and sorted images for the management grid
  const visibleImages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = galleryImages.filter((img) => {
      if (statusFilter === 'published' && !img.isPublished) return false;
      if (statusFilter === 'unpublished' && img.isPublished) return false;
      if (categoryFilter !== 'All' && img.category !== categoryFilter) return false;
      if (q) {
        const hay = `${img.title} ${img.description || ''} ${img.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'newest') {
      return [...filtered].sort(
        (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      );
    }
    if (sortBy === 'oldest') {
      return [...filtered].sort(
        (a, b) => new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime()
      );
    }
    if (sortBy === 'title') {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    }
    return filtered;
  }, [galleryImages, statusFilter, categoryFilter, searchQuery, sortBy]);

  const canReorderDirectly =
    sortBy === 'custom' &&
    statusFilter === 'all' &&
    categoryFilter === 'All' &&
    searchQuery.trim() === '';

  const allVisibleSelected =
    visibleImages.length > 0 && visibleImages.every((img) => selectedIds.has(img.id));

  // Process one or multiple uploaded files into the pre-publish staging queue
  const processIncomingFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setIsUploadPanelOpen(true);
    setUploadErrors([]);
    setUploadProgress({ active: true, completed: 0, total: files.length, percent: 5 });

    const defaultCategory = batchCategoryForStaged || activeCategoryNames[0] || 'School Infrastructure';
    const nextStaged: StagedGalleryUpload[] = [];
    const errors: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const result = await optimizeGalleryImageFile(file, (filePct) => {
          const overall = Math.round(((i + filePct / 100) / files.length) * 100);
          setUploadProgress({
            active: true,
            completed: i,
            total: files.length,
            percent: Math.min(99, Math.max(5, overall)),
          });
        });

        nextStaged.push({
          tempId: `staged-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          imageUrl: result.dataUrl,
          aspectRatio: result.aspectRatio,
          sizeKb: result.sizeKb,
          title: result.suggestedTitle,
          description: '',
          category: defaultCategory,
          isPublished: true,
        });
      } catch (err: any) {
        errors.push(err?.message || `Could not upload "${file.name}".`);
      }
      setUploadProgress({
        active: true,
        completed: i + 1,
        total: files.length,
        percent: Math.round(((i + 1) / files.length) * 100),
      });
    }

    setUploadProgress({ active: false, completed: files.length, total: files.length, percent: 100 });
    if (errors.length > 0) {
      setUploadErrors(errors);
    }
    if (nextStaged.length > 0) {
      setStagedUploads((prev) => [...prev, ...nextStaged]);
      showToast(
        `${nextStaged.length} ${nextStaged.length === 1 ? 'image' : 'images'} ready to review and publish`
      );
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      void processIncomingFiles(e.target.files);
    }
    e.target.value = '';
  };

  const handleDropFiles = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void processIncomingFiles(e.dataTransfer.files);
    }
  };

  const updateStagedItem = (
    tempId: string,
    patch: Partial<StagedGalleryUpload>
  ) => {
    setStagedUploads((prev) =>
      prev.map((item) => (item.tempId === tempId ? { ...item, ...patch } : item))
    );
  };

  const removeStagedItem = (tempId: string) => {
    setStagedUploads((prev) => prev.filter((item) => item.tempId !== tempId));
  };

  const applyBatchCategoryToStaged = (cat: string) => {
    setBatchCategoryForStaged(cat);
    setStagedUploads((prev) => prev.map((item) => ({ ...item, category: cat })));
  };

  const commitStagedUploads = (forcePublished?: boolean) => {
    if (stagedUploads.length === 0) return;

    const missingTitle = stagedUploads.some((item) => !item.title.trim());
    if (missingTitle) {
      setUploadErrors(['Every staged photograph requires a title before saving.']);
      return;
    }

    const nowIso = new Date().toISOString();
    const newEntries: ArtSchoolGalleryImage[] = stagedUploads.map((staged, idx) => ({
      id: `gal-${creator.id}-${Date.now()}-${idx}`,
      schoolProfileId: creator.id,
      title: staged.title.trim(),
      description: staged.description.trim() || undefined,
      category: staged.category || activeCategoryNames[0] || 'School Infrastructure',
      imageUrl: staged.imageUrl,
      aspectRatio: staged.aspectRatio,
      isPublished: forcePublished !== undefined ? forcePublished : staged.isPublished,
      sortOrder: idx,
      uploadedAt: nowIso,
      updatedAt: nowIso,
    }));

    // Prepend newly added photographs and re-index sortOrder cleanly
    persistGallery([...newEntries, ...galleryImages]);
    const publishedAdded = newEntries.filter((n) => n.isPublished).length;
    setStagedUploads([]);
    setUploadErrors([]);
    setIsUploadPanelOpen(false);
    showToast(
      publishedAdded === newEntries.length
        ? `Published ${newEntries.length} ${newEntries.length === 1 ? 'photograph' : 'photographs'} to your public Image Gallery`
        : publishedAdded === 0
        ? `Saved ${newEntries.length} ${newEntries.length === 1 ? 'photograph' : 'photographs'} as unpublished drafts`
        : `Added ${newEntries.length} photographs (${publishedAdded} published, ${
            newEntries.length - publishedAdded
          } unpublished)`
    );
  };

  // Single-item actions
  const handleTogglePublish = (img: ArtSchoolGalleryImage) => {
    const nextPub = !img.isPublished;
    const nowIso = new Date().toISOString();
    persistGallery(
      galleryImages.map((item) =>
        item.id === img.id
          ? { ...item, isPublished: nextPub, updatedAt: nowIso }
          : item
      )
    );
    showToast(
      nextPub
        ? `"${img.title}" published to your Art School public gallery`
        : `"${img.title}" unpublished and hidden from visitors`
    );
  };

  const handleQuickCategoryChange = (img: ArtSchoolGalleryImage, nextCategory: string) => {
    const nowIso = new Date().toISOString();
    persistGallery(
      galleryImages.map((item) =>
        item.id === img.id
          ? { ...item, category: nextCategory, updatedAt: nowIso }
          : item
      )
    );
    showToast(`Moved "${img.title}" to ${nextCategory}`);
  };

  const handleMoveImage = (imgId: string, direction: 'prev' | 'next') => {
    const idx = galleryImages.findIndex((i) => i.id === imgId);
    if (idx === -1) return;
    const targetIdx = direction === 'prev' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= galleryImages.length) return;
    const copy = [...galleryImages];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    persistGallery(copy);
  };

  const handleDropReorder = (targetId: string) => {
    if (!draggingId || draggingId === targetId || !canReorderDirectly) {
      setDraggingId(null);
      setDragOverId(null);
      return;
    }
    const fromIdx = galleryImages.findIndex((i) => i.id === draggingId);
    const toIdx = galleryImages.findIndex((i) => i.id === targetId);
    if (fromIdx === -1 || toIdx === -1) {
      setDraggingId(null);
      setDragOverId(null);
      return;
    }
    const copy = [...galleryImages];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    persistGallery(copy);
    setDraggingId(null);
    setDragOverId(null);
    showToast('Gallery display order updated');
  };

  // Edit modal handlers
  const openEditModal = (img: ArtSchoolGalleryImage) => {
    setEditingImage(img);
    setEditTitle(img.title);
    setEditDescription(img.description || '');
    setEditCategory(img.category);
    setEditImageUrl(img.imageUrl);
    setEditAspectRatio(img.aspectRatio || 'landscape');
    setEditIsPublished(Boolean(img.isPublished));
    setEditErrors({});
  };

  const handleReplacePhotoInEdit = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsReplacingPhoto(true);
    try {
      const result = await optimizeGalleryImageFile(file);
      setEditImageUrl(result.dataUrl);
      setEditAspectRatio(result.aspectRatio);
      showToast('Replacement image ready');
    } catch (err: any) {
      showToast(err?.message || 'Unable to process replacement image');
    } finally {
      setIsReplacingPhoto(false);
    }
  };

  const handleSaveEditModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingImage) return;
    const errors = validateGalleryItemFields({
      title: editTitle,
      category: editCategory,
      description: editDescription,
    });
    setEditErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const nowIso = new Date().toISOString();
    persistGallery(
      galleryImages.map((item) =>
        item.id === editingImage.id
          ? {
              ...item,
              title: editTitle.trim(),
              description: editDescription.trim() || undefined,
              category: editCategory,
              imageUrl: editImageUrl,
              aspectRatio: editAspectRatio,
              isPublished: editIsPublished,
              updatedAt: nowIso,
            }
          : item
      )
    );
    showToast(`Saved changes to "${editTitle.trim()}"`);
    setEditingImage(null);
  };

  // Bulk Selection & Bulk Action Handlers
  const toggleSelectId = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(visibleImages.map((i) => i.id)));
    }
  };

  const handleBulkPublish = (publishState: boolean) => {
    if (selectedIds.size === 0) return;
    const nowIso = new Date().toISOString();
    const count = selectedIds.size;
    persistGallery(
      galleryImages.map((item) =>
        selectedIds.has(item.id)
          ? { ...item, isPublished: publishState, updatedAt: nowIso }
          : item
      )
    );
    setSelectedIds(new Set());
    showToast(
      publishState
        ? `Published ${count} selected ${count === 1 ? 'photograph' : 'photographs'}`
        : `Unpublished ${count} selected ${count === 1 ? 'photograph' : 'photographs'}`
    );
  };

  const handleBulkAssignCategory = () => {
    if (selectedIds.size === 0 || !bulkCategory) return;
    const nowIso = new Date().toISOString();
    const count = selectedIds.size;
    persistGallery(
      galleryImages.map((item) =>
        selectedIds.has(item.id)
          ? { ...item, category: bulkCategory, updatedAt: nowIso }
          : item
      )
    );
    setSelectedIds(new Set());
    setBulkCategory('');
    showToast(
      `Assigned ${count} ${count === 1 ? 'photograph' : 'photographs'} to ${bulkCategory}`
    );
  };

  const confirmDeleteImages = () => {
    if (!pendingDeleteIds || pendingDeleteIds.length === 0) return;
    const toRemove = new Set(pendingDeleteIds);
    persistGallery(galleryImages.filter((item) => !toRemove.has(item.id)));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      toRemove.forEach((id) => next.delete(id));
      return next;
    });
    const count = pendingDeleteIds.length;
    setPendingDeleteIds(null);
    showToast(
      `Deleted ${count} ${count === 1 ? 'photograph' : 'photographs'} from your gallery`
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Hidden Multi-File Input */}
      <input
        ref={multiUploadInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        onChange={handleFileInputChange}
        className="hidden"
        aria-label="Upload gallery photographs"
      />

      {/* 1. Editorial Header & Summary Band */}
      <section className="rounded-3xl border border-stone-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 pb-6 border-b border-stone-200/80">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#A14B0C] tracking-wide">
              <Images className="h-3.5 w-3.5" />
              <span>{schoolName}</span>
              <span aria-hidden="true">·</span>
              <span>Public Visual Showcase</span>
            </div>
            <h2
              style={{ textWrap: 'balance' }}
              className="font-display text-2xl sm:text-3xl font-bold text-[#0B1E38] leading-tight"
            >
              Image Gallery
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Upload, organise, and publish photographs of your campus infrastructure, studios, student workshops, exhibitions, and achievements. Only published images appear on your public Art School profile.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onOpenPublicProfile && (
              <button
                type="button"
                onClick={onOpenPublicProfile}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-[#FAF8F4] hover:bg-white hover:border-stone-300 px-4 py-2.5 text-xs font-semibold text-[#0B1E38] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>View Public Profile</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setIsUploadPanelOpen(true);
                multiUploadInputRef.current?.click();
              }}
              style={{ backgroundColor: accentColor }}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white onboarding-white-text hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shadow-xs"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Upload Images</span>
            </button>
          </div>
        </div>

        {/* Clean Unboxed Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
          <div>
            <div className="text-xs text-slate-500">Total Photos</div>
            <div className="text-2xl font-bold text-[#0B1E38] tabular-nums mt-0.5">
              {galleryImages.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Published Publicly</div>
            <div className="text-2xl font-bold text-emerald-700 tabular-nums mt-0.5">
              {publishedCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Unpublished Drafts</div>
            <div className="text-2xl font-bold text-amber-700 tabular-nums mt-0.5">
              {unpublishedCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Categories Covered</div>
            <div className="text-2xl font-bold text-[#0B1E38] tabular-nums mt-0.5">
              {usedCategoriesCount} / {activeCategoryNames.length}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Multi-Image Dropzone & Pre-Publish Staging Area */}
      <section className="rounded-3xl border border-stone-200/90 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-[#0B1E38]">
              Upload &amp; Stage Photographs
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Select or drag multiple images at once (JPG, PNG, WebP · up to {MAX_GALLERY_FILE_SIZE_MB} MB each). Preview and add captions before publishing.
            </p>
          </div>
          {stagedUploads.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setStagedUploads([]);
                setUploadErrors([]);
                setIsUploadPanelOpen(false);
              }}
              className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
            >
              Clear Staging Queue ({stagedUploads.length})
            </button>
          )}
        </div>

        {/* Drag & Drop Target */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDropFiles}
          onClick={() => multiUploadInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              multiUploadInputRef.current?.click();
            }
          }}
          className={`rounded-2xl border-2 border-dashed px-6 py-7 text-center transition-colors cursor-pointer ${
            isDragOver
              ? 'border-[#0B556A] bg-[#F0F7F9]'
              : 'border-stone-300 bg-[#FAF8F4] hover:border-[#C78C20] hover:bg-[#FCFBF8]'
          }`}
        >
          <div className="mx-auto h-11 w-11 rounded-xl bg-white border border-stone-200 flex items-center justify-center text-[#0B556A] mb-3 shadow-2xs">
            <Upload className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-[#0B1E38]">
            Drop gallery photographs here or click to browse multiple files
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Automatically optimised for fast loading while preserving crisp gallery resolution
          </p>
        </div>

        {/* Upload Progress Bar */}
        {uploadProgress.active && (
          <div className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0B1E38]">
              <span>
                Optimising &amp; preparing images ({uploadProgress.completed} /{' '}
                {uploadProgress.total})
              </span>
              <span className="tabular-nums">{uploadProgress.percent}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-stone-200 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${uploadProgress.percent}%`,
                  backgroundColor: accentColor,
                }}
              />
            </div>
          </div>
        )}

        {/* Validation Feedback */}
        {uploadErrors.length > 0 && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 space-y-1 text-xs text-rose-800"
          >
            <div className="flex items-center justify-between gap-2 font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                <span>Upload Validation Notice</span>
              </span>
              <button
                type="button"
                onClick={() => setUploadErrors([])}
                className="text-rose-500 hover:text-rose-700 cursor-pointer"
                aria-label="Dismiss upload errors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <ul className="list-disc pl-5 space-y-0.5">
              {uploadErrors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Pre-Publish Staging Preview List */}
        {(isUploadPanelOpen || stagedUploads.length > 0) && stagedUploads.length > 0 && (
          <div className="pt-4 border-t border-stone-200/80 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0B1E38]">
                <span>Preview Before Publishing</span>
                <span aria-hidden="true" className="text-stone-300">
                  ·
                </span>
                <span className="tabular-nums text-slate-600">
                  {stagedUploads.length} staged{' '}
                  {stagedUploads.length === 1 ? 'photo' : 'photos'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="text-xs text-slate-500">Default Category:</label>
                <select
                  value={batchCategoryForStaged}
                  onChange={(e) => applyBatchCategoryToStaged(e.target.value)}
                  className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#0B556A]"
                >
                  {activeCategoryNames.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => multiUploadInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add More</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {stagedUploads.map((staged) => (
                <div
                  key={staged.tempId}
                  className="rounded-2xl border border-stone-200 bg-[#FAF8F4]/70 p-4 flex flex-col sm:flex-row gap-4"
                >
                  <div className="relative sm:w-36 sm:h-36 aspect-[4/3] sm:aspect-square rounded-xl overflow-hidden bg-stone-200 shrink-0">
                    <img
                      src={resolveSafeImageUrl(staged.imageUrl)}
                      alt={staged.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-mono text-white tabular-nums">
                      {staged.sizeKb} KB
                    </span>
                  </div>

                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Image Title *
                        </label>
                        <input
                          type="text"
                          value={staged.title}
                          onChange={(e) =>
                            updateStagedItem(staged.tempId, { title: e.target.value })
                          }
                          maxLength={100}
                          placeholder="e.g., Main Painting Studio"
                          className="w-full rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 focus:outline-none focus:border-[#0B556A]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeStagedItem(staged.tempId)}
                        className="mt-5 inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer shrink-0"
                        title="Remove from upload queue"
                        aria-label="Remove staged image"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Category
                        </label>
                        <select
                          value={staged.category}
                          onChange={(e) =>
                            updateStagedItem(staged.tempId, { category: e.target.value })
                          }
                          className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#0B556A]"
                        >
                          {activeCategoryNames.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Visibility
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            updateStagedItem(staged.tempId, {
                              isPublished: !staged.isPublished,
                            })
                          }
                          className={`w-full inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            staged.isPublished
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border-amber-200 bg-amber-50 text-amber-800'
                          }`}
                        >
                          {staged.isPublished ? (
                            <>
                              <Eye className="h-3.5 w-3.5" />
                              <span>Publish Publicly</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3.5 w-3.5" />
                              <span>Save as Draft</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Caption / Description (Optional)
                      </label>
                      <input
                        type="text"
                        value={staged.description}
                        onChange={(e) =>
                          updateStagedItem(staged.tempId, { description: e.target.value })
                        }
                        maxLength={420}
                        placeholder="Short story or context shown in the gallery and lightbox"
                        className="w-full rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#0B556A]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => commitStagedUploads(false)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span>Save All as Unpublished</span>
              </button>
              <button
                type="button"
                onClick={() => commitStagedUploads(true)}
                style={{ backgroundColor: accentColor }}
                className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold text-white onboarding-white-text hover:opacity-95 transition-opacity cursor-pointer shadow-xs"
              >
                <Check className="h-3.5 w-3.5" />
                <span>
                  Publish All ({stagedUploads.length})
                </span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 3. Gallery Management Toolbar, Filters & Bulk Actions */}
      <section className="rounded-3xl border border-stone-200/90 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-stone-200/80">
          {/* Status Filter Segmented Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-stone-100">
              {(
                [
                  { id: 'all', label: 'All', count: galleryImages.length },
                  { id: 'published', label: 'Published', count: publishedCount },
                  { id: 'unpublished', label: 'Unpublished', count: unpublishedCount },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    statusFilter === tab.id
                      ? 'bg-white text-[#0B1E38] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B1E38]'
                  }`}
                >
                  {tab.label}{' '}
                  <span className="tabular-nums opacity-75">({tab.count})</span>
                </button>
              ))}
            </div>

            {visibleImages.length > 0 && (
              <button
                type="button"
                onClick={toggleSelectAllVisible}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B1E38] transition-colors cursor-pointer whitespace-nowrap"
              >
                {allVisibleSelected ? (
                  <CheckSquare className="h-4 w-4 text-[#0B556A]" />
                ) : (
                  <Square className="h-4 w-4 text-slate-400" />
                )}
                <span>{allVisibleSelected ? 'Deselect All' : 'Select All'}</span>
              </button>
            )}
          </div>

          {/* Search, Category Filter & Sort */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-none sm:w-52">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or caption..."
                className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] focus:bg-white pl-8 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0B556A]"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by gallery category"
              className="rounded-xl border border-stone-200 bg-[#FAF8F4] focus:bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#0B556A]"
            >
              <option value="All">All Categories</option>
              {allFilterCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort gallery images"
              className="rounded-xl border border-stone-200 bg-[#FAF8F4] focus:bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#0B556A]"
            >
              <option value="custom">Custom Order</option>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Bulk Actions Bar (Appears when 1+ images selected) */}
        {selectedIds.size > 0 && (
          <div className="rounded-2xl border border-[#0B556A]/25 bg-[#F2F7F9] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0B1E38]">
              <span className="tabular-nums">
                {selectedIds.size} {selectedIds.size === 1 ? 'photo' : 'photos'} selected
              </span>
              <button
                type="button"
                onClick={() => setSelectedIds(new Set())}
                className="text-slate-500 hover:text-slate-800 font-medium underline cursor-pointer"
              >
                Clear
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleBulkPublish(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white onboarding-white-text px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Publish Selected</span>
              </button>
              <button
                type="button"
                onClick={() => handleBulkPublish(false)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-slate-800 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span>Unpublish</span>
              </button>

              <div className="inline-flex items-center gap-1.5">
                <select
                  value={bulkCategory}
                  onChange={(e) => setBulkCategory(e.target.value)}
                  aria-label="Bulk assign category"
                  className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none"
                >
                  <option value="">Assign category…</option>
                  {activeCategoryNames.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {bulkCategory && (
                  <button
                    type="button"
                    onClick={handleBulkAssignCategory}
                    className="rounded-lg bg-[#0B1E38] text-white onboarding-white-text px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Apply
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setPendingDeleteIds(Array.from(selectedIds))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        )}

        {/* Reorder hint when in custom order */}
        {canReorderDirectly && visibleImages.length > 1 && (
          <p className="text-xs text-slate-500">
            Drag thumbnail cards or use the left/right arrows to arrange the display order on your public Art School gallery.
          </p>
        )}

        {/* Thumbnail Grid or Empty States */}
        {galleryImages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-[#FAF8F4] px-6 py-14 text-center space-y-3">
            <div className="mx-auto h-12 w-12 rounded-2xl border border-stone-200 bg-white flex items-center justify-center text-[#A14B0C]">
              <Images className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-display text-base font-bold text-[#0B1E38]">
                Your Art School Image Gallery is Empty
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                Start showcasing your classrooms, studio infrastructure, student exhibitions, workshops, and achievements by uploading your first photographs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => multiUploadInputRef.current?.click()}
              style={{ backgroundColor: accentColor }}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white onboarding-white-text hover:opacity-95 transition-opacity cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Upload Photographs</span>
            </button>
          </div>
        ) : visibleImages.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-[#FAF8F4] px-6 py-10 text-center space-y-2.5">
            <p className="text-sm font-semibold text-[#0B1E38]">
              No photographs match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setCategoryFilter('All');
                setSearchQuery('');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-50 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleImages.map((img, idx) => {
              const isSelected = selectedIds.has(img.id);
              const isFailed = Boolean(failedImages[img.id]);
              const isDragTarget = dragOverId === img.id && draggingId !== img.id;

              return (
                <article
                  key={img.id}
                  draggable={canReorderDirectly}
                  onDragStart={() => canReorderDirectly && setDraggingId(img.id)}
                  onDragOver={(e) => {
                    if (!canReorderDirectly) return;
                    e.preventDefault();
                    setDragOverId(img.id);
                  }}
                  onDragLeave={() => setDragOverId(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDropReorder(img.id);
                  }}
                  onDragEnd={() => {
                    setDraggingId(null);
                    setDragOverId(null);
                  }}
                  className={`group rounded-2xl border overflow-hidden bg-white flex flex-col justify-between transition-all duration-150 ${
                    isDragTarget
                      ? 'border-[#0B556A] ring-2 ring-[#0B556A]/25'
                      : isSelected
                      ? 'border-[#0B556A] ring-1 ring-[#0B556A]/30'
                      : 'border-stone-200/90 hover:border-stone-300 shadow-2xs'
                  } ${draggingId === img.id ? 'opacity-60' : ''}`}
                >
                  <div>
                    {/* Thumbnail Stage */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-900">
                      {!isFailed && img.imageUrl ? (
                        <img
                          src={resolveSafeImageUrl(img.imageUrl)}
                          alt={img.title}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [img.id]: true }))
                          }
                          className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                            !img.isPublished ? 'opacity-75 grayscale-[20%]' : ''
                          }`}
                        />
                      ) : (
                        <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-amber-300 p-4 text-center">
                          <Images className="h-7 w-7 opacity-80" />
                          <span className="mt-2 text-xs text-white/80 line-clamp-2">
                            {img.title}
                          </span>
                        </div>
                      )}

                      {/* Top Controls Overlay: Selection Checkbox, Drag Handle & Lightbox Preview */}
                      <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => toggleSelectId(img.id)}
                          aria-label={isSelected ? `Deselect ${img.title}` : `Select ${img.title}`}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border backdrop-blur-sm transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#0B556A] border-[#0B556A] text-white'
                              : 'bg-white/90 border-stone-200 text-slate-700 hover:bg-white'
                          }`}
                        >
                          {isSelected ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            <Square className="h-3.5 w-3.5" />
                          )}
                        </button>

                        <div className="flex items-center gap-1.5">
                          {canReorderDirectly && (
                            <span
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black/60 text-white/90 backdrop-blur-sm cursor-grab active:cursor-grabbing"
                              title="Drag to reorder"
                            >
                              <GripVertical className="h-4 w-4" />
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => setLightboxIndex(idx)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black/60 hover:bg-black/80 text-white backdrop-blur-sm transition-colors cursor-pointer"
                            title="Preview full image"
                            aria-label={`Preview ${img.title}`}
                          >
                            <Expand className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Details Body (Clean Unboxed Metadata) */}
                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className={`font-bold shrink-0 ${
                              img.isPublished ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {img.isPublished ? 'Published' : 'Unpublished'}
                          </span>
                          <span aria-hidden="true" className="text-stone-300">
                            ·
                          </span>
                          <span className="text-slate-500 truncate">{img.category}</span>
                        </div>
                        <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">
                          #{idx + 1}
                        </span>
                      </div>

                      <h4 className="font-display text-sm font-bold text-[#0B1E38] leading-snug line-clamp-1">
                        {img.title}
                      </h4>

                      {img.description ? (
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                          {img.description}
                        </p>
                      ) : (
                        <p className="text-xs text-slate-400 italic">No caption added</p>
                      )}

                      {/* Quick Inline Category Assignment */}
                      <div className="pt-1">
                        <select
                          value={img.category}
                          onChange={(e) => handleQuickCategoryChange(img, e.target.value)}
                          aria-label={`Category for ${img.title}`}
                          className="w-full rounded-lg border border-stone-200 bg-[#FAF8F4] hover:bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:border-[#0B556A] cursor-pointer"
                        >
                          {!activeCategoryNames.includes(img.category) && (
                            <option value={img.category}>{img.category}</option>
                          )}
                          {activeCategoryNames.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Card Actions Footer */}
                  <div className="px-4 py-3 border-t border-stone-100 bg-[#FAF8F4]/60 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(img)}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        img.isPublished
                          ? 'text-slate-600 hover:text-amber-700'
                          : 'text-emerald-700 hover:text-emerald-800'
                      }`}
                    >
                      {img.isPublished ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Unpublish</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Publish</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1">
                      {canReorderDirectly && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleMoveImage(img.id, 'prev')}
                            disabled={idx === 0}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-white text-slate-600 hover:bg-stone-50 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                            title="Move earlier"
                            aria-label={`Move ${img.title} earlier`}
                          >
                            <ArrowLeft className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveImage(img.id, 'next')}
                            disabled={idx === visibleImages.length - 1}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-white text-slate-600 hover:bg-stone-50 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                            title="Move later"
                            aria-label={`Move ${img.title} later`}
                          >
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditModal(img)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-white text-slate-700 hover:bg-stone-50 cursor-pointer"
                        title="Edit details"
                        aria-label={`Edit ${img.title}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteIds([img.id])}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-white text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Delete photograph"
                        aria-label={`Delete ${img.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Edit Image Details Modal */}
      {editingImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit gallery image details"
          onClick={() => setEditingImage(null)}
          className="fixed inset-0 z-[110] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl bg-white border border-stone-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0B1E38]">
                  Edit Gallery Photograph
                </h3>
                <p className="text-xs text-slate-500">
                  Changes sync immediately to your Art School public profile.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingImage(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-stone-100 cursor-pointer"
                aria-label="Close edit dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveEditModal}
              className="p-6 space-y-4 overflow-y-auto"
            >
              {/* Image Preview + Replace Button */}
              <div className="relative rounded-2xl overflow-hidden border border-stone-200 bg-stone-900 aspect-[16/10]">
                <img
                  src={resolveSafeImageUrl(editImageUrl)}
                  alt={editTitle}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain bg-stone-950"
                />
                <input
                  ref={replaceImageInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleReplacePhotoInEdit}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isReplacingPhoto}
                  onClick={() => replaceImageInputRef.current?.click()}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-white/95 hover:bg-white text-[#0B1E38] px-3 py-1.5 text-xs font-semibold shadow-md cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{isReplacingPhoto ? 'Processing…' : 'Replace Photo'}</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Image Title *
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => {
                    setEditTitle(e.target.value);
                    setEditErrors((prev) => ({ ...prev, title: undefined }));
                  }}
                  maxLength={100}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0B556A]"
                />
                {editErrors.title && (
                  <p className="text-xs text-rose-600 mt-1">{editErrors.title}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0B556A]"
                  >
                    {!activeCategoryNames.includes(editCategory) && (
                      <option value={editCategory}>{editCategory}</option>
                    )}
                    {activeCategoryNames.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Public Visibility
                  </label>
                  <button
                    type="button"
                    onClick={() => setEditIsPublished((prev) => !prev)}
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                      editIsPublished
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-amber-200 bg-amber-50 text-amber-800'
                    }`}
                  >
                    {editIsPublished ? (
                      <>
                        <Eye className="h-4 w-4" />
                        <span>Published</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-4 w-4" />
                        <span>Unpublished Draft</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description / Caption
                </label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => {
                    setEditDescription(e.target.value);
                    setEditErrors((prev) => ({ ...prev, description: undefined }));
                  }}
                  maxLength={420}
                  placeholder="Describe the studio, exhibition, event, or student work captured in this photograph"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0B556A] resize-none"
                />
                {editErrors.description && (
                  <p className="text-xs text-rose-600 mt-1">{editErrors.description}</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setEditingImage(null)}
                  className="rounded-xl border border-stone-200 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: accentColor }}
                  className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold text-white onboarding-white-text hover:opacity-95 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {pendingDeleteIds && pendingDeleteIds.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete gallery photographs"
          onClick={() => setPendingDeleteIds(null)}
          className="fixed inset-0 z-[115] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white border border-stone-200 shadow-2xl p-6 space-y-4"
          >
            <div className="space-y-1.5">
              <h3 className="font-display text-lg font-bold text-[#0B1E38]">
                Delete {pendingDeleteIds.length}{' '}
                {pendingDeleteIds.length === 1 ? 'Photograph' : 'Photographs'}?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                This will permanently remove{' '}
                {pendingDeleteIds.length === 1
                  ? 'this photograph'
                  : `these ${pendingDeleteIds.length} photographs`}{' '}
                from both your management dashboard and your public Art School Image Gallery.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPendingDeleteIds(null)}
                className="rounded-xl border border-stone-200 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteImages}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white onboarding-white-text cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox Preview */}
      {lightboxIndex !== null && visibleImages[lightboxIndex] && (
        <SchoolGalleryLightbox
          images={visibleImages}
          activeIndex={lightboxIndex}
          schoolName={schoolName}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={(nextIdx) => setLightboxIndex(nextIdx)}
          onToast={showToast}
        />
      )}
    </div>
  );
};
