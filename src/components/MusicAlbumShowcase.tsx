import React, { useState, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation } from '../types';
import { RegionalCircle } from '../utils/circleUtils';
import { getUserPersona } from '../utils/userPersona';
import {
  Play,
  Pause,
  Plus,
  Heart,
  Share2,
  Music,
  Disc3,
  Sparkles,
  X,
  Clock,
  Globe2,
  Tv,
  Maximize2,
  Minimize2,
  Pencil,
  Trash2,
  Check,
  Upload,
  Image as ImageIcon,
  Copy,
  ListMusic,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import { compressImageFile } from '../utils/imageUtils';

interface MusicAlbumShowcaseProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  persona: ReturnType<typeof getUserPersona>;
  isStudent: boolean;
  isArtist: boolean;
  explorerCircles: RegionalCircle[];
}

const PRESET_ALBUM_COVERS = [
  {
    label: 'Acoustic Rain Sessions',
    url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
    theme: 'Warm Studio Acoustic',
  },
  {
    label: 'Sitar & Tanpura Heritage',
    url: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=800&q=80',
    theme: 'Classical Fusion',
  },
  {
    label: 'Western Ghats Monsoons',
    url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
    theme: 'Kannada Folk Live',
  },
  {
    label: 'Studio Vinyl & Modular',
    url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80',
    theme: 'Modern Electro-Acoustic',
  },
];

/**
 * Parses YouTube video ID from various standard YouTube URL formats.
 * Falls back to high-fidelity acoustic classical instrumental if missing.
 */
export const extractYouTubeId = (url?: string): string => {
  if (!url) return '1ZYbU82GVz4';
  const clean = url.trim();
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = clean.match(regExp);
  if (match && match[2].length === 11) {
    return match[2];
  }
  // User might have provided just the 11 character ID
  if (clean.length === 11 && !clean.includes('/') && !clean.includes('.')) {
    return clean;
  }
  return '1ZYbU82GVz4';
};

