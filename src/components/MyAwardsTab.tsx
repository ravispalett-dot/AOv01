import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, ArtistAward } from '../types';
import { getUserPersona } from '../utils/userPersona';
import { compressImageFile } from '../utils/imageUtils';
import {
  Award,
  Plus,
  Calendar,
  CalendarCheck,
  Images,
  FileText,
  Edit3,
  Trash2,
  Share2,
  Upload,
  X,
  Check,
  Eye,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface MyAwardsTabProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  canEdit: boolean;
  persona: ReturnType<typeof getUserPersona>;
  registeredUserType: string;
}

const SAMPLE_AWARD_PHOTO_PACKS = [
  {
    label: 'National & State Cultural Award Ceremony Pack (3 Photos)',
    photos: [
      'https://images.unsplash.com/photo-1578269174936-2709b6aeb913?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    label: 'Fine Arts Biennale & Gallery Exhibition Medal Pack (3 Photos)',
    photos: [
      'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    label: 'Academic Merit, Fellowship & Citation Scroll Pack (2 Photos)',
    photos: [
      'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1578269174936-2709b6aeb913?auto=format&fit=crop&w=1200&q=80',
    ],
  },
];

const QUICK_AWARD_NAME_PRESETS_ARTIST = [
  'Sangeet Natak Akademi Puraskar',
  'Lalit Kala Akademi National Award',
  'State Rajyotsava Cultural Excellence Award',
  'National Master Craftsperson Samman',
  'Ustad Bismillah Khan Yuva Puraskar',
  'Kalidas Samman for Creative Excellence',
];

const QUICK_AWARD_NAME_PRESETS_STUDENT = [
  'National Young Artist Scholarship (Ministry of Culture)',
  'Annual Fine Arts College Gold Medal & Dean’s Citation',
  'Lalit Kala Akademi Student Biennale Merit Award',
  'Inter-University Cultural Youth Festival First Prize',
  'Inlaks Fine Arts & Studio Practice Fellowship',
];

export const getDefaultAwardsForCreator = (creator: CreatorProfile): ArtistAward[] => {
  if (Array.isArray(creator.awards)) {
    return creator.awards;
  }

  const isStudent = creator.userType === 'Art Student';
  const category = creator.primaryCategory || 'Visual Art';
  const stateName = creator.state || 'Karnataka';
  const styleLabel = creator.artStyle || category;

  if (isStudent) {
    return [
      {
        id: `default-award-${creator.id}-1`,
        awardName: `National Young Scholar Merit Award in ${category}`,
        awardedYear: '2024',
        awardGrantedYear: '2025',
        awardPhotos: [
          'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1578269174936-2709b6aeb913?auto=format&fit=crop&w=1200&q=80',
        ],
        awardDescription: `Conferred for outstanding studio research, material experimentation, and academic excellence in ${styleLabel} at the ${stateName} Annual Student Fine Arts & Cultural Conclave.`,
        createdAt: '2025-01-15',
      },
      {
        id: `default-award-${creator.id}-2`,
        awardName: `${stateName} State Youth Biennale Jury Commendation`,
        awardedYear: '2023',
        awardGrantedYear: '2024',
        awardPhotos: [
          'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80',
        ],
        awardDescription: `Awarded first-place student honours and citation scroll for emerging contribution to ${category} (${styleLabel}) and collaborative peer studio workshops.`,
        createdAt: '2024-06-20',
      },
    ];
  }

  return [
    {
      id: `default-award-${creator.id}-1`,
      awardName: `National Akademi Excellence Samman in ${category}`,
      awardedYear: '2023',
      awardGrantedYear: '2024',
      awardPhotos: [
        'https://images.unsplash.com/photo-1578269174936-2709b6aeb913?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
      ],
      awardDescription: `Prestigious national recognition honoring ${creator.artistName || creator.name} for sustained mastery, heritage preservation, and pioneering contributions to ${category} (${styleLabel}).`,
      createdAt: '2024-03-10',
    },
    {
      id: `default-award-${creator.id}-2`,
      awardName: `${stateName} State Cultural Gaurav Puraskar`,
      awardedYear: '2021',
      awardGrantedYear: '2022',
      awardPhotos: [
        'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=1200&q=80',
      ],
      awardDescription: `State-level felicitation, bronze plaque, and citation scroll presented for excellence in ${styleLabel} and mentorship across regional ${stateName} cultural guilds.`,
      createdAt: '2022-11-01',
    },
  ];
};

export const MyAwardsTab: React.FC<MyAwardsTabProps> = ({
  creator,
  isOwnProfile,
  canEdit,
  persona,
  registeredUserType,
}) => {
  const { updateCreatorProfile, addPost, showToast } = useApp();

  const isStudent = registeredUserType === 'Art Student';
  const awardsList = useMemo(() => getDefaultAwardsForCreator(creator), [creator]);

  // Modal state for Add / Edit Award
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAwardId, setEditingAwardId] = useState<string | null>(null);

  // Form fields matching exact user specification:
  // 1. Award Name
  // 2. Awarded Year
  // 3. Award Photos
  // 4. Award Granted Year
  // 5. Award Description
  const [awardName, setAwardName] = useState('');
  const [awardedYear, setAwardedYear] = useState('2024');
  const [awardGrantedYear, setAwardGrantedYear] = useState('2025');
  const [awardPhotos, setAwardPhotos] = useState<string[]>([]);
  const [awardDescription, setAwardDescription] = useState('');
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Lightbox state for inspecting Award Photos
  const [lightboxState, setLightboxState] = useState<{
    award: ArtistAward;
    photoIndex: number;
  } | null>(null);

  const openAddModal = () => {
    setEditingAwardId(null);
    setAwardName('');
    setAwardedYear('2024');
    setAwardGrantedYear('2025');
    setAwardPhotos([]);
    setAwardDescription('');
    setIsModalOpen(true);
  };

  const openEditModal = (award: ArtistAward) => {
    setEditingAwardId(award.id);
    setAwardName(award.awardName);
    setAwardedYear(award.awardedYear);
    setAwardGrantedYear(award.awardGrantedYear);
    setAwardPhotos(award.awardPhotos.length > 0 ? [...award.awardPhotos] : []);
    setAwardDescription(award.awardDescription);
    setIsModalOpen(true);
  };

  const handlePhotoFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingPhotos(true);
    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/')) continue;
        const compressedDataUrl = await compressImageFile(file, 1200, 0.82);
        uploadedUrls.push(compressedDataUrl);
      }
      if (uploadedUrls.length > 0) {
        setAwardPhotos((prev) => [...prev, ...uploadedUrls]);
        showToast(
          `Uploaded ${uploadedUrls.length} award photo${uploadedUrls.length > 1 ? 's' : ''}!`
        );
      }
    } catch {
      showToast('Failed to process one or more award photos.');
    } finally {
      setIsUploadingPhotos(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemovePhoto = (indexToRemove: number) => {
    setAwardPhotos((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSaveAward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!awardName.trim()) {
      showToast('Please enter the Award Name.');
      return;
    }
    if (!awardedYear.trim()) {
      showToast('Please enter the Awarded Year.');
      return;
    }
    if (!awardGrantedYear.trim()) {
      showToast('Please enter the Award Granted Year.');
      return;
    }
    if (!awardDescription.trim()) {
      showToast('Please enter the Award Description.');
      return;
    }

    const finalPhotos =
      awardPhotos.length > 0
        ? awardPhotos
        : SAMPLE_AWARD_PHOTO_PACKS[0].photos;

    if (editingAwardId) {
      const updated = awardsList.map((item) =>
        item.id === editingAwardId
          ? {
              ...item,
              awardName: awardName.trim(),
              awardedYear: awardedYear.trim(),
              awardGrantedYear: awardGrantedYear.trim(),
              awardPhotos: finalPhotos,
              awardDescription: awardDescription.trim(),
            }
          : item
      );
      updateCreatorProfile(creator.id, { awards: updated });
      showToast(`Updated award "${awardName.trim()}"!`);
    } else {
      const newAward: ArtistAward = {
        id: `award-${creator.id}-${Date.now()}`,
        awardName: awardName.trim(),
        awardedYear: awardedYear.trim(),
        awardGrantedYear: awardGrantedYear.trim(),
        awardPhotos: finalPhotos,
        awardDescription: awardDescription.trim(),
        createdAt: new Date().toISOString().split('T')[0],
      };
      const updated = [newAward, ...awardsList];
      updateCreatorProfile(creator.id, { awards: updated });
      showToast(`Added award "${awardName.trim()}" to My Awards!`);
    }

    setIsModalOpen(false);
  };

  const handleDeleteAward = (award: ArtistAward) => {
    const updated = awardsList.filter((item) => item.id !== award.id);
    updateCreatorProfile(creator.id, { awards: updated });
    showToast(`Removed award "${award.awardName}".`);
  };

  const handleShareAwardToWall = (award: ArtistAward) => {
    addPost(
      `🏆 Honoured to share my award recognition: "${award.awardName}" (Awarded Year: ${award.awardedYear} · Award Granted Year: ${award.awardGrantedYear}).\n\n${award.awardDescription}`,
      award.awardPhotos[0]
    );
    showToast(`Shared "${award.awardName}" to the AO Regional Wall!`);
  };

  const quickPresets = isStudent
    ? QUICK_AWARD_NAME_PRESETS_STUDENT
    : QUICK_AWARD_NAME_PRESETS_ARTIST;

  return (
    <div id="my-awards-section" className="space-y-8 animate-in fade-in duration-300">
      <div
        className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 lg:p-9 shadow-xs space-y-8"
        style={{ borderTop: `4px solid ${persona.mainColor}` }}
      >
        {/* Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-md"
              style={{
                backgroundColor: persona.mainColor,
                boxShadow: `0 4px 14px ${persona.glow}`,
              }}
            >
              <Award className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 tracking-tight">
                  My Awards & Honours
                </h2>
                <span
                  className="text-xs font-bold px-2.5 py-0.5 rounded-full border shadow-2xs"
                  style={{
                    backgroundColor: persona.badgeBg,
                    color: persona.badgeText,
                    borderColor: persona.badgeBorder,
                  }}
                >
                  {registeredUserType}
                </span>
                <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  {awardsList.length} {awardsList.length === 1 ? 'Award' : 'Awards'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Official awards, citations, fellowships, and honours with Award Name, Awarded Year, Award Photos, Award Granted Year & Description
              </p>
            </div>
          </div>

          {/* Add Award CTA */}
          {(canEdit || isOwnProfile) && (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-sm active:scale-95 hover:opacity-95"
                style={{
                  backgroundColor: persona.mainColor,
                  boxShadow: `0 4px 12px ${persona.glow}`,
                }}
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>Add Award</span>
              </button>
            </div>
          )}
        </div>

        {/* Summary Credentials Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 flex items-center gap-3.5">
            <div
              className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: persona.badgeBg, color: persona.badgeText }}
            >
              <Award className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Total Recognitions
              </div>
              <div className="font-display font-extrabold text-lg text-slate-900">
                {awardsList.length} Verified {awardsList.length === 1 ? 'Honour' : 'Honours'}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 flex items-center gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-700 border border-amber-200/60 flex items-center justify-center shrink-0">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Latest Granted Year
              </div>
              <div className="font-display font-extrabold text-lg text-slate-900">
                {awardsList.length > 0
                  ? Math.max(
                      ...awardsList.map((a) => parseInt(a.awardGrantedYear, 10) || 2024)
                    )
                  : '—'}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 flex items-center gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center shrink-0">
              <Images className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Award Ceremony Photos
              </div>
              <div className="font-display font-extrabold text-lg text-slate-900">
                {awardsList.reduce((acc, item) => acc + (item.awardPhotos?.length || 0), 0)} Archival Photos
              </div>
            </div>
          </div>
        </div>

        {/* Awards Cards List */}
        {awardsList.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-12 text-center space-y-4">
            <div
              className="mx-auto h-14 w-14 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: persona.badgeBg, color: persona.badgeText }}
            >
              <Award className="h-7 w-7" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="font-display font-bold text-base text-slate-900">
                No Awards Added Yet
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Showcase your artistic honours, fellowships, academic medals, or state/national recognitions with photos, awarded year, granted year, and description.
              </p>
            </div>
            {(canEdit || isOwnProfile) && (
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-xs font-bold transition-all cursor-pointer shadow-sm"
                style={{ backgroundColor: persona.mainColor }}
              >
                <Plus className="h-4 w-4" />
                <span>Add Your First Award</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {awardsList.map((award, index) => {
              const photos =
                award.awardPhotos && award.awardPhotos.length > 0
                  ? award.awardPhotos
                  : SAMPLE_AWARD_PHOTO_PACKS[0].photos;

              return (
                <article
                  key={award.id}
                  className="group rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
                >
                  {/* Award Photos Showcase Header */}
                  <div className="relative h-60 sm:h-64 w-full bg-slate-900 overflow-hidden">
                    <img
                      src={photos[0]}
                      alt={award.awardName}
                      onClick={() => setLightboxState({ award, photoIndex: 0 })}
                      className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500 cursor-pointer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent pointer-events-none" />

                    {/* Top Left: Award Number & Discipline Badge */}
                    <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-400 text-slate-950 shadow-sm">
                        <Award className="h-3.5 w-3.5" />
                        <span>Award #{index + 1}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/80 text-white backdrop-blur-md border border-white/15">
                        {creator.primaryCategory}
                      </span>
                    </div>

                    {/* Top Right: Photo Count Badge */}
                    <button
                      type="button"
                      onClick={() => setLightboxState({ award, photoIndex: 0 })}
                      className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-slate-900/80 hover:bg-slate-900 text-white backdrop-blur-md border border-white/20 cursor-pointer transition-colors"
                    >
                      <Images className="h-3.5 w-3.5 text-amber-400" />
                      <span>
                        {photos.length} {photos.length === 1 ? 'Photo' : 'Photos'}
                      </span>
                    </button>

                    {/* Bottom Overlay: Awarded Year & Award Granted Year Pills */}
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/95 text-slate-900 text-xs font-bold shadow-xs">
                          <Calendar className="h-3.5 w-3.5 text-amber-600" />
                          <span>Awarded Year: {award.awardedYear}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/95 text-white text-xs font-bold shadow-xs">
                          <CalendarCheck className="h-3.5 w-3.5" />
                          <span>Award Granted Year: {award.awardGrantedYear}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Multi-Photo Thumbnail Strip (Award Photos) */}
                  {photos.length > 1 && (
                    <div className="px-5 pt-3.5 pb-1 flex items-center gap-2 overflow-x-auto bg-slate-50/70 border-b border-slate-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-1">
                        Award Photos:
                      </span>
                      {photos.map((photoUrl, pIdx) => (
                        <button
                          key={pIdx}
                          type="button"
                          onClick={() => setLightboxState({ award, photoIndex: pIdx })}
                          className="relative h-12 w-16 rounded-lg overflow-hidden border-2 border-white shadow-2xs hover:border-amber-400 transition-all shrink-0 cursor-pointer group/thumb"
                          title={`View Award Photo ${pIdx + 1}`}
                        >
                          <img
                            src={photoUrl}
                            alt={`${award.awardName} photo ${pIdx + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover/thumb:bg-black/20 transition-colors flex items-center justify-center">
                            <Eye className="h-3.5 w-3.5 text-white opacity-0 group-hover/thumb:opacity-100 transition-opacity" />
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Structured Award Details Body */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-5">
                    <div className="space-y-4">
                      {/* 1. Award Name */}
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                          Award Name
                        </div>
                        <h3 className="font-display font-extrabold text-lg sm:text-xl text-slate-900 leading-snug">
                          {award.awardName}
                        </h3>
                      </div>

                      {/* 2 & 4. Awarded Year and Award Granted Year Structured Table */}
                      <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5">
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-amber-600" />
                            <span>Awarded Year</span>
                          </div>
                          <div className="font-mono font-extrabold text-sm sm:text-base text-slate-900 mt-0.5">
                            {award.awardedYear}
                          </div>
                        </div>
                        <div className="border-l border-slate-200/80 pl-3">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <CalendarCheck className="h-3 w-3 text-emerald-600" />
                            <span>Award Granted Year</span>
                          </div>
                          <div className="font-mono font-extrabold text-sm sm:text-base text-emerald-700 mt-0.5">
                            {award.awardGrantedYear}
                          </div>
                        </div>
                      </div>

                      {/* 5. Award Description */}
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                          <FileText className="h-3 w-3 text-slate-400" />
                          <span>Award Description</span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                          {award.awardDescription}
                        </p>
                      </div>
                    </div>

                    {/* Footer Action Bar */}
                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setLightboxState({ award, photoIndex: 0 })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5 text-slate-500" />
                        <span>View Photos ({photos.length})</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleShareAwardToWall(award)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                          title="Share this award on the Regional Circle Wall"
                        >
                          <Share2 className="h-3.5 w-3.5 text-slate-500" />
                          <span>Share</span>
                        </button>

                        {(canEdit || isOwnProfile) && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(award)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                              title="Edit Award"
                            >
                              <Edit3 className="h-3.5 w-3.5 text-indigo-600" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAward(award)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-rose-200 bg-rose-50/60 hover:bg-rose-100 text-xs font-semibold text-rose-700 transition-colors cursor-pointer"
                              title="Delete Award"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* ADD / EDIT AWARD MODAL                                                    */}
      {/* ========================================================================= */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
        >
          <div className="relative w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl my-8 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div
                  className="h-11 w-11 rounded-2xl flex items-center justify-center text-white shadow-sm shrink-0"
                  style={{ backgroundColor: persona.mainColor }}
                >
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-lg sm:text-xl text-slate-900">
                    {editingAwardId ? 'Edit Award Details' : 'Add New Award to My Awards'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    For {registeredUserType} Profile ({creator.artistName || creator.name})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAward} className="mt-6 space-y-5">
              {/* 1. AWARD NAME */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  1. Award Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={awardName}
                  onChange={(e) => setAwardName(e.target.value)}
                  placeholder="e.g., Sangeet Natak Akademi Puraskar / Lalit Kala National Award"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
                />
                {/* Quick Presets */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">
                    Quick Fill:
                  </span>
                  {quickPresets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAwardName(preset)}
                      className="text-[11px] px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-amber-50 hover:border-amber-300 text-slate-700 font-medium transition-colors cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. AWARDED YEAR & 4. AWARD GRANTED YEAR */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    2. Awarded Year <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={awardedYear}
                      onChange={(e) => setAwardedYear(e.target.value)}
                      placeholder="e.g., 2023"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Year for which the award was announced / conferred
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    4. Award Granted Year <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <CalendarCheck className="h-4 w-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={awardGrantedYear}
                      onChange={(e) => setAwardGrantedYear(e.target.value)}
                      placeholder="e.g., 2024"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Year the award ceremony / scroll was officially granted
                  </span>
                </div>
              </div>

              {/* 3. AWARD PHOTOS */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    3. Award Photos <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[11px] font-mono text-slate-500">
                    {awardPhotos.length} photo{awardPhotos.length === 1 ? '' : 's'} selected
                  </span>
                </div>

                {/* Upload Box */}
                <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-4 text-center space-y-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoFilesUpload}
                    className="hidden"
                  />
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      disabled={isUploadingPhotos}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>
                        {isUploadingPhotos ? 'Processing Photos...' : 'Upload Award Photos'}
                      </span>
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Upload one or more photos of your trophy, medal, certificate scroll, or award ceremony.
                  </p>

                  {/* Sample Award Photo Packs */}
                  <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center justify-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                      Or Load Sample Photos:
                    </span>
                    {SAMPLE_AWARD_PHOTO_PACKS.map((pack) => (
                      <button
                        key={pack.label}
                        type="button"
                        onClick={() => {
                          setAwardPhotos(pack.photos);
                          showToast(`Loaded ${pack.label}`);
                        }}
                        className="text-[11px] px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-300 text-slate-700 font-medium transition-colors cursor-pointer"
                      >
                        {pack.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preview Uploaded Photos */}
                {awardPhotos.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 pt-1">
                    {awardPhotos.map((photo, idx) => (
                      <div
                        key={idx}
                        className="relative aspect-4/3 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group"
                      >
                        <img
                          src={photo}
                          alt={`Award upload ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        {idx === 0 && (
                          <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[9px] font-extrabold uppercase">
                            Cover
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(idx)}
                          className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-slate-900/80 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                          title="Remove Photo"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 5. AWARD DESCRIPTION */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  5. Award Description <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={awardDescription}
                  onChange={(e) => setAwardDescription(e.target.value)}
                  placeholder="Describe the conferring institution, jury citation, artistic work recognized, and significance of the award..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 leading-relaxed"
                />
              </div>

              {/* Submit / Cancel Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-md active:scale-95"
                  style={{ backgroundColor: persona.mainColor }}
                >
                  <Check className="h-4 w-4 stroke-[2.5]" />
                  <span>{editingAwardId ? 'Save Award Changes' : 'Save Award to Profile'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FULL-SCREEN AWARD PHOTOS LIGHTBOX                                         */}
      {/* ========================================================================= */}
      {lightboxState && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxState(null);
          }}
        >
          <div className="relative w-full max-w-4xl rounded-3xl border border-white/15 bg-slate-900 overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold uppercase">
                    Award Photo {lightboxState.photoIndex + 1} of{' '}
                    {lightboxState.award.awardPhotos.length}
                  </span>
                  <span className="text-xs font-mono text-emerald-400">
                    Awarded: {lightboxState.award.awardedYear} · Granted:{' '}
                    {lightboxState.award.awardGrantedYear}
                  </span>
                </div>
                <h4 className="font-display font-bold text-base sm:text-lg text-white truncate mt-1">
                  {lightboxState.award.awardName}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setLightboxState(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative bg-black flex items-center justify-center h-[55vh] sm:h-[65vh]">
              <img
                src={lightboxState.award.awardPhotos[lightboxState.photoIndex]}
                alt={lightboxState.award.awardName}
                className="max-h-full max-w-full object-contain"
              />

              {lightboxState.award.awardPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxState((prev) =>
                        prev
                          ? {
                              ...prev,
                              photoIndex:
                                (prev.photoIndex - 1 + prev.award.awardPhotos.length) %
                                prev.award.awardPhotos.length,
                            }
                          : null
                      )
                    }
                    className="absolute left-4 p-3 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white border border-white/20 cursor-pointer transition-all"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxState((prev) =>
                        prev
                          ? {
                              ...prev,
                              photoIndex:
                                (prev.photoIndex + 1) % prev.award.awardPhotos.length,
                            }
                          : null
                      )
                    }
                    className="absolute right-4 p-3 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white border border-white/20 cursor-pointer transition-all"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-5 bg-slate-900 text-slate-300 text-xs sm:text-sm leading-relaxed border-t border-white/10">
              {lightboxState.award.awardDescription}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
