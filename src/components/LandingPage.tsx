import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { OceanWavesCanvas } from './OceanWavesCanvas';
import { CreatorCard } from './CreatorCard';
import { ART_DISCIPLINES } from '../data/artDisciplines';
import { HomeWhyArtistoceanSection } from './HomeWhyArtistoceanSection';
import { isIndividualMusicArtist } from '../utils/bandEligibility';
import {
  Sparkles,
  ArrowRight,
  Compass,
  LayoutGrid,
  Music,
  ChevronDown,
  Search,
  X,
  Palette,
  ShoppingBag,
  BookOpen,
  User,
  ExternalLink,
  Smartphone,
  Download,
} from 'lucide-react';
import { useActiveApkRelease } from '../utils/useActiveApkRelease';

export const LandingPage: React.FC = () => {
  const {
    setCurrentView,
    setActiveModal,
    creators,
    navigateToProfile,
    currentUser,
    activeProfile,
    setWallSearchQuery,
    getArtistCreatedBand,
    martItems,
    showToast,
  } = useApp();

  const [isSearchLightboxOpen, setIsSearchLightboxOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [searchTab, setSearchTab] = useState<'all' | 'artists' | 'disciplines' | 'artopedia' | 'mart'>('all');
  const { activeRelease: activeApkRelease } = useActiveApkRelease();

  const globalSearchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) {
      return {
        artists: creators.slice(0, 5),
        disciplines: ART_DISCIPLINES.slice(0, 5),
        artopedia: [
          { id: 'madhubani', title: 'Madhubani Painting', category: 'Visual Art', description: 'Traditional folk art from Mithila, Bihar featuring natural dyes and intricate geometrical patterns.' },
          { id: 'thanjavur', title: 'Thanjavur Gold Leaf Painting', category: 'Visual Art', description: 'Classical South Indian painting style distinguished by rich gold leaf foil, semi-precious stones and vibrant hues.' },
          { id: 'kathakali', title: 'Kathakali Classical Theatre', category: 'Theatre', description: 'Classical Indian dance-drama known for elaborate makeup, colorful costumes and expressive gestures from Kerala.' },
          { id: 'carnatic', title: 'Carnatic Classical Music', category: 'Music', description: 'South Indian classical music tradition emphasizing raga improvisations and sacred compositions.' },
          { id: 'pashmina', title: 'Pashmina Handwoven Textiles', category: 'Textile & Fiber Art', description: 'Luxurious cashmere wool handspun and embroidered by master artisans in Kashmir.' }
        ],
        mart: (martItems || []).slice(0, 5),
      };
    }

    const matchedArtists = creators.filter((c) => {
      const hay = `${c.name} ${c.artistName} ${c.aoId || ''} ${c.id} ${c.username || ''} ${c.primaryCategory} ${c.cityVillage || ''} ${c.bio}`.toLowerCase();
      return hay.includes(q);
    });

    const matchedDisciplines = ART_DISCIPLINES.filter((d) => {
      const hay = `${d.name} ${d.subtitle} ${d.category}`.toLowerCase();
      return hay.includes(q);
    });

    const artopediaTopics = [
      { id: 'madhubani', title: 'Madhubani Painting', category: 'Visual Art', description: 'Traditional folk art from Mithila, Bihar featuring natural dyes and intricate geometrical patterns.' },
      { id: 'thanjavur', title: 'Thanjavur Gold Leaf Painting', category: 'Visual Art', description: 'Classical South Indian painting style distinguished by rich gold leaf foil, semi-precious stones and vibrant hues.' },
      { id: 'kathakali', title: 'Kathakali Classical Theatre', category: 'Theatre', description: 'Classical Indian dance-drama known for elaborate makeup, colorful costumes and expressive gestures from Kerala.' },
      { id: 'carnatic', title: 'Carnatic Classical Music', category: 'Music', description: 'South Indian classical music tradition emphasizing raga improvisations and sacred compositions.' },
      { id: 'pashmina', title: 'Pashmina Handwoven Textiles', category: 'Textile & Fiber Art', description: 'Luxurious cashmere wool handspun and embroidered by master artisans in Kashmir.' },
      { id: 'terracotta', title: 'Terracotta Pottery & Sculptures', category: 'Sculpture & Ceramics', description: 'Ancient fired clay craft traditions across rural Indian subcontinent.' },
      { id: 'warli', title: 'Warli Tribal Art', category: 'Visual Art', description: 'Indigenous tribal paintings using geometric motifs depicting nature and social life from Maharashtra.' },
      { id: 'pattachitra', title: 'Pattachitra Scroll Painting', category: 'Visual Art', description: 'Traditional cloth-based scroll painting from Odisha and West Bengal.' },
    ];

    const matchedArtopedia = artopediaTopics.filter((t) => {
      const hay = `${t.title} ${t.category} ${t.description}`.toLowerCase();
      return hay.includes(q);
    });

    const matchedMart = (martItems || []).filter((item) => {
      const hay = `${item.title} ${item.sellerName} ${item.category} ${item.medium} ${item.description}`.toLowerCase();
      return hay.includes(q);
    });

    return {
      artists: matchedArtists.slice(0, 8),
      disciplines: matchedDisciplines.slice(0, 8),
      artopedia: matchedArtopedia.slice(0, 8),
      mart: matchedMart.slice(0, 8),
    };
  }, [globalQuery, creators, martItems]);

  const createdBand = getArtistCreatedBand();
  const currentProfile = activeProfile || creators.find((c) => c.id === currentUser?.profileId) || creators.find((c) => c.userId === currentUser?.id);
  const canCreateBand = isIndividualMusicArtist(currentProfile);

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-slate-900 transition-colors duration-300">
      {/* Hero Section with Luminous Cyan Ocean Backdrop - Identical in Logged-in & Logged-out States */}
      <section className="relative overflow-hidden min-h-[calc(100dvh-151px)] md:min-h-[calc(100dvh-106px)] flex flex-col justify-center items-center py-7 sm:py-14 md:py-16 bg-white">
        {/* Ocean Reflection Background Image Container with Live Animated Cyan Ocean Waves */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=2000&q=80"
            alt=""
            aria-hidden="true"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="h-full w-full object-cover object-center scale-105 opacity-20 mix-blend-multiply transition-opacity duration-300"
          />

          {/* Real Fluid Animated Cyan-Sky Waves Canvas */}
          <OceanWavesCanvas forceLightMode={true} />

          {/* Airy Luminous Cyan Halo & Soft White Edge Scrims */}
          <div
            className="absolute inset-0 transition-colors duration-300"
            style={{
              background:
                'linear-gradient(to bottom, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.45) 58%, rgba(255, 255, 255, 0.96) 100%)',
            }}
          />
          <div
            className="absolute inset-0 transition-colors duration-300"
            style={{
              background:
                'radial-gradient(ellipse at 50% 28%, rgba(56, 189, 248, 0.24) 0%, rgba(14, 165, 233, 0.1) 36%, rgba(255, 255, 255, 0.78) 72%)',
            }}
          />
          <div className="absolute top-[22%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[360px] rounded-full blur-[110px] pointer-events-none bg-cyan-300/35" />
        </div>

        <div className="relative z-10 w-full px-4 text-center sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/80 bg-white/85 backdrop-blur-sm px-3.5 py-1 text-xs font-semibold text-slate-800 shadow-xs mb-3.5 sm:mb-4">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" aria-hidden="true" />
            <span>The Creative Identity Platform</span>
          </div>

          <h1
            className="fredericka-the-great-regular hero-banner-title font-fredericka text-4xl sm:text-7xl md:text-8xl lg:text-[7.25rem] max-w-7xl mx-auto tracking-wide text-slate-950"
            style={{
              fontFamily: '"Fredericka the Great", serif',
              fontSize: 'clamp(2.15rem, 7vw, 7.25rem)',
              lineHeight: 1.08,
            }}
          >
            <span
              className="block fredericka-the-great-regular text-slate-950"
              style={{ fontFamily: '"Fredericka the Great", serif' }}
            >
              Your Creative Identity
            </span>
            <span
              className="block fredericka-the-great-regular bg-gradient-to-r from-[#06B6D4] via-[#0284C7] to-[#4F46E5] bg-clip-text text-transparent"
              style={{
                fontFamily: '"Fredericka the Great", serif',
                WebkitTextFillColor: 'transparent',
              }}
            >
              All in One Ocean.
            </span>
          </h1>

          <p className="mt-3.5 sm:mt-4 md:mt-5 text-[15px] sm:text-lg max-w-xl mx-auto font-normal leading-relaxed text-balance text-slate-600">
            Build your artist profile, showcase your creations and connect with creators around the world.
          </p>

          <div className="mt-5 sm:mt-6 md:mt-7 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3 flex-wrap w-full max-w-sm sm:max-w-none mx-auto px-4 sm:px-0">
            {currentUser && canCreateBand && (
              <button
                type="button"
                onClick={() => {
                  if (createdBand) {
                    navigateToProfile(createdBand.id);
                  } else {
                    setActiveModal('create-band');
                  }
                }}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-slate-950 font-bold w-full sm:w-auto px-7 py-3.5 text-sm shadow-md shadow-cyan-500/20 transition-all hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
              >
                <Music className="h-4 w-4 text-slate-950" />
                <span>My Band</span>
                <ArrowRight className="h-4 w-4 text-slate-950" />
              </button>
            )}

            {!currentUser ? (
              <>
                <button
                  onClick={() => setActiveModal('onboarding')}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-[#00B4D8] hover:bg-[#00A3C4] text-slate-950 font-bold w-full sm:w-auto px-7 py-3.5 text-sm shadow-md shadow-cyan-500/20 transition-all hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-slate-950" />
                  <span>Register to Artist Ocean</span>
                  <ArrowRight className="h-4 w-4 text-slate-950" />
                </button>

                <button
                  onClick={() => setCurrentView('discover')}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 font-bold shadow-xs w-full sm:w-auto px-7 py-3.5 text-sm transition-all active:scale-[0.98] cursor-pointer"
                >
                  <Compass className="h-4 w-4 text-cyan-600" />
                  <span>Explore Artists</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    const ownId = activeProfile?.id || currentUser?.profileId;
                    if (ownId) {
                      navigateToProfile(ownId);
                    } else {
                      setActiveModal('onboarding');
                    }
                  }}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-[#00B4D8] hover:bg-[#00A3C4] text-slate-950 font-bold w-full sm:w-auto px-7 py-3.5 text-sm shadow-md shadow-cyan-500/20 transition-all hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
                >
                  <Compass className="h-4 w-4 text-slate-950" />
                  <span>Open Creator Studio</span>
                  <ArrowRight className="h-4 w-4 text-slate-950" />
                </button>

                <button
                  onClick={() => setCurrentView('home')}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 font-bold shadow-xs w-full sm:w-auto px-7 py-3.5 text-sm transition-all active:scale-[0.98] cursor-pointer"
                >
                  <LayoutGrid className="h-4 w-4 text-cyan-600" />
                  <span>Open AO Wall</span>
                </button>
              </>
            )}

            {activeApkRelease && (
              <a
                href={activeApkRelease.downloadUrl}
                download={activeApkRelease.fileName}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border border-emerald-300/90 bg-emerald-50/95 hover:bg-emerald-100 text-emerald-950 font-bold shadow-xs w-full sm:w-auto px-6 py-3.5 text-sm transition-all hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
                title={`Download ${activeApkRelease.appName} v${activeApkRelease.version} (${activeApkRelease.fileName})`}
              >
                <Smartphone className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>Download Android App</span>
                <span className="rounded-md bg-emerald-200/80 px-1.5 py-0.5 text-[11px] font-mono font-bold text-emerald-900">
                  v{activeApkRelease.version}
                </span>
                <Download className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
              </a>
            )}
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Reach a beautiful public profile in ~5 minutes · Free to join
          </p>

        </div>
      </section>

      {/* Why Artistocean? Editorial Ecosystem Showcase */}
      <HomeWhyArtistoceanSection />

      {/* Creative Category Showcase - Diverse Disciplines */}
      <section id="diverse-disciplines" className="border-y border-stone-200/90 bg-[#F8F6F1] py-16 sm:py-20 transition-colors">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A14B0C] mb-1.5">
                Diverse Disciplines
              </p>
              <h2
                className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl lg:text-4xl tracking-tight text-[#0B556A]"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                A Home for Every Creator
              </h2>
            </div>
            <p className="text-xs sm:text-sm max-w-md text-slate-600 leading-relaxed">
              Whether you are an independent lyricist in Bengaluru or a documentary filmmaker in Mumbai, your work belongs here.
            </p>
          </div>

          {/* Disciplines Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4">
            {ART_DISCIPLINES.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.category}
                  onClick={() => {
                    setWallSearchQuery(cat.category);
                    setCurrentView('discover');
                  }}
                  className="ao-main-card-compact group relative flex flex-col text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 cursor-pointer"
                >
                  <div className="ao-card-ribbon opacity-75 group-hover:opacity-100 transition-opacity" />
                  <div className="p-4 sm:p-5 flex flex-col flex-1 w-full">
                    <div className="flex items-center justify-between w-full mb-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${cat.accentBg} ${cat.accentText} border border-stone-200/80`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>

                    <h3 className="font-display text-sm sm:text-base font-bold transition-colors text-[#0B1E38] group-hover:text-[#0B556A]">
                      {cat.name}
                    </h3>

                    <p className="text-xs mt-1 leading-snug line-clamp-2 flex-1 text-slate-600">
                      {cat.subtitle}
                    </p>

                    <div className="mt-3.5 pt-2.5 border-t border-stone-200/80 flex items-center justify-between text-xs font-semibold transition-colors text-slate-700 group-hover:text-[#0B556A]">
                      <span>Explore</span>
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Creators Strip / Community Spotlight */}
      <section className="border-t border-stone-200/90 bg-[#F8F6F1] py-20">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A14B0C]">
                Community Spotlight
              </p>
              <h2
                className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl text-[#0B556A] mt-1 tracking-wide"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Creators already making waves
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto flex-1 max-w-md">
              <button
                type="button"
                onClick={() => setIsSearchLightboxOpen(true)}
                className="w-full group flex items-center justify-between rounded-2xl border border-stone-300 bg-white hover:border-[#0B556A] px-4 py-3 shadow-sm transition-all cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Search className="h-4 w-4 text-[#0B556A] shrink-0" />
                  <span className="text-xs font-medium text-slate-700 truncate group-hover:text-[#0B1E38]">
                    Search artists, AO ID, disciplines...
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-stone-500 bg-stone-100 px-2 py-0.5 rounded shrink-0">
                  Search
                </span>
              </button>

              <button
                onClick={() => setCurrentView('discover')}
                className="ao-btn-stone whitespace-nowrap px-4 py-3 text-xs cursor-pointer shrink-0"
              >
                <span>Explore all artists</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#0B556A]" />
              </button>
            </div>
          </div>

          {creators.length === 0 ? (
            <div className="ao-main-card">
              <div className="ao-card-ribbon" />
              <div className="p-10 text-center space-y-3">
                <Sparkles className="mx-auto h-8 w-8 text-[#0B556A]" />
                <h3 className="font-display font-bold text-[#0B1E38] text-base">
                  Be the Founding Creator on Artistocean
                </h3>
                <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                  No profiles have been registered yet. Create your verified identity and publish your creative portfolio today.
                </p>
                <button
                  onClick={() => setActiveModal('onboarding')}
                  className="ao-btn-navy onboarding-white-text mt-2 px-5 py-2.5 text-xs cursor-pointer"
                >
                  <span>Create Your Profile</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {creators
                .filter((c) => c.profileType !== 'Music Band / Ensemble' && !c.bandDetails)
                .slice(0, 6)
                .map((creator) => (
                  <CreatorCard key={creator.id} creator={creator} />
                ))}
            </div>
          )}
        </div>
      </section>

      {/* 5-Minute Journey Banner */}
      <section className="py-20 border-t border-stone-200/90 bg-gradient-to-b from-[#FDFCFA] to-[#F8F6F1]">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="ao-main-card">
            <div className="ao-card-ribbon" />
            <div className="p-8 sm:p-12 text-center">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A14B0C] mb-2">
                Guided Onboarding
              </p>
              <h2
                className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl text-[#0B556A] mb-3 tracking-wide"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                The 5-Minute Journey to Your Live Profile
              </h2>
              <p className="text-slate-600 text-sm max-w-xl mx-auto mb-8 leading-relaxed">
                A frictionless onboarding flow designed to get your first creation and creative identity in front of the world immediately.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-slate-600 mb-9">
                <span className="px-3.5 py-1.5 rounded-xl bg-[#FAF8F4] border border-stone-200/90 text-[#0B1E38] font-semibold">
                  1. Account
                </span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-1.5 rounded-xl bg-[#FAF8F4] border border-stone-200/90 text-[#0B1E38] font-semibold">
                  2. Category
                </span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-1.5 rounded-xl bg-[#FAF8F4] border border-stone-200/90 text-[#0B1E38] font-semibold">
                  3. Identity
                </span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-1.5 rounded-xl bg-[#FAF8F4] border border-stone-200/90 text-[#0B1E38] font-semibold">
                  4. Socials
                </span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-1.5 rounded-xl bg-[#FAF8F4] border border-stone-200/90 text-[#0B1E38] font-semibold">
                  5. First Creation
                </span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-1.5 rounded-xl bg-[#0B1E38] text-[#FFFFFF] onboarding-white-text font-bold">
                  Published Profile
                </span>
              </div>

              <button
                onClick={() => setActiveModal('onboarding')}
                className="ao-btn-navy onboarding-white-text px-8 py-3.5 text-sm cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-amber-300" />
                <span>Start Building Your Profile</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Global Search Lightbox Modal */}
      {isSearchLightboxOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/60 backdrop-blur-md p-4 sm:p-6 md:p-12 overflow-y-auto animate-fade-in">
          <div className="relative w-full max-w-3xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-cyan-600 text-white flex items-center justify-center shadow-xs">
                  <Search className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Global Search — Artist Ocean</h3>
                  <p className="text-xs text-slate-500">Find artists by AO ID, art disciplines, Artopedia, & AO Mart</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSearchLightboxOpen(false)}
                className="h-8 w-8 rounded-full bg-slate-200/70 hover:bg-slate-300 flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Input Bar */}
            <div className="p-6 border-b border-slate-100 bg-white">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  value={globalQuery}
                  onChange={(e) => setGlobalQuery(e.target.value)}
                  placeholder="Search artist name, AO ID (e.g. AO-1001), art discipline, Artopedia topic, or artwork..."
                  className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50/50 pl-12 pr-10 py-4 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:outline-none transition-all shadow-inner"
                />
                {globalQuery && (
                  <button
                    type="button"
                    onClick={() => setGlobalQuery('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Category Filter Tabs */}
              <div className="flex flex-wrap items-center gap-2 mt-4">
                {[
                  { id: 'all', label: 'All Results' },
                  { id: 'artists', label: 'Artists & AO ID' },
                  { id: 'disciplines', label: 'Art Disciplines' },
                  { id: 'artopedia', label: 'Artopedia' },
                  { id: 'mart', label: 'AO Mart' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSearchTab(tab.id as any)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      searchTab === tab.id
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Results Container */}
            <div className="max-h-[60vh] overflow-y-auto p-6 space-y-6 bg-slate-50/40">
              {/* Artists Section */}
              {(searchTab === 'all' || searchTab === 'artists') && globalSearchResults.artists.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-cyan-600" />
                      <span>Artists & Creator Profiles ({globalSearchResults.artists.length})</span>
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {globalSearchResults.artists.map((artist: any) => (
                      <div
                        key={artist.id}
                        onClick={() => {
                          navigateToProfile(artist.id);
                          setIsSearchLightboxOpen(false);
                          showToast(`Opened profile for ${artist.artistName || artist.name}`);
                        }}
                        className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 hover:border-cyan-500 hover:shadow-md transition-all cursor-pointer group"
                      >
                        <img
                          src={artist.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                          alt={artist.artistName || artist.name}
                          className="h-12 w-12 rounded-xl object-cover shrink-0 shadow-xs"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold text-slate-900 truncate group-hover:text-cyan-700 transition-colors">
                            {artist.artistName || artist.name}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {artist.aoId ? `AO ID: ${artist.aoId}` : `ID: ${artist.id}`} • {artist.primaryCategory}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate mt-0.5">
                            {artist.cityVillage || artist.country}
                          </div>
                        </div>
                        <ExternalLink className="h-4 w-4 text-slate-300 group-hover:text-cyan-600 transition-colors shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Art Disciplines Section */}
              {(searchTab === 'all' || searchTab === 'disciplines') && globalSearchResults.disciplines.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Palette className="h-3.5 w-3.5 text-indigo-600" />
                      <span>Art Disciplines ({globalSearchResults.disciplines.length})</span>
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {globalSearchResults.disciplines.map((disc: any) => (
                      <div
                        key={disc.name}
                        onClick={() => {
                          setCurrentView('discover');
                          setIsSearchLightboxOpen(false);
                          showToast(`Exploring discipline: ${disc.name}`);
                        }}
                        className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 hover:border-indigo-500 hover:shadow-md transition-all cursor-pointer group"
                      >
                        <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 font-bold text-sm">
                          {disc.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                            {disc.name}
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                            {disc.subtitle}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Artopedia Content Section */}
              {(searchTab === 'all' || searchTab === 'artopedia') && globalSearchResults.artopedia.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Artopedia Encyclopedia ({globalSearchResults.artopedia.length})</span>
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {globalSearchResults.artopedia.map((item: any) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          setCurrentView('art-encyclopedia');
                          setIsSearchLightboxOpen(false);
                          showToast(`Opened Artopedia: ${item.title}`);
                        }}
                        className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 hover:border-emerald-500 hover:shadow-md transition-all cursor-pointer group"
                      >
                        <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                          <BookOpen className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                            {item.title}
                          </div>
                          <div className="text-xs font-semibold text-emerald-600 mt-0.5">
                            {item.category}
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AO Mart Content Section */}
              {(searchTab === 'all' || searchTab === 'mart') && globalSearchResults.mart.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <ShoppingBag className="h-3.5 w-3.5 text-amber-600" />
                      <span>AO Mart Artworks & Products ({globalSearchResults.mart.length})</span>
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {globalSearchResults.mart.map((art: any) => (
                      <div
                        key={art.id}
                        onClick={() => {
                          setCurrentView('mart');
                          setIsSearchLightboxOpen(false);
                          showToast(`Opened AO Mart: ${art.title}`);
                        }}
                        className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 hover:border-amber-500 hover:shadow-md transition-all cursor-pointer group"
                      >
                        <img
                          src={art.images?.[0] || 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=200&q=80'}
                          alt={art.title}
                          className="h-12 w-12 rounded-xl object-cover shrink-0 shadow-xs"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold text-slate-900 truncate group-hover:text-amber-700 transition-colors">
                            {art.title}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {art.category} • ₹{art.price.toLocaleString('en-IN')}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate mt-0.5">
                            By {art.sellerName}
                          </div>
                        </div>
                        <ExternalLink className="h-4 w-4 text-slate-300 group-hover:text-amber-600 transition-colors shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Empty State */}
              {globalSearchResults.artists.length === 0 &&
               globalSearchResults.disciplines.length === 0 &&
               globalSearchResults.artopedia.length === 0 &&
               globalSearchResults.mart.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-sm font-medium text-slate-500">No results found for "{globalQuery}". Try searching for an artist AO ID, discipline, or artwork.</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-slate-100 bg-slate-50 px-6 py-3 flex items-center justify-between text-xs text-slate-500">
              <span>Press ESC or click X to close</span>
              <span className="font-semibold text-cyan-600">Artist Ocean Global Index</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
