import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  Music,
  X,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Upload,
  Globe,
  Plus,
  Tag,
  Users,
  Radio,
} from 'lucide-react';
import { ALL_INDIAN_STATES, INDIA_STATES_DATA } from '../data/indiaLocations';
import { compressImageFile } from '../utils/imageUtils';
import { isIndividualMusicArtist } from '../utils/bandEligibility';

const BAND_LOGO_PRESETS = [
  {
    label: 'Indie / Progressive Rock',
    url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'Classical Fusion Ensemble',
    url: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'Acoustic / Folk Troupe',
    url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'Contemporary Orchestral',
    url: 'https://images.unsplash.com/photo-1520523839898-50712825e3a7?auto=format&fit=crop&w=600&q=80',
  },
];

const EXTENDED_LANGUAGES = [
  'English',
  'Kannada',
  'Hindi',
  'Tamil',
  'Telugu',
  'Sanskrit',
  'Malayalam',
  'Bengali',
  'Marathi',
  'Gujarati',
  'Punjabi',
  'Odia',
  'Assamese',
  'Urdu',
  'Tulu',
  'Konkani',
  'Instrumental',
  'Symphonic',
  'Multi-lingual',
  'French',
  'Spanish',
  'Japanese',
  'Arabic',
];

const POPULAR_STYLES = [
  'Original Compositions',
  'Live Improvisation',
  'Classical Re-interpretations',
  'Acoustic Sets',
  'Heavy Percussion',
  'Ambient Soundscapes',
];

const BAND_LINEUP_SIZES = [
  'Solo / Duo Act',
  '3 - 4 Member Trio / Quartet',
  '5 - 7 Member Full Band',
  '8 - 15 Member Ensemble / Troupe',
  'Large Orchestra / Choir',
];

const PERFORMANCE_VIBES = [
  'Concert Halls & Auditoriums',
  'Music Festivals & Arenas',
  'Acoustic Cafes & Intimate Venues',
  'Spiritual & Devotional Gatherings',
  'Corporate Events & Private Galas',
  'Virtual & Hybrid Streams',
];

