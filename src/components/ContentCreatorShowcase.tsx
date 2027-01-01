import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation } from '../types';
import {
  Video,
  Play,
  Pause,
  ExternalLink,
  Share2,
  Plus,
  Heart,
  X,
  Globe2,
  Check,
  Edit3,
  Trash2,
  Upload,
  Eye,
  Radio,
  Headphones,
  BookOpen,
  Sparkles,
  Link2,
  Tag,
  Compass,
  Volume2,
  FileText,
} from 'lucide-react';
import { compressImageFile } from '../utils/imageUtils';

interface ContentCreatorShowcaseProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  hideTopCard?: boolean;
}

export const CONTENT_CREATOR_CATEGORIES = [
  'Video Content Creators',
  'Social Media Creators',
  'Writers & Bloggers',
  'Podcasters & Audio Creators',
  'Educational Creators',
  'Gaming & Live Stream Creators',
  'Lifestyle & Travel Creators',
  'Digital & Visual Content Creators',
  'AI-Powered Content Creators',
  'Commentary & News Creators',
  'Influencers & Brand Collaborators',
  'Digital Publishers & Curators',
] as const;

export type ContentCreatorCategoryType = (typeof CONTENT_CREATOR_CATEGORIES)[number];

export const PRIMARY_PLATFORMS = [
  'YouTube',
  'Instagram',
  'Facebook',
  'Spotify',
  'LinkedIn',
  'Personal Website',
  'Other',
] as const;

export const TOPIC_NICHE_PRESETS = [
  'Music',
  'Technology',
  'Travel',
  'Education',
  'Comedy',
  'Beauty',
  'Finance',
  'Gaming',
  'Art & Culture',
  'Lifestyle',
  'Food & Culinary',
  'AI & Future Tech',
] as const;

// Helper to determine playback/preview mode based on Content Link, Category & Platform
export type ContentPreviewMode = 'youtube' | 'video' | 'spotify' | 'audio' | 'article';

export function detectContentPreviewMode(
  contentLink: string,
  contentCategory: string,
  primaryPlatform: string
): {
  mode: ContentPreviewMode;
  embedUrl?: string;
  actionLabel: string;
} {
  const url = (contentLink || '').trim();
  const lowerUrl = url.toLowerCase();
  const lowerCat = (contentCategory || '').toLowerCase();
  const lowerPlat = (primaryPlatform || '').toLowerCase();

  // 1. Check YouTube URL
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
  );
  if (ytMatch && ytMatch[1]) {
    return {
      mode: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
      actionLabel: 'Play Video',
    };
  }

  // 2. Check Spotify URL
  if (lowerUrl.includes('spotify.com/')) {
    const spotifyEmbed = url.includes('/embed/')
      ? url
      : url.replace('open.spotify.com/', 'open.spotify.com/embed/');
    return {
      mode: 'spotify',
      embedUrl: spotifyEmbed,
      actionLabel: 'Play Podcast / Audio',
    };
  }

  // 3. Direct video files
  if (lowerUrl.endsWith('.mp4') || lowerUrl.endsWith('.webm') || lowerUrl.endsWith('.mov')) {
    return {
      mode: 'video',
      embedUrl: url,
      actionLabel: 'Play Video',
    };
  }

  // 4. Direct audio files or Podcast category / Spotify platform
  if (
    lowerUrl.endsWith('.mp3') ||
    lowerUrl.endsWith('.wav') ||
    lowerUrl.endsWith('.ogg') ||
    lowerCat.includes('podcast') ||
    lowerCat.includes('audio') ||
    lowerPlat === 'spotify'
  ) {
    return {
      mode: 'audio',
      embedUrl:
        lowerUrl.endsWith('.mp3') || lowerUrl.endsWith('.wav')
          ? url
          : 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      actionLabel: 'Play Audio Episode',
    };
  }

  // 5. Video / Gaming / Educational / Lifestyle video categories or YouTube platform
  if (
    lowerCat.includes('video') ||
    lowerCat.includes('gaming') ||
    lowerCat.includes('stream') ||
    lowerPlat === 'youtube'
  ) {
    return {
      mode: 'video',
      embedUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      actionLabel: 'Play Video Preview',
    };
  }

  // 6. Default: Rich Interactive Content Preview (Writers, Bloggers, Social Media, LinkedIn, Instagram, etc.)
  return {
    mode: 'article',
    embedUrl: url,
    actionLabel: 'Preview Content',
  };
}

const CURATED_CONTENT_CREATOR_FALLBACKS: Array<{
  title: string;
  contentCategory: ContentCreatorCategoryType;
  primaryPlatform: string;
  topicsNiche: string;
  channelLink: string;
  contentLink: string;
  contentDescription: string;
  mediaUrl: string;
}> = [
  {
    title: 'Inside India’s Indie Synth & Folk-Electronica Revolution (4K Mini-Doc)',
    contentCategory: 'Video Content Creators',
    primaryPlatform: 'YouTube',
    topicsNiche: 'Music, Technology, Art & Culture',
    channelLink: 'https://www.youtube.com/@ArtistOceanCreators',
    contentLink: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    contentDescription:
      'A 22-minute studio documentary exploring how bedroom producers and classical instrumentalists across Bengaluru, Mumbai, and Shillong are fusing acoustic folk instruments with modular synthesis.',
    mediaUrl:
      'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Ep. 48 — Designing Sustainable Creative Careers in the AI Era',
    contentCategory: 'Podcasters & Audio Creators',
    primaryPlatform: 'Spotify',
    topicsNiche: 'Technology, Education, Finance',
    channelLink: 'https://open.spotify.com/',
    contentLink: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    contentDescription:
      'In-depth conversation with independent filmmakers, digital illustrators, and creative technologists on building direct audience ecosystems, licensing IP, and leveraging AI tools ethically.',
    mediaUrl:
      'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Hidden Craft Villages of Himalayan Spiti & Kinnaur — Visual Travelogue Series',
    contentCategory: 'Lifestyle & Travel Creators',
    primaryPlatform: 'Instagram',
    topicsNiche: 'Travel, Lifestyle, Art & Culture',
    channelLink: 'https://www.instagram.com/',
    contentLink: 'https://www.instagram.com/explore/',
    contentDescription:
      'Multi-part slow-travel visual essay and reel series documenting high-altitude handloom weavers, woodcarvers, and solar-powered homestays across 12,000 ft Himalayan valleys.',
    mediaUrl:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
  },
];

