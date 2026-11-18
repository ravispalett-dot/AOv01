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
    <div className="min-h-screen bg-white text-slate-900 transition-colors">
      {/* ===================================================================== */}
      {/* 1. HERO SECTION                                                       */}
      {/* ===================================================================== */}
      <section className="relative overflow-hidden pt-8 pb-14 sm:pt-12 sm:pb-20 border-b border-slate-200/90 bg-gradient-to-b from-sky-50/40 via-white to-white">
        {/* Ocean Waves Backdrop Container */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-20">
          <OceanWavesCanvas forceLightMode={true} />
        </div>

        {/* Ambient glow */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[700px] h-[360px] rounded-full blur-[140px] pointer-events-none bg-sky-300/25" />

        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 max-w-7xl mx-auto">
          {/* Institutional Trust Kicker */}
          <div className="flex justify-center mb-4">
            <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold backdrop-blur-md shadow-xs border border-sky-300/80 bg-white/95 text-sky-900">
              <School className="h-3.5 w-3.5 text-sky-600" />
              <span>ArtistOcean Art Schools · For Creative Education</span>
            </div>
          </div>

          {/* Main Hero Header */}
          <div className="text-center max-w-4xl mx-auto space-y-4">
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl text-slate-900 tracking-tight leading-[1.12] text-balance">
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
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-6 py-3.5 text-xs sm:text-sm font-bold text-white transition-all shadow-md shadow-sky-600/20 active:scale-95 cursor-pointer"
              >
                <UserCheck className="h-4 w-4" />
                <span>Register Your Institution</span>
              </button>

              <button
                type="button"
                onClick={handleSignIn}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-6 py-3.5 text-xs sm:text-sm font-semibold text-slate-800 shadow-xs transition-all active:scale-95 cursor-pointer"
              >
                <LogIn className="h-4 w-4 text-slate-600" />
                <span>Institution Sign In</span>
              </button>
            </div>
          </div>

          {/* Wide Hero Image Featuring Students in Creative Settings */}
          <div className="mt-10 sm:mt-12 max-w-6xl mx-auto">
            <div className="relative rounded-3xl overflow-hidden border border-slate-200/90 shadow-xl bg-slate-900 group">
              {heroImageLoaded ? (
                <img
                  src="https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1800&q=80"
                  alt="Students and artists engaged in creative painting and studio practice"
                  className="w-full h-64 sm:h-80 md:h-96 lg:h-[420px] object-cover object-center transition-transform duration-700 group-hover:scale-102"
                  onError={() => setHeroImageLoaded(false)}
                />
              ) : (
                /* Fallback stylized CSS container with art motifs */
                <div className="w-full h-64 sm:h-80 md:h-96 lg:h-[420px] bg-gradient-to-tr from-sky-900 via-slate-900 to-indigo-950 flex items-center justify-center p-6 text-white text-center">
                  <div className="space-y-3 max-w-md">
                    <Palette className="h-12 w-12 mx-auto text-sky-400" />
                    <h3 className="text-xl font-bold font-display">Creative Atelier & Student Workshop</h3>
                    <p className="text-xs text-slate-300">
                      Nurturing artistic excellence across schools, colleges, and performing arts academies.
                    </p>
                  </div>
                </div>
              )}

              {/* Measured contrast scrim for legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />

              {/* Image Floating Captions & Highlights */}
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-white">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
                      Studio Practice & Cultural Cohorts
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg md:text-xl text-white">
                    Fine Art Ateliers · Dance Guilds · Music Ensembles · Drama Laboratories
                  </h3>
                </div>

                <div className="hidden sm:flex items-center gap-3 shrink-0">
                  <span className="px-3 py-1.5 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 text-xs font-medium text-white shadow-xs">
                    Pan-India Academic Network
                  </span>
                </div>
              </div>
            </div>

            {/* 4-Item Quick Trust Strip Below Hero */}
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
                <span className="font-mono font-bold text-lg text-slate-900 block">6+</span>
                <span className="text-xs text-slate-500 font-medium">Institution Categories</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
                <span className="font-mono font-bold text-lg text-slate-900 block">14</span>
                <span className="text-xs text-slate-500 font-medium">Creative Disciplines</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
                <span className="font-mono font-bold text-lg text-slate-900 block">District & State</span>
                <span className="text-xs text-slate-500 font-medium">Hyperlocal Cultural Circles</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
                <span className="font-mono font-bold text-lg text-slate-900 block">Art Explorers</span>
                <span className="text-xs text-slate-500 font-medium">Dedicated Student Profiles</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. BENEFITS SECTION                                                   */}
      {/* ===================================================================== */}
      <section className="py-14 sm:py-20 bg-slate-50/60 border-b border-slate-200/90">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-2 mb-10 sm:mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-700 block">
              Platform Features & Infrastructure
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-slate-900 tracking-tight">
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
                <div
                  key={b.title}
                  className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div className="space-y-4">
                    {/* Header: Icon + Title */}
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-2xl shrink-0 ${b.iconBg} shadow-xs`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                          {b.subtitle}
                        </span>
                        <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900">
                          {b.title}
                        </h3>
                      </div>
                    </div>

                    {/* Official prompt description */}
                    <p className="text-sm text-slate-700 leading-relaxed font-medium">
                      “{b.description}”
                    </p>

                    {/* Feature bullets */}
                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      {b.points.map((pt, i) => (
                        <div key={i} className="flex items-center gap-2.5 text-xs text-slate-600">
                          <CheckCircle2 className="h-3.5 w-3.5 text-sky-600 shrink-0" />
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
      <section className="py-14 sm:py-20 bg-white border-b border-slate-200/90">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 max-w-7xl mx-auto">
          {/* Heading */}
          <div className="text-center max-w-3xl mx-auto space-y-2.5 mb-10 sm:mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-700 block">
              Institutional Eligibility
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-slate-900 tracking-tight">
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
                  className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-2xs hover:shadow-sm hover:border-sky-300 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="p-2.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-100">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500 font-mono">
                        {cat.tag}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">
                        {cat.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>

                    {/* Discipline chips */}
                    <div className="pt-2 flex flex-wrap gap-1">
                      {cat.disciplines.map((d) => (
                        <span
                          key={d}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 mt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={handleRegisterInstitution}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:text-sky-800 transition-colors cursor-pointer group"
                    >
                      <span>Register as {cat.title.split(' ')[0]}</span>
                      <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                    </button>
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
      <section className="py-12 sm:py-16 bg-slate-50/70 border-b border-slate-200/90">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-8 sm:mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-700 block">
              Simple 3-Step Onboarding
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight">
              How Your Institution Gets Started
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5">
              <span className="font-mono font-black text-2xl text-sky-600 block">01</span>
              <h3 className="font-display font-bold text-base text-slate-900">
                Register Institutional Profile
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Choose “Art School” or “Institution” in the onboarding flow, verify contact credentials, and establish your school profile.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5">
              <span className="font-mono font-black text-2xl text-cyan-600 block">02</span>
              <h3 className="font-display font-bold text-base text-slate-900">
                Onboard Student Art Explorers
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Provide your students with accredited Art Explorer accounts linked to your institution's regional cultural circles.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5">
              <span className="font-mono font-black text-2xl text-indigo-600 block">03</span>
              <h3 className="font-display font-bold text-base text-slate-900">
                Showcase & Connect
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Exhibit student artworks, acoustic recordings, and stage performances on the public AO Wall and regional guilds.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 5. FINAL CALL-TO-ACTION SECTION                                       */}
      {/* ===================================================================== */}
      <section className="py-14 sm:py-20 bg-slate-900 text-white relative overflow-hidden">
        {/* Ambient background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] rounded-full blur-[140px] pointer-events-none bg-sky-500/20" />

        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-sky-500/10 border border-sky-400/30 text-sky-300 text-xs font-semibold">
            <School className="h-3.5 w-3.5" />
            <span>Creative Community for Institutions</span>
          </div>

          <h2 className="font-display font-extrabold text-2xl sm:text-4xl md:text-5xl text-white tracking-tight leading-tight text-balance">
            Bring Your Creative Community Together on ArtistOcean.
          </h2>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed text-balance">
            Empower your students with official digital creative identities, connect your programs with regional guilds, and celebrate artistic talent in one unified platform.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRegisterInstitution}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 px-7 py-3.5 text-xs sm:text-sm font-bold text-slate-950 transition-all shadow-lg shadow-sky-500/25 active:scale-95 cursor-pointer"
            >
              <UserCheck className="h-4 w-4" />
              <span>Register Your Institution</span>
            </button>

            <button
              type="button"
              onClick={handleSignIn}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-800 px-6 py-3.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <LogIn className="h-4 w-4 text-slate-400" />
              <span>Institution Sign In</span>
            </button>
          </div>

          <div className="pt-6 border-t border-slate-800 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>Free Institutional Registration</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>Accredited Art Explorer Student Passports</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>0% Commission on Student Showcases</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