export const CreateBandModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    currentUser,
    activeProfile,
    creators,
    createBandForArtist,
    setSelectedCreatorId,
    setCurrentView,
    showToast,
  } = useApp();

  const isOpen = activeModal === 'create-band';

  const registrantArtist = useMemo(() => {
    if (activeProfile && activeProfile.userType === 'Professional Artist') {
      return activeProfile;
    }
    return (
      creators.find(
        (c) =>
          c.userType === 'Professional Artist' &&
          (c.id === currentUser?.profileId || c.userId === currentUser?.id)
      ) ||
      creators.find((c) => c.userType === 'Professional Artist') ||
      activeProfile
    );
  }, [activeProfile, creators, currentUser]);

  const [bandName, setBandName] = useState('');
  const [tagline, setTagline] = useState('');
  const [bandType, setBandType] = useState<
    'Band' | 'Choir' | 'Orchestra' | 'Instrumental Ensemble' | 'Other'
  >('Band');
  const [bandTypeOther, setBandTypeOther] = useState('');
  const [lineupSize, setLineupSize] = useState('5 - 7 Member Full Band');
  const [yearEstablished, setYearEstablished] = useState('2023');
  const [primaryGenre, setPrimaryGenre] = useState('Indie / Folk Fusion');
  const [subgenre, setSubgenre] = useState('Carnatic Progressive & Ambient Rock');
  
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([
    'English',
    'Kannada',
    'Hindi',
  ]);
  const [customLangInput, setCustomLangInput] = useState('');

  const [selectedStyles, setSelectedStyles] = useState<string[]>([
    'Original Compositions',
    'Live Improvisation',
  ]);

  const [selectedVibes, setSelectedVibes] = useState<string[]>([
    'Concert Halls & Auditoriums',
    'Music Festivals & Arenas',
  ]);

  const [availableForLive, setAvailableForLive] = useState(true);
  const [bandEmail, setBandEmail] = useState('');
  const [bandWebsite, setBandWebsite] = useState('https://artistocean.art');
  const [spotifyLink, setSpotifyLink] = useState('');
  const [youtubeLink, setYoutubeLink] = useState('');

  const [state, setState] = useState(registrantArtist?.state || 'Karnataka');
  const [district, setDistrict] = useState(registrantArtist?.district || 'Bengaluru Urban');
  const [cityVillage, setCityVillage] = useState(
    registrantArtist?.cityVillage || registrantArtist?.locality || 'Bengaluru'
  );
  const [bandLogo, setBandLogo] = useState(BAND_LOGO_PRESETS[0].url);
  const [shortIntro, setShortIntro] = useState('');
  const [navigateToBandAfterCreate, setNavigateToBandAfterCreate] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Available districts based on selected state
  const availableDistricts = useMemo(() => {
    return INDIA_STATES_DATA[state] || ['Bengaluru Urban'];
  }, [state]);

  // Sync state defaults when modal opens
  React.useEffect(() => {
    if (isOpen && registrantArtist) {
      if (!bandEmail) {
        setBandEmail(registrantArtist.email || `${registrantArtist.artistName?.toLowerCase().replace(/\s+/g, '') || 'band'}@artistocean.art`);
      }
      if (registrantArtist.state) {
        setState(registrantArtist.state);
      }
      if (registrantArtist.district) {
        setDistrict(registrantArtist.district);
      }
    }
  }, [isOpen, registrantArtist]);

  const isMusicArtist = registrantArtist && (
    registrantArtist.primaryCategory === 'Music' ||
    registrantArtist.categories?.includes('Music') ||
    registrantArtist.artStyle?.toLowerCase().includes('music')
  );

  if (!isOpen) return null;

  if (!registrantArtist || registrantArtist.userType !== 'Professional Artist' || !isMusicArtist) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#0B1E38]/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="ao-modal-card relative w-full max-w-md text-center">
          <div className="ao-card-ribbon" />
          <div className="p-6 sm:p-7 space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF8F4] text-[#0B556A] border border-stone-200/90">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div className="space-y-2">
              <h3
                className="fredericka-the-great-regular font-fredericka text-lg sm:text-xl text-[#0B556A]"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Professional Artist Prerequisite
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                You are first signing up as a Professional Artist, then registering your Music Band / Ensemble. Art discipline is by default set to <strong>&quot;Music&quot;</strong>. If you wish to change art discipline, then the band creation will not be possible. If you are already our member as Professional Artist then login and create a Music Band Page.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setActiveModal('login');
                }}
                className="ao-btn-navy onboarding-white-text w-full py-2.5 text-xs cursor-pointer"
              >
                Login to Artist Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveModal('onboarding');
                }}
                className="ao-btn-stone w-full py-2.5 text-xs cursor-pointer"
              >
                Sign up as Professional Artist
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleToggleLanguage = (lang: string) => {
    setSelectedLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const handleAddCustomLanguage = () => {
    const trimmed = customLangInput.trim();
    if (!trimmed) return;
    if (selectedLanguages.map(l => l.toLowerCase()).includes(trimmed.toLowerCase())) {
      showToast('Language already added.');
      setCustomLangInput('');
      return;
    }
    setSelectedLanguages((prev) => [...prev, trimmed]);
    setCustomLangInput('');
    showToast(`Added language: ${trimmed}`);
  };

  const handleToggleStyle = (style: string) => {
    setSelectedStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
    );
  };

  const handleToggleVibe = (vibe: string) => {
    setSelectedVibes((prev) =>
      prev.includes(vibe) ? prev.filter((v) => v !== vibe) : [...prev, vibe]
    );
  };

  const handleAutoDraftBio = () => {
    const name = bandName.trim() || 'Our Ensemble';
    const genre = primaryGenre || 'Contemporary Music';
    const tag = tagline.trim() ? ` "${tagline.trim()}"` : '';
    const loc = `${district}, ${state}`;
    const generatedBio = `Formed with a shared passion for genre-defying sonic exploration and artistic unity, ${name}${tag} weaves together ${genre} with contemporary progressive arrangements, spontaneous live improvisation, and evocative storytelling. Grounded in years of dedicated musicianship, collective songwriting, and studio experimentation, our sound resonates deeply across diverse audiences and concert halls nationwide.\n\nOur lineup (${lineupSize}) brings together seasoned vocalists, instrumentalists, sound designers, and arrangers who draw deep inspiration from timeless musical roots while fearlessly pushing modern production boundaries. Over our creative journey based in ${loc}, we have performed across premier festivals, cultural auditoriums, and intimate concert spaces, building a vibrant and devoted community of music lovers.\n\nOur core philosophy centers on artistic honesty and spontaneous live energy. Every single live performance is approached with meticulous attention to detail and organic arrangements, ensuring an immersive, powerful, and unforgettable auditory journey for every listener in attendance.`;
    setShortIntro(generatedBio);
    showToast('✨ Auto-drafted rich band biography with tagline & lineup details!');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, WebP)');
      return;
    }

    compressImageFile(file, 800, 800, 0.85)
      .then((dataUrl) => {
        if (dataUrl) {
          setBandLogo(dataUrl);
          showToast('Band logo updated!');
        }
      })
      .catch(() => {
        showToast('Could not process this image file. Please try another.');
      });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isIndividualMusicArtist(registrantArtist)) {
      showToast('Only Individual artists with Music as their primary discipline can create a Music Band profile.');
      return;
    }
    if (!bandName.trim()) {
      showToast('Please enter a Band / Ensemble Name');
      return;
    }
    if (!bandEmail.trim()) {
      showToast('Please enter an official band contact email');
      return;
    }

    setIsSubmitting(true);

    try {
      const finalIntro = shortIntro.trim() || 
        `Official band page for ${bandName.trim()}${tagline ? ` — ${tagline}` : ''}. Performing ${primaryGenre} in ${selectedLanguages.join(', ')}. Lineup: ${lineupSize}.`;

      const newBand = createBandForArtist({
        bandName: bandName.trim(),
        bandType,
        bandTypeOther: bandType === 'Other' ? bandTypeOther : undefined,
        primaryGenre,
        subgenre: subgenre.trim() || undefined,
        languagesPerformed: selectedLanguages,
        musicStyles: selectedStyles,
        availableForLive,
        shortIntro: finalIntro,
        yearEstablished: yearEstablished || '2023',
        bandEmail: bandEmail.trim(),
        bandWebsite: bandWebsite.trim() || undefined,
        bandLogo,
        state,
        district,
        cityVillage: cityVillage.trim() || district,
        lineupSize,
        tagline: tagline.trim() || undefined,
        spotifyLink: spotifyLink.trim() || undefined,
        youtubeLink: youtubeLink.trim() || undefined,
        performanceVibes: selectedVibes,
      });

      setActiveModal(null);

      if (navigateToBandAfterCreate) {
        setSelectedCreatorId(newBand.id);
        setCurrentView('profile');
        showToast(`🎸 Welcome to the Music Band Page for "${newBand.name}"!`);
      } else {
        showToast(`🎸 Music Band "${newBand.name}" created successfully!`);
      }
    } catch {
      showToast('Failed to create Music Band Page. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#0B1E38]/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="ao-modal-card relative w-full max-w-2xl max-h-[92vh] flex flex-col">
        <div className="ao-card-ribbon shrink-0" />
        {/* Modal Header */}
        <div className="relative px-5 sm:px-7 py-4.5 border-b border-stone-200/80 bg-[#0B1E38] text-white onboarding-white-text shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-cyan-300 border border-white/15">
                <Music className="h-5 w-5" />
              </span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2
                    className="fredericka-the-great-regular font-fredericka text-base sm:text-xl text-white tracking-wide"
                    style={{ fontFamily: '"Fredericka the Great", serif' }}
                  >
                    Create Music Band / Ensemble Page
                  </h2>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Launch an official Band Landing Page, Command Dashboard, Lineup & Tech Rider with multi-language & custom styling
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-6 scrollbar-thin">
          {/* Section 1: Authorized Registrant Summary */}
          {registrantArtist && (
            <div className="p-3.5 sm:p-4 rounded-2xl border border-cyan-100 bg-cyan-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={resolveSafeImageUrl(registrantArtist.avatar)}
                  alt={registrantArtist.name}
                  className="h-12 w-12 rounded-2xl object-cover ring-2 ring-white border border-cyan-200 shadow-2xs"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-900">
                      {registrantArtist.artistName || registrantArtist.name}
                    </span>
                    <ShieldCheck className="h-3.5 w-3.5 text-cyan-700" />
                  </div>
                  <div className="text-xs text-cyan-800 font-semibold">
                    Authorized Band Registrant & Founder · Professional Artist
                  </div>
                  <div className="text-xs text-slate-500">
                    {registrantArtist.locality || registrantArtist.district}, {registrantArtist.state}
                  </div>
                </div>
              </div>
              <div className="text-xs font-medium text-slate-600 bg-white/90 border border-cyan-200/60 rounded-xl px-3 py-1.5">
                Will be linked as Band Leader
              </div>
            </div>
          )}

          {/* Section 2: Band Identity & Customization */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-700">
                1. Ensemble Identity & Customization
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Band / Ensemble Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. The Deccan Resonance Collective"
                  value={bandName}
                  onChange={(e) => setBandName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Band Slogan / Tagline (Customization)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Blending Ancient Ragas with Ambient Rock"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Ensemble Type <span className="text-rose-500">*</span>
                </label>
                <select
                  value={bandType}
                  onChange={(e) => setBandType(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs text-slate-900 focus:border-cyan-600 focus:outline-none bg-white"
                >
                  <option value="Band">Band (Rock / Pop / Fusion / Indie)</option>
                  <option value="Instrumental Ensemble">Instrumental Ensemble</option>
                  <option value="Orchestra">Symphony / Chamber Orchestra</option>
                  <option value="Choir">Choir / Vocal Group</option>
                  <option value="Other">Other Musical Troupe</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Band Lineup Size
                </label>
                <select
                  value={lineupSize}
                  onChange={(e) => setLineupSize(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs text-slate-900 focus:border-cyan-600 focus:outline-none bg-white"
                >
                  {BAND_LINEUP_SIZES.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Year Established
                </label>
                <input
                  type="number"
                  min="1950"
                  max={new Date().getFullYear()}
                  value={yearEstablished}
                  onChange={(e) => setYearEstablished(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs text-slate-900 focus:border-cyan-600 focus:outline-none"
                />
              </div>
            </div>

            {bandType === 'Other' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Specify Ensemble Type
                </label>
                <input
                  type="text"
                  placeholder="e.g. Carnatic Brass Band, Percussion Troupe"
                  value={bandTypeOther}
                  onChange={(e) => setBandTypeOther(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Band Contact Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="bookings@yourband.com"
                value={bandEmail}
                onChange={(e) => setBandEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Section 3: Band Logo & Visual Identity */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-700">
                2. Band Logo & Cover Artwork
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="relative shrink-0">
                <img
                  src={resolveSafeImageUrl(bandLogo)}
                  alt="Band Logo Preview"
                  className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl object-cover ring-2 ring-cyan-500/40 shadow-sm border border-slate-200 bg-slate-100"
                />
              </div>

              <div className="flex-1 space-y-2">
                <p className="text-xs font-medium text-slate-600">
                  Select a curated cover preset or upload a custom band logo / banner:
                </p>
                <div className="flex flex-wrap gap-2">
                  {BAND_LOGO_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setBandLogo(preset.url)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                        bandLogo === preset.url
                          ? 'bg-cyan-600 text-white border-cyan-600 shadow-xs'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 cursor-pointer shadow-2xs">
                    <Upload className="h-3.5 w-3.5 text-slate-500" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="url"
                    placeholder="Or paste image URL"
                    value={bandLogo}
                    onChange={(e) => setBandLogo(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-cyan-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Musical Identity, Languages & Performance Styles */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-700">
                3. Musical Identity, Languages & Performance Styles
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Primary Genre <span className="text-rose-500">*</span>
                </label>
                <select
                  value={primaryGenre}
                  onChange={(e) => setPrimaryGenre(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none bg-white"
                >
                  <option value="Indie / Folk Fusion">Indie / Folk Fusion</option>
                  <option value="Rock / Alternative">Rock / Alternative</option>
                  <option value="Carnatic & Classical Fusion">Carnatic & Classical Fusion</option>
                  <option value="Progressive Rock">Progressive Rock</option>
                  <option value="Jazz / Blues">Jazz / Blues</option>
                  <option value="World Music">World Music</option>
                  <option value="Pop & Contemporary">Pop & Contemporary</option>
                  <option value="Electronic / Synthwave">Electronic / Synthwave</option>
                  <option value="Devotional / Sufi">Devotional / Sufi</option>
                  <option value="Metal / Heavy">Metal / Heavy</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Subgenre & Sonic Blend
                </label>
                <input
                  type="text"
                  placeholder="e.g. Carnatic Progressive & Ambient Rock"
                  value={subgenre}
                  onChange={(e) => setSubgenre(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none"
                />
              </div>
            </div>

            {/* Languages Performed - Enhanced with additional Indian & global options + custom adder */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Languages Performed (Multi-Select & Custom Add)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {EXTENDED_LANGUAGES.map((lang) => {
                  const isSelected = selectedLanguages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => handleToggleLanguage(lang)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                        isSelected
                          ? 'bg-cyan-600 text-white border-cyan-600 shadow-2xs'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {lang}
                      {isSelected && ' ✓'}
                    </button>
                  );
                })}
              </div>

              {/* Custom Language Adder */}
              <div className="flex items-center gap-2 pt-1.5">
                <input
                  type="text"
                  placeholder="Add custom language (e.g. Tulu, Konkani, Kashmiri, French)..."
                  value={customLangInput}
                  onChange={(e) => setCustomLangInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomLanguage();
                    }
                  }}
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-cyan-600 focus:outline-none bg-white"
                />
                <button
                  type="button"
                  onClick={handleAddCustomLanguage}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all cursor-pointer shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Language</span>
                </button>
              </div>

              {/* Display custom selected languages not in EXTENDED_LANGUAGES */}
              {selectedLanguages.filter(l => !EXTENDED_LANGUAGES.includes(l)).length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="text-xs font-semibold text-slate-500 self-center mr-1">Custom Added:</span>
                  {selectedLanguages.filter(l => !EXTENDED_LANGUAGES.includes(l)).map(customLang => (
                    <span key={customLang} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-cyan-100 text-cyan-800 border border-cyan-200">
                      {customLang}
                      <button
                        type="button"
                        onClick={() => handleToggleLanguage(customLang)}
                        className="text-cyan-900 hover:text-rose-600 font-extrabold cursor-pointer ml-0.5"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Performance Styles */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Performance Styles & Formats
              </label>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_STYLES.map((style) => {
                  const isSelected = selectedStyles.includes(style);
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => handleToggleStyle(style)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                        isSelected
                          ? 'bg-cyan-600 text-white border-cyan-600 shadow-2xs'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {style}
                      {isSelected && ' ✓'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Performance Vibes / Venues */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Performance Venues & Target Vibes
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PERFORMANCE_VIBES.map((vibe) => {
                  const isSelected = selectedVibes.includes(vibe);
                  return (
                    <button
                      key={vibe}
                      type="button"
                      onClick={() => handleToggleVibe(vibe)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                        isSelected
                          ? 'bg-cyan-700 text-white border-cyan-700 shadow-2xs'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {vibe}
                      {isSelected && ' ✓'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Available for Live Shows Toggle */}
            <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/80 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-900 block">
                  Available for Live Concerts & Festival Bookings
                </span>
                <span className="text-xs text-slate-500">
                  Displays live booking status on Band Landing Page and Command Dashboard
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={availableForLive}
                  onChange={(e) => setAvailableForLive(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
              </label>
            </div>
          </div>

          {/* Section 5: Location & Streaming Links */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-700">
                4. Location & Streaming Links
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">State</label>
                <select
                  value={state}
                  onChange={(e) => {
                    const newState = e.target.value;
                    setState(newState);
                    const newDistricts = INDIA_STATES_DATA[newState] || [];
                    if (newDistricts.length > 0) setDistrict(newDistricts[0]);
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-cyan-600 focus:outline-none bg-white"
                >
                  {ALL_INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">District</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-cyan-600 focus:outline-none bg-white"
                >
                  {availableDistricts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">City / Locality</label>
                <input
                  type="text"
                  placeholder="e.g. Indiranagar, Bengaluru"
                  value={cityVillage}
                  onChange={(e) => setCityVillage(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-cyan-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Official Website
                </label>
                <input
                  type="url"
                  placeholder="https://yourband.art"
                  value={bandWebsite}
                  onChange={(e) => setBandWebsite(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-cyan-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Spotify / Apple Music Link
                </label>
                <input
                  type="url"
                  placeholder="https://spotify.com/artist/..."
                  value={spotifyLink}
                  onChange={(e) => setSpotifyLink(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-cyan-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  YouTube Channel / Video Link
                </label>
                <input
                  type="url"
                  placeholder="https://youtube.com/@..."
                  value={youtubeLink}
                  onChange={(e) => setYoutubeLink(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-cyan-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 6: Band Story & Biography */}
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-700">
                5. About Band / Biography & Rich Story
              </span>
              <button
                type="button"
                onClick={handleAutoDraftBio}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 transition-colors cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-cyan-600" />
                <span>Auto-draft Bio</span>
              </button>
            </div>

            <textarea
              rows={4}
              placeholder="Tell the story of the band, musical influences, core philosophy, and live stage experience..."
              value={shortIntro}
              onChange={(e) => setShortIntro(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 text-xs text-slate-900 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600 leading-relaxed"
            />
          </div>

          {/* Navigation preference option */}
          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
              <input
                type="checkbox"
                checked={navigateToBandAfterCreate}
                onChange={(e) => setNavigateToBandAfterCreate(e.target.checked)}
                className="rounded text-cyan-600 focus:ring-cyan-500"
              />
              <span>Open newly created Music Band Page immediately after creation</span>
            </label>
          </div>
        </form>

        {/* Modal Footer */}
        <div className="px-5 sm:px-7 py-4 border-t border-stone-200/80 bg-[#FAF8F4] flex flex-col-reverse sm:flex-row items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="ao-btn-stone w-full sm:w-auto px-5 py-2.5 text-xs cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit}
            className="ao-btn-navy onboarding-white-text w-full sm:w-auto px-6 py-2.5 text-xs cursor-pointer disabled:opacity-60"
          >
            <Music className="h-4 w-4 text-cyan-300" />
            <span>{isSubmitting ? 'Creating Band...' : 'Create Music Band/Ensemble Page'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
