import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CreativeCategory } from '../types';
import {
  X,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  Music,
  Palette,
  Camera,
  PenTool,
  Activity,
  Film,
  Scissors,
  Layers,
  HelpCircle,
  Link2,
  Upload,
  Globe2,
  Share2,
} from 'lucide-react';

const CATEGORY_CHOICES: { label: CreativeCategory; icon: any }[] = [
  { label: 'Music', icon: Music },
  { label: 'Visual Art', icon: Palette },
  { label: 'Photography', icon: Camera },
  { label: 'Writing', icon: PenTool },
  { label: 'Dance', icon: Activity },
  { label: 'Film', icon: Film },
  { label: 'Craft', icon: Scissors },
  { label: 'Design', icon: Layers },
  { label: 'Other', icon: HelpCircle },
];

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80',
];

export const OnboardingModal: React.FC = () => {
  const { setActiveModal, completeOnboarding, navigateToProfile, activeModal } = useApp();

  // Steps: 1 (Account), 2 (Categories), 3 (Profile), 4 (Socials), 5 (First Creation), 6 (Success)
  const [step, setStep] = useState<number>(1);

  // Form State
  const [name, setName] = useState('Deva Priya');
  const [email, setEmail] = useState('deva.priya@example.com');
  const [password, setPassword] = useState('creativelife2026');
  const [selectedCategories, setSelectedCategories] = useState<CreativeCategory[]>(['Music', 'Visual Art']);
  const [primaryCategory, setPrimaryCategory] = useState<CreativeCategory>('Music');

  // Step 3
  const [artistName, setArtistName] = useState('Deva Waves');
  const [avatar, setAvatar] = useState(AVATAR_PRESETS[0]);
  const [bio, setBio] = useState('Independent sonic artist mixing ambient veena acoustics with low-frequency analog synthesis.');
  const [artStyle, setArtStyle] = useState('Carnatic Ambient & Analog Synthesizer');
  const [experienceYears, setExperienceYears] = useState(5);
  const [creatorType, setCreatorType] = useState<'independent' | 'group'>('independent');
  const [groupName, setGroupName] = useState('');
  const [country, setCountry] = useState('India');
  const [region, setRegion] = useState('Karnataka');
  const [locality, setLocality] = useState('Bengaluru');

  // Step 4: Socials
  const [socials, setSocials] = useState<{ platform: string; url: string }[]>([
    { platform: 'instagram', url: 'https://instagram.com/devawaves' },
    { platform: 'spotify', url: 'https://spotify.com/artist/devawaves' },
    { platform: 'youtube', url: 'https://youtube.com/@devawaves' },
  ]);

  // Step 5: First Creation
  const [creationTitle, setCreationTitle] = useState('Dawn Over Ulsoor');
  const [creationDesc, setCreationDesc] = useState('A 4-minute acoustic morning raga recorded at dawn near Ulsoor Lake, combined with subtle rain recordings.');
  const [creationStyle, setCreationStyle] = useState('Ambient Raga Fusion');
  const [creationYear, setCreationYear] = useState(2024);
  const [creationMediaUrl, setCreationMediaUrl] = useState(
    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80'
  );
  const [creationExternalUrl, setCreationExternalUrl] = useState('https://open.spotify.com');

  if (activeModal !== 'onboarding') return null;

  const toggleCategory = (cat: CreativeCategory) => {
    if (selectedCategories.includes(cat)) {
      if (selectedCategories.length > 1) {
        const next = selectedCategories.filter((c) => c !== cat);
        setSelectedCategories(next);
        if (primaryCategory === cat) setPrimaryCategory(next[0]);
      }
    } else {
      setSelectedCategories([...selectedCategories, cat]);
    }
  };

  const addSocialRow = () => {
    setSocials([...socials, { platform: 'website', url: '' }]);
  };

  const updateSocialRow = (index: number, field: 'platform' | 'url', val: string) => {
    const updated = [...socials];
    updated[index] = { ...updated[index], [field]: val };
    setSocials(updated);
  };

  const removeSocialRow = (index: number) => {
    setSocials(socials.filter((_, i) => i !== index));
  };

  const handleFinish = () => {
    completeOnboarding({
      name,
      artistName,
      email,
      avatar,
      bio,
      primaryCategory,
      categories: selectedCategories,
      artStyle,
      experienceYears,
      creatorType,
      groupName: creatorType === 'group' ? groupName : undefined,
      country,
      region,
      locality,
      socials: socials.map((s) => ({ platform: s.platform as any, url: s.url })),
      firstCreation: {
        title: creationTitle,
        description: creationDesc,
        category: primaryCategory,
        style: creationStyle,
        year: creationYear,
        mediaUrl: creationMediaUrl,
        externalUrl: creationExternalUrl,
      },
    });

    setStep(6);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl border border-neutral-800 bg-neutral-900 p-6 sm:p-8 shadow-2xl my-8">
        {/* Header & Progress Indicator */}
        <div className="flex items-center justify-between border-b border-neutral-800 pb-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-white text-lg sm:text-xl">
                {step === 1 && 'Create Your Creative Account'}
                {step === 2 && 'What do you create?'}
                {step === 3 && 'Build Your Creative Profile'}
                {step === 4 && 'Connect Your World'}
                {step === 5 && 'Add Your First Creation'}
                {step === 6 && '🎉 Profile Published!'}
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-0.5">
              Step {step} of 5 · 5-Minute Fast Track
            </p>
          </div>

          <button
            onClick={() => setActiveModal(null)}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* STEP 1: Registration */}
        {step === 1 && (
          <div className="space-y-4">
            <p className="text-sm text-neutral-300">
              Start your permanent artist presence. Extremely simple, no bloated verification hoops to begin.
            </p>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Full Legal Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Deva Priya"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Email / Mobile
              </label>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. creator@artistocean.com"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="pt-4 flex justify-end">
              <button
                onClick={() => setStep(2)}
                disabled={!name || !email}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-cyan-400 disabled:opacity-50"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Creative Categories */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <p className="text-sm font-semibold text-white">What do you create?</p>
              <p className="text-xs text-neutral-400 mt-0.5">
                Multiple selection allowed. Choose all that define your artistic spectrum.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {CATEGORY_CHOICES.map((cat) => {
                const Icon = cat.icon;
                const isSelected = selectedCategories.includes(cat.label);
                return (
                  <button
                    key={cat.label}
                    onClick={() => toggleCategory(cat.label)}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-cyan-500 bg-cyan-500/10 text-cyan-300 shadow-sm'
                        : 'border-neutral-800 bg-neutral-950/60 text-neutral-300 hover:border-neutral-700 hover:bg-neutral-950'
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                        isSelected
                          ? 'border-cyan-500/40 bg-cyan-500/20 text-cyan-300'
                          : 'border-neutral-800 bg-neutral-900 text-neutral-400'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-semibold">{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-neutral-800">
              <label className="block text-xs font-semibold text-neutral-300 mb-2">
                Primary Category for Discovery
              </label>
              <div className="flex flex-wrap gap-2">
                {selectedCategories.map((c) => (
                  <button
                    key={c}
                    onClick={() => setPrimaryCategory(c)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      primaryCategory === c
                        ? 'bg-cyan-500 text-black border-cyan-400 font-bold'
                        : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    {c} {primaryCategory === c && '✓'}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>

              <button
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-cyan-400"
              >
                <span>Build Profile</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Build Profile */}
        {step === 3 && (
          <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
            {/* Identity & Photo */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-2">
                Profile Photo
              </label>
              <div className="flex items-center gap-3">
                <img
                  src={avatar}
                  alt="Avatar preview"
                  className="h-16 w-16 rounded-xl object-cover border border-neutral-700 shadow-md"
                />
                <div className="flex flex-wrap gap-2">
                  {AVATAR_PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => setAvatar(p)}
                      className={`h-9 w-9 rounded-lg overflow-hidden border-2 transition-all ${
                        avatar === p ? 'border-cyan-400 scale-105' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={p} alt={`preset ${idx}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Artist / Stage Name
                </label>
                <input
                  type="text"
                  value={artistName}
                  onChange={(e) => setArtistName(e.target.value)}
                  placeholder="e.g. Deva Waves"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Years of Creative Experience
                </label>
                <input
                  type="number"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(parseInt(e.target.value) || 0)}
                  min={0}
                  max={60}
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Short Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={2}
                placeholder="A sentence or two capturing your creative essence..."
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Art Style / Genre Descriptor
                </label>
                <input
                  type="text"
                  value={artStyle}
                  onChange={(e) => setArtStyle(e.target.value)}
                  placeholder="e.g. Carnatic Folk Fusion"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Creator Type
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCreatorType('independent')}
                    className={`flex-1 py-2 text-xs font-semibold rounded-xl border transition-colors ${
                      creatorType === 'independent'
                        ? 'border-cyan-500 bg-cyan-500/10 text-cyan-300'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-400'
                    }`}
                  >
                    Independent Artist
                  </button>
                  <button
                    onClick={() => setCreatorType('group')}
                    className={`flex-1 py-2 text-xs font-semibold rounded-xl border transition-colors ${
                      creatorType === 'group'
                        ? 'border-cyan-500 bg-cyan-500/10 text-cyan-300'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-400'
                    }`}
                  >
                    Group / Band
                  </button>
                </div>
              </div>
            </div>

            {creatorType === 'group' && (
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Group / Band Name
                </label>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g. The Monsoon Collective"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>
            )}

            {/* Location Hierarchy */}
            <div className="pt-2">
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Geographic Location
              </label>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Country (e.g. India)"
                  className="rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  placeholder="Region (e.g. Karnataka)"
                  className="rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="City (e.g. Bengaluru)"
                  className="rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              {/* Automatic Geographic Network Preview */}
              <div className="mt-3 p-3 rounded-xl border border-neutral-800/80 bg-neutral-950/60 flex items-start gap-2.5 text-xs text-neutral-400">
                <Globe2 className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-white font-medium">Automatic Network Mapping:</span>
                  <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] text-cyan-300 font-mono">
                    <span>{primaryCategory}s — {country}</span>
                    <span>·</span>
                    <span>{primaryCategory}s — {region}</span>
                    <span>·</span>
                    <span>{primaryCategory}s — {locality}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-neutral-800">
              <button
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>

              <button
                onClick={() => setStep(4)}
                disabled={!artistName || !locality}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-cyan-400 disabled:opacity-50"
              >
                <span>Connect Socials</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Connect Your World (Socials) */}
        {step === 4 && (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-white">Where else can people find you?</p>
              <p className="text-xs text-neutral-400 mt-0.5">
                Connect your existing platforms so Artistocean acts as your canonical creative home.
              </p>
            </div>

            <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-1">
              {socials.map((row, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <select
                    value={row.platform}
                    onChange={(e) => updateSocialRow(idx, 'platform', e.target.value)}
                    className="w-32 rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none capitalize"
                  >
                    <option value="instagram">Instagram</option>
                    <option value="spotify">Spotify</option>
                    <option value="youtube">YouTube</option>
                    <option value="soundcloud">SoundCloud</option>
                    <option value="behance">Behance</option>
                    <option value="facebook">Facebook</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="website">Website</option>
                  </select>

                  <input
                    type="url"
                    value={row.url}
                    onChange={(e) => updateSocialRow(idx, 'url', e.target.value)}
                    placeholder="https://..."
                    className="flex-1 rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
                  />

                  {socials.length > 1 && (
                    <button
                      onClick={() => removeSocialRow(idx)}
                      className="rounded-lg p-2 text-neutral-500 hover:text-red-400 hover:bg-neutral-800 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={addSocialRow}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>+ Add another link</span>
            </button>

            <div className="pt-4 flex items-center justify-between border-t border-neutral-800">
              <button
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>

              <button
                onClick={() => setStep(5)}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-cyan-400"
              >
                <span>Add First Creation</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: Add Your First Creation */}
        {step === 5 && (
          <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
            <div>
              <p className="text-sm font-semibold text-white">What's your first creation you want the world to see?</p>
              <p className="text-xs text-neutral-400 mt-0.5">
                Don't worry about uploading 10 items right now. Publish one signature work to anchor your profile.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Creation Title
              </label>
              <input
                type="text"
                value={creationTitle}
                onChange={(e) => setCreationTitle(e.target.value)}
                placeholder="e.g. Dawn Over Ulsoor"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Description / Context
              </label>
              <textarea
                value={creationDesc}
                onChange={(e) => setCreationDesc(e.target.value)}
                rows={2}
                placeholder="Story behind the track, brushwork technique, or lens choice..."
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Style / Genre
                </label>
                <input
                  type="text"
                  value={creationStyle}
                  onChange={(e) => setCreationStyle(e.target.value)}
                  placeholder="e.g. Ambient Folk"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Year of Creation
                </label>
                <input
                  type="number"
                  value={creationYear}
                  onChange={(e) => setCreationYear(parseInt(e.target.value) || 2024)}
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Media Cover / Image URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={creationMediaUrl}
                  onChange={(e) => setCreationMediaUrl(e.target.value)}
                  className="flex-1 rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                External Stream / Purchase Link (Optional)
              </label>
              <input
                type="url"
                value={creationExternalUrl}
                onChange={(e) => setCreationExternalUrl(e.target.value)}
                placeholder="Spotify, Bandcamp, YouTube, or Behance link"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-neutral-800">
              <button
                onClick={() => setStep(4)}
                className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>

              <button
                onClick={handleFinish}
                disabled={!creationTitle}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-cyan-400 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                <span>Publish My Profile</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 6: Celebration & View Profile */}
        {step === 6 && (
          <div className="text-center py-6 space-y-6">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shadow-xl">
              <Sparkles className="h-8 w-8 animate-bounce" />
            </div>

            <div>
              <h3 className="font-display text-2xl font-bold text-white">
                🎉 Your first creation is live!
              </h3>
              <p className="text-sm text-neutral-400 mt-2 max-w-md mx-auto">
                Welcome to Artistocean, <span className="text-cyan-300 font-semibold">{artistName}</span>. Your canonical profile, social connections, and networks are now ready.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <button
                onClick={() => {
                  setActiveModal(null);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 text-sm font-semibold text-black hover:bg-cyan-400 transition-colors"
              >
                <span>View My Profile</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                onClick={() => {
                  setActiveModal('share-profile');
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-700 bg-neutral-800 px-6 py-3 text-sm font-semibold text-white hover:bg-neutral-750 transition-colors"
              >
                <Share2 className="h-4 w-4 text-cyan-400" />
                <span>Share My Profile</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
