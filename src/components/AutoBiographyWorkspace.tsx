import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  FileText,
  Globe,
  Image as ImageIcon,
  Link2,
  Lock,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { CreatorProfile } from '../types';
import {
  AchievementRecord,
  AutobiographyCollection,
  AutobiographyDocument,
  AutobiographySectionData,
  BiographyChapter,
  BiographyPhoto,
  BiographyVisibility,
  BiographyWritingStyle,
  CareerRecord,
  WIZARD_SECTIONS,
  WRITING_STYLES,
  composeFactualBiographyLocally,
  computeOverallCompletion,
  createInitialAutobiographyDoc,
  getPubliclyReadableBiography,
  getSectionCompletionCount,
  loadAutobiographyCollection,
  saveAutobiographyCollection,
} from '../utils/autobiographyStore';
import { compressImageFile } from '../utils/imageUtils';
import { resolveSafeImageUrl } from '../utils/resolveSafeImageUrl';
import { AutoBiographyEditorialView } from './AutoBiographyEditorialView';

const SERIF_FONT = "'Playfair Display', Georgia, 'Times New Roman', serif";

interface AutoBiographyWorkspaceProps {
  creator: CreatorProfile;
  registeredUserType: string;
  isLoggedIn: boolean;
  isOwnProfile: boolean;
  isPrime?: boolean;
  fallbackBioText: string;
  fallbackPhilosophy: string;
  publicProfileUrl: string;
  onSyncProfileBio?: (shortIntro: string, philosophy?: string) => void;
  onOpenFullPagePreview?: () => void;
  onUpdateUserType?: (nextType: string) => void;
  onOpenSwitchToProfessional?: () => void;
  onOpenPrimeUpgrade?: () => void;
  showToast: (msg: string) => void;
}

type WorkspaceTab = 'questionnaire' | 'chapters' | 'preview' | 'manage';

const inputClass =
  'w-full rounded-lg border border-stone-300/90 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/15 transition-colors';
const labelClass = 'block text-xs font-semibold text-stone-700 mb-1.5';

