import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ArtistOceanLogo, ARTIST_OCEAN_LOGO_ICON_PATH } from './ArtistOceanLogo';
import { StandaloneHeroHeader } from './StandaloneHeroHeader';
import { FeedbackType, PlatformFeedback } from '../types';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Globe,
  Heart,
  MessageSquarePlus,
  Palette,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';

const WHY_AO_PILLARS = [
  {
    number: '01',
    title: 'Get Discovered',
    description:
      'Showcase your talent, portfolio, achievements and creative work to a wider audience.',
    icon: Compass,
  },
  {
    number: '02',
    title: 'Turn Creativity into Income',
    description:
      'Sell your artwork, handmade products, merchandise and creative services through AO Mart.',
    icon: ShoppingBag,
  },
  {
    number: '03',
    title: 'Connect with Opportunities',
    description:
      'Connect with fellow artists, organisations, brands, event organisers and potential clients.',
    icon: Briefcase,
  },
  {
    number: '04',
    title: 'Build Your Professional Identity',
    description:
      'Create your own artist profile and establish a credible digital presence.',
    icon: UserCheck,
  },
  {
    number: '05',
    title: 'Gain Recognition',
    description:
      'Highlight your achievements, certifications, experience and professional milestones.',
    icon: Award,
  },
  {
    number: '06',
    title: 'Become Part of a Creative Community',
    description:
      'Be part of an ecosystem that celebrates creativity, supports talent and encourages collaboration.',
    icon: Users,
  },
];

const ECOSYSTEM_ROWS = [
  {
    need: 'Identity and visibility',
    shortNeed: 'Identity & Visibility',
    solution: 'AO Artist Profile',
    action: 'profile' as const,
    icon: UserCheck,
    accent: '#38BDF8',
    fragmentedReality:
      'Maintaining separate portfolio websites, scattered social bios, and PDF resumes that quickly go stale and carry no verified artistic identity.',
    aoAdvantage:
      'One living, structured digital identity with your official AO ID, discipline-specific showcases, achievements, and instant shareable visiting card.',
    highlights: [
      'Dedicated showcases for Music, Visual Art, Dance, Film, Writing, Craft & more',
      'Official AO Professional Artist ID & verified digital visiting card',
      'Automatically linked to your shop, awards, circles, and job applications',
    ],
  },
  {
    need: 'Selling artwork and products',
    shortNeed: 'Sell Art & Products',
    solution: 'AO Mart',
    action: 'mart' as const,
    icon: ShoppingBag,
    accent: '#2DD4BF',
    fragmentedReality:
      'Listing artworks on generic e-commerce sites built for mass-market commodities—competing on price with zero connection to your artistic story.',
    aoAdvantage:
      'A dedicated creative marketplace integrated right beside your artist profile, letting collectors buy originals, signed editions, and crafts directly from you.',
    highlights: [
      'Purpose-built listings for 1-of-1 originals, signed limited editions & studio merch',
      'Buyers discover your full artistic journey before purchasing',
      'Built-in seller outlet management, packaging details, and order tracking',
    ],
  },
  {
    need: 'Professional recognition',
    shortNeed: 'Recognition',
    solution: 'AMAR RAMESH AWARDS',
    action: 'awards' as const,
    icon: Award,
    accent: '#FBBF24',
    fragmentedReality:
      'Relying on informal social likes or opaque external contests where honours disappear into buried feeds instead of strengthening your career record.',
    aoAdvantage:
      'Structured annual recognition celebrating registered AO Professional Artists across fine arts, performing arts, literature, cinema, and cultural leadership.',
    highlights: [
      'Open exclusively to registered AO Professional Artists with verified AO IDs',
      'Official citation credentials tied permanently to your creative profile',
      'Discipline-by-discipline seasonal calendar with transparent nomination review',
    ],
  },
  {
    need: 'Networking and collaboration',
    shortNeed: 'Networking',
    solution: 'AO Circles',
    action: 'circles' as const,
    icon: Users,
    accent: '#818CF8',
    fragmentedReality:
      'Unfocused chat groups and noisy social feeds where serious artistic collaborators, regional guilds, and ensembles struggle to find one another.',
    aoAdvantage:
      'Curated regional and discipline-focused creative circles built for genuine artistic exchange, rehearsals, exhibitions, and cross-art collaborations.',
    highlights: [
      'Regional circles connecting artists within your city, district, and state',
      'Discipline-led circles for painters, musicians, writers, dancers & filmmakers',
      'Direct collaboration threads without algorithmic distractions',
    ],
  },
  {
    need: 'Global art encyclopedia & research',
    shortNeed: 'Artopedia',
    solution: 'Artopedia',
    action: 'art-encyclopedia' as const,
    icon: BookOpen,
    accent: '#10B981',
    fragmentedReality:
      'Scattered, incomplete, or Eurocentric historical art documentation that ignores living cultural traditions, indigenous crafts, and non-Western fine arts.',
    aoAdvantage:
      'A comprehensive global encyclopedia of arts capturing paintings, crafts, theatre, music, and living cultural traditions across countries worldwide.',
    highlights: [
      'Comprehensive global records of paintings, crafts, theatre, music, and cultural traditions',
      'Contribute, verify, and cite historical and contemporary art archives',
      'Seamlessly integrated with ArtistOcean creator profiles and discover directories',
    ],
  },
  {
    need: 'Discovering talent',
    shortNeed: 'Discover Talent',
    solution: 'AO Explore Artists',
    action: 'discover' as const,
    icon: Compass,
    accent: '#60A5FA',
    fragmentedReality:
      'Buyers, curators, and organisations wading through endless hashtags and unverified handles just to locate credible artists in a specific city or craft.',
    aoAdvantage:
      'A searchable, discipline-indexed creative directory that surfaces authentic artists by art form, location, verification status, and body of work.',
    highlights: [
      'Filter effortlessly across 14+ creative disciplines and regional hubs',
      'Spot verified creators, ensembles, institutions, and emerging students',
      'Jump directly from discovery into portfolios, chat, or AO Mart storefronts',
    ],
  },
  {
    need: 'Business and career opportunities',
    shortNeed: 'Career & Jobs',
    solution: 'AO Job Opportunities',
    action: 'opportunities' as const,
    icon: Briefcase,
    accent: '#34D399',
    fragmentedReality:
      'Scouring generic corporate job boards that rarely understand creative commissions, stage bookings, residencies, or art teaching roles.',
    aoAdvantage:
      'A focused opportunity hub connecting verified creators with commissions, studio roles, festival bookings, brand projects, and institutional partnerships.',
    highlights: [
      'Built specifically for creative commissions, events, teaching & studio roles',
      'Apply with your live AO Artist Profile instead of rebuilding portfolios',
      'Organisations and patrons reach vetted talent in one place',
    ],
  },
  {
    need: 'Socialise to World',
    shortNeed: 'Socialise to World',
    solution: 'AO Walls',
    action: 'home' as const,
    icon: Globe,
    accent: '#F472B6',
    fragmentedReality:
      'Posting work-in-progress updates on general entertainment networks where thoughtful art gets drowned out by viral trends and short-lived noise.',
    aoAdvantage:
      'A dedicated creative community wall where artists share studio stories, events, releases, and milestones with people who genuinely value art.',
    highlights: [
      'Share studio updates, upcoming events, new releases, and creative stories',
      'Engage with fellow artists, art students, collectors, and cultural patrons',
      'Every post drives real audience traffic back to your profile and artworks',
    ],
  },
];