export const MusicAlbumShowcase: React.FC<MusicAlbumShowcaseProps> = ({
  creator,
  isOwnProfile,
  persona,
  isStudent,
  isArtist,
  explorerCircles,
}) => {
  const {
    creations,
    addCreation,
    updateCreation,
    deleteCreation,
    addPost,
    toggleLikeCreation,
    likedCreationIds,
    showToast,
  } = useApp();

  // Filter creator's creations
  const creatorCreations = useMemo(() => {
    return creations.filter((cr) => cr.creatorId === creator.id);
  }, [creations, creator.id]);

  // Track Deletion & Confirmation State
  const [trackToDelete, setTrackToDelete] = useState<Creation | null>(null);
  const [removedTrackIds, setRemovedTrackIds] = useState<string[]>([]);

  // Derive initial or fallback playlist tracks for this artist
  const playlistTracks: Creation[] = useMemo(() => {
    if (creatorCreations.length > 0) {
      return creatorCreations
        .filter((t) => !removedTrackIds.includes(t.id))
        .map((cr, idx) => ({
          ...cr,
          trackNumber: cr.trackNumber || idx + 1,
          albumName: cr.albumName || (isStudent ? 'BFA Apprentice Studio Sessions' : 'The Western Ghats Rain Sessions'),
          albumCover: cr.albumCover || cr.mediaUrl,
          duration: cr.duration || (idx % 2 === 0 ? '03:45' : '04:18'),
          youtubeUrl: cr.youtubeUrl || (cr.externalUrl?.includes('youtube') ? cr.externalUrl : 'https://www.youtube.com/watch?v=1ZYbU82GVz4'),
          spotifyUrl: cr.spotifyUrl || (cr.externalUrl?.includes('spotify') ? cr.externalUrl : 'https://open.spotify.com/album/4m2880jivSbbyEGAKfITCa'),
          circleName: cr.circleName || explorerCircles[0]?.name || 'India Music Circle',
          circleId: cr.circleId || explorerCircles[0]?.id || 'circle-music-india',
        }));
    }

    // Default authentic acoustic & classical album tracks if creator hasn't uploaded yet
    const defaultCircles = explorerCircles.length > 0 ? explorerCircles : [
      { id: 'circle-music-india', name: 'India → Music Circle', category: 'Music' as const },
      { id: 'circle-music-karnataka', name: 'Karnataka → Music Circle', category: 'Music' as const },
      { id: 'circle-music-bengaluru', name: 'Bengaluru Urban → Music Circle', category: 'Music' as const },
    ];

    const demoTracks = [
      {
        id: `demo-${creator.id}-1`,
        creatorId: creator.id,
        title: isStudent ? 'Chitrakala Morning Ragas (BFA Studio Demo)' : 'Malenada Siri (Acoustic Folk Fusion)',
        description: 'Acoustic sitar, bamboo flute, and clay pot percussion recorded live at sunrise in Bangalore.',
        mediaUrl: PRESET_ALBUM_COVERS[0].url,
        mediaType: 'audio' as const,
        category: 'Music' as const,
        style: isStudent ? 'Apprentice Classical Fusion' : 'Kannada Folk / Fusion',
        year: 2024,
        likesCount: 312,
        createdAt: '2024-04-01',
        featured: true,
        trackNumber: 1,
        albumName: isStudent ? 'BFA Apprentice Studio Sessions' : 'The Western Ghats Rain Sessions',
        albumCover: PRESET_ALBUM_COVERS[0].url,
        duration: '04:12',
        youtubeUrl: 'https://www.youtube.com/watch?v=1ZYbU82GVz4',
        spotifyUrl: 'https://open.spotify.com/album/4m2880jivSbbyEGAKfITCa',
        circleId: defaultCircles[0]?.id,
        circleName: defaultCircles[0]?.name,
      },
      {
        id: `demo-${creator.id}-2`,
        creatorId: creator.id,
        title: isStudent ? 'Botanical Textures in Sound (Field Recordings)' : 'Hampi Whispers (Ambient Acoustic Sitar)',
        description: 'Modular analog synth pads layered with antique 19-string sitar sympathetic resonances.',
        mediaUrl: PRESET_ALBUM_COVERS[1].url,
        mediaType: 'audio' as const,
        category: 'Music' as const,
        style: 'Classical Ambient',
        year: 2024,
        likesCount: 245,
        createdAt: '2024-04-10',
        featured: true,
        trackNumber: 2,
        albumName: isStudent ? 'BFA Apprentice Studio Sessions' : 'The Western Ghats Rain Sessions',
        albumCover: PRESET_ALBUM_COVERS[1].url,
        duration: '03:52',
        youtubeUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
        spotifyUrl: 'https://open.spotify.com/album/4m2880jivSbbyEGAKfITCa',
        circleId: defaultCircles[1]?.id || defaultCircles[0]?.id,
        circleName: defaultCircles[1]?.name || defaultCircles[0]?.name,
      },
      {
        id: `demo-${creator.id}-3`,
        creatorId: creator.id,
        title: isStudent ? 'Tempera Colors & Tanpura Resonance' : 'Kaveri Twilight (Rain & Acoustic Guitar)',
        description: 'Fingerstyle acoustic guitar in DADGAD tuning accompanied by river soundscape.',
        mediaUrl: PRESET_ALBUM_COVERS[2].url,
        mediaType: 'audio' as const,
        category: 'Music' as const,
        style: 'Contemporary Acoustic',
        year: 2024,
        likesCount: 198,
        createdAt: '2024-04-14',
        featured: false,
        trackNumber: 3,
        albumName: isStudent ? 'BFA Apprentice Studio Sessions' : 'The Western Ghats Rain Sessions',
        albumCover: PRESET_ALBUM_COVERS[2].url,
        duration: '03:28',
        youtubeUrl: 'https://www.youtube.com/watch?v=5qap5aO4i9A',
        spotifyUrl: 'https://open.spotify.com/album/4m2880jivSbbyEGAKfITCa',
        circleId: defaultCircles[2]?.id || defaultCircles[0]?.id,
        circleName: defaultCircles[2]?.name || defaultCircles[0]?.name,
      },
    ];
    return demoTracks.filter((t) => !removedTrackIds.includes(t.id));
  }, [creatorCreations, creator.id, isStudent, explorerCircles, removedTrackIds]);

  // Album level details with Hero font
  const albumTitle = playlistTracks[0]?.albumName || (isStudent ? 'BFA Apprentice Studio Sessions' : 'The Western Ghats Rain Sessions');
  const albumCover = playlistTracks[0]?.albumCover || playlistTracks[0]?.mediaUrl || PRESET_ALBUM_COVERS[0].url;

  // Active audio/video player state
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showVideoTheater, setShowVideoTheater] = useState<boolean>(false);

  // Dedicated Post New Track Modal State (1.B: Do not inherit any data in the popup)
  const [isPostSongModalOpen, setIsPostSongModalOpen] = useState(false);
  const [songTitle, setSongTitle] = useState('');
  const [newAlbumName, setNewAlbumName] = useState('');
  const [albumCoverUrl, setAlbumCoverUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [spotifyUrl, setSpotifyUrl] = useState('');
  const [songDuration, setSongDuration] = useState('');
  const [songGenre, setSongGenre] = useState('');

  // Share Playlist Modal State (2: Share all listings as Playlist)
  const [isSharePlaylistModalOpen, setIsSharePlaylistModalOpen] = useState(false);
  const [isPlaylistCopied, setIsPlaylistCopied] = useState(false);

  // Helper to open Post New Track modal with clean, non-inherited state
  const handleOpenPostNewTrackModal = () => {
    // 1.B: on new tracks adding popup: Do not inherit any data in the popup
    setSongTitle('');
    setNewAlbumName('');
    setAlbumCoverUrl('');
    setUploadedSongCoverName('');
    setYoutubeUrl('');
    setSpotifyUrl('');
    setSongDuration('');
    setSongGenre('');
    setIsPostSongModalOpen(true);
  };

  // Browse & Upload Song Cover file refs and state
  const songCoverFileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedSongCoverName, setUploadedSongCoverName] = useState<string>('');

  const handleSongCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }

    setUploadedSongCoverName(file.name);
    compressImageFile(file, 800, 800, 0.8).then((dataUrl) => {
      if (dataUrl) {
        setAlbumCoverUrl(dataUrl);
        showToast(`Cover image loaded: ${file.name}`);
      }
    });
  };

  // Edit Album Modal State (Customizing Album Name & Album Cover Image)
  const [isEditAlbumModalOpen, setIsEditAlbumModalOpen] = useState(false);
  const [editAlbumTitleInput, setEditAlbumTitleInput] = useState(albumTitle);
  const [editAlbumCoverInput, setEditAlbumCoverInput] = useState(albumCover);
  const albumEditFileInputRef = useRef<HTMLInputElement>(null);

  const handleAlbumEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }

    compressImageFile(file, 800, 800, 0.8).then((dataUrl) => {
      if (dataUrl) {
        setEditAlbumCoverInput(dataUrl);
        showToast(`Album cover loaded: ${file.name}`);
      }
    });
  };

  // Edit Track Modal State
  const [editingTrack, setEditingTrack] = useState<Creation | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAlbumName, setEditAlbumName] = useState('');
  const [editCoverUrl, setEditCoverUrl] = useState('');
  const [editYoutubeUrl, setEditYoutubeUrl] = useState('');
  const [editSpotifyUrl, setEditSpotifyUrl] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editStyle, setEditStyle] = useState('');
  const [editCircleId, setEditCircleId] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const trackEditFileInputRef = useRef<HTMLInputElement>(null);

  const handleTrackEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }

    compressImageFile(file, 800, 800, 0.8).then((dataUrl) => {
      if (dataUrl) {
        setEditCoverUrl(dataUrl);
        showToast(`Track cover loaded: ${file.name}`);
      }
    });
  };

  const activeTrack = playlistTracks[currentTrackIndex] || playlistTracks[0];
  const activeYouTubeId = extractYouTubeId(activeTrack.youtubeUrl);

  // Play a specific track via YouTube link
  const handlePlayTrack = (index: number) => {
    if (currentTrackIndex === index && isPlaying) {
      setIsPlaying(false);
    } else {
      setCurrentTrackIndex(index);
      setIsPlaying(true);
    }
  };

  // Open Edit Track Modal
  const handleOpenEditTrack = (track: Creation) => {
    setEditingTrack(track);
    setEditTitle(track.title);
    setEditAlbumName(track.albumName || albumTitle);
    setEditCoverUrl(track.albumCover || track.mediaUrl || '');
    setEditYoutubeUrl(track.youtubeUrl || '');
    setEditSpotifyUrl(track.spotifyUrl || '');
    setEditDuration(track.duration || '03:45');
    setEditStyle(track.style || creator.artStyle || 'Acoustic / Classical');
    setEditCircleId(track.circleId || explorerCircles[0]?.id || 'circle-music-india');
    setEditDescription(track.description || '');
  };

  // Save Track Edits
  const handleSaveEditTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTrack || !editTitle.trim()) return;

    const matchedCircle = explorerCircles.find((c) => c.id === editCircleId) || explorerCircles[0];
    const isExistingInContext = creations.some((c) => c.id === editingTrack.id);

    if (isExistingInContext) {
      updateCreation(editingTrack.id, {
        title: editTitle.trim(),
        albumName: editAlbumName.trim(),
        albumCover: editCoverUrl.trim() || editingTrack.albumCover || editingTrack.mediaUrl,
        mediaUrl: editCoverUrl.trim() || editingTrack.mediaUrl,
        youtubeUrl: editYoutubeUrl.trim() || undefined,
        spotifyUrl: editSpotifyUrl.trim() || undefined,
        duration: editDuration.trim(),
        style: editStyle.trim(),
        circleId: matchedCircle?.id,
        circleName: matchedCircle?.name,
        description: editDescription.trim(),
      });
    } else {
      // It was a pre-seeded demo track: add it as a real creation with the edits
      addCreation({
        creatorId: creator.id,
        title: editTitle.trim(),
        description: editDescription.trim() || `Original track from album "${editAlbumName.trim()}"`,
        mediaUrl: editCoverUrl.trim() || editingTrack.mediaUrl || PRESET_ALBUM_COVERS[0].url,
        mediaType: 'audio',
        category: 'Music',
        style: editStyle.trim() || 'Acoustic / Folk Fusion',
        year: new Date().getFullYear(),
        albumName: editAlbumName.trim(),
        albumCover: editCoverUrl.trim() || editingTrack.mediaUrl || PRESET_ALBUM_COVERS[0].url,
        duration: editDuration.trim(),
        youtubeUrl: editYoutubeUrl.trim() || undefined,
        spotifyUrl: editSpotifyUrl.trim() || undefined,
        circleId: matchedCircle?.id,
        circleName: matchedCircle?.name,
        trackNumber: editingTrack.trackNumber || 1,
        featured: true,
      });
      showToast('Track saved to your album!');
    }

    setEditingTrack(null);
  };

  // Delete Track with Confirmation
  const handleConfirmDeleteTrack = () => {
    if (!trackToDelete) return;
    const targetId = trackToDelete.id;
    const targetTitle = trackToDelete.title;

    deleteCreation(targetId);
    setRemovedTrackIds((prev) => [...prev, targetId]);

    if (playlistTracks[currentTrackIndex]?.id === targetId) {
      setIsPlaying(false);
      setCurrentTrackIndex(0);
    }

    showToast(`Track "${targetTitle}" deleted from album.`);
    setTrackToDelete(null);
    if (editingTrack?.id === targetId) {
      setEditingTrack(null);
    }
  };

  // Save Album Edits (Updates Album Title & Album Cover across tracks)
  const handleSaveEditAlbum = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editAlbumTitleInput.trim()) return;

    if (creatorCreations.length > 0) {
      creatorCreations.forEach((cr) => {
        updateCreation(cr.id, {
          albumName: editAlbumTitleInput.trim(),
          albumCover: editAlbumCoverInput.trim() || albumCover,
        });
      });
    } else {
      // Seed the default tracks as real creations with this new album title and cover
      playlistTracks.forEach((tr, i) => {
        addCreation({
          creatorId: creator.id,
          title: tr.title,
          description: tr.description,
          mediaUrl: editAlbumCoverInput.trim() || tr.mediaUrl,
          mediaType: 'audio',
          category: 'Music',
          style: tr.style || 'Acoustic / Classical',
          year: new Date().getFullYear(),
          albumName: editAlbumTitleInput.trim(),
          albumCover: editAlbumCoverInput.trim() || albumCover,
          duration: tr.duration || '03:45',
          youtubeUrl: tr.youtubeUrl,
          spotifyUrl: tr.spotifyUrl,
          circleId: tr.circleId || explorerCircles[0]?.id,
          circleName: tr.circleName || explorerCircles[0]?.name,
          trackNumber: i + 1,
          featured: true,
        });
      });
    }
    showToast(`Album updated to "${editAlbumTitleInput.trim()}"!`);
    setIsEditAlbumModalOpen(false);
  };

  // Submit dedicated Post New Track
  const handlePublishSong = (e: React.FormEvent) => {
    e.preventDefault();
    if (!songTitle.trim()) return;

    const primaryCircle = explorerCircles[0];
    const coverToUse = albumCoverUrl.trim() || albumCover || PRESET_ALBUM_COVERS[0].url;
    const albumNameToUse = newAlbumName.trim() || albumTitle || 'Music Showcase Album';

    const newCreationData: Omit<Creation, 'id' | 'createdAt' | 'likesCount'> = {
      creatorId: creator.id,
      title: songTitle.trim(),
      description: `Original track from album "${albumNameToUse}"`,
      mediaUrl: coverToUse,
      mediaType: 'audio',
      category: 'Music',
      style: songGenre.trim() || creator.artStyle || 'Acoustic / Folk Fusion',
      year: new Date().getFullYear(),
      albumName: albumNameToUse,
      albumCover: coverToUse,
      duration: songDuration.trim() || '03:30',
      youtubeUrl: youtubeUrl.trim() || undefined,
      spotifyUrl: spotifyUrl.trim() || undefined,
      externalUrl: spotifyUrl.trim() || youtubeUrl.trim() || undefined,
      circleId: primaryCircle?.id,
      circleName: primaryCircle?.name,
      trackNumber: playlistTracks.length + 1,
      featured: true,
    };

    const savedCreation = addCreation(newCreationData);

    // The post will by default appear in all pre-seeded circles so visiting them displays this post
    const targetCircles = explorerCircles.length > 0 ? explorerCircles : [primaryCircle].filter(Boolean);
    targetCircles.forEach((circle) => {
      if (!circle) return;
      addPost(
        `🎵 New Track: "${songTitle.trim()}" from album [${albumNameToUse}] is now available! Showcased in ${circle.name}.`,
        coverToUse,
        savedCreation.id,
        circle.id,
        circle.name,
        'Music',
        'creation'
      );
    });

    showToast(`Track "${songTitle}" published! Showcased across all pre-seeded Circles & Circles AO Wall.`);
    setIsPostSongModalOpen(false);
    setSongTitle('');
    setNewAlbumName('');
    setAlbumCoverUrl('');
    setUploadedSongCoverName('');
    setYoutubeUrl('');
    setSpotifyUrl('');
    setSongDuration('');
    setSongGenre('');
  };

  // Share Playlist helpers (Requirement 2: Share all listings as Playlist)
  const playlistShareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyPlaylistLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(playlistShareUrl);
      setIsPlaylistCopied(true);
      showToast('Album playlist link copied to clipboard!');
      setTimeout(() => setIsPlaylistCopied(false), 2500);
    }
  };

  const handleCopyTracklistText = () => {
    const lines = [
      `🎶 ${albumTitle} - Full Playlist by ${creator.artistName}`,
      `Total Tracks: ${playlistTracks.length} songs`,
      `Art Discipline: Music (${creator.artStyle || 'Classical / Fusion'})`,
      '----------------------------------------',
      ...playlistTracks.map(
        (t, idx) =>
          `${idx + 1}. ${t.title} [${t.duration || '03:30'}]${t.youtubeUrl ? ` • YouTube: ${t.youtubeUrl}` : ''}`
      ),
      '----------------------------------------',
      `Listen on Artistocean: ${playlistShareUrl}`,
    ];
    if (navigator.clipboard) {
      navigator.clipboard.writeText(lines.join('\n'));
      showToast('Full tracklist copied to clipboard!');
    }
  };

  const handleNativeSharePlaylist = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${albumTitle} - ${creator.artistName} Playlist`,
          text: `Check out the "${albumTitle}" playlist by ${creator.artistName} (${playlistTracks.length} tracks) on Artistocean!`,
          url: playlistShareUrl,
        });
      } catch {
        // User closed share sheet
      }
    } else {
      handleCopyPlaylistLink();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* ========================================================================= */}
      {/* 1. MUSIC ALBUM PLAYLIST HERO HEADER                                       */}
      {/* ========================================================================= */}
      <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white shadow-xl">
        <div className="relative p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row items-center md:items-end gap-6 sm:gap-8">
          {/* ONLY Square Album Cover Image (No hidden circle/vinyl image behind cover) */}
          <div className="relative shrink-0 h-48 w-48 sm:h-56 sm:w-56 md:h-60 md:w-60 rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700/80 bg-slate-800">
            <img
              src={albumCover}
              alt={albumTitle}
              className="h-full w-full object-cover rounded-2xl"
            />
          </div>

          {/* Album Information & Metadata */}
          <div className="flex-1 text-center md:text-left space-y-3 min-w-0">
            <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold tracking-wider uppercase bg-white/10 text-slate-300 border border-white/15">
                ● Official Studio Playlist
              </span>
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-bold border"
                style={{
                  backgroundColor: persona.badgeBg,
                  color: persona.badgeText,
                  borderColor: persona.badgeBorder,
                }}
              >
                {isStudent ? 'Art Student Showcase' : 'Art Professional Album'}
              </span>
            </div>

            {/* Album Name Styled in Hero Banner Font & Light Grey for High Readability */}
            <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap">
              <h1
                className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl lg:text-4xl text-slate-300 tracking-wide leading-tight drop-shadow-sm"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                {albumTitle}
              </h1>
              {isOwnProfile && (
                <button
                  type="button"
                  onClick={() => {
                    setEditAlbumTitleInput(albumTitle);
                    setEditAlbumCoverInput(albumCover);
                    setIsEditAlbumModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                  title="Edit Album Title & Cover Image"
                >
                  <Pencil className="h-3 w-3" />
                  <span>Edit Album</span>
                </button>
              )}
            </div>

            {/* Creator Byline */}
            <div className="flex items-center justify-center md:justify-start gap-2.5 flex-wrap text-xs sm:text-sm text-slate-300 font-display">
              <img
                src={creator.avatar}
                alt={creator.name}
                className="h-6 w-6 rounded-full object-cover border border-slate-400"
              />
              <span className="font-bold text-slate-200 hover:underline cursor-pointer">
                {creator.artistName || creator.name}
              </span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-300">{creator.artStyle || 'Acoustic / Classical'}</span>
              <span className="text-slate-500">•</span>
              <span className="font-mono text-slate-200 font-semibold">{playlistTracks.length} Songs</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">2024</span>
            </div>

            {/* Pre-seeded Circles Attribution Bar */}
            <div className="pt-1 flex items-center justify-center md:justify-start gap-2 flex-wrap text-xs">
              <span className="text-slate-400 text-[11px] flex items-center gap-1 font-display">
                <Globe2 className="h-3.5 w-3.5 text-cyan-400" />
                <span>Showcased In:</span>
              </span>
              {explorerCircles.slice(0, 3).map((circle) => (
                <span
                  key={circle.id}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800/90 text-slate-300 border border-slate-700 text-[10px] font-bold shadow-2xs font-display"
                  title={`Showcased in pre-seeded circle: ${circle.name}`}
                >
                  <span className="text-cyan-400">⭕</span>
                  <span className="truncate max-w-[150px]">{circle.name}</span>
                </span>
              ))}
            </div>

            {/* Action Bar: Post Song / Share / External Streams */}
            <div className="pt-3 flex items-center justify-center md:justify-start gap-2.5 flex-wrap">
              {/* Primary Post New Track Button for Owner (1.A: rename to 'Post New Track') */}
              {isOwnProfile && (
                <button
                  type="button"
                  onClick={handleOpenPostNewTrackModal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-sky-400 to-cyan-500 text-slate-950 text-xs sm:text-sm font-black shadow-lg shadow-cyan-500/25 hover:shadow-cyan-400/40 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="h-4 w-4 stroke-[3]" />
                  <span>Post New Track</span>
                </button>
              )}

              {/* Play Song via Player Button */}
              <button
                type="button"
                onClick={() => handlePlayTrack(currentTrackIndex)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all cursor-pointer"
                title="Play in Player via YouTube"
              >
                {isPlaying ? <Pause className="h-4 w-4 fill-slate-200" /> : <Play className="h-4 w-4 fill-slate-200" />}
                <span>{isPlaying ? 'Pause Player' : 'Play via Player'}</span>
              </button>

              {/* YouTube Link Badge */}
              <a
                href={activeTrack?.youtubeUrl || 'https://www.youtube.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-md transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                title="Watch on official YouTube channel"
              >
                <i className="fa-brands fa-youtube text-base" />
                <span>YouTube</span>
              </a>

              {/* Spotify Link Badge */}
              <a
                href={activeTrack?.spotifyUrl || 'https://open.spotify.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#1DB954] hover:bg-[#1ed760] text-slate-950 text-xs font-black shadow-md transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                title="Listen on Spotify Playlist"
              >
                <i className="fa-brands fa-spotify text-base" />
                <span>Spotify</span>
              </a>

              {/* Share Album Playlist */}
              <button
                type="button"
                onClick={() => setIsSharePlaylistModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-bold border border-white/15 transition-all cursor-pointer"
                title="Share this Album Playlist"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Share</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. ACTIVE YOUTUBE PLAYER DOCK (WHEN PLAYING SONG)                         */}
      {/* Plays the song directly from YouTube link                                 */}
      {/* ========================================================================= */}
      {isPlaying && (
        <div className="rounded-3xl border border-slate-800 bg-slate-950 p-4 sm:p-5 shadow-2xl text-slate-200 space-y-4 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white shadow-xs">
                <i className="fa-brands fa-youtube text-sm" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-bold text-sm text-slate-200">
                    Now Playing from YouTube: {activeTrack.title}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-red-950 text-red-300 border border-red-800 text-[10px] font-mono font-bold">
                    LIVE STREAM
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-display">
                  Album: <span className="text-slate-300 font-bold">{activeTrack.albumName || albumTitle}</span> · Artist: <span className="text-slate-300">{creator.artistName || creator.name}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => setShowVideoTheater(!showVideoTheater)}
                className="px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {showVideoTheater ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                <span>{showVideoTheater ? 'Compact Mode' : 'Theater Screen'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsPlaying(false)}
                className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-colors cursor-pointer"
                title="Close YouTube Player"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Embedded YouTube Player Frame */}
          <div className={`relative w-full overflow-hidden rounded-2xl bg-black border border-slate-800 transition-all ${
            showVideoTheater ? 'aspect-video max-h-[480px]' : 'aspect-21/9 max-h-[220px]'
          }`}>
            <iframe
              src={`https://www.youtube.com/embed/${activeYouTubeId}?autoplay=1&enablejsapi=1&rel=0`}
              title={activeTrack.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. MUSIC ALBUM PLAYLIST TRACKLIST & SONGS TABLE                           */}
      {/* Supports Direct Editing of Track List Items                               */}
      {/* ========================================================================= */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-xs"
              style={{ backgroundColor: persona.mainColor }}
            >
              <Music className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg text-slate-900">
                Album Tracklist & Songs
              </h2>
              <p className="text-[11px] text-slate-500 font-display">
                Click any track to play instantly via YouTube player. {isOwnProfile ? 'Click the edit icon on any track to modify details.' : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="text-slate-500 font-mono text-[11px] bg-slate-100 px-2.5 py-1 rounded-lg">
              {playlistTracks.length} Tracks Available
            </span>

            {/* Requirement 2: Share Button to share all listings as Playlist */}
            <button
              type="button"
              onClick={() => setIsSharePlaylistModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 font-bold transition-all shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer text-xs"
              title="Share all track listings in this album as a Playlist"
            >
              <Share2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Share Playlist</span>
            </button>

            {isOwnProfile && (
              <button
                type="button"
                onClick={handleOpenPostNewTrackModal}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-50 text-cyan-800 border border-cyan-200 hover:bg-cyan-100 font-bold transition-colors cursor-pointer text-xs"
                title="Post New Track to this Album"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Post New Track</span>
              </button>
            )}
          </div>
        </div>

        {/* Playlist Table Headers */}
        <div className="hidden md:grid grid-cols-12 gap-3 px-3 py-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 font-display">
          <div className="col-span-1 text-center">#</div>
          <div className="col-span-3">Track Title & Credits</div>
          <div className="col-span-2">Album Name</div>
          <div className="col-span-2">Pre-seeded Circle</div>
          <div className="col-span-2">Streaming Links</div>
          <div className="col-span-2 text-right flex items-center justify-end gap-1">
            <Clock className="h-3 w-3" />
            <span>Time & Actions</span>
          </div>
        </div>

        {/* Playlist Track Rows */}
        <div className="divide-y divide-slate-100">
          {playlistTracks.map((track, idx) => {
            const isThisTrackPlaying = isPlaying && currentTrackIndex === idx;
            const isLiked = likedCreationIds.includes(track.id);

            return (
              <div
                key={track.id}
                onClick={() => handlePlayTrack(idx)}
                className={`group grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3 rounded-2xl transition-all cursor-pointer ${
                  isThisTrackPlaying
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'hover:bg-slate-50/90'
                }`}
              >
                {/* # Track Number / Interactive Play Button */}
                <div className="hidden md:flex col-span-1 items-center justify-center">
                  {isThisTrackPlaying ? (
                    <div className="flex items-center gap-0.5 h-4">
                      <span className="w-1 bg-cyan-400 rounded-full animate-pulse h-3" />
                      <span className="w-1 bg-cyan-400 rounded-full animate-pulse h-4" />
                      <span className="w-1 bg-cyan-400 rounded-full animate-pulse h-2" />
                    </div>
                  ) : (
                    <span className="font-mono text-xs font-bold text-slate-400 group-hover:hidden">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlayTrack(idx);
                    }}
                    className={`hidden group-hover:flex h-7 w-7 rounded-full items-center justify-center shadow-xs hover:scale-110 transition-transform ${
                      isThisTrackPlaying ? 'bg-cyan-400 text-slate-950' : 'bg-slate-900 text-white'
                    }`}
                    title={isThisTrackPlaying ? 'Pause' : 'Play via YouTube Player'}
                  >
                    {isThisTrackPlaying ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                    )}
                  </button>
                </div>

                {/* Track Title, Thumbnail & Credits */}
                <div className="col-span-1 md:col-span-3 flex items-center gap-3 min-w-0">
                  <div className="relative h-11 w-11 rounded-xl overflow-hidden bg-slate-200 shrink-0 shadow-2xs">
                    <img
                      src={track.albumCover || track.mediaUrl}
                      alt={track.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="md:hidden absolute inset-0 bg-black/40 flex items-center justify-center">
                      {isThisTrackPlaying ? (
                        <Pause className="h-4 w-4 text-cyan-400" />
                      ) : (
                        <Play className="h-4 w-4 text-white ml-0.5" />
                      )}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3
                      className={`font-display font-bold text-xs sm:text-sm truncate transition-colors ${
                        isThisTrackPlaying ? 'text-slate-100 font-extrabold' : 'text-slate-900 group-hover:text-cyan-700'
                      }`}
                    >
                      {track.title}
                    </h3>
                    <p className={`text-[11px] truncate mt-0.5 font-display ${isThisTrackPlaying ? 'text-slate-400' : 'text-slate-500'}`}>
                      {creator.artistName || creator.name} ·{' '}
                      <span className={isThisTrackPlaying ? 'text-cyan-300 font-semibold' : 'text-cyan-600 font-semibold'}>
                        {track.style}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Album Name (Styled in Hero Banner font for crisp readability) */}
                <div className="col-span-1 md:col-span-2 text-xs truncate">
                  <span className="md:hidden text-slate-400 text-[10px] uppercase font-bold mr-1 font-display">
                    Album:
                  </span>
                  <span
                    className={`fredericka-the-great-regular hero-banner-title font-fredericka text-xs sm:text-sm truncate block tracking-wide ${
                      isThisTrackPlaying ? 'text-slate-300 font-bold' : 'text-slate-700'
                    }`}
                    style={{ fontFamily: '"Fredericka the Great", serif' }}
                  >
                    {track.albumName || albumTitle}
                  </span>
                </div>

                {/* Pre-seeded Circle Tag */}
                <div className="col-span-1 md:col-span-2">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold max-w-full truncate font-display ${
                    isThisTrackPlaying
                      ? 'bg-slate-800 text-slate-300 border border-slate-700'
                      : 'bg-slate-100 group-hover:bg-cyan-50 border border-slate-200 text-slate-700'
                  }`}>
                    <span className="text-cyan-400">⭕</span>
                    <span className="truncate">{track.circleName || 'India Music Circle'}</span>
                  </span>
                </div>

                {/* YouTube & Spotify Badges */}
                <div className="col-span-1 md:col-span-2 flex items-center gap-1.5 flex-wrap">
                  {track.youtubeUrl ? (
                    <a
                      href={track.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-red-600 text-white text-[10px] font-bold hover:bg-red-500 transition-colors shadow-2xs"
                      title="Watch on official YouTube channel"
                    >
                      <i className="fa-brands fa-youtube" />
                      <span>YouTube</span>
                    </a>
                  ) : null}

                  {track.spotifyUrl ? (
                    <a
                      href={track.spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#1DB954] text-slate-950 text-[10px] font-bold hover:bg-[#1ed760] transition-colors shadow-2xs"
                      title="Listen on Spotify"
                    >
                      <i className="fa-brands fa-spotify" />
                      <span>Spotify</span>
                    </a>
                  ) : null}
                </div>

                {/* Duration & Row Actions: Edit, Delete (Requirement 7), Like, Duration */}
                <div className="col-span-1 md:col-span-2 flex items-center justify-between md:justify-end gap-1.5 text-xs flex-wrap">
                  <span className={`font-mono text-[11px] font-semibold ${
                    isThisTrackPlaying ? 'text-slate-300' : 'text-slate-500'
                  }`}>
                    {track.duration || '03:45'}
                  </span>

                  {/* Edit track item in Album Tracklist & Songs area */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenEditTrack(track);
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 bg-white hover:border-cyan-500 hover:bg-cyan-50 text-slate-700 hover:text-cyan-800 transition-colors shadow-2xs cursor-pointer font-display text-[11px] font-bold"
                    title="Edit Track Details"
                  >
                    <Pencil className="h-3 w-3 text-cyan-600" />
                    <span className="hidden sm:inline">Edit</span>
                  </button>

                  {/* Requirement 7: Delete Option with confirmation */}
                  {isOwnProfile && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTrackToDelete(track);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 bg-white hover:border-rose-400 hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition-colors shadow-2xs cursor-pointer font-display text-[11px] font-bold"
                      title="Delete Track from Album"
                    >
                      <Trash2 className="h-3 w-3 text-rose-500" />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLikeCreation(track.id);
                    }}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      isLiked ? 'text-rose-500 bg-rose-50/10' : 'text-slate-400 hover:text-rose-500'
                    }`}
                    title="Like track"
                  >
                    <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-500' : ''}`} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. DEDICATED "EDIT TRACK / SONG" MODAL                                     */}
      {/* Allows modifying list items in Album Tracklist & Songs area               */}
      {/* ========================================================================= */}
      {editingTrack && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xl text-slate-900 animate-in fade-in zoom-in-95 duration-150 my-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-xs"
                  style={{ backgroundColor: persona.mainColor }}
                >
                  <Pencil className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display font-bold text-slate-900 text-base sm:text-lg">
                    Edit Track: {editingTrack.title}
                  </h2>
                  <p className="text-xs text-slate-500 font-display">
                    Modify track details, YouTube URL, Spotify URL, and pre-seeded circle
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEditingTrack(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditTrack} className="space-y-4">
              {/* Track Title & Album Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                    Track Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-cyan-500 focus:outline-none shadow-2xs font-display"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                    Album Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editAlbumName}
                    onChange={(e) => setEditAlbumName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-cyan-500 focus:outline-none shadow-2xs font-display font-semibold"
                  />
                </div>
              </div>

              {/* Cover Image (Browse from Device + URL) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 font-display">
                    Track / Album Cover Image
                  </label>
                  {editCoverUrl && (
                    <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 font-display">
                      <Check className="h-3 w-3" /> Image Loaded
                    </span>
                  )}
                </div>

                <input
                  type="file"
                  ref={trackEditFileInputRef}
                  accept="image/*"
                  onChange={handleTrackEditFileChange}
                  className="hidden"
                />

                <div className="space-y-2">
                  {editCoverUrl ? (
                    <div className="flex items-center gap-3 p-2.5 rounded-2xl border border-slate-200 bg-slate-50/80">
                      <img
                        src={editCoverUrl}
                        alt="Preview"
                        className="h-14 w-14 rounded-xl object-cover border border-slate-300 shadow-2xs shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => trackEditFileInputRef.current?.click()}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-[11px] font-bold text-slate-700 shadow-2xs transition-colors cursor-pointer font-display"
                        >
                          <Upload className="h-3 w-3 text-cyan-600" />
                          <span>Browse Device Image</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => trackEditFileInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-300 hover:border-cyan-500 rounded-2xl p-3.5 text-center bg-slate-50/60 hover:bg-cyan-50/30 transition-all cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                        <Upload className="h-4 w-4 text-cyan-600" />
                        <span>Click to browse device for Cover Image</span>
                      </span>
                    </div>
                  )}

                  <details className="text-[11px] text-slate-500">
                    <summary className="cursor-pointer hover:text-slate-800 font-medium font-display">
                      Or paste image URL
                    </summary>
                    <div className="mt-1">
                      <input
                        type="url"
                        value={editCoverUrl}
                        onChange={(e) => setEditCoverUrl(e.target.value)}
                        placeholder="https://..."
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 font-mono placeholder-slate-400 focus:border-cyan-500 focus:outline-none shadow-2xs"
                      />
                    </div>
                  </details>
                </div>
              </div>

              {/* YouTube & Spotify URLs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-red-600 mb-1 flex items-center gap-1.5 font-display">
                    <i className="fa-brands fa-youtube" />
                    <span>YouTube URL (Song Link to Play)</span>
                  </label>
                  <input
                    type="url"
                    value={editYoutubeUrl}
                    onChange={(e) => setEditYoutubeUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full rounded-xl border border-red-200 bg-red-50/20 px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-red-500 focus:outline-none shadow-2xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1 flex items-center gap-1.5 font-display">
                    <i className="fa-brands fa-spotify" />
                    <span>Spotify URL (Track Link)</span>
                  </label>
                  <input
                    type="url"
                    value={editSpotifyUrl}
                    onChange={(e) => setEditSpotifyUrl(e.target.value)}
                    placeholder="https://open.spotify.com/track/..."
                    className="w-full rounded-xl border border-emerald-200 bg-emerald-50/20 px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none shadow-2xs font-mono"
                  />
                </div>
              </div>

              {/* Duration & Style */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                    Track Duration
                  </label>
                  <input
                    type="text"
                    value={editDuration}
                    onChange={(e) => setEditDuration(e.target.value)}
                    placeholder="e.g. 03:45"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-cyan-500 focus:outline-none shadow-2xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                    Style / Sub-genre Tag
                  </label>
                  <input
                    type="text"
                    value={editStyle}
                    onChange={(e) => setEditStyle(e.target.value)}
                    placeholder="e.g. Kannada Folk / Fusion"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-cyan-500 focus:outline-none shadow-2xs font-display"
                  />
                </div>
              </div>

              {/* Reflected Pre-seeded Circles */}
              <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 font-display">
                    <Globe2 className="h-3.5 w-3.5 text-cyan-600" />
                    <span>Automatically Reflected in Pre-seeded Circles</span>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800 border border-cyan-200">
                    Auto-Reflected
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(explorerCircles.length > 0 ? explorerCircles : [
                    { id: 'c-ind', name: 'India → Music Circle', hierarchyLevel: 'country' as const },
                    { id: 'c-kar', name: 'Karnataka → Music Circle', hierarchyLevel: 'state' as const },
                    { id: 'c-bgl', name: 'Bengaluru Urban → Music Circle', hierarchyLevel: 'district' as const },
                  ]).map((circle) => (
                    <div
                      key={circle.id}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 shadow-2xs font-display"
                    >
                      <span className="text-cyan-500">⭕</span>
                      <span>{circle.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Description / Notes */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                  Artistic Credits & Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Instruments, lyrics, collaborators..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-cyan-500 focus:outline-none shadow-2xs font-display"
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (editingTrack) {
                      setTrackToDelete(editingTrack);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove Track</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingTrack(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white transition-all shadow-md hover:opacity-95 active:scale-95 cursor-pointer font-display"
                    style={{
                      backgroundColor: persona.mainColor,
                      boxShadow: `0 4px 12px ${persona.glow}`,
                    }}
                  >
                    <Check className="h-4 w-4" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. DEDICATED "POST NEW TRACK" MODAL (Modern Minimalist Design)            */}
      {/* ========================================================================= */}
      {isPostSongModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white p-5 shadow-2xl text-slate-900 animate-in fade-in zoom-in-95 duration-150 my-2 max-h-[94vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-xs shrink-0"
                  style={{ backgroundColor: persona.mainColor }}
                >
                  <Music className="h-4.5 w-4.5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display font-bold text-slate-900 text-base leading-tight">
                      Post New Track
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-cyan-50 border border-cyan-200/60 text-cyan-800 text-[10px] font-bold font-mono tracking-wider">
                      MUSIC DISCIPLINE
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-display">
                    Showcase track in your album & pre-seeded Circles
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsPostSongModalOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handlePublishSong} className="space-y-3">
              {/* Track Title & Album Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                    Track Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={songTitle}
                    onChange={(e) => setSongTitle(e.target.value)}
                    placeholder="Enter track title"
                    className="w-full h-8.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white focus:bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none transition-all shadow-2xs font-display"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                    Album Name <span className="text-slate-400 font-normal lowercase">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={newAlbumName}
                    onChange={(e) => setNewAlbumName(e.target.value)}
                    placeholder="Album name (optional)"
                    className="w-full h-8.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white focus:bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none transition-all shadow-2xs font-display"
                  />
                </div>
              </div>

              {/* Cover Artwork (Modern Compact Layout) */}
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-2.5 flex items-center gap-2.5">
                <input
                  type="file"
                  ref={songCoverFileInputRef}
                  accept="image/*"
                  onChange={handleSongCoverFileChange}
                  className="hidden"
                />

                {/* Thumbnail / Upload Trigger */}
                <div
                  onClick={() => songCoverFileInputRef.current?.click()}
                  className="relative h-11 w-11 shrink-0 rounded-xl overflow-hidden border border-slate-200 bg-white shadow-2xs group cursor-pointer flex items-center justify-center transition-all hover:border-cyan-500"
                  title="Click to select or upload cover artwork"
                >
                  {albumCoverUrl ? (
                    <img
                      src={albumCoverUrl}
                      alt="Cover preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-400 group-hover:text-cyan-600 transition-colors">
                      <ImageIcon className="h-4.5 w-4.5" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                    <Upload className="h-3.5 w-3.5" />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-slate-700 font-display flex items-center gap-1.5">
                      <span>Cover Artwork</span>
                      {albumCoverUrl ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-mono">
                          <Check className="h-2.5 w-2.5" /> Selected
                        </span>
                      ) : (
                        <span className="text-[10px] font-normal text-slate-400">(optional)</span>
                      )}
                    </span>
                    {albumCoverUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setAlbumCoverUrl('');
                          setUploadedSongCoverName('');
                        }}
                        className="text-[10px] text-rose-600 hover:text-rose-700 font-medium cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => songCoverFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 shadow-2xs transition-colors cursor-pointer shrink-0"
                    >
                      <Upload className="h-3 w-3 text-cyan-600" />
                      <span>{albumCoverUrl ? 'Change' : 'Browse'}</span>
                    </button>
                    <input
                      type="url"
                      value={albumCoverUrl}
                      onChange={(e) => {
                        setAlbumCoverUrl(e.target.value);
                        setUploadedSongCoverName('URL Cover');
                      }}
                      placeholder="Paste cover image URL..."
                      className="flex-1 min-w-0 h-7 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] text-slate-800 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* YouTube & Spotify URLs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 flex items-center gap-1 font-display">
                    <i className="fa-brands fa-youtube text-red-600 text-xs" />
                    <span>YouTube URL</span>
                    <span className="text-[10px] text-slate-400 font-normal lowercase">(for player)</span>
                  </label>
                  <input
                    type="url"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="https://youtube.com/watch?v=..."
                    className="w-full h-8.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white focus:bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-red-500 focus:outline-none transition-all shadow-2xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 flex items-center gap-1 font-display">
                    <i className="fa-brands fa-spotify text-emerald-600 text-xs" />
                    <span>Spotify URL</span>
                    <span className="text-[10px] text-slate-400 font-normal lowercase">(optional)</span>
                  </label>
                  <input
                    type="url"
                    value={spotifyUrl}
                    onChange={(e) => setSpotifyUrl(e.target.value)}
                    placeholder="https://open.spotify.com/track/..."
                    className="w-full h-8.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white focus:bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none transition-all shadow-2xs font-mono"
                  />
                </div>
              </div>

              {/* Track Duration & Genre / Discipline */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 font-display flex items-center gap-1">
                    <Clock className="h-3 w-3 text-slate-400" />
                    <span>Duration</span>
                  </label>
                  <input
                    type="text"
                    value={songDuration}
                    onChange={(e) => setSongDuration(e.target.value)}
                    placeholder="e.g. 03:45"
                    className="w-full h-8.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white focus:bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none shadow-2xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 font-display flex items-center justify-between">
                    <span>Genre / Style</span>
                    <span className="text-[10px] font-medium text-cyan-700 font-mono">Discipline: Music</span>
                  </label>
                  <input
                    type="text"
                    value={songGenre}
                    onChange={(e) => setSongGenre(e.target.value)}
                    placeholder="e.g. Carnatic, Folk, Fusion, Indie"
                    className="w-full h-8.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white focus:bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none shadow-2xs font-display"
                  />
                </div>
              </div>

              {/* Simplified Pre-seeded Circles Note (Clean Modernism Strip - Low Height) */}
              <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-slate-50/90 border border-slate-200/70 text-[11px]">
                <div className="flex items-center gap-1.5 min-w-0 text-slate-600">
                  <Globe2 className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                  <span className="truncate">
                    Reflected in Circles: <strong className="text-slate-800 font-semibold">{
                      explorerCircles.length > 0
                        ? explorerCircles.map((c) => c.name.replace(' → Music Circle', '')).join(', ')
                        : 'India, Karnataka, Bengaluru'
                    }</strong>
                  </span>
                </div>
                <span className="shrink-0 text-[10px] font-bold text-cyan-800 bg-cyan-100/70 border border-cyan-200 px-2 py-0.5 rounded-full font-mono">
                  AO Wall
                </span>
              </div>

              {/* Modal Actions */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPostSongModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!songTitle.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition-all shadow-md hover:opacity-95 active:scale-95 disabled:opacity-50 cursor-pointer font-display"
                  style={{
                    backgroundColor: persona.mainColor,
                    boxShadow: `0 3px 10px ${persona.glow}`,
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Post Track</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5.B DEDICATED "SHARE ALBUM PLAYLIST" MODAL (Requirement 2)                */}
      {/* Shares all listings as a cohesive playlist with tracks & streaming links   */}
      {/* ========================================================================= */}
      {isSharePlaylistModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xl text-slate-900 animate-in fade-in zoom-in-95 duration-150 my-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-xs"
                  style={{ backgroundColor: persona.mainColor }}
                >
                  <ListMusic className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display font-bold text-slate-900 text-base sm:text-lg">
                    Share Album Playlist
                  </h2>
                  <p className="text-xs text-slate-500 font-display">
                    Share all {playlistTracks.length} track listings with your network
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsSharePlaylistModalOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Playlist Header Card Preview */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900 text-white shadow-md mb-4 border border-slate-800">
              <div className="h-16 w-16 rounded-xl overflow-hidden shrink-0 border border-slate-700 bg-slate-800">
                <img
                  src={albumCover}
                  alt={albumTitle}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/10 text-cyan-300 text-[10px] font-mono font-bold mb-1">
                  <Music className="h-3 w-3" />
                  <span>Album Playlist</span>
                </div>
                <h3 className="text-sm sm:text-base font-bold truncate text-slate-100 font-display">
                  {albumTitle}
                </h3>
                <p className="text-xs text-slate-400 truncate font-display">
                  by {creator.artistName} • {playlistTracks.length} Tracks
                </p>
              </div>
            </div>

            {/* Quick Share Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-4">
              <button
                type="button"
                onClick={handleCopyPlaylistLink}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200 transition-all cursor-pointer font-display"
              >
                {isPlaylistCopied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span className="text-emerald-700">Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-slate-600" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>

              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                  `🎶 Listen to the "${albumTitle}" album playlist by ${creator.artistName} on Artistocean!\n${playlistShareUrl}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#128C7E] text-xs font-bold border border-[#25D366]/30 transition-all cursor-pointer font-display"
              >
                <i className="fa-brands fa-whatsapp text-sm" />
                <span>WhatsApp</span>
              </a>

              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                  `🎶 Check out the "${albumTitle}" playlist by ${creator.artistName} on Artistocean!`
                )}&url=${encodeURIComponent(playlistShareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all cursor-pointer font-display"
              >
                <i className="fa-brands fa-x-twitter text-sm" />
                <span>Post on X</span>
              </a>
            </div>

            {/* Full Tracklist Preview */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-600 font-display">
                <span>All Playlist Tracks ({playlistTracks.length})</span>
                <button
                  type="button"
                  onClick={handleCopyTracklistText}
                  className="text-cyan-700 hover:text-cyan-900 normal-case font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy Tracklist Text</span>
                </button>
              </div>

              <div className="max-h-52 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50/70 p-2 divide-y divide-slate-200/60 text-xs">
                {playlistTracks.map((track, i) => (
                  <div key={track.id} className="py-2 px-2 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono text-[11px] text-slate-400 font-bold w-4 text-center">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">
                          {track.title}
                        </p>
                        <p className="text-[10px] text-slate-500 font-mono">
                          {track.duration || '03:30'} • {track.circleName || 'Pan-India Music Circle'}
                        </p>
                      </div>
                    </div>
                    {track.youtubeUrl && (
                      <span className="shrink-0 text-[10px] font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                        <i className="fa-brands fa-youtube" /> YouTube
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Native Share button */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <p className="text-[11px] text-slate-500 font-display">
                Includes all songs, streaming links, and artist details
              </p>
              <button
                type="button"
                onClick={handleNativeSharePlaylist}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold shadow-md hover:opacity-95 active:scale-95 transition-all cursor-pointer font-display"
              >
                <Share2 className="h-4 w-4" />
                <span>Share All Listings</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. DEDICATED "EDIT ALBUM DETAILS" MODAL                                   */}
      {/* ========================================================================= */}
      {isEditAlbumModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xl text-slate-900 animate-in fade-in zoom-in-95 duration-150 my-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-xs"
                  style={{ backgroundColor: persona.mainColor }}
                >
                  <Pencil className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display font-bold text-slate-900 text-base sm:text-lg">
                    Edit Album Details
                  </h2>
                  <p className="text-xs text-slate-500 font-display">
                    Update album name and album cover image
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEditAlbumModalOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditAlbum} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                  Album Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editAlbumTitleInput}
                  onChange={(e) => setEditAlbumTitleInput(e.target.value)}
                  placeholder="e.g. The Western Ghats Rain Sessions"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-cyan-500 focus:outline-none shadow-2xs font-display font-bold"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 font-display">
                    Album Cover Image <span className="text-rose-500">*</span>
                  </label>
                  {editAlbumCoverInput && (
                    <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 font-display">
                      <Check className="h-3.5 w-3.5" /> Cover Selected
                    </span>
                  )}
                </div>

                <input
                  type="file"
                  ref={albumEditFileInputRef}
                  accept="image/*"
                  onChange={handleAlbumEditFileChange}
                  className="hidden"
                />

                <div className="space-y-2">
                  {editAlbumCoverInput ? (
                    <div className="flex items-center gap-3.5 p-3 rounded-2xl border border-slate-200 bg-slate-50/80">
                      <div className="relative h-16 w-16 rounded-xl overflow-hidden shadow-sm shrink-0 bg-slate-200 border border-slate-300">
                        <img
                          src={editAlbumCoverInput}
                          alt="Album cover preview"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-xs font-bold text-slate-800 truncate font-display">
                          Album Cover Image Ready
                        </p>
                        <div className="flex items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => albumEditFileInputRef.current?.click()}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-[11px] font-bold text-slate-700 shadow-2xs transition-colors cursor-pointer font-display"
                          >
                            <Upload className="h-3 w-3 text-cyan-600" />
                            <span>Browse Device Image</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => albumEditFileInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-300 hover:border-cyan-500 rounded-2xl p-4 text-center bg-slate-50/60 hover:bg-cyan-50/30 transition-all cursor-pointer"
                    >
                      <div className="flex flex-col items-center justify-center gap-1.5">
                        <Upload className="h-5 w-5 text-cyan-600" />
                        <p className="text-xs font-bold text-slate-800 font-display">
                          Browse and upload Album Cover image
                        </p>
                        <p className="text-[11px] text-slate-500">
                          PNG, JPG, or WEBP from your device
                        </p>
                      </div>
                    </div>
                  )}

                  <details className="text-[11px] text-slate-500">
                    <summary className="cursor-pointer hover:text-slate-800 font-medium font-display">
                      Or paste Image URL
                    </summary>
                    <div className="mt-1">
                      <input
                        type="url"
                        value={editAlbumCoverInput}
                        onChange={(e) => setEditAlbumCoverInput(e.target.value)}
                        placeholder="https://..."
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 font-mono placeholder-slate-400 focus:border-cyan-500 focus:outline-none shadow-2xs"
                      />
                    </div>
                  </details>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditAlbumModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white transition-all shadow-md hover:opacity-95 active:scale-95 cursor-pointer font-display"
                  style={{
                    backgroundColor: persona.mainColor,
                    boxShadow: `0 4px 12px ${persona.glow}`,
                  }}
                >
                  <Check className="h-4 w-4" />
                  <span>Save Album Details</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. DELETE TRACK CONFIRMATION MODAL (Requirement 7)                        */}
      {/* Provides safe confirmation before permanently removing track from album   */}
      {/* ========================================================================= */}
      {trackToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-150">
          <div className="relative w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xl text-slate-900 animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 border border-rose-200/60 shadow-2xs">
                <Trash2 className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-display font-bold text-slate-900 text-base leading-tight">
                  Delete Track from Album?
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 font-display leading-relaxed">
                  Are you sure you want to delete <strong className="text-slate-900 font-semibold">"{trackToDelete.title}"</strong>? This track will be permanently removed from your album showcase, pre-seeded Circles, and Circles AO Wall.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setTrackToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteTrack}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 active:scale-95 transition-all shadow-sm hover:shadow-md cursor-pointer font-display"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Track</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