export const AutoBiographyWorkspace: React.FC<AutoBiographyWorkspaceProps> = ({
  creator,
  registeredUserType,
  isLoggedIn,
  isOwnProfile,
  isPrime = false,
  fallbackBioText,
  fallbackPhilosophy,
  publicProfileUrl,
  onSyncProfileBio,
  onOpenFullPagePreview,
  onUpdateUserType,
  onOpenSwitchToProfessional,
  onOpenPrimeUpgrade,
  showToast,
}) => {
  if (creator.userType === 'Art Student') {
    return (
      <div
        id="biography-section"
        className="rounded-2xl border border-stone-200/90 bg-[#F8F6F1] px-6 sm:px-10 py-12 text-center space-y-4 shadow-2xs"
      >
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B556A]/10 text-[#0B556A] mx-auto">
          {isPrime ? <Sparkles className="h-6 w-6" /> : <Lock className="h-6 w-6" />}
        </div>
        <h3 className="text-lg font-bold text-[#0B1E38]">Available Only to Professional Artists</h3>
        <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
          {isPrime
            ? 'This section is available only to Professional Artists. Your Art Student Prime Seal is active — switch to Professional Artist now and your Prime Seal will carry over by default along with complete Professional Artist studio tools and Public Page.'
            : 'This section is available only to Professional Artists. Art Students with a Basic Seal must upgrade to Prime Seal first — once upgraded to Prime Seal, you can switch to Professional Artist with your Prime Seal active by default.'}
        </p>
        {isOwnProfile && (
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            {!isPrime && onOpenPrimeUpgrade && (
              <button
                type="button"
                onClick={onOpenPrimeUpgrade}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:from-[#FBBF24] hover:to-[#F59E0B] text-slate-950 px-5 py-2.5 text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer active:scale-95"
              >
                <Sparkles className="h-4 w-4" />
                <span>Upgrade to Prime Seal First</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (onOpenSwitchToProfessional) {
                  onOpenSwitchToProfessional();
                  return;
                }
                if (!isPrime) {
                  showToast(
                    'Art Students with a Basic Seal must upgrade to Prime Seal first before switching to Professional Artist.'
                  );
                  return;
                }
                onUpdateUserType?.('Professional Artist');
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer active:scale-95 ${
                isPrime
                  ? 'bg-[#0B556A] hover:bg-[#084252] text-white'
                  : 'bg-white hover:bg-stone-50 text-slate-700 border border-stone-300'
              }`}
            >
              {isPrime ? <Sparkles className="h-4 w-4" /> : <Lock className="h-4 w-4 text-amber-600" />}
              <span>Switch to Professional Artist</span>
            </button>
          </div>
        )}
      </div>
    );
  }
  // Strictly enforce: ONLY logged-in user viewing their OWN profile can edit
  const canEdit = Boolean(isLoggedIn && isOwnProfile);

  const [collection, setCollection] = useState<AutobiographyCollection>(() =>
    loadAutobiographyCollection(creator, {
      fallbackBioText,
      fallbackPhilosophy,
    })
  );

  // Re-load when switching creator profiles
  useEffect(() => {
    setCollection(
      loadAutobiographyCollection(creator, {
        fallbackBioText,
        fallbackPhilosophy,
      })
    );
    setCurrentStep(1);
    setIsReviewMode(false);
    setActiveTab('questionnaire');
  }, [creator.id]);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('questionnaire');
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isReviewMode, setIsReviewMode] = useState<boolean>(false);
  const [isGeneratingAll, setIsGeneratingAll] = useState<boolean>(false);
  const [regeneratingChapterId, setRegeneratingChapterId] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [lastSavedNotice, setLastSavedNotice] = useState<string>('');
  const [newBioTitle, setNewBioTitle] = useState<string>('');
  const [customPromptDraft, setCustomPromptDraft] = useState<string>('');
  const [customAnswerDraft, setCustomAnswerDraft] = useState<string>('');
  const [customDateDraft, setCustomDateDraft] = useState<string>('');
  const [showStageExtras, setShowStageExtras] = useState<boolean>(false);

  const formTopRef = useRef<HTMLDivElement | null>(null);

  const activeDoc = useMemo<AutobiographyDocument>(() => {
    return (
      collection.biographies.find((b) => b.id === collection.activeBiographyId) ||
      collection.biographies[0]
    );
  }, [collection]);

  const publicDoc = useMemo(() => getPubliclyReadableBiography(collection), [collection]);

  const dedicatedBioUrl = useMemo(() => {
    const base = publicProfileUrl || window.location.href;
    if (base.includes('?')) {
      return base.includes('bio=1') ? base : `${base}&bio=1`;
    }
    return `${base}?bio=1`;
  }, [publicProfileUrl]);

  const completionPct = useMemo(
    () => computeOverallCompletion(activeDoc.sections),
    [activeDoc.sections]
  );

  const persistCollection = (next: AutobiographyCollection, quiet = false) => {
    setCollection(next);
    saveAutobiographyCollection(creator.id, next);
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLastSavedNotice(`Saved at ${timeStr}`);
    if (!quiet) {
      showToast('Autobiography progress saved.');
    }
  };

  const mutateActiveDoc = (
    updater: (doc: AutobiographyDocument) => AutobiographyDocument,
    options?: { persist?: boolean; quiet?: boolean; syncProfile?: boolean }
  ) => {
    if (!canEdit) return;
    const now = new Date().toISOString();
    const nextBios = collection.biographies.map((b) =>
      b.id === activeDoc.id ? { ...updater(b), updatedAt: now } : b
    );
    const nextCollection: AutobiographyCollection = {
      ...collection,
      biographies: nextBios,
    };
    setCollection(nextCollection);
    if (options?.persist !== false) {
      saveAutobiographyCollection(creator.id, nextCollection);
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setLastSavedNotice(`Saved at ${timeStr}`);
      if (options?.quiet === false) {
        showToast('Autobiography saved.');
      }
    }
    if (options?.syncProfile && onSyncProfileBio) {
      const updatedActive = nextBios.find((b) => b.id === activeDoc.id);
      if (updatedActive) {
        const intro = updatedActive.sections.shortIntro.trim();
        const phil = updatedActive.sections.guidingPrinciples.trim();
        if (intro) {
          onSyncProfileBio(intro, phil || undefined);
        }
      }
    }
  };

  const updateSectionField = <K extends keyof AutobiographySectionData>(
    key: K,
    value: AutobiographySectionData[K]
  ) => {
    mutateActiveDoc(
      (doc) => ({
        ...doc,
        sections: {
          ...doc.sections,
          [key]: value,
        },
      }),
      { persist: true, quiet: true }
    );
  };

  // =========================================================================
  // STRICT READ-ONLY VIEW FOR LOGGED-OUT VISITORS OR OTHER LOGGED-IN USERS
  // =========================================================================
  if (!canEdit) {
    return (
      <div
        id="biography-section"
        className="rounded-2xl border border-stone-200/90 bg-[#F8F6F1] px-5 sm:px-8 lg:px-10 py-6 sm:py-8 shadow-2xs"
      >
        <AutoBiographyEditorialView
          creator={creator}
          document={publicDoc}
          registeredUserType={registeredUserType}
          publicBiographyUrl={dedicatedBioUrl}
          isOwnerPreview={false}
          showToast={showToast}
          embedded={true}
        />
      </div>
    );
  }

  // =========================================================================
  // OWNER-ONLY STUDIO HELPERS
  // =========================================================================
  const handleStepChange = (nextStep: number) => {
    setIsReviewMode(false);
    setShowStageExtras(false);
    setCurrentStep(nextStep);
    persistCollection(collection, true);
    formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSaveDraftExplicit = () => {
    mutateActiveDoc((doc) => doc, { persist: true, quiet: false, syncProfile: true });
  };

  const handleUploadCompressedImage = async (
    file: File,
    onDone: (dataUrl: string) => void
  ) => {
    try {
      const compressed = await compressImageFile(file, 960, 0.78);
      onDone(compressed);
      showToast('Photograph added.');
    } catch {
      showToast('Unable to process that image. Please try a JPG or PNG under 5MB.');
    }
  };

  const handleAddSectionPhoto = async (step: number, file: File) => {
    await handleUploadCompressedImage(file, (url) => {
      const existing = activeDoc.sections.sectionPhotos[step] || [];
      const nextPhoto: BiographyPhoto = {
        id: `sp-${step}-${Date.now()}`,
        url,
        caption: '',
      };
      updateSectionField('sectionPhotos', {
        ...activeDoc.sections.sectionPhotos,
        [step]: [...existing, nextPhoto],
      });
    });
  };

  const handleUpdateSectionPhotoCaption = (step: number, photoId: string, caption: string) => {
    const existing = activeDoc.sections.sectionPhotos[step] || [];
    updateSectionField('sectionPhotos', {
      ...activeDoc.sections.sectionPhotos,
      [step]: existing.map((p) => (p.id === photoId ? { ...p, caption } : p)),
    });
  };

  const handleRemoveSectionPhoto = (step: number, photoId: string) => {
    const existing = activeDoc.sections.sectionPhotos[step] || [];
    updateSectionField('sectionPhotos', {
      ...activeDoc.sections.sectionPhotos,
      [step]: existing.filter((p) => p.id !== photoId),
    });
  };

  const handleAddCustomEntry = (step: number) => {
    if (!customPromptDraft.trim() || !customAnswerDraft.trim()) {
      showToast('Please enter both a question/event heading and your response.');
      return;
    }
    const existing = activeDoc.sections.customEntries[step] || [];
    updateSectionField('customEntries', {
      ...activeDoc.sections.customEntries,
      [step]: [
        ...existing,
        {
          id: `ce-${step}-${Date.now()}`,
          prompt: customPromptDraft.trim(),
          answer: customAnswerDraft.trim(),
          date: customDateDraft.trim() || undefined,
        },
      ],
    });
    setCustomPromptDraft('');
    setCustomAnswerDraft('');
    setCustomDateDraft('');
    showToast('Custom life event saved to this section.');
  };

  const handleRemoveCustomEntry = (step: number, entryId: string) => {
    const existing = activeDoc.sections.customEntries[step] || [];
    updateSectionField('customEntries', {
      ...activeDoc.sections.customEntries,
      [step]: existing.filter((e) => e.id !== entryId),
    });
  };

  // Career records helpers (Section 6)
  const addCareerRecord = () => {
    const next: CareerRecord = {
      id: `career-${Date.now()}`,
      role: '',
      organization: '',
      startDate: '',
      endDate: '',
      description: '',
    };
    updateSectionField('careerRecords', [...activeDoc.sections.careerRecords, next]);
  };

  const updateCareerRecord = (id: string, patch: Partial<CareerRecord>) => {
    updateSectionField(
      'careerRecords',
      activeDoc.sections.careerRecords.map((r) => (r.id === id ? { ...r, ...patch } : r))
    );
  };

  const removeCareerRecord = (id: string) => {
    updateSectionField(
      'careerRecords',
      activeDoc.sections.careerRecords.filter((r) => r.id !== id)
    );
  };

  // Achievement records helpers (Section 8)
  const addAchievementRecord = () => {
    const next: AchievementRecord = {
      id: `ach-${Date.now()}`,
      title: '',
      category: 'Award / Honour',
      date: '',
      description: '',
    };
    updateSectionField('achievementsRecords', [...activeDoc.sections.achievementsRecords, next]);
  };

  const updateAchievementRecord = (id: string, patch: Partial<AchievementRecord>) => {
    updateSectionField(
      'achievementsRecords',
      activeDoc.sections.achievementsRecords.map((a) => (a.id === id ? { ...a, ...patch } : a))
    );
  };

  const removeAchievementRecord = (id: string) => {
    updateSectionField(
      'achievementsRecords',
      activeDoc.sections.achievementsRecords.filter((a) => a.id !== id)
    );
  };

  // AI FULL BIOGRAPHY GENERATION (Server Gemini -> Graceful Factual Fallback)
  const handleGenerateFullBiography = async () => {
    setIsGeneratingAll(true);
    try {
      let generatedHeadline = activeDoc.headline;
      let generatedChapters: BiographyChapter[] = [];

      try {
        const res = await fetch('/api/generate-autobiography', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'full',
            writingStyle: activeDoc.writingStyle,
            artistName: activeDoc.sections.fullName || creator.artistName || creator.name,
            discipline: creator.primaryCategory,
            sections: activeDoc.sections,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (!data.fallback && Array.isArray(data.chapters) && data.chapters.length > 0) {
            generatedHeadline = data.headline || activeDoc.headline;
            generatedChapters = data.chapters.map((ch: any, idx: number) => ({
              id: `ai-ch-${Date.now()}-${idx}`,
              title: ch.title || `Chapter ${idx + 1}`,
              ageRange: ch.ageRange || '',
              content: ch.content || '',
              quote: ch.quote || '',
              photos: activeDoc.chapters[idx]?.photos || [],
              insufficientInfoNote: ch.insufficientInfoNote || '',
            }));
          }
        }
      } catch {
        // fallback below
      }

      if (generatedChapters.length === 0) {
        const local = composeFactualBiographyLocally(
          activeDoc.sections,
          activeDoc.writingStyle,
          creator
        );
        generatedHeadline = local.headline;
        generatedChapters = local.chapters;
      }

      mutateActiveDoc(
        (doc) => ({
          ...doc,
          headline: generatedHeadline,
          chapters: generatedChapters,
        }),
        { persist: true, quiet: true, syncProfile: true }
      );
      setActiveTab('chapters');
      showToast('Biography chapters generated. Review and refine any chapter below.');
    } finally {
      setIsGeneratingAll(false);
    }
  };

  // AI SINGLE-CHAPTER REGENERATION
  const handleRegenerateSingleChapter = async (chapter: BiographyChapter, index: number) => {
    setRegeneratingChapterId(chapter.id);
    try {
      let updatedChapter: Partial<BiographyChapter> | null = null;
      try {
        const res = await fetch('/api/generate-autobiography', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'chapter',
            writingStyle: activeDoc.writingStyle,
            artistName: activeDoc.sections.fullName || creator.artistName || creator.name,
            discipline: creator.primaryCategory,
            sections: activeDoc.sections,
            chapterTarget: {
              index: index + 1,
              title: chapter.title,
              ageRange: chapter.ageRange,
            },
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (!data.fallback && data.chapter && data.chapter.content) {
            updatedChapter = {
              title: data.chapter.title || chapter.title,
              ageRange: data.chapter.ageRange || chapter.ageRange,
              content: data.chapter.content,
              quote: data.chapter.quote ?? chapter.quote,
              insufficientInfoNote: data.chapter.insufficientInfoNote || '',
            };
          }
        }
      } catch {
        // fallback below
      }

      if (!updatedChapter) {
        const local = composeFactualBiographyLocally(
          activeDoc.sections,
          activeDoc.writingStyle,
          creator
        );
        const match = local.chapters[Math.min(index, local.chapters.length - 1)];
        if (match) {
          updatedChapter = {
            title: match.title,
            ageRange: match.ageRange,
            content: match.content,
            quote: match.quote,
            insufficientInfoNote: match.insufficientInfoNote,
          };
        }
      }

      if (updatedChapter) {
        mutateActiveDoc(
          (doc) => ({
            ...doc,
            chapters: doc.chapters.map((c) =>
              c.id === chapter.id ? { ...c, ...updatedChapter } : c
            ),
          }),
          { persist: true, quiet: true }
        );
        showToast(`Chapter "${chapter.title}" regenerated.`);
      }
    } finally {
      setRegeneratingChapterId(null);
    }
  };

  // Chapter Editor helpers
  const updateChapter = (chapterId: string, patch: Partial<BiographyChapter>) => {
    mutateActiveDoc(
      (doc) => ({
        ...doc,
        chapters: doc.chapters.map((c) => (c.id === chapterId ? { ...c, ...patch } : c)),
      }),
      { persist: true, quiet: true }
    );
  };

  const reorderChapter = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= activeDoc.chapters.length) return;
    const next = [...activeDoc.chapters];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    mutateActiveDoc((doc) => ({ ...doc, chapters: next }), { persist: true, quiet: true });
  };

  const addNewChapter = () => {
    const next: BiographyChapter = {
      id: `ch-custom-${Date.now()}`,
      title: `Chapter ${activeDoc.chapters.length + 1}: New Milestone`,
      ageRange: 'Selected Years',
      content: '',
      quote: '',
      photos: [],
    };
    mutateActiveDoc(
      (doc) => ({ ...doc, chapters: [...doc.chapters, next] }),
      { persist: true, quiet: true }
    );
    showToast('New chapter added.');
  };

  const deleteChapter = (chapterId: string) => {
    if (activeDoc.chapters.length <= 1) {
      showToast('Your biography must contain at least one chapter.');
      return;
    }
    mutateActiveDoc(
      (doc) => ({
        ...doc,
        chapters: doc.chapters.filter((c) => c.id !== chapterId),
      }),
      { persist: true, quiet: true }
    );
    showToast('Chapter removed.');
  };

  const addPhotoToChapter = async (chapterId: string, file: File) => {
    await handleUploadCompressedImage(file, (url) => {
      const target = activeDoc.chapters.find((c) => c.id === chapterId);
      if (!target) return;
      updateChapter(chapterId, {
        photos: [
          ...(target.photos || []),
          { id: `chph-${Date.now()}`, url, caption: '' },
        ],
      });
    });
  };

  // Multi-Biography Dashboard actions
  const handleCreateNewBiography = () => {
    const title =
      newBioTitle.trim() ||
      `${creator.artistName || creator.name} — Edition ${collection.biographies.length + 1}`;
    const created = createInitialAutobiographyDoc(creator, {
      title,
      fallbackBioText,
      fallbackPhilosophy,
      status: 'draft',
      visibility: 'private',
    });
    const next: AutobiographyCollection = {
      activeBiographyId: created.id,
      biographies: [created, ...collection.biographies],
    };
    persistCollection(next, true);
    setNewBioTitle('');
    setCurrentStep(1);
    setIsReviewMode(false);
    setActiveTab('questionnaire');
    showToast(`Created draft "${title}".`);
  };

  const handleSelectBiography = (id: string, tab?: WorkspaceTab) => {
    const next: AutobiographyCollection = { ...collection, activeBiographyId: id };
    persistCollection(next, true);
    setCurrentStep(1);
    setIsReviewMode(false);
    if (tab) setActiveTab(tab);
  };

  const handleDeleteBiography = (id: string) => {
    if (collection.biographies.length <= 1) {
      showToast('At least one biography record must remain in your studio.');
      return;
    }
    const remaining = collection.biographies.filter((b) => b.id !== id);
    const nextActive =
      collection.activeBiographyId === id ? remaining[0].id : collection.activeBiographyId;
    persistCollection({ activeBiographyId: nextActive, biographies: remaining }, true);
    showToast('Biography deleted.');
  };

  const handleTogglePublish = (targetDoc: AutobiographyDocument) => {
    const nextStatus = targetDoc.status === 'published' ? 'draft' : 'published';
    if (nextStatus === 'published' && !targetDoc.consentConfirmed) {
      showToast('Please confirm the privacy & consent acknowledgement before publishing.');
      return;
    }
    const now = new Date().toISOString();
    const nextBios = collection.biographies.map((b) =>
      b.id === targetDoc.id
        ? {
            ...b,
            status: nextStatus as 'draft' | 'published',
            visibility:
              nextStatus === 'published' && b.visibility === 'private'
                ? ('public' as BiographyVisibility)
                : b.visibility,
            publishedAt: nextStatus === 'published' ? now : b.publishedAt,
            updatedAt: now,
          }
        : b
    );
    persistCollection({ ...collection, biographies: nextBios }, true);
    if (nextStatus === 'published' && onSyncProfileBio && targetDoc.sections.shortIntro.trim()) {
      onSyncProfileBio(
        targetDoc.sections.shortIntro.trim(),
        targetDoc.sections.guidingPrinciples.trim() || undefined
      );
    }
    showToast(
      nextStatus === 'published'
        ? 'Autobiography published and live.'
        : 'Autobiography moved back to private draft.'
    );
  };

  const handleCopyDedicatedUrl = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(dedicatedBioUrl);
      setCopiedUrl(true);
      showToast('Dedicated biography URL copied.');
      window.setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  const activeSectionMeta = WIZARD_SECTIONS[currentStep - 1];
  const currentStagePhotos = activeDoc.sections.sectionPhotos[currentStep] || [];
  const currentCustomEntries = activeDoc.sections.customEntries[currentStep] || [];

  return (
    <div id="biography-section" className="space-y-6 animate-in fade-in duration-300">
      <div className="ao-main-card overflow-hidden">
        <div className="ao-card-ribbon" />

        <div className="p-5 sm:p-8 space-y-6">
          {/* Editorial Studio Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-stone-200/90">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-stone-500">
                <span className="font-semibold uppercase tracking-[0.16em] text-[#A14B0C]">
                  Auto Biography Studio
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-stone-700">{registeredUserType}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-semibold text-[#0B556A]">
                  {completionPct}% Complete
                </span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">
                  {activeDoc.status === 'published'
                    ? `Published (${activeDoc.visibility})`
                    : 'Draft'}
                </span>
                {lastSavedNotice && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-700">{lastSavedNotice}</span>
                  </>
                )}
              </div>

              <h2
                className="text-2xl sm:text-3xl font-medium text-stone-950 tracking-tight truncate"
                style={{ fontFamily: SERIF_FONT }}
              >
                {activeDoc.title}
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 max-w-2xl">
                Document your life journey across 13 chronological sections, compose polished chapters with AI, and publish your dedicated editorial monograph.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
              <button
                type="button"
                onClick={handleSaveDraftExplicit}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Save className="h-3.5 w-3.5 text-[#0B556A]" />
                <span>Save Draft</span>
              </button>

              {onOpenFullPagePreview && (
                <button
                  type="button"
                  onClick={onOpenFullPagePreview}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#142D52] text-white onboarding-white-text px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Full-Page Preview</span>
                </button>
              )}
            </div>
          </div>

          {/* Completion Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-stone-600">
              <span>Questionnaire Completion</span>
              <span className="font-mono tabular-nums font-semibold text-stone-900">
                {completionPct}%
              </span>
            </div>
            <div className="h-1.5 w-full bg-stone-200/90 overflow-hidden">
              <div
                className="h-full bg-[#0B556A] transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          {/* Integrated 4-Tab Segmented Workspace Navigation */}
          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl overflow-x-auto">
            {(
              [
                { id: 'questionnaire', label: '1. Questionnaire Wizard (13 Sections)', icon: BookOpen },
                { id: 'chapters', label: `2. AI Writer & Chapters (${activeDoc.chapters.length})`, icon: FileText },
                { id: 'preview', label: '3. Editorial Preview', icon: Eye },
                { id: 'manage', label: '4. Manage & Publish', icon: Globe },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 min-w-fit inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-white text-stone-950 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#0B556A]' : 'text-stone-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* ================================================================= */}
          {/* TAB 1: DIRECTLY INTEGRATED 13-SECTION QUESTIONNAIRE WIZARD        */}
          {/* ================================================================= */}
          {activeTab === 'questionnaire' && (
            <div ref={formTopRef} className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2">
              {/* Left Rail: 13 Sections Index (Desktop vertical rail, Mobile horizontal select) */}
              <aside className="lg:col-span-4 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                    Life Chapters (1–13)
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsReviewMode(true)}
                    className={`text-xs font-semibold transition-colors cursor-pointer ${
                      isReviewMode ? 'text-[#0B556A] underline' : 'text-stone-500 hover:text-stone-900'
                    }`}
                  >
                    Final Review
                  </button>
                </div>

                {/* Mobile Stepper Select */}
                <div className="lg:hidden">
                  <select
                    aria-label="Select Biography Section"
                    value={isReviewMode ? 'review' : String(currentStep)}
                    onChange={(e) => {
                      if (e.target.value === 'review') {
                        setIsReviewMode(true);
                      } else {
                        handleStepChange(Number(e.target.value));
                      }
                    }}
                    className={inputClass}
                  >
                    {WIZARD_SECTIONS.map((sec) => {
                      const stats = getSectionCompletionCount(activeDoc.sections, sec.step);
                      return (
                        <option key={sec.step} value={String(sec.step)}>
                          {String(sec.step).padStart(2, '0')}. {sec.title} ({stats.filled}/{stats.total})
                        </option>
                      );
                    })}
                    <option value="review">Final Review &amp; Generate with AI</option>
                  </select>
                </div>

                {/* Desktop Vertical Section List */}
                <nav className="hidden lg:block space-y-1">
                  {WIZARD_SECTIONS.map((sec) => {
                    const stats = getSectionCompletionCount(activeDoc.sections, sec.step);
                    const isCurrent = !isReviewMode && currentStep === sec.step;
                    const isDone = stats.filled > 0;
                    return (
                      <button
                        key={sec.step}
                        type="button"
                        onClick={() => handleStepChange(sec.step)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-start justify-between gap-2 cursor-pointer ${
                          isCurrent
                            ? 'bg-[#0B1E38] text-white onboarding-white-text'
                            : 'hover:bg-stone-100 text-stone-700'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[11px] font-mono tabular-nums ${
                                isCurrent ? 'text-amber-300' : 'text-stone-400'
                              }`}
                            >
                              {String(sec.step).padStart(2, '0')}
                            </span>
                            <span className="text-xs font-semibold truncate">{sec.shortTitle}</span>
                          </div>
                          <p
                            className={`text-[11px] mt-0.5 pl-6 truncate ${
                              isCurrent ? 'text-stone-300' : 'text-stone-400'
                            }`}
                          >
                            {sec.ageRange}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 text-[11px] font-mono tabular-nums mt-0.5 ${
                            isCurrent
                              ? 'text-stone-200'
                              : isDone
                              ? 'text-emerald-700 font-semibold'
                              : 'text-stone-400'
                          }`}
                        >
                          {stats.filled}/{stats.total}
                        </span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setIsReviewMode(true)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-center justify-between gap-2 mt-2 border-t border-stone-200 pt-3 cursor-pointer ${
                      isReviewMode
                        ? 'bg-[#0B556A] text-white onboarding-white-text'
                        : 'hover:bg-stone-100 text-[#0B556A]'
                    }`}
                  >
                    <span className="text-xs font-semibold">Final Review &amp; AI Generate</span>
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  </button>
                </nav>
              </aside>

              {/* Right Column: Active Section Form OR Final Review */}
              <div className="lg:col-span-8">
                {isReviewMode ? (
                  <div className="space-y-6 bg-[#FAF8F4] border border-stone-200/90 rounded-2xl p-6 sm:p-8">
                    <div className="border-b border-stone-200 pb-4 space-y-1">
                      <p className="text-xs uppercase tracking-[0.16em] text-[#0B556A] font-semibold">
                        Final Review · Ready to Compose
                      </p>
                      <h3
                        className="text-2xl font-medium text-stone-950"
                        style={{ fontFamily: SERIF_FONT }}
                      >
                        Review Your Submitted Information
                      </h3>
                      <p className="text-xs sm:text-sm text-stone-600">
                        Your questionnaire responses are saved separately from AI-generated chapters. You can revisit any section or regenerate anytime without losing your source notes.
                      </p>
                    </div>

                    <div className="divide-y divide-stone-200/80 border-t border-b border-stone-200/80">
                      {WIZARD_SECTIONS.map((sec) => {
                        const stats = getSectionCompletionCount(activeDoc.sections, sec.step);
                        const photoCount = (activeDoc.sections.sectionPhotos[sec.step] || []).length;
                        return (
                          <div
                            key={sec.step}
                            className="py-3 flex items-center justify-between gap-4"
                          >
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-semibold text-stone-900">
                                {String(sec.step).padStart(2, '0')}. {sec.title}
                              </div>
                              <div className="text-xs text-stone-500">
                                {stats.filled} of {stats.total} fields answered
                                {photoCount > 0 ? ` · ${photoCount} photo${photoCount > 1 ? 's' : ''}` : ''}
                                {sec.optional ? ' · Optional' : ''}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleStepChange(sec.step)}
                              className="shrink-0 text-xs font-semibold text-[#0B556A] hover:underline cursor-pointer"
                            >
                              {stats.filled > 0 ? 'Edit' : 'Fill Section'}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Choose Writing Style & Generate */}
                    <div className="space-y-3 pt-2">
                      <label className={labelClass}>Choose Biography Writing Style</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {WRITING_STYLES.map((style) => {
                          const selected = activeDoc.writingStyle === style.id;
                          return (
                            <button
                              key={style.id}
                              type="button"
                              onClick={() =>
                                mutateActiveDoc((d) => ({ ...d, writingStyle: style.id }), {
                                  persist: true,
                                  quiet: true,
                                })
                              }
                              className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                                selected
                                  ? 'border-[#0B556A] bg-white ring-1 ring-[#0B556A]'
                                  : 'border-stone-200 bg-white/70 hover:bg-white'
                              }`}
                            >
                              <div className="text-xs font-bold text-stone-900">{style.label}</div>
                              <div className="text-[11px] text-stone-500 mt-0.5 leading-snug">
                                {style.description}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-stone-200">
                      <button
                        type="button"
                        onClick={() => handleStepChange(13)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 px-4 py-2.5 text-xs font-semibold cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        <span>Back to Section 13</span>
                      </button>

                      <button
                        type="button"
                        disabled={isGeneratingAll}
                        onClick={handleGenerateFullBiography}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#0B1E38] hover:bg-[#142D52] disabled:opacity-60 text-white onboarding-white-text px-5 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Sparkles className="h-4 w-4 text-amber-300" />
                        <span>
                          {isGeneratingAll
                            ? 'Composing Professional Biography...'
                            : 'Generate Biography with AI'}
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6 bg-[#FAF8F4] border border-stone-200/90 rounded-2xl p-6 sm:p-8">
                    {/* Single Active Section Header */}
                    <div className="border-b border-stone-200/90 pb-4 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#0B556A] font-semibold">
                        <span>
                          Section {activeSectionMeta.step} of {WIZARD_SECTIONS.length}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-stone-500">{activeSectionMeta.ageRange}</span>
                      </div>
                      <h3
                        className="text-2xl font-medium text-stone-950"
                        style={{ fontFamily: SERIF_FONT }}
                      >
                        {activeSectionMeta.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-stone-600">
                        {activeSectionMeta.description}
                      </p>
                    </div>

                    {/* SECTION 1: PERSONAL PROFILE */}
                    {currentStep === 1 && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Full Name</label>
                            <input
                              type="text"
                              value={activeDoc.sections.fullName}
                              onChange={(e) => updateSectionField('fullName', e.target.value)}
                              className={inputClass}
                              placeholder="Your full legal or given name"
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Professional Name / Pen Name</label>
                            <input
                              type="text"
                              value={activeDoc.sections.penName}
                              onChange={(e) => updateSectionField('penName', e.target.value)}
                              className={inputClass}
                              placeholder="Stage name, studio name, or pen name"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className={labelClass}>Date of Birth</label>
                            <input
                              type="date"
                              value={activeDoc.sections.dob}
                              onChange={(e) => updateSectionField('dob', e.target.value)}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Place of Birth</label>
                            <input
                              type="text"
                              value={activeDoc.sections.pob}
                              onChange={(e) => updateSectionField('pob', e.target.value)}
                              className={inputClass}
                              placeholder="City, State"
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Current Location</label>
                            <input
                              type="text"
                              value={activeDoc.sections.currentLocation}
                              onChange={(e) => updateSectionField('currentLocation', e.target.value)}
                              className={inputClass}
                              placeholder="City, Country"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Nationality</label>
                            <input
                              type="text"
                              value={activeDoc.sections.nationality}
                              onChange={(e) => updateSectionField('nationality', e.target.value)}
                              className={inputClass}
                              placeholder="e.g. Indian"
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Languages Known</label>
                            <input
                              type="text"
                              value={activeDoc.sections.languages}
                              onChange={(e) => updateSectionField('languages', e.target.value)}
                              className={inputClass}
                              placeholder="e.g. English, Kannada, Hindi"
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelClass}>Short Personal Introduction</label>
                          <textarea
                            rows={4}
                            value={activeDoc.sections.shortIntro}
                            onChange={(e) => updateSectionField('shortIntro', e.target.value)}
                            className={inputClass}
                            placeholder="Introduce yourself, your discipline, and the heart of your life's work..."
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2 border-t border-stone-200/80">
                          <img
                            src={resolveSafeImageUrl(
                              activeDoc.sections.profilePhoto || creator.avatar
                            )}
                            alt="Profile portrait"
                            referrerPolicy="no-referrer"
                            className="h-20 w-20 rounded-lg object-cover border border-stone-300 bg-stone-100 shrink-0"
                          />
                          <div className="space-y-1.5 flex-1">
                            <label className={labelClass}>Biography Portrait Photograph</label>
                            <div className="flex flex-wrap items-center gap-2">
                              <label className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700 cursor-pointer">
                                <Upload className="h-3.5 w-3.5 text-[#0B556A]" />
                                <span>Upload Portrait</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      handleUploadCompressedImage(file, (url) =>
                                        updateSectionField('profilePhoto', url)
                                      );
                                    }
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                              <span className="text-xs text-stone-500">
                                Uses your profile avatar by default unless updated here.
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* SECTION 2: FAMILY BACKGROUND & ANCESTRY */}
                    {currentStep === 2 && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Father&apos;s Name and Background</label>
                            <textarea
                              rows={2}
                              value={activeDoc.sections.fatherBg}
                              onChange={(e) => updateSectionField('fatherBg', e.target.value)}
                              className={inputClass}
                              placeholder="Name, profession, character, and influence..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Mother&apos;s Name and Background</label>
                            <textarea
                              rows={2}
                              value={activeDoc.sections.motherBg}
                              onChange={(e) => updateSectionField('motherBg', e.target.value)}
                              className={inputClass}
                              placeholder="Name, background, warmth, and influence..."
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Grandparents and Family History</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.grandparentsHistory}
                            onChange={(e) =>
                              updateSectionField('grandparentsHistory', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Ancestral roots, stories passed down, or artistic lineage..."
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Hometown and Cultural Background</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.hometownBackground}
                            onChange={(e) =>
                              updateSectionField('hometownBackground', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Cultural atmosphere, music, crafts, or traditions of your hometown..."
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Family Traditions and Values</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.familyValues}
                              onChange={(e) => updateSectionField('familyValues', e.target.value)}
                              className={inputClass}
                              placeholder="Principles and customs practiced at home..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Siblings and Important Family Members</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.siblings}
                              onChange={(e) => updateSectionField('siblings', e.target.value)}
                              className={inputClass}
                              placeholder="Brothers, sisters, aunts, uncles, or close elders..."
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Family Circumstances During Childhood</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.childhoodCircumstances}
                            onChange={(e) =>
                              updateSectionField('childhoodCircumstances', e.target.value)
                            }
                            className={inputClass}
                            placeholder="What life at home felt like while growing up..."
                          />
                        </div>
                      </div>
                    )}

                    {/* SECTION 3: CHILDHOOD & EARLY INFLUENCES (0–12 YEARS) */}
                    {currentStep === 3 && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Where did you grow up?</label>
                            <input
                              type="text"
                              value={activeDoc.sections.growingUpPlace}
                              onChange={(e) => updateSectionField('growingUpPlace', e.target.value)}
                              className={inputClass}
                              placeholder="Town, neighbourhood, or regions"
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Childhood Environment</label>
                            <input
                              type="text"
                              value={activeDoc.sections.childhoodEnvironment}
                              onChange={(e) =>
                                updateSectionField('childhoodEnvironment', e.target.value)
                              }
                              className={inputClass}
                              placeholder="e.g. Quiet riverside town, joint family home"
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Earliest Memories</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.earliestMemories}
                            onChange={(e) => updateSectionField('earliestMemories', e.target.value)}
                            className={inputClass}
                            placeholder="Vivid sights, sounds, or early creative moments..."
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Favourite Childhood Activities</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.favouriteActivities}
                              onChange={(e) =>
                                updateSectionField('favouriteActivities', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Games, sketching, singing, storytelling..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Childhood Dreams and Interests</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.childhoodDreams}
                              onChange={(e) => updateSectionField('childhoodDreams', e.target.value)}
                              className={inputClass}
                              placeholder="What captivated your imagination as a child..."
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Important People Who Influenced You</label>
                          <input
                            type="text"
                            value={activeDoc.sections.influentialPeople}
                            onChange={(e) =>
                              updateSectionField('influentialPeople', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Mentors, elders, teachers, or neighbourhood artists"
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Defining Childhood Memories</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.definingMemories}
                            onChange={(e) => updateSectionField('definingMemories', e.target.value)}
                            className={inputClass}
                            placeholder="An event or turning point from childhood that stayed with you..."
                          />
                        </div>
                      </div>
                    )}

                    {/* SECTION 4: EDUCATION & TEENAGE YEARS (13–18 YEARS) */}
                    {currentStep === 4 && (
                      <div className="space-y-4">
                        <div>
                          <label className={labelClass}>Schools Attended</label>
                          <input
                            type="text"
                            value={activeDoc.sections.schoolsAttended}
                            onChange={(e) => updateSectionField('schoolsAttended', e.target.value)}
                            className={inputClass}
                            placeholder="School names, cities, and years"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Academic Interests and Performance</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.academicPerformance}
                              onChange={(e) =>
                                updateSectionField('academicPerformance', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Favourite subjects and learning style..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Teachers and Mentors</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.teachersMentors}
                              onChange={(e) => updateSectionField('teachersMentors', e.target.value)}
                              className={inputClass}
                              placeholder="Gurus or teachers who shaped your discipline..."
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Friends and Social Experiences</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.socialExperiences}
                              onChange={(e) =>
                                updateSectionField('socialExperiences', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Friendships, cultural clubs, and peer circles..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Talents and Extracurricular Activities</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.extracurriculars}
                              onChange={(e) => updateSectionField('extracurriculars', e.target.value)}
                              className={inputClass}
                              placeholder="Stage performances, art competitions, sports..."
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Challenges During Adolescence</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.adolescentChallenges}
                            onChange={(e) =>
                              updateSectionField('adolescentChallenges', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Expectations, self-doubt, or hurdles overcome..."
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Dreams and Ambitions</label>
                          <textarea
                            rows={2}
                            value={activeDoc.sections.teenageDreams}
                            onChange={(e) => updateSectionField('teenageDreams', e.target.value)}
                            className={inputClass}
                            placeholder="What you aspired to become as a teenager..."
                          />
                        </div>
                      </div>
                    )}

                    {/* SECTION 5: HIGHER EDUCATION & YOUTH (19–25 YEARS) */}
                    {currentStep === 5 && (
                      <div className="space-y-4">
                        <div>
                          <label className={labelClass}>College and University Details</label>
                          <input
                            type="text"
                            value={activeDoc.sections.universityDetails}
                            onChange={(e) =>
                              updateSectionField('universityDetails', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Institutions, conservatories, or universities attended"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Degrees and Qualifications</label>
                            <input
                              type="text"
                              value={activeDoc.sections.degreesCertifications}
                              onChange={(e) =>
                                updateSectionField('degreesCertifications', e.target.value)
                              }
                              className={inputClass}
                              placeholder="e.g. BFA, MFA, Vidwat, Diploma"
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Training and Certifications</label>
                            <input
                              type="text"
                              value={activeDoc.sections.trainingCertifications}
                              onChange={(e) =>
                                updateSectionField('trainingCertifications', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Apprenticeships, gurukul training, workshops"
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>First Professional Experience</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.earlyProfessionalExperience}
                            onChange={(e) =>
                              updateSectionField('earlyProfessionalExperience', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Your first commission, exhibition, debut, or job..."
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Early Achievements</label>
                          <textarea
                            rows={2}
                            value={activeDoc.sections.earlyAchievements}
                            onChange={(e) =>
                              updateSectionField('earlyAchievements', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Scholarships, debut recitals, or early recognitions..."
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Important Decisions and Turning Points</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.turningPoints25}
                              onChange={(e) =>
                                updateSectionField('turningPoints25', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Choices that redirected your creative trajectory..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Personal and Professional Aspirations</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.aspirations25}
                              onChange={(e) => updateSectionField('aspirations25', e.target.value)}
                              className={inputClass}
                              placeholder="The vision you carried into adulthood..."
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* SECTION 6: PROFESSIONAL JOURNEY & CAREER */}
                    {currentStep === 6 && (
                      <div className="space-y-5">
                        <div>
                          <label className={labelClass}>First Job or Business Venture</label>
                          <textarea
                            rows={2}
                            value={activeDoc.sections.firstJobOrBusiness}
                            onChange={(e) =>
                              updateSectionField('firstJobOrBusiness', e.target.value)
                            }
                            className={inputClass}
                            placeholder="How your professional career or independent studio began..."
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Career Progression &amp; Major Projects</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.careerProgression}
                            onChange={(e) =>
                              updateSectionField('careerProgression', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Evolution of your practice, major commissions, and responsibilities..."
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Contributions to the Industry</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.industryContributions}
                              onChange={(e) =>
                                updateSectionField('industryContributions', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Innovations, revivals, or signature contributions..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Professional Philosophy</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.professionalPhilosophy}
                              onChange={(e) =>
                                updateSectionField('professionalPhilosophy', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Your standards of craft, ethics, and collaboration..."
                            />
                          </div>
                        </div>

                        {/* Multiple Employment & Business Records */}
                        <div className="pt-4 border-t border-stone-200 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-stone-700">
                                Organisations, Positions &amp; Ventures
                              </h4>
                              <p className="text-xs text-stone-500">
                                Add multiple roles, studios, or business ventures with dates and photographs.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={addCareerRecord}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B556A] hover:bg-[#094354] text-white onboarding-white-text px-3 py-1.5 text-xs font-semibold cursor-pointer shrink-0"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Add Record</span>
                            </button>
                          </div>

                          {activeDoc.sections.careerRecords.map((rec, idx) => (
                            <div
                              key={rec.id}
                              className="rounded-xl border border-stone-200 bg-white p-4 space-y-3"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-stone-500">
                                  Position #{idx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeCareerRecord(rec.id)}
                                  className="text-xs text-red-600 hover:underline cursor-pointer"
                                >
                                  Remove
                                </button>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <input
                                  type="text"
                                  value={rec.role}
                                  onChange={(e) =>
                                    updateCareerRecord(rec.id, { role: e.target.value })
                                  }
                                  placeholder="Role / Title (e.g. Founder & Principal Artist)"
                                  className={inputClass}
                                />
                                <input
                                  type="text"
                                  value={rec.organization}
                                  onChange={(e) =>
                                    updateCareerRecord(rec.id, { organization: e.target.value })
                                  }
                                  placeholder="Organisation / Studio / Ensemble"
                                  className={inputClass}
                                />
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <input
                                  type="text"
                                  value={rec.startDate}
                                  onChange={(e) =>
                                    updateCareerRecord(rec.id, { startDate: e.target.value })
                                  }
                                  placeholder="Start Year / Date (e.g. 2016)"
                                  className={inputClass}
                                />
                                <input
                                  type="text"
                                  value={rec.endDate}
                                  onChange={(e) =>
                                    updateCareerRecord(rec.id, { endDate: e.target.value })
                                  }
                                  placeholder="End Year / Present"
                                  className={inputClass}
                                />
                              </div>
                              <textarea
                                rows={2}
                                value={rec.description}
                                onChange={(e) =>
                                  updateCareerRecord(rec.id, { description: e.target.value })
                                }
                                placeholder="Major responsibilities, projects, and outcomes..."
                                className={inputClass}
                              />
                              <div className="flex flex-wrap items-center gap-3">
                                <label className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 px-2.5 py-1.5 text-xs font-medium text-stone-700 cursor-pointer">
                                  <ImageIcon className="h-3.5 w-3.5 text-[#0B556A]" />
                                  <span>{rec.image ? 'Replace Photo' : 'Attach Photo'}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        handleUploadCompressedImage(file, (url) =>
                                          updateCareerRecord(rec.id, { image: url })
                                        );
                                      }
                                      e.target.value = '';
                                    }}
                                  />
                                </label>
                                {rec.image && (
                                  <img
                                    src={resolveSafeImageUrl(rec.image)}
                                    alt={rec.role || 'Career photo'}
                                    className="h-10 w-14 rounded object-cover border border-stone-200"
                                  />
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* SECTION 7: MARRIAGE, RELATIONSHIPS & FAMILY LIFE (OPTIONAL) */}
                    {currentStep === 7 && (
                      <div className="space-y-4">
                        <p className="text-xs text-stone-600 bg-white border border-stone-200 rounded-lg px-4 py-3">
                          All questions in this section are completely optional. You can also control whether family details appear publicly in the Manage &amp; Publish tab.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Spouse or Life Partner (Optional)</label>
                            <input
                              type="text"
                              value={activeDoc.sections.spouseInfo}
                              onChange={(e) => updateSectionField('spouseInfo', e.target.value)}
                              className={inputClass}
                              placeholder="Name or brief note"
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Marriage and Significant Milestones</label>
                            <input
                              type="text"
                              value={activeDoc.sections.marriageMilestones}
                              onChange={(e) =>
                                updateSectionField('marriageMilestones', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Year, journey together, or milestones"
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Children and Family Experiences</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.childrenFamily}
                            onChange={(e) => updateSectionField('childrenFamily', e.target.value)}
                            className={inputClass}
                            placeholder="Shared joys and family moments..."
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Important Relationships</label>
                            <textarea
                              rows={2}
                              value={activeDoc.sections.significantRelationships}
                              onChange={(e) =>
                                updateSectionField('significantRelationships', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Close collaborators, lifelong friends..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Family Responsibilities</label>
                            <textarea
                              rows={2}
                              value={activeDoc.sections.familyResponsibilities}
                              onChange={(e) =>
                                updateSectionField('familyResponsibilities', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Balancing family duties with creative practice..."
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Memorable Family Events</label>
                          <textarea
                            rows={2}
                            value={activeDoc.sections.memorableFamilyEvents}
                            onChange={(e) =>
                              updateSectionField('memorableFamilyEvents', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Celebrations, journeys, or cherished family memories..."
                          />
                        </div>
                      </div>
                    )}

                    {/* SECTION 8: ACHIEVEMENTS & MILESTONES */}
                    {currentStep === 8 && (
                      <div className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Major Personal Achievements</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.majorPersonalAchievements}
                              onChange={(e) =>
                                updateSectionField('majorPersonalAchievements', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Personal milestones that mattered most..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Educational Accomplishments</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.educationalAccomplishments}
                              onChange={(e) =>
                                updateSectionField('educationalAccomplishments', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Fellowships, gold medals, distinctions..."
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Moments of Greatest Pride</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.momentsOfPride}
                            onChange={(e) => updateSectionField('momentsOfPride', e.target.value)}
                            className={inputClass}
                            placeholder="Defining moments on stage, in the studio, or in life..."
                          />
                        </div>

                        {/* Multiple Achievement Records */}
                        <div className="pt-4 border-t border-stone-200 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-stone-700">
                                Awards, Honours, Publications &amp; Key Works
                              </h4>
                              <p className="text-xs text-stone-500">
                                Add individual milestones with dates, descriptions, and supporting photographs.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={addAchievementRecord}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B556A] hover:bg-[#094354] text-white onboarding-white-text px-3 py-1.5 text-xs font-semibold cursor-pointer shrink-0"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Add Achievement</span>
                            </button>
                          </div>

                          {activeDoc.sections.achievementsRecords.map((ach, idx) => (
                            <div
                              key={ach.id}
                              className="rounded-xl border border-stone-200 bg-white p-4 space-y-3"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-stone-500">
                                  Milestone #{idx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeAchievementRecord(ach.id)}
                                  className="text-xs text-red-600 hover:underline cursor-pointer"
                                >
                                  Remove
                                </button>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <input
                                  type="text"
                                  value={ach.title}
                                  onChange={(e) =>
                                    updateAchievementRecord(ach.id, { title: e.target.value })
                                  }
                                  placeholder="Title of Award / Work / Publication"
                                  className={`${inputClass} sm:col-span-2`}
                                />
                                <input
                                  type="text"
                                  value={ach.date}
                                  onChange={(e) =>
                                    updateAchievementRecord(ach.id, { date: e.target.value })
                                  }
                                  placeholder="Year / Date"
                                  className={inputClass}
                                />
                              </div>
                              <input
                                type="text"
                                value={ach.category}
                                onChange={(e) =>
                                  updateAchievementRecord(ach.id, { category: e.target.value })
                                }
                                placeholder="Category (e.g. National Award, Publication, Exhibition, Invention)"
                                className={inputClass}
                              />
                              <textarea
                                rows={2}
                                value={ach.description}
                                onChange={(e) =>
                                  updateAchievementRecord(ach.id, { description: e.target.value })
                                }
                                placeholder="Context and significance of this milestone..."
                                className={inputClass}
                              />
                              <div className="flex flex-wrap items-center gap-3">
                                <label className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 px-2.5 py-1.5 text-xs font-medium text-stone-700 cursor-pointer">
                                  <ImageIcon className="h-3.5 w-3.5 text-[#0B556A]" />
                                  <span>{ach.image ? 'Replace Image' : 'Supporting Image'}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        handleUploadCompressedImage(file, (url) =>
                                          updateAchievementRecord(ach.id, { image: url })
                                        );
                                      }
                                      e.target.value = '';
                                    }}
                                  />
                                </label>
                                {ach.image && (
                                  <img
                                    src={resolveSafeImageUrl(ach.image)}
                                    alt={ach.title || 'Achievement'}
                                    className="h-10 w-14 rounded object-cover border border-stone-200"
                                  />
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* SECTION 9: CHALLENGES, STRUGGLES & TURNING POINTS */}
                    {currentStep === 9 && (
                      <div className="space-y-4">
                        <div>
                          <label className={labelClass}>Major Difficulties Experienced</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.majorDifficulties}
                            onChange={(e) =>
                              updateSectionField('majorDifficulties', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Significant hurdles along your path..."
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Financial or Professional Struggles</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.financialProfessionalStruggles}
                              onChange={(e) =>
                                updateSectionField('financialProfessionalStruggles', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Early career obstacles or resource challenges..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Personal Setbacks</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.personalSetbacks}
                              onChange={(e) =>
                                updateSectionField('personalSetbacks', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Personal trials that tested your resolve..."
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>
                              Important Decisions During Difficult Periods
                            </label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.difficultPeriodDecisions}
                              onChange={(e) =>
                                updateSectionField('difficultPeriodDecisions', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Pivotal choices made under pressure..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>How Challenges Were Overcome</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.howChallengesOvercome}
                              onChange={(e) =>
                                updateSectionField('howChallengesOvercome', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Habits, people, or mindset that saw you through..."
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>
                            Experiences That Changed Your Perspective
                          </label>
                          <textarea
                            rows={2}
                            value={activeDoc.sections.perspectiveChangingExperiences}
                            onChange={(e) =>
                              updateSectionField('perspectiveChangingExperiences', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Turning points that reshaped how you see art and life..."
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Lessons Learned From Failures</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.lessonsFromFailures}
                            onChange={(e) =>
                              updateSectionField('lessonsFromFailures', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Wisdom distilled from setbacks..."
                          />
                        </div>
                      </div>
                    )}

                    {/* SECTION 10: INTERESTS, PASSIONS & PERSONAL PHILOSOPHY */}
                    {currentStep === 10 && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Hobbies and Interests</label>
                            <input
                              type="text"
                              value={activeDoc.sections.hobbies}
                              onChange={(e) => updateSectionField('hobbies', e.target.value)}
                              className={inputClass}
                              placeholder="Reading, travel, gardening, archival collecting..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Artistic and Creative Pursuits</label>
                            <input
                              type="text"
                              value={activeDoc.sections.artisticPursuits}
                              onChange={(e) =>
                                updateSectionField('artisticPursuits', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Secondary art forms or creative rituals"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Sports and Fitness</label>
                            <input
                              type="text"
                              value={activeDoc.sections.sportsFitness}
                              onChange={(e) => updateSectionField('sportsFitness', e.target.value)}
                              className={inputClass}
                              placeholder="Yoga, walking, athletics..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Social Activities</label>
                            <input
                              type="text"
                              value={activeDoc.sections.socialActivities}
                              onChange={(e) =>
                                updateSectionField('socialActivities', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Salons, clubs, cultural gatherings"
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>
                            Religious or Spiritual Influences (Optional)
                          </label>
                          <textarea
                            rows={2}
                            value={activeDoc.sections.spiritualBeliefs}
                            onChange={(e) => updateSectionField('spiritualBeliefs', e.target.value)}
                            className={inputClass}
                            placeholder="Optional spiritual traditions or meditative practices..."
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Personal Beliefs and Values</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.personalBeliefsValues}
                            onChange={(e) =>
                              updateSectionField('personalBeliefsValues', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Core convictions you live by..."
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Principles That Guide Your Life</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.guidingPrinciples}
                            onChange={(e) =>
                              updateSectionField('guidingPrinciples', e.target.value)
                            }
                            className={inputClass}
                            placeholder="A signature quote or guiding philosophy..."
                          />
                        </div>
                      </div>
                    )}

                    {/* SECTION 11: SOCIAL CONTRIBUTIONS & RECOGNITION */}
                    {currentStep === 11 && (
                      <div className="space-y-4">
                        <div>
                          <label className={labelClass}>Community Involvement</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.communityInvolvement}
                            onChange={(e) =>
                              updateSectionField('communityInvolvement', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Cultural collectives, workshops, local initiatives..."
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Charitable Activities</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.charitableActivities}
                              onChange={(e) =>
                                updateSectionField('charitableActivities', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Philanthropy, fundraising, pro-bono work..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Leadership and Mentorship</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.mentorshipLeadership}
                              onChange={(e) =>
                                updateSectionField('mentorshipLeadership', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Students mentored, juries served, institutional roles..."
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Contributions to Society</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.contributionsToSociety}
                            onChange={(e) =>
                              updateSectionField('contributionsToSociety', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Lasting cultural or civic contributions..."
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Public Recognition</label>
                            <input
                              type="text"
                              value={activeDoc.sections.publicRecognition}
                              onChange={(e) =>
                                updateSectionField('publicRecognition', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Civic honours, press features, citations"
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Causes Supported</label>
                            <input
                              type="text"
                              value={activeDoc.sections.causesSupported}
                              onChange={(e) => updateSectionField('causesSupported', e.target.value)}
                              className={inputClass}
                              placeholder="Art education, heritage preservation, ecology..."
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* SECTION 12: PRESENT LIFE & FUTURE VISION */}
                    {currentStep === 12 && (
                      <div className="space-y-4">
                        <div>
                          <label className={labelClass}>Current Occupation and Activities</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.currentOccupation}
                            onChange={(e) =>
                              updateSectionField('currentOccupation', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Your primary creative roles and daily studio life today..."
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Current Projects</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.currentProjects}
                            onChange={(e) => updateSectionField('currentProjects', e.target.value)}
                            className={inputClass}
                            placeholder="Exhibitions, albums, books, or productions underway..."
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Personal Priorities</label>
                            <textarea
                              rows={2}
                              value={activeDoc.sections.personalPriorities}
                              onChange={(e) =>
                                updateSectionField('personalPriorities', e.target.value)
                              }
                              className={inputClass}
                              placeholder="What matters most in this chapter of life..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Future Goals</label>
                            <textarea
                              rows={2}
                              value={activeDoc.sections.futureGoals}
                              onChange={(e) => updateSectionField('futureGoals', e.target.value)}
                              className={inputClass}
                              placeholder="Milestones you are building toward..."
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Unfulfilled Ambitions</label>
                            <textarea
                              rows={2}
                              value={activeDoc.sections.unfulfilledAmbitions}
                              onChange={(e) =>
                                updateSectionField('unfulfilledAmbitions', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Dream works or collaborations still ahead..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>What You Hope to Accomplish</label>
                            <textarea
                              rows={2}
                              value={activeDoc.sections.hopeToAccomplish}
                              onChange={(e) =>
                                updateSectionField('hopeToAccomplish', e.target.value)
                              }
                              className={inputClass}
                              placeholder="The impact you aim to realize in coming years..."
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* SECTION 13: LEGACY & MESSAGE TO FUTURE GENERATIONS */}
                    {currentStep === 13 && (
                      <div className="space-y-4">
                        <div>
                          <label className={labelClass}>What Do You Want to Be Remembered For?</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.rememberedFor}
                            onChange={(e) => updateSectionField('rememberedFor', e.target.value)}
                            className={inputClass}
                            placeholder="The enduring spirit of your work and character..."
                          />
                        </div>
                        <div>
                          <label className={labelClass}>
                            What Values Should Future Generations Follow?
                          </label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.valuesForFuture}
                            onChange={(e) => updateSectionField('valuesForFuture', e.target.value)}
                            className={inputClass}
                            placeholder="Timeless values worth carrying forward..."
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelClass}>Advice to Young People</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.adviceToYouth}
                              onChange={(e) => updateSectionField('adviceToYouth', e.target.value)}
                              className={inputClass}
                              placeholder="Guidance for emerging artists and youth..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>What Would You Tell Your Younger Self?</label>
                            <textarea
                              rows={3}
                              value={activeDoc.sections.messageToYoungerSelf}
                              onChange={(e) =>
                                updateSectionField('messageToYoungerSelf', e.target.value)
                              }
                              className={inputClass}
                              placeholder="Words of reassurance or wisdom..."
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Message to Your Family and Society</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.messageToFamilySociety}
                            onChange={(e) =>
                              updateSectionField('messageToFamilySociety', e.target.value)
                            }
                            className={inputClass}
                            placeholder="Gratitude and parting reflections..."
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Final Reflection on Life</label>
                          <textarea
                            rows={3}
                            value={activeDoc.sections.finalReflection}
                            onChange={(e) => updateSectionField('finalReflection', e.target.value)}
                            className={inputClass}
                            placeholder="A closing thought summarizing your journey..."
                          />
                        </div>
                      </div>
                    )}

                    {/* Per-Section Photographs & Custom Events Drawer (Clean & Uncluttered) */}
                    <div className="pt-4 border-t border-stone-200/90">
                      <button
                        type="button"
                        onClick={() => setShowStageExtras(!showStageExtras)}
                        className="text-xs font-semibold text-[#0B556A] hover:underline flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>
                          {showStageExtras
                            ? 'Hide Stage Photographs & Custom Questions'
                            : `Add Photographs (${currentStagePhotos.length}) or Custom Life Events (${currentCustomEntries.length}) for Section ${currentStep}`}
                        </span>
                      </button>

                      {showStageExtras && (
                        <div className="mt-4 space-y-5 rounded-xl border border-stone-200 bg-white p-4">
                          {/* Multiple Photographs for this Life Stage */}
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-stone-800">
                                Life Stage Photographs (Section {currentStep})
                              </span>
                              <label className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-stone-50 hover:bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-700 cursor-pointer">
                                <Upload className="h-3.5 w-3.5 text-[#0B556A]" />
                                <span>Add Photo</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleAddSectionPhoto(currentStep, file);
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                            </div>
                            {currentStagePhotos.length > 0 && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {currentStagePhotos.map((ph) => (
                                  <div
                                    key={ph.id}
                                    className="border border-stone-200 rounded-lg p-2.5 space-y-2"
                                  >
                                    <img
                                      src={resolveSafeImageUrl(ph.url)}
                                      alt={ph.caption || 'Stage photo'}
                                      className="w-full h-32 object-cover rounded"
                                    />
                                    <div className="flex items-center gap-2">
                                      <input
                                        type="text"
                                        value={ph.caption}
                                        onChange={(e) =>
                                          handleUpdateSectionPhotoCaption(
                                            currentStep,
                                            ph.id,
                                            e.target.value
                                          )
                                        }
                                        placeholder="Caption (year, place, memory)..."
                                        className="flex-1 rounded border border-stone-200 px-2.5 py-1 text-xs"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveSectionPhoto(currentStep, ph.id)}
                                        className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                        aria-label="Remove photo"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Custom Question / Additional Life Event */}
                          <div className="space-y-3 pt-3 border-t border-stone-200">
                            <span className="block text-xs font-semibold text-stone-800">
                              Custom Question or Additional Life Event
                            </span>
                            {currentCustomEntries.map((entry) => (
                              <div
                                key={entry.id}
                                className="rounded-lg border border-stone-200 bg-stone-50 p-3 flex items-start justify-between gap-3"
                              >
                                <div className="space-y-0.5 text-xs">
                                  <div className="font-semibold text-stone-900">
                                    {entry.prompt}
                                    {entry.date ? ` (${entry.date})` : ''}
                                  </div>
                                  <p className="text-stone-600">{entry.answer}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveCustomEntry(currentStep, entry.id)}
                                  className="text-red-600 hover:underline text-xs shrink-0 cursor-pointer"
                                >
                                  Remove
                                </button>
                              </div>
                            ))}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              <input
                                type="text"
                                value={customPromptDraft}
                                onChange={(e) => setCustomPromptDraft(e.target.value)}
                                placeholder="Custom question or event title"
                                className={`${inputClass} sm:col-span-2`}
                              />
                              <input
                                type="text"
                                value={customDateDraft}
                                onChange={(e) => setCustomDateDraft(e.target.value)}
                                placeholder="Year / Date (optional)"
                                className={inputClass}
                              />
                            </div>
                            <textarea
                              rows={2}
                              value={customAnswerDraft}
                              onChange={(e) => setCustomAnswerDraft(e.target.value)}
                              placeholder="Write your memory or response..."
                              className={inputClass}
                            />
                            <button
                              type="button"
                              onClick={() => handleAddCustomEntry(currentStep)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-stone-50 hover:bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-800 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Save Custom Entry</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Step Footer Actions: Previous · Save Draft · Continue */}
                    <div className="pt-5 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={currentStep === 1}
                        onClick={() => handleStepChange(Math.max(1, currentStep - 1))}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                          currentStep === 1
                            ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                            : 'border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 cursor-pointer'
                        }`}
                      >
                        <ChevronLeft className="h-4 w-4" />
                        <span>Previous</span>
                      </button>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={handleSaveDraftExplicit}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 px-4 py-2 text-xs font-semibold cursor-pointer"
                        >
                          <Save className="h-3.5 w-3.5 text-[#0B556A]" />
                          <span>Save Draft</span>
                        </button>

                        {currentStep < WIZARD_SECTIONS.length ? (
                          <button
                            type="button"
                            onClick={() => handleStepChange(currentStep + 1)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#142D52] text-white onboarding-white-text px-5 py-2 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <span>Save &amp; Continue</span>
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              handleSaveDraftExplicit();
                              setIsReviewMode(true);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B556A] hover:bg-[#094354] text-white onboarding-white-text px-5 py-2 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Final Review &amp; Generate</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 2: AI WRITER & INDIVIDUAL CHAPTER EDITOR                      */}
          {/* ================================================================= */}
          {activeTab === 'chapters' && (
            <div className="space-y-8 pt-2">
              {/* AI Generation Bar */}
              <div className="rounded-2xl border border-stone-200 bg-[#FAF8F4] p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3
                      className="text-xl font-medium text-stone-950"
                      style={{ fontFamily: SERIF_FONT }}
                    >
                      AI Editorial Biography Composer
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-600">
                      Transforms your 13-section questionnaire into chronological chapters without inventing facts. Source answers are always preserved.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isGeneratingAll}
                    onClick={handleGenerateFullBiography}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0B1E38] hover:bg-[#142D52] disabled:opacity-60 text-white onboarding-white-text px-5 py-2.5 text-xs font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    <span>
                      {isGeneratingAll ? 'Composing Chapters...' : 'Generate Full Biography'}
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                  {WRITING_STYLES.map((st) => {
                    const active = activeDoc.writingStyle === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() =>
                          mutateActiveDoc((d) => ({ ...d, writingStyle: st.id }), {
                            persist: true,
                            quiet: true,
                          })
                        }
                        className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0B556A] bg-white ring-1 ring-[#0B556A]'
                            : 'border-stone-200 bg-white/60 hover:bg-white'
                        }`}
                      >
                        <div className="text-xs font-bold text-stone-900">{st.label}</div>
                        <div className="text-[11px] text-stone-500 mt-0.5 line-clamp-2">
                          {st.description}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Biography Headline */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-stone-200/80">
                  <div>
                    <label className={labelClass}>Biography Title</label>
                    <input
                      type="text"
                      value={activeDoc.title}
                      onChange={(e) =>
                        mutateActiveDoc((d) => ({ ...d, title: e.target.value }), {
                          persist: true,
                          quiet: true,
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Editorial Headline / Subtitle</label>
                    <input
                      type="text"
                      value={activeDoc.headline}
                      onChange={(e) =>
                        mutateActiveDoc((d) => ({ ...d, headline: e.target.value }), {
                          persist: true,
                          quiet: true,
                        })
                      }
                      className={inputClass}
                      placeholder="e.g. Classical Vocalist, Educator & Cultural Archivist"
                    />
                  </div>
                </div>
              </div>

              {/* Chapters List */}
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                    Editable Biography Chapters ({activeDoc.chapters.length})
                  </h3>
                  <button
                    type="button"
                    onClick={addNewChapter}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#0B556A]" />
                    <span>Add Chapter</span>
                  </button>
                </div>

                {activeDoc.chapters.map((chapter, idx) => (
                  <div
                    key={chapter.id}
                    className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-100">
                      <span className="text-xs font-mono tabular-nums font-semibold text-[#0B556A]">
                        Chapter {String(idx + 1).padStart(2, '0')}
                      </span>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          disabled={regeneratingChapterId === chapter.id}
                          onClick={() => handleRegenerateSingleChapter(chapter, idx)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 px-2.5 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw
                            className={`h-3.5 w-3.5 text-[#0B556A] ${
                              regeneratingChapterId === chapter.id ? 'animate-spin' : ''
                            }`}
                          />
                          <span>
                            {regeneratingChapterId === chapter.id
                              ? 'Regenerating...'
                              : 'Regenerate Chapter'}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => reorderChapter(idx, -1)}
                          className="p-1.5 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50 disabled:opacity-35 cursor-pointer"
                          title="Move chapter up"
                          aria-label="Move chapter up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          disabled={idx === activeDoc.chapters.length - 1}
                          onClick={() => reorderChapter(idx, 1)}
                          className="p-1.5 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50 disabled:opacity-35 cursor-pointer"
                          title="Move chapter down"
                          aria-label="Move chapter down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteChapter(chapter.id)}
                          className="p-1.5 rounded-lg border border-stone-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete chapter"
                          aria-label="Delete chapter"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Chapter Heading</label>
                        <input
                          type="text"
                          value={chapter.title}
                          onChange={(e) => updateChapter(chapter.id, { title: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Age Range / Years</label>
                        <input
                          type="text"
                          value={chapter.ageRange}
                          onChange={(e) => updateChapter(chapter.id, { ageRange: e.target.value })}
                          className={inputClass}
                          placeholder="e.g. 1998–2008"
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Chapter Narrative</label>
                      <textarea
                        rows={7}
                        value={chapter.content}
                        onChange={(e) => updateChapter(chapter.id, { content: e.target.value })}
                        className={`${inputClass} font-serif leading-relaxed`}
                        placeholder="Write or refine the narrative paragraphs for this chapter..."
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Pull Quotation or Memorable Highlight (Optional)
                      </label>
                      <input
                        type="text"
                        value={chapter.quote || ''}
                        onChange={(e) => updateChapter(chapter.id, { quote: e.target.value })}
                        className={inputClass}
                        placeholder="A defining quote or reflection displayed in editorial italics..."
                      />
                    </div>

                    {chapter.insufficientInfoNote && (
                      <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2">
                        Note: {chapter.insufficientInfoNote}
                      </p>
                    )}

                    {/* Chapter Photographs */}
                    <div className="pt-2 border-t border-stone-100 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-stone-700">
                          Chapter Photographs ({(chapter.photos || []).length})
                        </span>
                        <label className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-stone-50 hover:bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-700 cursor-pointer">
                          <Upload className="h-3.5 w-3.5 text-[#0B556A]" />
                          <span>Add Chapter Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) addPhotoToChapter(chapter.id, file);
                              e.target.value = '';
                            }}
                          />
                        </label>
                      </div>

                      {chapter.photos && chapter.photos.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {chapter.photos.map((photo) => (
                            <div
                              key={photo.id}
                              className="rounded-lg border border-stone-200 p-2.5 space-y-2"
                            >
                              <img
                                src={resolveSafeImageUrl(photo.url)}
                                alt={photo.caption || chapter.title}
                                className="w-full h-36 object-cover rounded"
                              />
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={photo.caption}
                                  onChange={(e) =>
                                    updateChapter(chapter.id, {
                                      photos: chapter.photos.map((p) =>
                                        p.id === photo.id ? { ...p, caption: e.target.value } : p
                                      ),
                                    })
                                  }
                                  placeholder="Image caption..."
                                  className="flex-1 rounded border border-stone-200 px-2.5 py-1 text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateChapter(chapter.id, {
                                      photos: chapter.photos.filter((p) => p.id !== photo.id),
                                    })
                                  }
                                  className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                  aria-label="Remove chapter photo"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleSaveDraftExplicit}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5 text-[#0B556A]" />
                    <span>Save Changes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('preview')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#142D52] text-white onboarding-white-text px-5 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview Complete Biography</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 3: INLINE EDITORIAL PREVIEW                                   */}
          {/* ================================================================= */}
          {activeTab === 'preview' && (
            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-[#FAF8F4] px-4 py-3 text-xs text-stone-600">
                <span>
                  Editorial digital book preview — this is how readers will experience your published autobiography.
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('manage')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B556A] hover:bg-[#094354] text-white onboarding-white-text px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    <span>Publish Settings</span>
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-[#F8F6F1] px-5 sm:px-8 py-6">
                <AutoBiographyEditorialView
                  creator={creator}
                  document={activeDoc}
                  registeredUserType={registeredUserType}
                  publicBiographyUrl={dedicatedBioUrl}
                  isOwnerPreview={true}
                  showToast={showToast}
                  embedded={true}
                />
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 4: BIOGRAPHY MANAGEMENT DASHBOARD & PRIVACY CONTROLS          */}
          {/* ================================================================= */}
          {activeTab === 'manage' && (
            <div className="space-y-8 pt-2">
              {/* Active Biography Publication & Privacy Controls */}
              <div className="rounded-2xl border border-stone-200 bg-[#FAF8F4] p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[#0B556A] font-semibold">
                      Publication &amp; Privacy Controls
                    </p>
                    <h3
                      className="text-xl font-medium text-stone-950 mt-0.5"
                      style={{ fontFamily: SERIF_FONT }}
                    >
                      {activeDoc.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleTogglePublish(activeDoc)}
                    className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                      activeDoc.status === 'published'
                        ? 'border border-stone-300 bg-white hover:bg-stone-100 text-stone-800'
                        : 'bg-emerald-700 hover:bg-emerald-800 text-white onboarding-white-text'
                    }`}
                  >
                    {activeDoc.status === 'published' ? (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        <span>Unpublish to Draft</span>
                      </>
                    ) : (
                      <>
                        <Globe className="h-3.5 w-3.5" />
                        <span>Approve &amp; Publish Biography</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Visibility Options */}
                <div className="space-y-2.5">
                  <label className={labelClass}>Visibility Level</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(
                      [
                        {
                          id: 'public',
                          title: 'Public',
                          desc: 'Accessible from your Public Profile and shareable link.',
                          icon: Globe,
                        },
                        {
                          id: 'unlisted',
                          title: 'Unlisted',
                          desc: 'Accessible only via your dedicated biography URL.',
                          icon: Link2,
                        },
                        {
                          id: 'private',
                          title: 'Private',
                          desc: 'Visible strictly to you when logged in.',
                          icon: Lock,
                        },
                      ] as const
                    ).map((opt) => {
                      const Icon = opt.icon;
                      const selected = activeDoc.visibility === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            mutateActiveDoc((d) => ({ ...d, visibility: opt.id }), {
                              persist: true,
                              quiet: true,
                            })
                          }
                          className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                            selected
                              ? 'border-[#0B556A] bg-white ring-1 ring-[#0B556A]'
                              : 'border-stone-200 bg-white/60 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs font-bold text-stone-900">
                            <Icon className="h-3.5 w-3.5 text-[#0B556A]" />
                            <span>{opt.title}</span>
                          </div>
                          <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">
                            {opt.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sensitive Information & Consent Controls */}
                <div className="space-y-3 pt-2 border-t border-stone-200">
                  <label className="flex items-start gap-3 text-xs text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={activeDoc.showDobPublicly}
                      onChange={(e) =>
                        mutateActiveDoc((d) => ({ ...d, showDobPublicly: e.target.checked }), {
                          persist: true,
                          quiet: true,
                        })
                      }
                      className="mt-0.5 h-4 w-4 rounded border-stone-300 text-[#0B556A]"
                    />
                    <span>Display Date of Birth in &ldquo;Life at a Glance&rdquo; and timeline on the public page.</span>
                  </label>

                  <label className="flex items-start gap-3 text-xs text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={activeDoc.showFamilySectionPublicly}
                      onChange={(e) =>
                        mutateActiveDoc(
                          (d) => ({ ...d, showFamilySectionPublicly: e.target.checked }),
                          { persist: true, quiet: true }
                        )
                      }
                      className="mt-0.5 h-4 w-4 rounded border-stone-300 text-[#0B556A]"
                    />
                    <span>Include Marriage, Relationships &amp; Family milestones in the public timeline.</span>
                  </label>

                  <label className="flex items-start gap-3 text-xs text-stone-800 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={activeDoc.consentConfirmed}
                      onChange={(e) =>
                        mutateActiveDoc((d) => ({ ...d, consentConfirmed: e.target.checked }), {
                          persist: true,
                          quiet: true,
                        })
                      }
                      className="mt-0.5 h-4 w-4 rounded border-stone-300 text-[#0B556A]"
                    />
                    <span>
                      I confirm that any identifiable information or photographs of other living individuals included in my published biography are shared with appropriate consent.
                    </span>
                  </label>
                </div>

                {/* Dedicated Share URL */}
                <div className="pt-3 border-t border-stone-200 space-y-2">
                  <label className={labelClass}>Dedicated Biography Share URL</label>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={dedicatedBioUrl}
                      className={`${inputClass} font-mono text-xs bg-white`}
                    />
                    <button
                      type="button"
                      onClick={handleCopyDedicatedUrl}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 px-4 py-2.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      {copiedUrl ? (
                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-[#0B556A]" />
                      )}
                      <span>{copiedUrl ? 'Copied' : 'Copy Link'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* My Biographies Management Dashboard (Multiple Editions / Drafts) */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                      My Biographies ({collection.biographies.length})
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Maintain multiple editions—such as a full memoir and a concise press biography.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newBioTitle}
                      onChange={(e) => setNewBioTitle(e.target.value)}
                      placeholder="New edition title..."
                      className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs text-stone-800 focus:border-[#0B556A] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCreateNewBiography}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#142D52] text-white onboarding-white-text px-3.5 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Create New Biography</span>
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-stone-200 border border-stone-200 rounded-2xl bg-white overflow-hidden">
                  {collection.biographies.map((bio) => {
                    const isCurrent = bio.id === activeDoc.id;
                    const pct = computeOverallCompletion(bio.sections);
                    return (
                      <div
                        key={bio.id}
                        className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          isCurrent ? 'bg-[#FAF8F4]' : 'bg-white'
                        }`}
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="text-base font-medium text-stone-950 truncate"
                              style={{ fontFamily: SERIF_FONT }}
                            >
                              {bio.title}
                            </span>
                            {isCurrent && (
                              <span className="text-[11px] font-semibold text-[#0B556A]">
                                · Active Edition
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-stone-500 tabular-nums">
                            <span className="capitalize font-medium text-stone-700">
                              {bio.status === 'published'
                                ? `Published (${bio.visibility})`
                                : 'Draft'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{bio.writingStyle}</span>
                            <span aria-hidden="true">·</span>
                            <span>{pct}% complete</span>
                            <span aria-hidden="true">·</span>
                            <span>Updated {new Date(bio.updatedAt).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap shrink-0">
                          <button
                            type="button"
                            onClick={() => handleSelectBiography(bio.id, 'questionnaire')}
                            className="rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700 cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectBiography(bio.id, 'preview')}
                            className="rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700 cursor-pointer"
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(bio)}
                            className="rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-3 py-1.5 text-xs font-semibold text-[#0B556A] cursor-pointer"
                          >
                            {bio.status === 'published' ? 'Unpublish' : 'Publish'}
                          </button>
                          {collection.biographies.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteBiography(bio.id)}
                              className="p-1.5 rounded-lg border border-stone-200 text-red-600 hover:bg-red-50 cursor-pointer"
                              title="Delete biography"
                              aria-label="Delete biography"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