export const ContentCreatorShowcase: React.FC<ContentCreatorShowcaseProps> = ({
  creator,
  isOwnProfile,
  hideTopCard = false,
}) => {
  const {
    creations,
    likedCreationIds,
    toggleLikeCreation,
    addCreation,
    updateCreation,
    deleteCreation,
    addPost,
    showToast,
  } = useApp();

  // Filter state
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');
  const [selectedPlatformFilter, setSelectedPlatformFilter] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [circlePostToast, setCirclePostToast] = useState<string | null>(null);

  // Active inline/modal player or preview state
  const [activePreviewItem, setActivePreviewItem] = useState<Creation | null>(null);
  const [inlinePlayingId, setInlinePlayingId] = useState<string | null>(null);

  // Create Modal State
  const [showPostModal, setShowPostModal] = useState(false);
  const [titleInput, setTitleInput] = useState('');
  const [contentCategoryInput, setContentCategoryInput] = useState<string>(
    CONTENT_CREATOR_CATEGORIES[0]
  );
  const [primaryPlatformInput, setPrimaryPlatformInput] = useState<string>('YouTube');
  const [customPlatformInput, setCustomPlatformInput] = useState('');
  const [topicsNicheInput, setTopicsNicheInput] = useState('Music, Technology');
  const [channelLinkInput, setChannelLinkInput] = useState('');
  const [contentLinkInput, setContentLinkInput] = useState('');
  const [descriptionInput, setDescriptionInput] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [formError, setFormError] = useState('');
  const [postToCircles, setPostToCircles] = useState(true);

  // Edit Modal State
  const [editingCreation, setEditingCreation] = useState<Creation | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContentCategory, setEditContentCategory] = useState<string>(
    CONTENT_CREATOR_CATEGORIES[0]
  );
  const [editPrimaryPlatform, setEditPrimaryPlatform] = useState<string>('YouTube');
  const [editTopicsNiche, setEditTopicsNiche] = useState('');
  const [editChannelLink, setEditChannelLink] = useState('');
  const [editContentLink, setEditContentLink] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCoverImage, setEditCoverImage] = useState('');
  const [isEditUploading, setIsEditUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // Primary regional Content Creator circles for pre-seeded distribution
  const primaryCircles = useMemo(() => {
    const stateName = creator.state || 'Karnataka';
    const locName = creator.locality || creator.cityVillage || creator.district || stateName;
    return [
      { id: 'c-ind-content', name: 'India → Content Creators & Digital Media Circle' },
      { id: 'c-reg-content', name: `${stateName} → Video, Podcast & Creator Guild` },
      { id: 'c-city-content', name: `${locName} → Social Media & Storytelling Collective` },
    ];
  }, [creator.state, creator.locality, creator.cityVillage, creator.district]);

  // Gather creator's Content Creator showcase items
  const rawCreatorCreations = useMemo(
    () => creations.filter((c) => c.creatorId === creator.id),
    [creations, creator.id]
  );

  const contentCreations: Creation[] = useMemo(() => {
    const explicitContent = rawCreatorCreations.filter(
      (c) =>
        c.isContentCreatorShowcase ||
        c.category === 'Content Creator' ||
        Boolean(c.contentCategory) ||
        Boolean(c.primaryPlatform) ||
        Boolean(c.contentLink)
    );

    if (explicitContent.length > 0) {
      return explicitContent.map((c, idx) => {
        const fb =
          CURATED_CONTENT_CREATOR_FALLBACKS[idx % CURATED_CONTENT_CREATOR_FALLBACKS.length];
        return {
          ...c,
          isContentCreatorShowcase: true,
          contentCategory: c.contentCategory || c.style || fb.contentCategory,
          primaryPlatform: c.primaryPlatform || fb.primaryPlatform,
          topicsNiche: c.topicsNiche || fb.topicsNiche,
          channelLink: c.channelLink || fb.channelLink,
          contentLink: c.contentLink || fb.contentLink,
          contentDescription: c.contentDescription || c.description || fb.contentDescription,
          mediaUrl: c.mediaUrl || fb.mediaUrl,
        };
      });
    }

    if (rawCreatorCreations.length > 0) {
      return rawCreatorCreations.map((c, idx) => {
        const fb =
          CURATED_CONTENT_CREATOR_FALLBACKS[idx % CURATED_CONTENT_CREATOR_FALLBACKS.length];
        return {
          ...c,
          isContentCreatorShowcase: true,
          contentCategory: c.contentCategory || fb.contentCategory,
          primaryPlatform: c.primaryPlatform || fb.primaryPlatform,
          topicsNiche: c.topicsNiche || fb.topicsNiche,
          channelLink: c.channelLink || fb.channelLink,
          contentLink: c.contentLink || fb.contentLink,
          contentDescription: c.contentDescription || c.description || fb.contentDescription,
          mediaUrl: c.mediaUrl || fb.mediaUrl,
        };
      });
    }

    return CURATED_CONTENT_CREATOR_FALLBACKS.map((fb, idx) => ({
      id: `content-creator-showcase-${creator.id}-${idx + 1}`,
      creatorId: creator.id,
      title: fb.title,
      description: fb.contentDescription,
      mediaUrl: fb.mediaUrl,
      mediaType: 'image',
      category: 'Content Creator',
      style: fb.contentCategory,
      year: 2025,
      likesCount: 210 + idx * 65,
      createdAt: '2025-02-20',
      featured: idx === 0,
      isContentCreatorShowcase: true,
      contentCategory: fb.contentCategory,
      primaryPlatform: fb.primaryPlatform,
      topicsNiche: fb.topicsNiche,
      channelLink: fb.channelLink,
      contentLink: fb.contentLink,
      contentDescription: fb.contentDescription,
    }));
  }, [rawCreatorCreations, creator.id]);

  const filteredCreations = useMemo(() => {
    return contentCreations.filter((item) => {
      const catMatch =
        selectedCategoryFilter === 'All' ||
        (item.contentCategory || '').toLowerCase() === selectedCategoryFilter.toLowerCase();
      const platMatch =
        selectedPlatformFilter === 'All' ||
        (item.primaryPlatform || '').toLowerCase() === selectedPlatformFilter.toLowerCase();
      return catMatch && platMatch;
    });
  }, [contentCreations, selectedCategoryFilter, selectedPlatformFilter]);

  // Helper to broadcast Content Creator Showcase to Circles
  const broadcastContentShowcaseToCircles = (
    item: {
      title: string;
      contentCategory: string;
      primaryPlatform: string;
      topicsNiche: string;
      channelLink: string;
      contentLink: string;
      contentDescription: string;
      mediaUrl: string;
    },
    creationId?: string
  ) => {
    primaryCircles.forEach((circle) => {
      addPost(
        `🎙️ New Content Creator Showcase by ${creator.artistName || creator.name}: "${item.title}"\n• Content Category: ${item.contentCategory}\n• Primary Platform: ${item.primaryPlatform}\n• Topics/Niche: ${item.topicsNiche}${
          item.channelLink ? `\n• Channel: ${item.channelLink}` : ''
        }${item.contentLink ? `\n• Watch/Listen: ${item.contentLink}` : ''}\n\n${item.contentDescription}`,
        item.mediaUrl,
        creationId,
        circle.id,
        circle.name,
        'Content Creator',
        'creation'
      );
    });

    const circleNames = primaryCircles.map((c) => c.name).join(', ');
    setCirclePostToast(`Posted to Circles: ${circleNames}`);
    showToast(`🎬 "${item.title}" shared across your Content Creator Circles!`);
    setTimeout(() => setCirclePostToast(null), 4000);
  };

  // Cover thumbnail upload handler (Create Modal)
  const handleCoverFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const compressed = await compressImageFile(file, 1200, 1200, 0.82);
      setCoverImageUrl(compressed);
    } catch {
      setFormError('Failed to process cover image. Please try another JPG/PNG/WebP file.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Cover thumbnail upload handler (Edit Modal)
  const handleEditCoverFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsEditUploading(true);
    try {
      const compressed = await compressImageFile(file, 1200, 1200, 0.82);
      setEditCoverImage(compressed);
    } finally {
      setIsEditUploading(false);
      if (editFileInputRef.current) editFileInputRef.current.value = '';
    }
  };

  // Toggle topic tag in Topics/Niche input
  const handleToggleTopicTag = (topic: string, isEdit = false) => {
    const currentRaw = isEdit ? editTopicsNiche : topicsNicheInput;
    const parts = currentRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = parts.some((p) => p.toLowerCase() === topic.toLowerCase());
    const updated = exists
      ? parts.filter((p) => p.toLowerCase() !== topic.toLowerCase()).join(', ')
      : [...parts, topic].join(', ');
    if (isEdit) {
      setEditTopicsNiche(updated);
    } else {
      setTopicsNicheInput(updated);
    }
  };

  // Create Content Creator Showcase Submit
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const finalPlatform =
      primaryPlatformInput === 'Other' && customPlatformInput.trim()
        ? customPlatformInput.trim()
        : primaryPlatformInput;

    const finalTopics = topicsNicheInput.trim() || 'Music, Technology';
    const finalChannelLink = channelLinkInput.trim();
    const finalContentLink = contentLinkInput.trim();
    const finalDescription = descriptionInput.trim();

    if (!finalDescription) {
      setFormError('Please enter a Discription for your content showcase.');
      return;
    }

    if (!finalContentLink && !finalChannelLink) {
      setFormError('Please provide a Content Link or Channel Link.');
      return;
    }

    const defaultCover =
      'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1200&q=80';
    const finalCover = coverImageUrl.trim() || defaultCover;
    const finalTitle =
      titleInput.trim() || `${contentCategoryInput} on ${finalPlatform} (${finalTopics})`;

    const created = addCreation({
      creatorId: creator.id,
      title: finalTitle,
      description: finalDescription,
      mediaUrl: finalCover,
      mediaType: 'image',
      category: 'Content Creator',
      style: `${contentCategoryInput} · ${finalPlatform}`,
      year: new Date().getFullYear(),
      featured: true,
      isContentCreatorShowcase: true,
      contentCategory: contentCategoryInput,
      primaryPlatform: finalPlatform,
      topicsNiche: finalTopics,
      channelLink: finalChannelLink,
      contentLink: finalContentLink,
      contentDescription: finalDescription,
    });

    if (postToCircles) {
      broadcastContentShowcaseToCircles(
        {
          title: finalTitle,
          contentCategory: contentCategoryInput,
          primaryPlatform: finalPlatform,
          topicsNiche: finalTopics,
          channelLink: finalChannelLink,
          contentLink: finalContentLink,
          contentDescription: finalDescription,
          mediaUrl: finalCover,
        },
        created?.id
      );
    }

    // Reset form
    setTitleInput('');
    setContentCategoryInput(CONTENT_CREATOR_CATEGORIES[0]);
    setPrimaryPlatformInput('YouTube');
    setCustomPlatformInput('');
    setTopicsNicheInput('Music, Technology');
    setChannelLinkInput('');
    setContentLinkInput('');
    setDescriptionInput('');
    setCoverImageUrl('');
    setShowPostModal(false);
  };

  // Open Edit Modal
  const handleOpenEdit = (item: Creation) => {
    setEditingCreation(item);
    setEditTitle(item.title || '');
    setEditContentCategory(item.contentCategory || CONTENT_CREATOR_CATEGORIES[0]);
    setEditPrimaryPlatform(item.primaryPlatform || 'YouTube');
    setEditTopicsNiche(item.topicsNiche || '');
    setEditChannelLink(item.channelLink || '');
    setEditContentLink(item.contentLink || '');
    setEditDescription(item.contentDescription || item.description || '');
    setEditCoverImage(item.mediaUrl || '');
  };

  // Save Edit Modal
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCreation) return;

    const finalTitle =
      editTitle.trim() || `${editContentCategory} · ${editPrimaryPlatform}`;
    const finalDescription = editDescription.trim();

    updateCreation(editingCreation.id, {
      title: finalTitle,
      description: finalDescription,
      mediaUrl: editCoverImage.trim() || editingCreation.mediaUrl,
      category: 'Content Creator',
      style: `${editContentCategory} · ${editPrimaryPlatform}`,
      isContentCreatorShowcase: true,
      contentCategory: editContentCategory,
      primaryPlatform: editPrimaryPlatform,
      topicsNiche: editTopicsNiche.trim(),
      channelLink: editChannelLink.trim(),
      contentLink: editContentLink.trim(),
      contentDescription: finalDescription,
    });

    setEditingCreation(null);
    showToast('Content Creator showcase updated!');
  };

  const handleCopyShareLink = (item: Creation) => {
    const shareUrl =
      item.contentLink ||
      item.channelLink ||
      `${typeof window !== 'undefined' ? window.location.origin : ''}/?creator=${creator.id}&showcase=${item.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification for Circle Posting */}
      {circlePostToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900/95 border border-rose-500/40 text-rose-200 shadow-2xl backdrop-blur-xl animate-fade-in">
          <Globe2 className="w-5 h-5 text-rose-400 shrink-0" />
          <span className="text-sm font-semibold">{circlePostToast}</span>
        </div>
      )}

      {/* Content Creator Discipline Header Banner */}
      {!hideTopCard && (
      <div className="relative overflow-hidden rounded-3xl border border-rose-500/25 bg-gradient-to-br from-slate-900/95 via-rose-950/35 to-purple-950/50 p-6 sm:p-8 shadow-2xl">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-rose-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-300 text-xs font-semibold tracking-wide uppercase">
              <Video className="w-3.5 h-3.5" />
              <span>Content Creator Discipline Showcase</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {creator.artistName || creator.name} — Channels, Streams &amp; Media Hub
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Discover featured works across Video, Social Media, Writing &amp; Blogging, Podcasts &amp;
              Audio, Education, Gaming &amp; Live Streams, Lifestyle &amp; Travel, AI-Powered Content,
              Commentary, Brand Collaborations, and Digital Publishing — with instant Play &amp; Preview.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="grid grid-cols-2 gap-2.5 bg-slate-900/75 border border-white/10 rounded-2xl p-3">
              <div className="px-3 text-center">
                <div className="text-lg font-extrabold text-white">{contentCreations.length}</div>
                <div className="text-xs uppercase tracking-wider text-slate-400">
                  Featured Works
                </div>
              </div>
              <div className="px-3 text-center border-l border-white/10">
                <div className="text-lg font-extrabold text-rose-400">
                  {
                    new Set(
                      contentCreations.map((c) => c.primaryPlatform || 'YouTube')
                    ).size
                  }
                </div>
                <div className="text-xs uppercase tracking-wider text-slate-400">
                  Platforms
                </div>
              </div>
            </div>

            {isOwnProfile && (
              <button
                onClick={() => setShowPostModal(true)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-purple-600 hover:from-rose-400 hover:to-purple-500 text-white font-bold text-sm shadow-lg shadow-rose-500/25 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Content Showcase</span>
              </button>
            )}
          </div>
        </div>

        {/* Content Category Filter Pills (All + 12 Categories) */}
        <div className="relative z-10 mt-6 pt-5 border-t border-white/10 space-y-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 no-scrollbar">
            <button
              onClick={() => setSelectedCategoryFilter('All')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategoryFilter === 'All'
                  ? 'bg-rose-500 text-white shadow-md shadow-rose-500/25'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/70 border border-white/10'
              }`}
            >
              All Categories ({contentCreations.length})
            </button>
            {CONTENT_CREATOR_CATEGORIES.map((catOption) => {
              const count = contentCreations.filter(
                (c) => (c.contentCategory || '').toLowerCase() === catOption.toLowerCase()
              ).length;
              return (
                <button
                  key={catOption}
                  onClick={() => setSelectedCategoryFilter(catOption)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategoryFilter === catOption
                      ? 'bg-rose-500 text-white shadow-md shadow-rose-500/25'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/70 border border-white/10'
                  }`}
                >
                  {catOption}
                  {count > 0 ? ` (${count})` : ''}
                </button>
              );
            })}
          </div>

          {/* Primary Platform Filter Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">
              Platform:
            </span>
            <button
              onClick={() => setSelectedPlatformFilter('All')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedPlatformFilter === 'All'
                  ? 'bg-purple-500/30 border border-purple-400 text-purple-200'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-white/10'
              }`}
            >
              All Platforms
            </button>
            {PRIMARY_PLATFORMS.map((plat) => (
              <button
                key={plat}
                onClick={() => setSelectedPlatformFilter(plat)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedPlatformFilter === plat
                    ? 'bg-purple-500/30 border border-purple-400 text-purple-200'
                    : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-white/10'
                }`}
              >
                {plat}
              </button>
            ))}
          </div>
        </div>
      </div>
      )}

      {/* Content Creator Showcase Cards Grid */}
      {filteredCreations.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-12 text-center space-y-4">
          <Video className="w-12 h-12 text-rose-400 mx-auto opacity-80" />
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">
              No matching Content Creator showcase items
            </h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Reset the category/platform filters above or add a new Content Creator showcase with
              Channel Link, Content Link, Topics/Niche, and Discription.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => {
                setSelectedCategoryFilter('All');
                setSelectedPlatformFilter('All');
              }}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
            >
              Reset Filters
            </button>
            {isOwnProfile && (
              <button
                onClick={() => setShowPostModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Content Showcase</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCreations.map((item) => {
            const isLiked = likedCreationIds.includes(item.id);
            const isCustomItem = rawCreatorCreations.some((rc) => rc.id === item.id);
            const contentCat = item.contentCategory || CONTENT_CREATOR_CATEGORIES[0];
            const platform = item.primaryPlatform || 'YouTube';
            const topics = item.topicsNiche || 'Music, Technology';
            const channelUrl = item.channelLink || '';
            const contentUrl = item.contentLink || '';
            const descText = item.contentDescription || item.description || '';

            const previewInfo = detectContentPreviewMode(contentUrl, contentCat, platform);
            const isInlinePlaying = inlinePlayingId === item.id;

            return (
              <div
                key={item.id}
                className="group rounded-3xl border border-white/10 bg-slate-900/80 hover:border-rose-500/40 overflow-hidden shadow-xl transition-all flex flex-col"
              >
                {/* Media Cover or Inline Player */}
                <div className="relative aspect-[16/9] w-full bg-slate-950 overflow-hidden">
                  {isInlinePlaying && previewInfo.mode === 'youtube' && previewInfo.embedUrl ? (
                    <div className="relative w-full h-full">
                      <iframe
                        src={previewInfo.embedUrl}
                        title={item.title}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                      <button
                        type="button"
                        onClick={() => setInlinePlayingId(null)}
                        className="absolute top-3 right-3 p-2 rounded-full bg-slate-950/90 text-white hover:bg-rose-600 transition-all cursor-pointer z-10"
                        title="Close Inline Player"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : isInlinePlaying && previewInfo.mode === 'video' && previewInfo.embedUrl ? (
                    <div className="relative w-full h-full bg-black">
                      <video
                        src={previewInfo.embedUrl}
                        controls
                        autoPlay
                        className="w-full h-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => setInlinePlayingId(null)}
                        className="absolute top-3 right-3 p-2 rounded-full bg-slate-950/90 text-white hover:bg-rose-600 transition-all cursor-pointer z-10"
                        title="Close Video Player"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : isInlinePlaying && previewInfo.mode === 'audio' && previewInfo.embedUrl ? (
                    <div className="relative w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-950 via-purple-950/80 to-rose-950/70">
                      <img
                        src={resolveSafeImageUrl(item.mediaUrl)}
                        alt=""
                        className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm"
                      />
                      <div className="relative z-10 w-full max-w-md space-y-4 text-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold">
                          <Headphones className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                          <span>Now Playing Podcast / Audio Stream</span>
                        </div>
                        <h4 className="text-sm font-bold text-white line-clamp-1">{item.title}</h4>
                        <audio src={previewInfo.embedUrl} controls autoPlay className="w-full" />
                      </div>
                      <button
                        type="button"
                        onClick={() => setInlinePlayingId(null)}
                        className="absolute top-3 right-3 p-2 rounded-full bg-slate-950/90 text-white hover:bg-rose-600 transition-all cursor-pointer z-10"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <img
                        src={resolveSafeImageUrl(item.mediaUrl)}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />

                      {/* Top Left: Content Category Badge */}
                      <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/85 border border-rose-400/40 text-rose-300 text-xs font-bold backdrop-blur-md">
                          <Radio className="w-3.5 h-3.5 text-rose-400" />
                          {contentCat}
                        </span>
                      </div>

                      {/* Top Right: Primary Platform Badge */}
                      <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-950/90 border border-purple-400/40 text-purple-200 text-xs font-bold backdrop-blur-md">
                          <Compass className="w-3.5 h-3.5 text-purple-400" />
                          {platform}
                        </span>
                      </div>

                      {/* Center Play / Preview Trigger Button */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              previewInfo.mode === 'youtube' ||
                              previewInfo.mode === 'video' ||
                              previewInfo.mode === 'audio'
                            ) {
                              setInlinePlayingId(item.id);
                            } else {
                              setActivePreviewItem(item);
                            }
                          }}
                          className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-rose-500/95 hover:bg-rose-400 text-white font-bold text-xs shadow-2xl shadow-rose-500/50 hover:scale-105 transition-all cursor-pointer"
                        >
                          {previewInfo.mode === 'audio' || previewInfo.mode === 'spotify' ? (
                            <Volume2 className="w-4 h-4 fill-white" />
                          ) : previewInfo.mode === 'article' ? (
                            <Eye className="w-4 h-4" />
                          ) : (
                            <Play className="w-4 h-4 fill-white" />
                          )}
                          <span>{previewInfo.actionLabel}</span>
                        </button>
                      </div>

                      {/* Bottom Title Overlay */}
                      <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3">
                        <h3 className="text-base sm:text-lg font-bold text-white leading-snug line-clamp-1">
                          {item.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActivePreviewItem(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold backdrop-blur-md shrink-0 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Full Preview</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {/* Card Body: Structured Specification Grid + Topics/Niche + Channel/Content Links + Discription */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-4">
                    {/* Specification Grid */}
                    <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-slate-950/75 border border-white/10 text-xs">
                      <div className="space-y-0.5">
                        <span className="text-xs uppercase tracking-wider text-slate-400 block">
                          Content Category
                        </span>
                        <span className="font-bold text-rose-300 line-clamp-1" title={contentCat}>
                          {contentCat}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs uppercase tracking-wider text-slate-400 block">
                          Primary Platform
                        </span>
                        <span className="font-bold text-purple-300 line-clamp-1">{platform}</span>
                      </div>
                      <div className="col-span-2 space-y-1 pt-1 border-t border-white/5">
                        <span className="text-xs uppercase tracking-wider text-slate-400 block">
                          Topics / Niche
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {topics
                            .split(',')
                            .map((t) => t.trim())
                            .filter(Boolean)
                            .map((topicBadge, tIdx) => (
                              <span
                                key={`${item.id}-topic-${tIdx}`}
                                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-800 border border-white/10 text-slate-200 text-xs font-semibold"
                              >
                                <Tag className="w-2.5 h-2.5 text-rose-400" />
                                {topicBadge}
                              </span>
                            ))}
                        </div>
                      </div>
                    </div>

                    {/* Channel Link & Content Link Interactive Bar */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {channelUrl ? (
                        <a
                          href={channelUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-white/10 text-xs font-semibold text-slate-200 transition-all"
                        >
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <Link2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                            <span className="truncate">Channel Link ({platform})</span>
                          </span>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        </a>
                      ) : (
                        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-950/40 border border-white/5 text-xs text-slate-500">
                          <Link2 className="w-3.5 h-3.5" />
                          <span>Channel: {platform}</span>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => setActivePreviewItem(item)}
                        className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-bold text-rose-200 transition-all cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1.5 truncate">
                          {previewInfo.mode === 'article' ? (
                            <BookOpen className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          ) : (
                            <Play className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          )}
                          <span className="truncate">
                            Content Link: {previewInfo.actionLabel}
                          </span>
                        </span>
                        <Eye className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                      </button>
                    </div>

                    {/* Discription */}
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        <FileText className="w-3.5 h-3.5 text-rose-400" />
                        Discription
                      </span>
                      <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
                        {descText}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleLikeCreation(item.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          isLiked
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                            : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 border border-white/10'
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-400 text-rose-400' : ''}`}
                        />
                        <span>{item.likesCount + (isLiked ? 1 : 0)}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyShareLink(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-white/10 transition-all cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-300">Copied</span>
                          </>
                        ) : (
                          <>
                            <Share2 className="w-3.5 h-3.5 text-rose-400" />
                            <span>Share</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          broadcastContentShowcaseToCircles(
                            {
                              title: item.title,
                              contentCategory: contentCat,
                              primaryPlatform: platform,
                              topicsNiche: topics,
                              channelLink: channelUrl,
                              contentLink: contentUrl,
                              contentDescription: descText,
                              mediaUrl: item.mediaUrl,
                            },
                            item.id
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-semibold border border-rose-500/30 transition-all cursor-pointer"
                      >
                        <Globe2 className="w-3.5 h-3.5 text-rose-400" />
                        <span>Post in Circles</span>
                      </button>
                    </div>

                    {isOwnProfile && isCustomItem && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10 transition-all cursor-pointer"
                          title="Edit Content Creator Showcase"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCreation(item.id)}
                          className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 transition-all cursor-pointer"
                          title="Delete Content Creator Showcase"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ===================================================================== */}
      {/* CREATE CONTENT CREATOR SHOWCASE MODAL                                 */}
      {/* ===================================================================== */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl border border-rose-500/30 bg-slate-900 p-6 sm:p-8 shadow-2xl my-8 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-rose-500/15 border border-rose-400/30 text-rose-300">
                  <Video className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white">
                    New Content Creator Discipline Showcase
                  </h3>
                  <p className="text-xs text-slate-400">
                    Content Category, Primary platform, Topics/Niche, Channel Link, Content Link &amp;
                    Discription
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-5 space-y-5">
              {formError && (
                <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-medium">
                  {formError}
                </div>
              )}

              {/* 1. Content Category (12 Categories) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-rose-300">
                  1. Content Category *
                </label>
                <select
                  value={contentCategoryInput}
                  onChange={(e) => setContentCategoryInput(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm font-semibold focus:outline-none focus:border-rose-400"
                >
                  {CONTENT_CREATOR_CATEGORIES.map((catOption) => (
                    <option key={catOption} value={catOption}>
                      {catOption}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 max-h-44 overflow-y-auto pr-1">
                  {CONTENT_CREATOR_CATEGORIES.map((catOption) => {
                    const active = contentCategoryInput === catOption;
                    return (
                      <button
                        key={catOption}
                        type="button"
                        onClick={() => setContentCategoryInput(catOption)}
                        className={`text-left px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          active
                            ? 'bg-rose-500/20 border-rose-400 text-rose-200 shadow-sm'
                            : 'bg-slate-950/70 border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <span className="truncate">{catOption}</span>
                        {active && <Check className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Primary Platform */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-rose-300">
                  2. Primary Platform *
                </label>
                <div className="flex flex-wrap gap-2">
                  {PRIMARY_PLATFORMS.map((plat) => {
                    const active = primaryPlatformInput === plat;
                    return (
                      <button
                        key={plat}
                        type="button"
                        onClick={() => setPrimaryPlatformInput(plat)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          active
                            ? 'bg-purple-500/25 border-purple-400 text-purple-200'
                            : 'bg-slate-950 border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        {plat}
                      </button>
                    );
                  })}
                </div>
                {primaryPlatformInput === 'Other' && (
                  <input
                    type="text"
                    value={customPlatformInput}
                    onChange={(e) => setCustomPlatformInput(e.target.value)}
                    placeholder="Specify other platform (e.g., Substack, Twitch, Behance, X)..."
                    className="w-full mt-2 px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm focus:outline-none focus:border-purple-400"
                  />
                )}
              </div>

              {/* 3. Topics / Niche */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-rose-300">
                  3. Topics / Niche *
                </label>
                <input
                  type="text"
                  value={topicsNicheInput}
                  onChange={(e) => setTopicsNicheInput(e.target.value)}
                  placeholder="Music, technology, travel, education, comedy, beauty, finance, gaming..."
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm focus:outline-none focus:border-rose-400"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {TOPIC_NICHE_PRESETS.map((topic) => {
                    const isSelected = topicsNicheInput
                      .toLowerCase()
                      .split(',')
                      .map((s) => s.trim())
                      .includes(topic.toLowerCase());
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => handleToggleTopicTag(topic, false)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                            : 'bg-slate-800/80 border-white/10 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {isSelected ? `✓ ${topic}` : `+ ${topic}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Content / Episode Title */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Content / Episode / Series Title (Optional)
                </label>
                <input
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder={`e.g., Featured ${contentCategoryInput} Episode`}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm focus:outline-none focus:border-rose-400"
                />
              </div>

              {/* 4. Channel Link & 5. Content Link */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-rose-300">
                    4. Channel Link *
                  </label>
                  <input
                    type="url"
                    value={channelLinkInput}
                    onChange={(e) => setChannelLinkInput(e.target.value)}
                    placeholder="https://youtube.com/@yourchannel"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm focus:outline-none focus:border-rose-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-rose-300">
                    5. Content Link (Play or Preview) *
                  </label>
                  <input
                    type="url"
                    value={contentLinkInput}
                    onChange={(e) => setContentLinkInput(e.target.value)}
                    placeholder="Video, audio, reel, or article URL..."
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm focus:outline-none focus:border-rose-400"
                  />
                </div>
              </div>

              {/* 6. Discription */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-rose-300">
                  6. Discription *
                </label>
                <textarea
                  rows={4}
                  value={descriptionInput}
                  onChange={(e) => setDescriptionInput(e.target.value)}
                  placeholder="Describe this content episode, series, audience takeaways, or brand collaboration..."
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm focus:outline-none focus:border-rose-400"
                  required
                />
              </div>

              {/* Optional Cover Image / Thumbnail */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Cover Thumbnail Image (Optional)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverFileSelected}
                  className="hidden"
                />
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl border border-dashed border-rose-400/50 bg-rose-500/10 hover:bg-rose-500/20 text-rose-200 text-xs font-bold cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-rose-400" />
                    <span>{isUploading ? 'Processing...' : 'Upload Thumbnail Image'}</span>
                  </button>
                  <input
                    type="url"
                    value={coverImageUrl}
                    onChange={(e) => setCoverImageUrl(e.target.value)}
                    placeholder="Or paste thumbnail image URL..."
                    className="flex-1 px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-xs focus:outline-none focus:border-rose-400"
                  />
                </div>
              </div>

              {/* Auto-Broadcast to Circles Toggle */}
              <label className="flex items-center justify-between p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/25 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Globe2 className="w-4 h-4 text-rose-400" />
                  <div>
                    <span className="text-xs font-bold text-white block">
                      Post in Regional &amp; Content Creator Circles
                    </span>
                    <span className="text-xs text-slate-400">
                      Automatically broadcast this Content Creator showcase to your Circles
                    </span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={postToCircles}
                  onChange={(e) => setPostToCircles(e.target.checked)}
                  className="h-4 w-4 accent-rose-500 rounded"
                />
              </label>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-purple-600 hover:from-rose-400 hover:to-purple-500 text-white text-xs font-bold shadow-lg shadow-rose-500/25 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Publish Content Showcase</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* EDIT CONTENT CREATOR SHOWCASE MODAL                                   */}
      {/* ===================================================================== */}
      {editingCreation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl border border-rose-500/30 bg-slate-900 p-6 sm:p-8 shadow-2xl my-8 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-rose-500/15 border border-rose-400/30 text-rose-300">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white">
                    Edit Content Creator Showcase
                  </h3>
                  <p className="text-xs text-slate-400">
                    Update category, platform, topics/niche, channel/content links, or discription
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingCreation(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-rose-300">
                    1. Content Category
                  </label>
                  <select
                    value={editContentCategory}
                    onChange={(e) => setEditContentCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm font-semibold"
                  >
                    {CONTENT_CREATOR_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-rose-300">
                    2. Primary Platform
                  </label>
                  <select
                    value={editPrimaryPlatform}
                    onChange={(e) => setEditPrimaryPlatform(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm font-semibold"
                  >
                    {PRIMARY_PLATFORMS.map((plat) => (
                      <option key={plat} value={plat}>
                        {plat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-rose-300">
                  3. Topics / Niche
                </label>
                <input
                  type="text"
                  value={editTopicsNiche}
                  onChange={(e) => setEditTopicsNiche(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {TOPIC_NICHE_PRESETS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => handleToggleTopicTag(topic, true)}
                      className="px-2 py-0.5 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 cursor-pointer"
                    >
                      + {topic}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Content / Episode Title
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-rose-300">
                    4. Channel Link
                  </label>
                  <input
                    type="url"
                    value={editChannelLink}
                    onChange={(e) => setEditChannelLink(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-rose-300">
                    5. Content Link
                  </label>
                  <input
                    type="url"
                    value={editContentLink}
                    onChange={(e) => setEditContentLink(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-rose-300">
                  6. Discription
                </label>
                <textarea
                  rows={4}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Cover Thumbnail
                </label>
                <input
                  ref={editFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleEditCoverFileSelected}
                  className="hidden"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => editFileInputRef.current?.click()}
                    disabled={isEditUploading}
                    className="px-4 py-2 rounded-xl border border-dashed border-rose-400/50 bg-rose-500/10 text-rose-200 text-xs font-bold cursor-pointer"
                  >
                    {isEditUploading ? 'Uploading...' : 'Change Thumbnail'}
                  </button>
                  <input
                    type="url"
                    value={editCoverImage}
                    onChange={(e) => setEditCoverImage(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-white text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingCreation(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* INTERACTIVE PLAY / PREVIEW MODAL (Video, Podcast/Audio, or Article)   */}
      {/* ===================================================================== */}
      {activePreviewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-xl p-4 overflow-y-auto">
          <div className="relative w-full max-w-4xl rounded-3xl border border-rose-500/30 bg-slate-900 overflow-hidden shadow-2xl my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-slate-950/60">
              <div className="flex items-center gap-2.5">
                <span className="px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-300 text-xs font-bold">
                  {activePreviewItem.contentCategory || 'Content Creator'}
                </span>
                <span className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-200 text-xs font-bold">
                  {activePreviewItem.primaryPlatform || 'YouTube'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActivePreviewItem(null)}
                className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {(() => {
              const info = detectContentPreviewMode(
                activePreviewItem.contentLink || '',
                activePreviewItem.contentCategory || '',
                activePreviewItem.primaryPlatform || ''
              );

              return (
                <div className="p-6 space-y-6">
                  {/* Dynamic Player / Preview Box */}
                  {info.mode === 'youtube' && info.embedUrl ? (
                    <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/10">
                      <iframe
                        src={info.embedUrl}
                        title={activePreviewItem.title}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : info.mode === 'video' && info.embedUrl ? (
                    <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/10">
                      <video
                        src={info.embedUrl}
                        poster={activePreviewItem.mediaUrl}
                        controls
                        autoPlay
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ) : info.mode === 'audio' || info.mode === 'spotify' ? (
                    <div className="rounded-2xl overflow-hidden border border-white/10 bg-gradient-to-br from-slate-950 via-purple-950/60 to-rose-950/60 p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
                      <img
                        src={resolveSafeImageUrl(activePreviewItem.mediaUrl)}
                        alt={activePreviewItem.title}
                        className="w-36 h-36 rounded-2xl object-cover border border-white/15 shadow-lg shrink-0"
                      />
                      <div className="flex-1 space-y-3 text-center sm:text-left w-full">
                        <div className="inline-flex items-center gap-2 text-xs font-bold text-rose-300 uppercase tracking-wider">
                          <Headphones className="w-4 h-4 text-rose-400" />
                          <span>Podcast &amp; Audio Stream Player</span>
                        </div>
                        <h3 className="text-xl font-extrabold text-white">
                          {activePreviewItem.title}
                        </h3>
                        <audio
                          src={
                            info.embedUrl ||
                            'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
                          }
                          controls
                          autoPlay
                          className="w-full"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl overflow-hidden border border-white/10 bg-slate-950">
                      <div className="relative aspect-[16/8] w-full overflow-hidden">
                        <img
                          src={resolveSafeImageUrl(activePreviewItem.mediaUrl)}
                          alt={activePreviewItem.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                        <div className="absolute bottom-4 left-6 right-6">
                          <span className="text-xs font-bold uppercase tracking-wider text-rose-300 block mb-1">
                            Interactive Content Preview · {activePreviewItem.primaryPlatform}
                          </span>
                          <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                            {activePreviewItem.title}
                          </h3>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Details & External Links */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h4 className="text-lg font-bold text-white">{activePreviewItem.title}</h4>
                        <p className="text-xs text-slate-400">
                          Topics/Niche: {activePreviewItem.topicsNiche || 'General'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        {activePreviewItem.channelLink && (
                          <a
                            href={activePreviewItem.channelLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/40 text-purple-200 text-xs font-bold transition-all"
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            <span>Open Channel ({activePreviewItem.primaryPlatform})</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {activePreviewItem.contentLink && (
                          <a
                            href={activePreviewItem.contentLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold transition-all"
                          >
                            <span>Open Direct Content Link</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 space-y-1.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-rose-300 block">
                        Discription
                      </span>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        {activePreviewItem.contentDescription || activePreviewItem.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
