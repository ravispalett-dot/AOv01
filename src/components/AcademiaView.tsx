import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { OceanWavesCanvas } from './OceanWavesCanvas';
import {
  School,
  Building2,
  GraduationCap,
  Users,
  Palette,
  Sparkles,
  Award,
  ArrowRight,
  CheckCircle2,
  Music,
  BookOpen,
  Camera,
  Film,
  Drama,
  Compass,
  ShieldCheck,
  Globe2,
  LogIn,
  UserCheck,
  ChevronRight,
} from 'lucide-react';

export const AcademiaView: React.FC = () => {
  const { setActiveModal } = useApp();
  const [heroImageLoaded, setHeroImageLoaded] = useState(true);

  // Trigger institutional onboarding with 'Art School' preset
  const handleRegisterInstitution = () => {
    window.dispatchEvent(
      new CustomEvent('artistocean:open-institutional-onboarding', {
        detail: { profileType: 'Art School', userType: 'Professional Artist' },
      })
    );
    setActiveModal('onboarding');
  };

  const handleSignIn = () => {
    setActiveModal('login');
  };

  // Institutional Categories for 'Who Can Join Art Schools'
  const INSTITUTION_CATEGORIES = [
    {
      title: 'Schools',
      icon: School,
      tag: 'K-12 Education',
      description:
        'Elementary, middle, and high schools cultivating young artistic imagination, craft workshops, student choirs, and foundational visual arts.',
      disciplines: ['Visual Art', 'Craft', 'Music', 'Theatre'],
    },
    {
      title: 'Colleges and Universities',
      icon: GraduationCap,
      tag: 'Higher Education',
      description:
        'Colleges, universities, fine arts faculties (BFA/MFA), design schools, and humanities departments fostering advanced studio research and critical practice.',
      disciplines: ['Design', 'Visual Art', 'Digital/IT', 'Writing'],
    },
    {
      title: 'Art Academies',
      icon: Palette,
      tag: 'Fine Arts Ateliers',
      description:
        'Dedicated visual arts academies, classical drawing ateliers, traditional Indian painting guilds, sculpture studios, and printmaking collectives.',
      disciplines: ['Painting', 'Sculpture', 'Folk Art', 'Drawing'],
    },
    {
      title: 'Music and Dance Schools',
      icon: Music,
      tag: 'Performing Arts',
      description:
        'Vocal academies, Carnatic & Hindustani classical schools, acoustic instrumentation centers, contemporary dance studios, and classical folk guilds.',
      disciplines: ['Music', 'Classical Dance', 'Folk Rhythm', 'Instrumental'],
    },
    {
      title: 'Theatre and Performing Arts Institutions',
      icon: Drama,
      tag: 'Stagecraft & Drama',
      description:
        'Drama schools, repertory theatre centers, physical acting studios, puppetry ensembles, and stage production training institutes.',
      disciplines: ['Theatre', 'Acting', 'Stagecraft', 'Playwriting'],
    },
    {
      title: 'Creative Training Institutes',
      icon: Sparkles,
      tag: 'Specialized Studios',
      description:
        'Ceramics workshops, artisan craft centers, photography institutes, animation hubs, and culinary arts training academies.',
      disciplines: ['Photography', 'Film', 'Craft', 'Culinary'],
    },
  ];

  // 4 Core Benefits
  const BENEFITS = [
    {
      title: 'Institution Profile',
      subtitle: 'Official Academic Presence',
      description:
        'Showcase your school, academy, courses, programs and creative facilities.',
      icon: Building2,
      accent: 'border-sky-200 bg-sky-50/50 text-sky-800',
      iconBg: 'bg-sky-600 text-white',
      points: [
        'Verified institutional credential badge',
        'Showcase campus ateliers, studios & galleries',
        'Publish diploma, certificate & degree programs',
      ],
    },
    {
      title: 'Art Explorers',
      subtitle: 'Dedicated Student Workspace',
      description:
        'Register and manage your students through a dedicated institutional workspace.',
      icon: Users,
      accent: 'border-cyan-200 bg-cyan-50/50 text-cyan-800',
      iconBg: 'bg-cyan-600 text-white',
      points: [
        'Batch enrolment for academic cohorts',
        'Student accounts designated as Art Explorers',
        'Faculty oversight & institutional affiliations',
      ],
    },
    {
      title: 'Creative Disciplines',
      subtitle: 'Multi-Discipline Alignment',
      description:
        'Connect students with their artistic interests and areas of creative development.',
      icon: Compass,
      accent: 'border-violet-200 bg-violet-50/50 text-violet-800',
      iconBg: 'bg-violet-600 text-white',
      points: [
        'Access across 14+ cultural disciplines',
        'Hyperlocal district and state cultural guild mapping',
        'Interdisciplinary collaborations & workshops',
      ],
    },
    {
      title: 'Student Portfolios',
      subtitle: 'Permanent Creative Ledger',
      description:
        'Showcase approved student artwork, performances and creative achievements.',
      icon: Award,
      accent: 'border-amber-200 bg-amber-50/50 text-amber-800',
      iconBg: 'bg-amber-600 text-white',
      points: [
        'Curated digital exhibitions & showcase galleries',
        'Official student certificates & awards ledger',
        'Digital visiting cards with verified academic pass',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-slate-900 transition-colors">
      {/* ===================================================================== */}
      {/* 1. HERO SECTION                                                       */}
      {/* ===================================================================== */}
      <section className="relative overflow-hidden pt-8 pb-14 sm:pt-12 sm:pb-20 border-b border-stone-200/90 bg-gradient-to-b from-[#FFFFFF] via-[#FDFCFA] to-[#F8F6F1]">
        {/* Ocean Waves Backdrop Container */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-15">
          <OceanWavesCanvas forceLightMode={true} />
        </div>

        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 max-w-7xl mx-auto">
          {/* Institutional Trust Kicker */}
          <div className="flex justify-center mb-4">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#0B556A]">
              <School className="h-3.5 w-3.5 text-[#0B556A]" />
              <span>ArtistOcean Art Schools</span>
              <span className="text-stone-300">|</span>
              <span className="text-[#A14B0C]">For Creative Education</span>
            </div>
          </div>

          {/* Main Hero Header */}
          <div className="text-center max-w-4xl mx-auto space-y-4">
            <h1
              className="fredericka-the-great-regular font-fredericka text-3xl sm:text-5xl lg:text-6xl text-[#0B556A] tracking-tight leading-[1.12] text-balance"
              style={{ fontFamily: '"Fredericka the Great", serif' }}
            >
              Where Institutions Nurture Creative Talent.
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-slate-600 font-normal max-w-2xl mx-auto leading-relaxed text-balance">
              Connect your institution with ArtistOcean and give your students a space to explore, create and showcase their artistic potential.
            </p>

            {/* CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRegisterInstitution}
                className="ao-btn-navy onboarding-white-text w-full sm:w-auto px-6 py-3.5 text-xs sm:text-sm cursor-pointer"
              >
                <UserCheck className="h-4 w-4 text-cyan-300" />
                <span>Register Your Institution</span>
              </button>

              <button
                type="button"
                onClick={handleSignIn}
                className="ao-btn-stone w-full sm:w-auto px-6 py-3.5 text-xs sm:text-sm cursor-pointer"
              >
                <LogIn className="h-4 w-4 text-[#0B556A]" />
                <span>Institution Sign In</span>
              </button>
            </div>
          </div>

          {/* Wide Hero Image Featuring Students in Creative Settings */}
          <div className="mt-10 sm:mt-12 max-w-6xl mx-auto">
            <div className="ao-main-card group">
              <div className="ao-card-ribbon" />
              <div className="relative bg-[#0B1E38]">
                {heroImageLoaded ? (
                  <img
                    src="https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1800&q=80"
                    alt="Students and artists engaged in creative painting and studio practice"
                    className="w-full h-64 sm:h-80 md:h-96 lg:h-[420px] object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
                    onError={() => setHeroImageLoaded(false)}
                  />
                ) : (
                  <div className="w-full h-64 sm:h-80 md:h-96 lg:h-[420px] bg-gradient-to-tr from-[#0B1E38] via-[#102A4A] to-[#0B556A] flex items-center justify-center p-6 text-white text-center onboarding-white-text">
                    <div className="space-y-3 max-w-md">
                      <Palette className="h-12 w-12 mx-auto text-cyan-300" />
                      <h3 className="text-xl font-bold font-display text-white">Creative Atelier & Student Workshop</h3>
                      <p className="text-xs text-slate-300">
                        Nurturing artistic excellence across schools, colleges, and performing arts academies.
                      </p>
                    </div>
                  </div>
                )}

                {/* Measured contrast scrim for legibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E38]/90 via-[#0B1E38]/25 to-transparent pointer-events-none" />

                {/* Image Floating Captions & Highlights */}
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-white onboarding-white-text">
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold tracking-[0.18em] text-amber-300 uppercase">
                      Studio Practice & Cultural Cohorts
                    </div>
                    <h3 className="font-display font-bold text-base sm:text-lg md:text-xl text-white">
                      Fine Art Ateliers · Dance Guilds · Music Ensembles · Drama Laboratories
                    </h3>
                  </div>

                  <div className="hidden sm:flex items-center gap-3 shrink-0">
                    <span className="px-3.5 py-1.5 rounded-xl bg-[#0B1E38]/80 backdrop-blur-md border border-white/25 text-xs font-semibold text-white">
                      Pan-India Academic Network
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Item Quick Trust Strip Below Hero */}
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
              <div className="ao-sub-panel p-4">
                <span className="font-mono tabular-nums font-bold text-lg text-[#0B1E38] block">6+</span>
                <span className="text-xs text-slate-600 font-medium">Institution Categories</span>
              </div>
              <div className="ao-sub-panel p-4">
                <span className="font-mono tabular-nums font-bold text-lg text-[#0B1E38] block">14</span>
                <span className="text-xs text-slate-600 font-medium">Creative Disciplines</span>
              </div>
              <div className="ao-sub-panel p-4">
                <span className="font-mono font-bold text-lg text-[#0B556A] block">District & State</span>
                <span className="text-xs text-slate-600 font-medium">Hyperlocal Cultural Circles</span>
              </div>
              <div className="ao-sub-panel p-4">
                <span className="font-mono font-bold text-lg text-[#A14B0C] block">Art Explorers</span>
                <span className="text-xs text-slate-600 font-medium">Dedicated Student Profiles</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. BENEFITS SECTION                                                   */}
      {/* ===================================================================== */}
      <section className="py-14 sm:py-20 bg-[#F8F6F1] border-b border-stone-200/90">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-2 mb-10 sm:mb-14">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A14B0C] block">
              Platform Features & Infrastructure
            </span>
            <h2
              className="fredericka-the-great-regular font-fredericka text-2xl sm:text-4xl text-[#0B556A] tracking-tight"
              style={{ fontFamily: '"Fredericka the Great", serif' }}
            >
              Your Institution. Your Talent. One Platform.
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Comprehensive tools designed specifically for schools, colleges, academies, and creative training institutes.
            </p>
          </div>

          {/* 4 Feature Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="ao-main-card flex flex-col justify-between">
                  <div className="ao-card-ribbon" />
                  <div className="p-6 sm:p-8 space-y-4 flex-1">
                    {/* Header: Icon + Title */}
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-2xl shrink-0 bg-[#0B1E38] text-white onboarding-white-text shadow-xs">
                        <Icon className="h-5 w-5 text-cyan-300" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A14B0C] block">
                          {b.subtitle}
                        </span>
                        <h3 className="font-display font-bold text-lg sm:text-xl text-[#0B1E38]">
                          {b.title}
                        </h3>
                      </div>
                    </div>

                    {/* Official prompt description */}
                    <p className="text-sm text-slate-700 leading-relaxed font-medium">
                      “{b.description}”
                    </p>

                    {/* Feature bullets */}
                    <div className="pt-3 border-t border-stone-200/80 space-y-2">
                      {b.points.map((pt, i) => (
                        <div key={i} className="flex items-center gap-2.5 text-xs text-slate-600">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#0B556A] shrink-0" />
                          <span>{pt}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. WHO CAN JOIN SECTION                                               */}
      {/* ===================================================================== */}
      <section className="py-14 sm:py-20 bg-gradient-to-b from-[#FDFCFA] to-[#F8F6F1] border-b border-stone-200/90">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 max-w-7xl mx-auto">
          {/* Heading */}
          <div className="text-center max-w-3xl mx-auto space-y-2.5 mb-10 sm:mb-14">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A14B0C] block">
              Institutional Eligibility
            </span>
            <h2
              className="fredericka-the-great-regular font-fredericka text-2xl sm:text-4xl text-[#0B556A] tracking-tight"
              style={{ fontFamily: '"Fredericka the Great", serif' }}
            >
              Who Can Join Art Schools?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
              ArtistOcean Art Schools welcomes educational institutions nurturing creative talent across disciplines. Whether you teach foundational arts in primary education or classical performing traditions in university ateliers, ArtistOcean provides a dedicated home for your institution.
            </p>
          </div>

          {/* 6 Category Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {INSTITUTION_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <div
                  key={cat.title}
                  className="ao-main-card-compact flex flex-col justify-between transition-all hover:-translate-y-0.5"
                >
                  <div className="ao-card-ribbon opacity-80" />
                  <div className="p-5 sm:p-6 flex flex-col justify-between flex-1">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="p-2.5 rounded-xl bg-[#FAF8F4] text-[#0B556A] border border-stone-200/90">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#A14B0C]">
                          {cat.tag}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-display font-bold text-base sm:text-lg text-[#0B1E38]">
                          {cat.title}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {cat.description}
                        </p>
                      </div>

                      {/* Discipline metadata (unboxed hairline typography) */}
                      <div className="pt-2 text-[11px] font-medium text-slate-500">
                        {cat.disciplines.join(' · ')}
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-stone-200/80">
                      <button
                        type="button"
                        onClick={handleRegisterInstitution}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B556A] hover:text-[#0B1E38] transition-colors cursor-pointer group"
                      >
                        <span>Register as {cat.title.split(' ')[0]}</span>
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4. HOW IT WORKS WORKFLOW                                              */}
      {/* ===================================================================== */}
      <section className="py-12 sm:py-16 bg-[#F8F6F1] border-b border-stone-200/90">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-8 sm:mb-12">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A14B0C] block">
              Simple 3-Step Onboarding
            </span>
            <h2
              className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B556A] tracking-tight"
              style={{ fontFamily: '"Fredericka the Great", serif' }}
            >
              How Your Institution Gets Started
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="ao-main-card-compact">
              <div className="ao-card-ribbon" />
              <div className="p-6 space-y-2.5">
                <span className="font-mono tabular-nums font-bold text-2xl text-[#0B556A] block">01</span>
                <h3 className="font-display font-bold text-base text-[#0B1E38]">
                  Register Institutional Profile
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Choose “Art School” or “Institution” in the onboarding flow, verify contact credentials, and establish your school profile.
                </p>
              </div>
            </div>

            <div className="ao-main-card-compact">
              <div className="ao-card-ribbon" />
              <div className="p-6 space-y-2.5">
                <span className="font-mono tabular-nums font-bold text-2xl text-[#0E7490] block">02</span>
                <h3 className="font-display font-bold text-base text-[#0B1E38]">
                  Onboard Student Art Explorers
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Provide your students with accredited Art Explorer accounts linked to your institution&apos;s regional cultural circles.
                </p>
              </div>
            </div>

            <div className="ao-main-card-compact">
              <div className="ao-card-ribbon" />
              <div className="p-6 space-y-2.5">
                <span className="font-mono tabular-nums font-bold text-2xl text-[#A14B0C] block">03</span>
                <h3 className="font-display font-bold text-base text-[#0B1E38]">
                  Showcase & Connect
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Exhibit student artworks, acoustic recordings, and stage performances on the public AO Wall and regional guilds.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 5. FINAL CALL-TO-ACTION SECTION                                       */}
      {/* ===================================================================== */}
      <section className="py-14 sm:py-20 bg-[#F8F6F1]">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 max-w-5xl mx-auto">
          <div className="ao-folio-dark onboarding-white-text relative overflow-hidden">
            <div className="ao-card-ribbon" />
            <div className="p-8 sm:p-14 text-center space-y-6">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
                <School className="h-3.5 w-3.5" />
                <span>Creative Community for Institutions</span>
              </div>

              <h2
                className="fredericka-the-great-regular font-fredericka text-2xl sm:text-4xl md:text-5xl text-white tracking-tight leading-tight text-balance"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Bring Your Creative Community Together on ArtistOcean.
              </h2>

              <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed text-balance">
                Empower your students with official digital creative identities, connect your programs with regional guilds, and celebrate artistic talent in one unified platform.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRegisterInstitution}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-stone-100 px-7 py-3.5 text-xs sm:text-sm font-bold text-[#0B1E38] transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  <UserCheck className="h-4 w-4 text-[#0B556A]" />
                  <span>Register Your Institution</span>
                </button>

                <button
                  type="button"
                  onClick={handleSignIn}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/15 px-6 py-3.5 text-xs sm:text-sm font-semibold text-white transition-all active:scale-95 cursor-pointer"
                >
                  <LogIn className="h-4 w-4 text-cyan-300" />
                  <span>Institution Sign In</span>
                </button>
              </div>

              <div className="pt-6 border-t border-white/15 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-300">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-300" />
                  <span>Free Institutional Registration</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-300" />
                  <span>Accredited Art Explorer Student Passports</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-300" />
                  <span>0% Commission on Student Showcases</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
