import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Send,
  Image as ImageIcon,
  Compass,
  Link2,
  Trash2,
  CheckCircle2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { CreatorProfile, Post } from '../types';
import { RegionalCircle } from '../utils/circleUtils';

interface ComposeAoWallPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeProfile: CreatorProfile | null;
  userName: string;
  myCircles: RegionalCircle[];
  onPublish: (payload: {
    text: string;
    mediaUrl?: string;
    circleId?: string;
    circleName?: string;
    category?: string;
    postType: Post['postType'];
  }) => void;
}

const MAX_POST_LENGTH = 5000;

const POST_INTENTS: Array<{
  id: 'update' | 'announcement' | 'event';
  label: string;
  postType: Post['postType'];
}> = [
  { id: 'update', label: 'Studio Update', postType: 'artist' },
  { id: 'announcement', label: 'Announcement', postType: 'announcement' },
  { id: 'event', label: 'Gathering / Event', postType: 'event' },
];

export const ComposeAoWallPostModal: React.FC<ComposeAoWallPostModalProps> = ({
  isOpen,
  onClose,
  activeProfile,
  userName,
  myCircles,
  onPublish,
}) => {
  const [text, setText] = useState('');
  const [intentId, setIntentId] = useState<'update' | 'announcement' | 'event'>('update');
  const [mediaUrl, setMediaUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Order circles hyperlocal-first: District -> State -> Pan-India
  const sortedCircles = useMemo(() => {
    const order: Record<string, number> = { district: 0, state: 1, country: 2 };
    return [...myCircles].sort(
      (a, b) => (order[a.hierarchyLevel] ?? 3) - (order[b.hierarchyLevel] ?? 3)
    );
  }, [myCircles]);

  // Unique disciplines available in the user's pre-seeded circles (e.g., Art Explorers can have multiple)
  const circleDisciplines = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const c of sortedCircles) {
      if (c.category && !seen.has(c.category)) {
        seen.add(c.category);
        list.push(c.category);
      }
    }
    return list;
  }, [sortedCircles]);

  useEffect(() => {
    if (isOpen) {
      setSelectedDiscipline(
        activeProfile?.primaryCategory || circleDisciplines[0] || ''
      );
      setUploadError('');
      // Focus textarea gently on open
      setTimeout(() => textareaRef.current?.focus(), 60);
    }
  }, [isOpen, activeProfile?.primaryCategory, circleDisciplines]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const targetPreSeededCircles = useMemo(() => {
    if (!selectedDiscipline) return sortedCircles;
    const matched = sortedCircles.filter(
      (c) => c.category.toLowerCase() === selectedDiscipline.toLowerCase()
    );
    return matched.length > 0 ? matched : sortedCircles;
  }, [sortedCircles, selectedDiscipline]);

  const primaryCircle = targetPreSeededCircles[0] || sortedCircles[0];

  if (!isOpen) return null;

  const handleImageFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select an image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setUploadError('Image must be smaller than 8 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMediaUrl(reader.result);
        setShowUrlInput(false);
        setUrlDraft('');
      }
    };
    reader.onerror = () => {
      setUploadError('Could not read the selected image.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleApplyImageUrl = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed)) {
      setUploadError('Please enter a valid image URL starting with http:// or https://');
      return;
    }
    setUploadError('');
    setMediaUrl(trimmed);
    setShowUrlInput(false);
    setUrlDraft('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    const chosenIntent = POST_INTENTS.find((item) => item.id === intentId);
    let resolvedPostType: Post['postType'] = chosenIntent?.postType || 'artist';

    // Preserve collective / institution identity for default studio updates
    if (intentId === 'update' && activeProfile?.profileType) {
      if (
        activeProfile.profileType === 'Collective / Troupe' ||
        activeProfile.profileType === 'Band / Group' ||
        activeProfile.profileType === 'Music Band / Ensemble' ||
        activeProfile.profileType === 'Art Group'
      ) {
        resolvedPostType = 'collective';
      } else if (
        activeProfile.profileType === 'Institution' ||
        activeProfile.profileType === 'Art School' ||
        activeProfile.profileType === 'Organization'
      ) {
        resolvedPostType = 'institution';
      }
    }

    onPublish({
      text: trimmed.slice(0, MAX_POST_LENGTH),
      mediaUrl: mediaUrl.trim() || undefined,
      circleId: primaryCircle?.id,
      circleName: primaryCircle?.name,
      category:
        primaryCircle?.category ||
        selectedDiscipline ||
        activeProfile?.primaryCategory ||
        'Visual Art',
      postType: resolvedPostType,
    });

    // Reset form & close
    setText('');
    setMediaUrl('');
    setUrlDraft('');
    setShowUrlInput(false);
    setUploadError('');
    setIntentId('update');
    onClose();
  };

  const displayName = activeProfile?.artistName || activeProfile?.name || userName;
  const locationLabel = [
    activeProfile?.district || activeProfile?.locality,
    activeProfile?.state || activeProfile?.region,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div
      className="fixed inset-0 z-[110] bg-[#0B1E38]/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compose-ao-post-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-xl max-h-[92dvh] bg-[#FDFCFA] rounded-t-3xl sm:rounded-2xl border border-stone-200 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200">
        {/* Top Accent Ribbon */}
        <div className="h-1 w-full bg-gradient-to-r from-[#0B1E38] via-[#0B556A] to-[#A14B0C] shrink-0" />

        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-stone-200/90 bg-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={
                activeProfile?.avatar ||
                'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=150&q=80'
              }
              alt={displayName}
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-full object-cover border border-stone-200 shrink-0"
            />
            <div className="min-w-0">
              <h2
                id="compose-ao-post-title"
                className="font-display font-bold text-base text-[#0B1E38] leading-tight"
              >
                Create a Post
              </h2>
              <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                <span className="font-semibold text-slate-700 truncate">{displayName}</span>
                {locationLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <MapPin className="h-3 w-3 shrink-0 text-[#0B556A]" />
                    <span className="truncate">{locationLabel}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close compose post modal"
            className="h-9 w-9 inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-[#0B1E38] hover:bg-stone-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Composer Form */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="p-5 space-y-4 overflow-y-auto flex-1">
            {/* Post Category / Intent */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-stone-100/90 border border-stone-200/80">
                {POST_INTENTS.map((item) => {
                  const isActive = intentId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setIntentId(item.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-[#0B1E38] text-white onboarding-white-text shadow-2xs'
                          : 'text-slate-600 hover:text-[#0B1E38]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {circleDisciplines.length > 1 && (
                <select
                  aria-label="Select discipline circle group"
                  value={selectedDiscipline}
                  onChange={(e) => setSelectedDiscipline(e.target.value)}
                  className="rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1E38] focus:border-[#0B556A] focus:outline-none cursor-pointer"
                >
                  {circleDisciplines.map((disc) => (
                    <option key={disc} value={disc}>
                      {disc} Circles
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Post Textarea */}
            <div className="space-y-1.5">
              <textarea
                ref={textareaRef}
                rows={5}
                maxLength={MAX_POST_LENGTH}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Share a studio update, work-in-progress, collaboration call, or upcoming gathering with your circles..."
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B556A] focus:outline-none resize-none leading-relaxed"
              />
              <div className="flex items-center justify-between text-[11px] text-slate-400 px-0.5">
                <span>Visible in your pre-seeded circles, Circles AO Wall & Global AO Wall</span>
                <span className="font-mono tabular-nums">
                  {text.length}/{MAX_POST_LENGTH}
                </span>
              </div>
            </div>

            {/* Media Attachment Controls */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-[#0B1E38] transition-colors cursor-pointer"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-[#0B556A]" />
                  <span>Upload Image</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowUrlInput((prev) => !prev);
                    setUploadError('');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    showUrlInput
                      ? 'border-[#0B556A] bg-[#0B556A]/5 text-[#0B556A]'
                      : 'border-stone-200 bg-white hover:bg-stone-50 text-slate-700'
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5 text-[#0B556A]" />
                  <span>Image URL</span>
                </button>
              </div>

              {showUrlInput && (
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={urlDraft}
                    onChange={(e) => setUrlDraft(e.target.value)}
                    placeholder="https://example.com/artwork.jpg"
                    className="flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#0B556A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyImageUrl}
                    className="px-3.5 py-2 rounded-xl bg-[#0B1E38] hover:bg-[#102A4C] text-white onboarding-white-text text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Attach
                  </button>
                </div>
              )}

              {uploadError && (
                <p className="text-xs text-rose-600 font-medium">{uploadError}</p>
              )}

              {mediaUrl && (
                <div className="relative rounded-xl overflow-hidden border border-stone-200 bg-stone-100">
                  <img
                    src={resolveSafeImageUrl(mediaUrl)}
                    alt="Post attachment preview"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-56 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setMediaUrl('')}
                    className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B1E38]/85 hover:bg-[#0B1E38] text-white onboarding-white-text text-xs font-semibold cursor-pointer shadow-sm"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              )}
            </div>

            {/* Pre-Seeded Circles Destination Preview */}
            {targetPreSeededCircles.length > 0 && (
              <div className="rounded-xl border border-stone-200/90 bg-[#FAF8F4] p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B1E38]">
                  <Compass className="h-3.5 w-3.5 text-[#0B556A] shrink-0" />
                  <span>Publishing to your Pre-Seeded Circles &amp; Circles AO Wall</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {targetPreSeededCircles.map((circle) => (
                    <span
                      key={circle.id}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-stone-200/90 text-[11px] font-semibold text-[#0B556A]"
                    >
                      <CheckCircle2 className="h-3 w-3 text-emerald-600 shrink-0" />
                      <span className="truncate max-w-[210px]">{circle.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="px-5 py-3.5 border-t border-stone-200 bg-white flex items-center justify-between gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-[#A14B0C]" />
              <span>Syncs live to Circles &amp; Global AO Wall</span>
            </div>

            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!text.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0B556A] hover:bg-[#094557] disabled:opacity-45 text-white onboarding-white-text text-xs font-bold transition-all shadow-xs cursor-pointer disabled:cursor-not-allowed active:scale-95"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Publish Post</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