type EcosystemRow = (typeof ECOSYSTEM_ROWS)[number];
type EcosystemAction = EcosystemRow['action'];

const EcosystemNodeCard: React.FC<{
  row: EcosystemRow;
  index: number;
  active: boolean;
  onHover: (idx: number | null) => void;
  onSelect: (action: EcosystemAction) => void;
}> = ({ row, index, active, onHover, onSelect }) => {
  const Icon = row.icon;
  return (
    <button
      type="button"
      onClick={() => onSelect(row.action)}
      onMouseEnter={() => onHover(index)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(index)}
      onBlur={() => onHover(null)}
      className={`group w-full rounded-2xl border bg-white p-4 text-left transition-all duration-150 cursor-pointer flex items-center gap-3.5 shadow-2xs ${
        active
          ? 'border-[#0A2566] shadow-md -translate-y-0.5'
          : 'border-slate-200/90 hover:border-[#0A2566]/60'
      }`}
    >
      <span
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl shrink-0 border"
        style={{
          backgroundColor: `${row.accent}18`,
          borderColor: `${row.accent}45`,
          color: '#0A2566',
        }}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold text-slate-950 leading-snug">
            {row.solution}
          </span>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-[#0A2566] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
        </div>
        <p className="mt-0.5 text-xs text-slate-600 leading-snug">
          {row.need}
        </p>
      </div>
    </button>
  );
};

const ArtistOceanEcosystemInfographic: React.FC<{
  onSelectPillar: (action: EcosystemAction) => void;
}> = ({ onSelectPillar }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const topPillar = ECOSYSTEM_ROWS[0]; // AO Artist Profile
  const leftPillars = [ECOSYSTEM_ROWS[1], ECOSYSTEM_ROWS[2], ECOSYSTEM_ROWS[3], ECOSYSTEM_ROWS[4]]; // AO Mart, AMAR RAMESH AWARDS, AO Circles, Artopedia
  const rightPillars = [ECOSYSTEM_ROWS[5], ECOSYSTEM_ROWS[6], ECOSYSTEM_ROWS[7]]; // AO Explore Artists, AO Job Opportunities, AO Walls

  const strokeColor = (idx: number) => (hoveredIdx === idx ? '#0066FF' : '#94A3B8');
  const strokeWidth = (idx: number) => (hoveredIdx === idx ? 2.6 : 1.6);
  const strokeOpacity = (idx: number) => (hoveredIdx === idx ? 1 : 0.65);

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-gradient-to-b from-[#F4F8FE] via-[#F8FAFC] to-[#F4F8FE] p-6 sm:p-8 lg:p-10 shadow-xs">
      {/* Infographic Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-7 border-b border-slate-200/80">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0A2566]">
            <Sparkles className="h-4 w-4 text-[#0077CC]" />
            <span>One Unified Ecosystem</span>
          </div>
          <h2 className="fredericka-the-great-regular font-fredericka mt-2 text-2xl sm:text-3xl text-slate-950 tracking-wide leading-tight">
            The Artist Ocean Creative Ecosystem
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            One ecosystem. Endless possibilities. Seven connected pillars built around every artist&apos;s journey — click any pillar to explore.
          </p>
        </div>
        <span className="font-mono text-xs font-bold text-[#0A2566] tabular-nums shrink-0">
          {ECOSYSTEM_ROWS.length} Connected Pillars
        </span>
      </div>

      {/* Desktop Spacious Symmetric Hub-and-Spoke Diagram (lg+) */}
      <div className="hidden lg:block pt-9 pb-2">
        {/* Top Crown Pillar: AO Artist Profile */}
        <div className="max-w-[360px] mx-auto">
          <EcosystemNodeCard
            row={topPillar}
            index={0}
            active={hoveredIdx === 0}
            onHover={setHoveredIdx}
            onSelect={onSelectPillar}
          />
        </div>

        {/* Vertical Connector Stem from Top Crown Pillar down to Artist Ocean Hub */}
        <div className="flex justify-center">
          <svg
            width="24"
            height="44"
            viewBox="0 0 24 44"
            fill="none"
            className="block"
            aria-hidden="true"
          >
            <line
              x1="12"
              y1="0"
              x2="12"
              y2="44"
              stroke={strokeColor(0)}
              strokeWidth={strokeWidth(0)}
              strokeOpacity={strokeOpacity(0)}
            />
            <circle
              cx="12"
              cy="6"
              r="3.5"
              fill={hoveredIdx === 0 ? '#0066FF' : '#0A2566'}
            />
            <circle
              cx="12"
              cy="38"
              r="3.5"
              fill={hoveredIdx === 0 ? '#0066FF' : '#0A2566'}
            />
          </svg>
        </div>

        {/* Main 3-Column Symmetric Spokes: Left 3 Pillars | Center Artist Ocean Hub | Right 3 Pillars */}
        <div className="grid grid-cols-12 items-center gap-0">
          {/* Left 3 Pillars */}
          <div className="col-span-4 space-y-5 relative z-10">
            {leftPillars.map((row, i) => {
              const globalIdx = i + 1;
              return (
                <EcosystemNodeCard
                  key={row.solution}
                  row={row}
                  index={globalIdx}
                  active={hoveredIdx === globalIdx}
                  onHover={setHoveredIdx}
                  onSelect={onSelectPillar}
                />
              );
            })}
          </div>

          {/* Center Artist Ocean Hub + Precision Bezier Spokes */}
          <div className="col-span-4 relative flex items-center justify-center min-h-[296px]">
            <svg
              viewBox="0 0 360 296"
              fill="none"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full pointer-events-none"
              aria-hidden="true"
            >
              {/* Soft Orbit Halo */}
              <circle
                cx="180"
                cy="148"
                r="116"
                fill="none"
                stroke="#0A2566"
                strokeOpacity="0.1"
                strokeWidth="1.25"
                strokeDasharray="4 6"
              />

              {/* Left 4 Curved Connectors */}
              <path
                d="M180 148 C 110 148, 80 30, 0 30"
                stroke={strokeColor(1)}
                strokeWidth={strokeWidth(1)}
                strokeOpacity={strokeOpacity(1)}
              />
              <circle cx="4" cy="30" r="3.5" fill={hoveredIdx === 1 ? '#0066FF' : '#0A2566'} />

              <path
                d="M180 148 C 110 148, 80 102, 0 102"
                stroke={strokeColor(2)}
                strokeWidth={strokeWidth(2)}
                strokeOpacity={strokeOpacity(2)}
              />
              <circle cx="4" cy="102" r="3.5" fill={hoveredIdx === 2 ? '#0066FF' : '#0A2566'} />

              <path
                d="M180 148 C 110 148, 80 194, 0 194"
                stroke={strokeColor(3)}
                strokeWidth={strokeWidth(3)}
                strokeOpacity={strokeOpacity(3)}
              />
              <circle cx="4" cy="194" r="3.5" fill={hoveredIdx === 3 ? '#0066FF' : '#0A2566'} />

              <path
                d="M180 148 C 110 148, 80 266, 0 266"
                stroke={strokeColor(4)}
                strokeWidth={strokeWidth(4)}
                strokeOpacity={strokeOpacity(4)}
              />
              <circle cx="4" cy="266" r="3.5" fill={hoveredIdx === 4 ? '#0066FF' : '#0A2566'} />

              {/* Right 3 Curved Connectors */}
              <path
                d="M180 148 C 250 148, 280 52, 360 52"
                stroke={strokeColor(5)}
                strokeWidth={strokeWidth(5)}
                strokeOpacity={strokeOpacity(5)}
              />
              <circle cx="356" cy="52" r="3.5" fill={hoveredIdx === 5 ? '#0066FF' : '#0A2566'} />

              <path
                d="M180 148 L 360 148"
                stroke={strokeColor(6)}
                strokeWidth={strokeWidth(6)}
                strokeOpacity={strokeOpacity(6)}
              />
              <circle cx="356" cy="148" r="3.5" fill={hoveredIdx === 6 ? '#0066FF' : '#0A2566'} />

              <path
                d="M180 148 C 250 148, 280 244, 360 244"
                stroke={strokeColor(7)}
                strokeWidth={strokeWidth(7)}
                strokeOpacity={strokeOpacity(7)}
              />
              <circle cx="356" cy="244" r="3.5" fill={hoveredIdx === 7 ? '#0066FF' : '#0A2566'} />
            </svg>

            {/* Elevated Central Hub: Artist Ocean */}
            <div className="relative z-10 flex h-44 w-44 flex-col items-center justify-center rounded-full border-4 border-white bg-gradient-to-b from-[#0D3285] via-[#0A2566] to-[#06153A] text-center shadow-[0_16px_42px_rgba(10,37,102,0.28)] px-4">
              <img
                src={ARTIST_OCEAN_LOGO_ICON_PATH}
                alt="Artist Ocean Hub"
                className="h-12 w-14 object-contain drop-shadow-xs"
              />
              <span className="mt-2 text-sm font-extrabold uppercase tracking-[0.14em] text-[#FFFFFF] onboarding-white-text leading-tight">
                Artist Ocean
              </span>
              <span className="mt-0.5 text-xs font-medium text-[#BFDBFE] leading-tight">
                All-in-One Ecosystem
              </span>
            </div>
          </div>

          {/* Right 3 Pillars */}
          <div className="col-span-4 space-y-5 relative z-10">
            {rightPillars.map((row, i) => {
              const globalIdx = i + 4;
              return (
                <EcosystemNodeCard
                  key={row.solution}
                  row={row}
                  index={globalIdx}
                  active={hoveredIdx === globalIdx}
                  onHover={setHoveredIdx}
                  onSelect={onSelectPillar}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Tablet & Mobile Hub-and-Branch Infographic (< lg) */}
      <div className="lg:hidden mt-7 space-y-5">
        <div className="flex flex-col items-center">
          <div className="inline-flex items-center gap-3 rounded-2xl border-2 border-white bg-gradient-to-r from-[#0D3285] via-[#0A2566] to-[#06153A] px-5 py-3.5 shadow-lg">
            <img
              src={ARTIST_OCEAN_LOGO_ICON_PATH}
              alt="Artist Ocean"
              className="h-9 w-10 object-contain"
            />
            <div className="text-left">
              <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-[#FFFFFF] onboarding-white-text">
                Artist Ocean
              </p>
              <p className="text-xs text-[#BFDBFE]">All-in-One Creative Ecosystem</p>
            </div>
          </div>
          <div className="h-5 w-0.5 bg-slate-300" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {ECOSYSTEM_ROWS.map((row, idx) => (
            <EcosystemNodeCard
              key={row.solution}
              row={row}
              index={idx}
              active={hoveredIdx === idx}
              onHover={setHoveredIdx}
              onSelect={onSelectPillar}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const VISION_AUDIENCES = [
  {
    role: 'For Artists',
    mantra: 'Create. Showcase. Connect. Earn. Grow.',
    detail:
      'Build a verified creative portfolio, exhibit and sell directly on AO Mart, and connect with career-shaping opportunities.',
    icon: Palette,
  },
  {
    role: 'For Buyers',
    mantra: 'Discover. Appreciate. Purchase. Support artists.',
    detail:
      'Collect authentic original works, studio editions, and handcrafted creations directly from independent makers.',
    icon: ShoppingBag,
  },
  {
    role: 'For Organisations',
    mantra: 'Discover talent. Build teams. Collaborate.',
    detail:
      'Find verified artists, ensembles, creative specialists, and art educators ready for commissions and projects.',
    icon: Building2,
  },
  {
    role: 'For Art Lovers',
    mantra: 'Explore creativity. Discover original work. Support creators.',
    detail:
      'Follow living creative practices across disciplines, celebrate cultural milestones, and champion independent talent.',
    icon: Heart,
  },
];

const FEEDBACK_TYPES: FeedbackType[] = [
  'Suggestion',
  'Feedback',
  'Feature Request',
  'Improvement',
  'Bug / Issue',
];

const FEEDBACK_ROLES = [
  'Professional Artist',
  'Art Student',
  'Art Explorer',
  'Buyer / Collector',
  'Organisation / Brand',
  'Art Lover / Visitor',
];

const FEEDBACK_AREAS = [
  'Overall Ecosystem',
  ...ECOSYSTEM_ROWS.map((r) => r.solution),
];

export const WhyArtistOceanPage: React.FC = () => {
  const {
    setCurrentView,
    goBack,
    currentUser,
    activeProfile,
    isAdmin,
    setActiveModal,
    submitPlatformFeedback,
  } = useApp();

  // Interactive "What makes AO different?" active pillar index
  const [activeDiffIdx, setActiveDiffIdx] = useState<number>(0);

  // Suggestions & Feedback Form State
  const [fbName, setFbName] = useState<string>(
    activeProfile?.name || currentUser?.name || ''
  );
  const [fbEmail, setFbEmail] = useState<string>(
    activeProfile?.email || currentUser?.email || ''
  );
  const [fbRole, setFbRole] = useState<string>(
    activeProfile?.userType || 'Professional Artist'
  );
  const [fbType, setFbType] = useState<FeedbackType>('Suggestion');
  const [fbArea, setFbArea] = useState<string>('Overall Ecosystem');
  const [fbRating, setFbRating] = useState<number | undefined>(undefined);
  const [fbSubject, setFbSubject] = useState<string>('');
  const [fbMessage, setFbMessage] = useState<string>('');
  const [fbError, setFbError] = useState<string>('');
  const [submittedRecord, setSubmittedRecord] = useState<PlatformFeedback | null>(null);

  useEffect(() => {
    if (activeProfile || currentUser) {
      setFbName((prev) => prev || activeProfile?.name || currentUser?.name || '');
      setFbEmail((prev) => prev || activeProfile?.email || currentUser?.email || '');
      if (activeProfile?.userType) {
        setFbRole(activeProfile.userType);
      }
    }
  }, [activeProfile, currentUser]);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem('ao_scroll_to_contact_form') === '1') {
        window.sessionStorage.removeItem('ao_scroll_to_contact_form');
        const timer = window.setTimeout(() => {
          const el = document.getElementById('ao-suggestions-feedback');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 120);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleRowAction = (action: (typeof ECOSYSTEM_ROWS)[number]['action']) => {
    if (action === 'profile') {
      if (currentUser) {
        setCurrentView('profile');
      } else {
        setActiveModal('onboarding');
      }
      return;
    }
    setCurrentView(action);
  };

  const selectedDiff = ECOSYSTEM_ROWS[activeDiffIdx] || ECOSYSTEM_ROWS[0];
  const SelectedDiffIcon = selectedDiff.icon;

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFbError('');

    const trimmedName = fbName.trim();
    const trimmedEmail = fbEmail.trim();
    const trimmedSubject = fbSubject.trim();
    const trimmedMessage = fbMessage.trim();

    if (!trimmedName) {
      setFbError('Please enter your name.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFbError('Please enter a valid email address.');
      return;
    }
    if (!trimmedSubject) {
      setFbError('Please enter a brief subject for your suggestion or feedback.');
      return;
    }
    if (trimmedMessage.length < 10) {
      setFbError('Please share at least 10 characters so our team can understand your suggestion clearly.');
      return;
    }

    const created = submitPlatformFeedback({
      name: trimmedName,
      email: trimmedEmail,
      role: fbRole,
      type: fbType,
      area: fbArea,
      rating: fbRating,
      subject: trimmedSubject,
      message: trimmedMessage,
      sourcePage: 'Why Artist Ocean?',
    });

    if (created) {
      setSubmittedRecord(created);
      setFbSubject('');
      setFbMessage('');
      setFbRating(undefined);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900">
      {/* ================================================================= */}
      {/* 1. ALL-IN-ONE CREATIVE ECOSYSTEM HERO                             */}
      {/* ================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071A48] via-[#0A2566] to-[#051130]">
        {/* Subtle Editorial Horizon Lines */}
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full opacity-20"
          aria-hidden="true"
        >
          <path
            d="M0 160 Q360 80 720 140 T1440 110 L1440 240 L0 240 Z"
            fill="#00A3FF"
          />
          <path
            d="M0 190 Q420 130 840 180 T1440 155"
            stroke="#7DD3FC"
            strokeWidth="1.5"
            fill="none"
          />
        </svg>

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-5 sm:pt-6 pb-16 sm:pb-24">
          {/* Integrated Hero Header: Logo, Back to Home, Login / Sign Up */}
          <StandaloneHeroHeader theme="ocean" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#93C5FD]">
                All-in-One Creative Ecosystem
              </p>

              <h1 className="fredericka-the-great-regular hero-banner-title font-fredericka text-3xl sm:text-5xl lg:text-[54px] tracking-wide text-[#FFFFFF] onboarding-white-text leading-[1.1]">
                Why Choose AO (Artist Ocean)?
              </h1>

              <p className="text-lg sm:text-xl text-[#EFF6FF] font-normal leading-relaxed max-w-2xl">
                AO is more than a platform. It&apos;s an ecosystem built to help artists grow, showcase their talent, connect with opportunities, and earn from their creativity.
              </p>

              <p className="text-sm sm:text-base text-[#CBDFF9] leading-relaxed max-w-2xl">
                In a world where artists struggle to get visibility, recognition, and the right opportunities, Artist Ocean brings everything together in one place.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => (currentUser ? setCurrentView('profile') : setActiveModal('onboarding'))}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] hover:bg-[#EFF6FF] px-6 py-3.5 text-sm font-extrabold text-[#0A2566] shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <span>{currentUser ? 'Go to My Artist Profile' : 'Join Artist Ocean'}</span>
                  <ArrowRight className="h-4 w-4 text-[#0A2566]" />
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentView('discover')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#FFFFFF]/30 bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/18 px-6 py-3.5 text-sm font-semibold text-[#FAF9F6] onboarding-white-text transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Explore Artists</span>
                  <ArrowUpRight className="h-4 w-4 text-[#FAF9F6]" />
                </button>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-[#BFDBFE]">
                {ECOSYSTEM_ROWS.map((row, idx) => (
                  <React.Fragment key={row.solution}>
                    {idx > 0 && <span aria-hidden="true">·</span>}
                    <span className={idx === 0 ? 'font-semibold text-[#FFFFFF]' : ''}>
                      {row.solution}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Right: Big Artist Ocean Peacock Emblem Showcase */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[330px] sm:max-w-[380px]">
                {/* Ambient Ocean Halo */}
                <div
                  className="pointer-events-none absolute -inset-4 rounded-[44px] bg-gradient-to-tr from-[#00A3FF]/30 via-[#38BDF8]/15 to-[#2DD4BF]/25 blur-2xl"
                  aria-hidden="true"
                />
                <div className="relative aspect-square w-full rounded-[36px] bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_28px_72px_rgba(2,12,42,0.55)] ring-4 ring-[#FFFFFF]/20 flex items-center justify-center">
                  <img
                    src="/assets/aistudio/Artist_Ocean_Peacock_Emblem_1__3cd68367.png"
                    alt="Artist Ocean Official Peacock Emblem"
                    className="h-full w-full object-contain block"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. ONE UNIFIED ECOSYSTEM — FULL-WIDTH ARTIST OCEAN INFOGRAPHIC    */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
        <ArtistOceanEcosystemInfographic onSelectPillar={handleRowAction} />
      </section>

      {/* ================================================================= */}
      {/* 2. SIX CORE PILLARS — WHY SHOULD SOMEONE CHOOSE AO?               */}
      {/* ================================================================= */}
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-stone-200">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0A2566]">
                Six Pillars of Growth
              </p>
              <h2 className="fredericka-the-great-regular font-fredericka mt-2 text-2xl sm:text-3xl text-slate-950 tracking-wide leading-tight">
                Why should someone choose AO?
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Everything an independent creator needs to be seen, trusted, supported, and rewarded — united under one creative roof.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_AO_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.number}
                  className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-6 sm:p-7 flex flex-col justify-between hover:border-[#0A2566]/35 hover:bg-white transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs font-bold text-[#0A2566] tabular-nums">
                        {pillar.number}
                      </span>
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-[#0A2566]">
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-bold text-slate-950 leading-snug">
                      {pillar.title}
                    </h3>

                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. WHAT MAKES AO DIFFERENT? — ARCHITECTURAL CONTRAST & EXPLORER   */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 sm:py-20 space-y-10">
        {/* Editorial Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 border-b border-stone-200">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0A2566]">
              Fragmented Tools vs. One Connected Home
            </p>
            <h2 className="fredericka-the-great-regular font-fredericka mt-2 text-2xl sm:text-4xl text-slate-950 tracking-wide leading-tight">
              What makes AO different?
            </h2>
          </div>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
            Most platforms focus on just one slice of an artist&apos;s journey. Artist Ocean connects every stage—so your profile, artworks, recognition, community, and career feed each other automatically.
          </p>
        </div>

        {/* Asymmetric Philosophy Contrast Band (5 / 7 Split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-5 rounded-3xl border border-stone-200 bg-stone-100/80 p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                THE OLD WAY · 7 SEPARATE PLATFORMS
              </span>
              <h3 className="mt-3 text-xl font-bold text-slate-900 leading-snug">
                Scattered effort, disconnected identity
              </h3>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                Artists lose hours rebuilding bios on one site, listing products on another, hunting jobs on generic boards, and chasing visibility on noisy social feeds that rarely convert into real work.
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-stone-200/90 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
              <span>Repeated uploads</span>
              <span aria-hidden="true">·</span>
              <span>Unverified credibility</span>
              <span aria-hidden="true">·</span>
              <span>Broken buyer journey</span>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-[#071A48] via-[#0A2566] to-[#06153A] p-7 sm:p-9 flex flex-col justify-between shadow-lg">
            <div>
              <span className="font-mono text-xs font-semibold text-[#7DD3FC] tabular-nums">
                THE ARTIST OCEAN WAY · 1 UNIFIED ECOSYSTEM
              </span>
              <h3 className="mt-3 text-xl sm:text-2xl font-extrabold text-[#FFFFFF] onboarding-white-text leading-snug">
                Build once. Grow across all seven creative pillars.
              </h3>
              <p className="mt-2.5 text-sm sm:text-[15px] text-[#D8E7FF] leading-relaxed">
                Every creation you publish, award you earn, and circle you join strengthens one living AO Artist Profile—turning casual discovery directly into collectors, commissions, and lasting recognition.
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-[#FFFFFF]/15 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-[#BFDBFE]">
              <span className="text-[#FFFFFF] font-semibold">Single AO Identity</span>
              <span aria-hidden="true">·</span>
              <span>Direct Collector Commerce</span>
              <span aria-hidden="true">·</span>
              <span>Verified Credentials</span>
              <span aria-hidden="true">·</span>
              <span>Real Creative Careers</span>
            </div>
          </div>
        </div>

        {/* Interactive 7-Need Side-by-Side Explorer */}
        <div className="rounded-3xl border border-stone-200 bg-white overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Rail: Numbered Artist Needs Index */}
            <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-stone-200 bg-[#FAF9F6]/70">
              <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-slate-600">
                  Select an Artist Need
                </span>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {String(activeDiffIdx + 1).padStart(2, '0')} / {String(ECOSYSTEM_ROWS.length).padStart(2, '0')}
                </span>
              </div>

              <div className="divide-y divide-stone-200/80" role="tablist" aria-label="Artist needs comparison">
                {ECOSYSTEM_ROWS.map((row, idx) => {
                  const isActive = idx === activeDiffIdx;
                  return (
                    <button
                      key={row.solution}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveDiffIdx(idx)}
                      className={`w-full px-6 py-4 text-left transition-colors cursor-pointer flex items-center justify-between gap-4 ${
                        isActive
                          ? 'bg-[#0A2566] text-[#FFFFFF]'
                          : 'bg-transparent text-slate-800 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <span
                          className={`font-mono text-xs font-bold tabular-nums pt-0.5 shrink-0 ${
                            isActive ? 'text-[#7DD3FC]' : 'text-slate-400'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-bold leading-snug ${
                              isActive ? 'text-[#FFFFFF] onboarding-white-text' : 'text-slate-950'
                            }`}
                          >
                            {row.need}
                          </div>
                          <div
                            className={`mt-0.5 text-xs ${
                              isActive ? 'text-[#BFDBFE]' : 'text-slate-500'
                            }`}
                          >
                            {row.solution}
                          </div>
                        </div>
                      </div>
                      <ArrowRight
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          isActive
                            ? 'text-[#FFFFFF] translate-x-0.5'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Stage: Focused Comparison Spotlight */}
            <div
              className="lg:col-span-7 p-6 sm:p-9 lg:p-11 flex flex-col justify-between bg-white"
              role="tabpanel"
            >
              <div className="space-y-7">
                {/* Stage Header */}
                <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-stone-200">
                  <div className="flex items-start gap-4">
                    <span
                      className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border shrink-0"
                      style={{
                        backgroundColor: `${selectedDiff.accent}1A`,
                        borderColor: `${selectedDiff.accent}55`,
                        color: '#0A2566',
                      }}
                    >
                      <SelectedDiffIcon className="h-6 w-6" />
                    </span>
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                        <span>Need {String(activeDiffIdx + 1).padStart(2, '0')} of {String(ECOSYSTEM_ROWS.length).padStart(2, '0')}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans font-semibold text-[#0A2566]">
                          {selectedDiff.solution}
                        </span>
                      </div>
                      <h3 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight leading-tight">
                        {selectedDiff.need}
                      </h3>
                    </div>
                  </div>

                  {/* Prev / Next Stepper */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveDiffIdx((prev) =>
                          prev === 0 ? ECOSYSTEM_ROWS.length - 1 : prev - 1
                        )
                      }
                      aria-label="Previous artist need"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-[#FAF9F6] hover:bg-stone-100 text-slate-700 transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveDiffIdx((prev) =>
                          prev === ECOSYSTEM_ROWS.length - 1 ? 0 : prev + 1
                        )
                      }
                      aria-label="Next artist need"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-[#FAF9F6] hover:bg-stone-100 text-slate-700 transition-colors cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Split Contrast: Without AO vs With AO */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-5 sm:p-6">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                      On Single-Purpose Platforms
                    </p>
                    <p className="mt-3 text-sm text-slate-700 leading-relaxed">
                      {selectedDiff.fragmentedReality}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#0A2566]/20 bg-[#F4F8FE] p-5 sm:p-6">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0A2566]">
                      Inside {selectedDiff.solution}
                    </p>
                    <p className="mt-3 text-sm font-medium text-slate-900 leading-relaxed">
                      {selectedDiff.aoAdvantage}
                    </p>
                  </div>
                </div>

                {/* Concrete Deliverables */}
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                    What this unlocks for you on Artist Ocean
                  </p>
                  <ul className="divide-y divide-stone-200/70 border-y border-stone-200/70">
                    {selectedDiff.highlights.map((point, i) => (
                      <li
                        key={point}
                        className="py-3 flex items-baseline gap-3 text-sm text-slate-800"
                      >
                        <span className="font-mono text-xs font-bold text-[#0A2566] tabular-nums shrink-0">
                          0{i + 1}.
                        </span>
                        <span className="leading-relaxed">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Bar */}
              <div className="mt-8 pt-6 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-slate-500">
                  Connected automatically to all {ECOSYSTEM_ROWS.length} pillars of your Artist Ocean account.
                </p>
                <button
                  type="button"
                  onClick={() => handleRowAction(selectedDiff.action)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0A2566] hover:bg-[#0D3285] px-5 py-3 text-sm font-bold text-[#FFFFFF] onboarding-white-text transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Open {selectedDiff.solution}</span>
                  <ArrowUpRight className="h-4 w-4 text-[#FFFFFF]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. THE BIGGER VISION — FOUR STAKEHOLDER TRACKS                    */}
      {/* ================================================================= */}
      <section className="border-y border-stone-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0A2566]">
              The Bigger Vision
            </p>
            <h2 className="fredericka-the-great-regular font-fredericka mt-2 text-2xl sm:text-3xl text-slate-950 tracking-wide leading-tight">
              Built for Artists, Buyers, Organisations &amp; Art Lovers
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VISION_AUDIENCES.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.role}
                  className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A2566] text-[#FFFFFF]">
                      <Icon className="h-4 w-4 text-[#FFFFFF]" />
                    </div>
                    <h3 className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-[#0A2566]">
                      {item.role}
                    </h3>
                    <p className="mt-2 text-base font-extrabold text-slate-950 leading-snug">
                      {item.mantra}
                    </p>
                    <p className="mt-3 text-xs text-slate-600 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. SUGGESTIONS & FEEDBACK — SENT DIRECTLY TO ADMIN DASHBOARD      */}
      {/* ================================================================= */}
      <section
        id="ao-suggestions-feedback"
        className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-14 sm:pt-20 pb-4"
      >
        <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-10 lg:p-12 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Editorial Column */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0A2566]">
                  <MessageSquarePlus className="h-4 w-4 text-[#0077CC]" />
                  <span>Suggestions &amp; Feedback</span>
                </div>
                <h2 className="fredericka-the-great-regular font-fredericka mt-2.5 text-2xl sm:text-3xl text-slate-950 tracking-wide leading-tight">
                  Help us shape the future of Artist Ocean
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Have a suggestion, feature request, or candid feedback about AO? Share it directly with our platform team. Every submission is logged straight into the Artist Ocean Admin Dashboard for review.
                </p>
              </div>

              <div className="divide-y divide-stone-200/80 border-y border-stone-200/80">
                <div className="py-3.5">
                  <p className="text-sm font-bold text-slate-900">01. New Ecosystem Ideas</p>
                  <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                    Suggest disciplines, tools, or creative opportunities you want to see on AO.
                  </p>
                </div>
                <div className="py-3.5">
                  <p className="text-sm font-bold text-slate-900">02. Experience Improvements</p>
                  <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                    Tell us what can work faster or clearer across AO Mart, Profiles, Awards, or Jobs.
                  </p>
                </div>
                <div className="py-3.5">
                  <p className="text-sm font-bold text-slate-900">03. Direct Admin Review</p>
                  <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                    Every note reaches our Admin Console immediately with status tracking from New to Resolved.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4">
                <ShieldCheck className="h-5 w-5 text-[#0A2566] shrink-0 mt-0.5" />
                <p className="text-xs text-slate-600 leading-relaxed">
                  Your details are shared only with the Artist Ocean Admin team so we can follow up or credit your suggestion.
                </p>
              </div>
            </div>

            {/* Right Interactive Form Column */}
            <div className="lg:col-span-7">
              {submittedRecord ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 sm:p-8 space-y-5">
                  <div className="flex items-start gap-3.5">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-[#FFFFFF] shrink-0">
                      <CheckCircle2 className="h-6 w-6 text-[#FFFFFF]" />
                    </div>
                    <div>
                      <p className="font-mono text-xs font-bold text-emerald-800 tabular-nums">
                        Reference {submittedRecord.id} · Sent to Admin Dashboard
                      </p>
                      <h3 className="mt-1 text-xl font-extrabold text-slate-950">
                        Thank you for sharing your {submittedRecord.type.toLowerCase()}!
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                        Your submission has been recorded and is now immediately available for review in the Artist Ocean Admin Dashboard.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-emerald-200/80 bg-white p-4 space-y-2 text-sm">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="font-semibold text-slate-800">{submittedRecord.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{submittedRecord.area}</span>
                      {typeof submittedRecord.rating === 'number' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            Rating {submittedRecord.rating}/5
                          </span>
                        </>
                      )}
                    </div>
                    <p className="font-bold text-slate-950">{submittedRecord.subject}</p>
                    <p className="text-slate-600 text-xs leading-relaxed whitespace-pre-wrap">
                      {submittedRecord.message}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setSubmittedRecord(null)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0A2566] hover:bg-[#0D3285] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] onboarding-white-text transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Submit Another Suggestion</span>
                    </button>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => setCurrentView('admin')}
                        className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>View in Admin Dashboard</span>
                        <ArrowUpRight className="h-4 w-4 text-slate-700" />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleFeedbackSubmit}
                  noValidate
                  className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-6 sm:p-8 space-y-5"
                >
                  {/* Type Selector Buttons */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-[0.12em] text-slate-700 mb-2">
                      What would you like to share?
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {FEEDBACK_TYPES.map((typeOption) => {
                        const active = fbType === typeOption;
                        return (
                          <button
                            key={typeOption}
                            type="button"
                            onClick={() => setFbType(typeOption)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#0A2566] text-[#FFFFFF] onboarding-white-text shadow-2xs'
                                : 'bg-white border border-stone-200 text-slate-700 hover:border-[#0A2566]/50 hover:text-slate-950'
                            }`}
                          >
                            {typeOption}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Name & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="ao-fb-name"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Your Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="ao-fb-name"
                        type="text"
                        required
                        value={fbName}
                        onChange={(e) => setFbName(e.target.value)}
                        placeholder="e.g., Ananya Rao"
                        className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#0A2566] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="ao-fb-email"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Email Address <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="ao-fb-email"
                        type="email"
                        required
                        value={fbEmail}
                        onChange={(e) => setFbEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#0A2566] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Role & Ecosystem Area */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="ao-fb-role"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Your Role
                      </label>
                      <select
                        id="ao-fb-role"
                        value={fbRole}
                        onChange={(e) => setFbRole(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0A2566] focus:outline-none cursor-pointer"
                      >
                        {FEEDBACK_ROLES.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="ao-fb-area"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Related AO Ecosystem Area
                      </label>
                      <select
                        id="ao-fb-area"
                        value={fbArea}
                        onChange={(e) => setFbArea(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0A2566] focus:outline-none cursor-pointer"
                      >
                        {FEEDBACK_AREAS.map((area) => (
                          <option key={area} value={area}>
                            {area}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Subject */}
                  <div>
                    <label
                      htmlFor="ao-fb-subject"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Subject <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="ao-fb-subject"
                      type="text"
                      required
                      maxLength={120}
                      value={fbSubject}
                      onChange={(e) => setFbSubject(e.target.value)}
                      placeholder="Short title for your suggestion or feedback"
                      className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#0A2566] focus:outline-none"
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="ao-fb-message"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Your Suggestion or Feedback <span className="text-rose-600">*</span>
                      </label>
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {fbMessage.length} / 1000
                      </span>
                    </div>
                    <textarea
                      id="ao-fb-message"
                      rows={4}
                      required
                      maxLength={1000}
                      value={fbMessage}
                      onChange={(e) => setFbMessage(e.target.value)}
                      placeholder="Share your idea, what you liked, or what we can build better for artists and buyers..."
                      className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#0A2566] focus:outline-none resize-y"
                    />
                  </div>

                  {/* Optional Experience Rating */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <div>
                      <span className="block text-xs font-semibold text-slate-700">
                        Overall Experience Rating (optional)
                      </span>
                      <span className="text-xs text-slate-500">
                        1 = Needs work · 5 = Excellent
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((num) => {
                        const selected = fbRating === num;
                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setFbRating(selected ? undefined : num)}
                            aria-label={`Rate ${num} out of 5`}
                            className={`h-9 w-9 rounded-xl font-mono text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#0A2566] text-[#FFFFFF] onboarding-white-text'
                                : 'bg-white border border-stone-300 text-slate-700 hover:border-[#0A2566]'
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {fbError && (
                    <p
                      role="alert"
                      className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
                    >
                      {fbError}
                    </p>
                  )}

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200/80">
                    <span className="text-xs text-slate-500">
                      Delivered directly to the Artist Ocean Admin Dashboard.
                    </span>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A2566] hover:bg-[#0D3285] px-6 py-3 text-sm font-bold text-[#FFFFFF] onboarding-white-text shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Send className="h-4 w-4 text-[#FFFFFF]" />
                      <span>Submit Suggestion &amp; Feedback</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 6. CLOSING MANIFESTO BANNER                                       */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#071A48] via-[#0B2A73] to-[#051130] p-8 sm:p-12 lg:p-14 shadow-xl">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7DD3FC]">
                Choose AO. Choose Artist Ocean.
              </p>
              <h2 className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-4xl text-[#FFFFFF] onboarding-white-text tracking-wide leading-tight">
                Your Talent Deserves an Ocean of Opportunities.
              </h2>
              <p className="text-sm sm:text-base text-[#D8E7FF] leading-relaxed">
                One ecosystem. Endless possibilities. A world where every artist has a place to grow.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => (currentUser ? setCurrentView('discover') : setActiveModal('onboarding'))}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FFFFFF] hover:bg-[#EFF6FF] px-6 py-3 text-sm font-extrabold text-[#0A2566] shadow-md cursor-pointer whitespace-nowrap"
              >
                <span>{currentUser ? 'Explore Artists' : 'Get Started on AO'}</span>
                <ArrowRight className="h-4 w-4 text-[#0A2566]" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('mart')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#FFFFFF]/30 bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 px-5 py-3 text-sm font-semibold text-[#FAF9F6] onboarding-white-text cursor-pointer whitespace-nowrap"
              >
                <span>Visit AO Mart</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('opportunities')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#FFFFFF]/30 bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 px-5 py-3 text-sm font-semibold text-[#FAF9F6] onboarding-white-text cursor-pointer whitespace-nowrap"
              >
                <span>AO Job Opportunities</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
