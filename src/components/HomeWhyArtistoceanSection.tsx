import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ARTIST_OCEAN_LOGO_ICON_PATH } from './ArtistOceanLogo';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  Globe,
  ShoppingBag,
  UserCheck,
  Users,
} from 'lucide-react';

type EcosystemAction =
  | 'profile'
  | 'mart'
  | 'awards'
  | 'circles'
  | 'art-encyclopedia'
  | 'discover'
  | 'opportunities'
  | 'home';

interface EcosystemNode {
  solution: string;
  need: string;
  action: EcosystemAction;
  icon: React.FC<{ className?: string }>;
  accent: string;
}

const ECOSYSTEM_NODES: EcosystemNode[] = [
  {
    solution: 'AO Artist Profile',
    need: 'Identity & visibility',
    action: 'profile',
    icon: UserCheck,
    accent: '#38BDF8',
  },
  {
    solution: 'AO Mart',
    need: 'Sell art & crafts',
    action: 'mart',
    icon: ShoppingBag,
    accent: '#2DD4BF',
  },
  {
    solution: 'Amar Ramesh Awards',
    need: 'Official recognition',
    action: 'awards',
    icon: Award,
    accent: '#FBBF24',
  },
  {
    solution: 'AO Circles',
    need: 'Networking & guilds',
    action: 'circles',
    icon: Users,
    accent: '#818CF8',
  },
  {
    solution: 'Artopedia',
    need: 'Global art encyclopedia',
    action: 'art-encyclopedia',
    icon: BookOpen,
    accent: '#10B981',
  },
  {
    solution: 'AO Explore Artists',
    need: 'Discover talent',
    action: 'discover',
    icon: Compass,
    accent: '#60A5FA',
  },
  {
    solution: 'AO Opportunities',
    need: 'Careers & commissions',
    action: 'opportunities',
    icon: Briefcase,
    accent: '#34D399',
  },
  {
    solution: 'AO Walls',
    need: 'Socialise to world',
    action: 'home',
    icon: Globe,
    accent: '#F472B6',
  },
];

const WHY_CHOOSE_AO_LIST = [
  {
    title: 'Get Discovered',
    detail: 'Showcase your portfolio across 14+ art disciplines',
  },
  {
    title: 'Turn Creativity into Income',
    detail: 'Sell original artworks, editions & crafts on AO Mart',
  },
  {
    title: 'Build Your Professional Identity',
    detail: 'One verified AO Artist ID & shareable visiting card',
  },
  {
    title: 'Gain Official Recognition',
    detail: 'Amar Ramesh Awards & permanent laureate honours',
  },
  {
    title: 'Connect with Opportunities',
    detail: 'Commissions, stage bookings, residencies & teaching roles',
  },
  {
    title: 'Join a Creative Community',
    detail: 'Regional & discipline-led AO Circles and community Walls',
  },
];

const HeroInfographicNode: React.FC<{
  node: EcosystemNode;
  index: number;
  active: boolean;
  onHover: (idx: number | null) => void;
  onSelect: (action: EcosystemAction) => void;
}> = ({ node, index, active, onHover, onSelect }) => {
  const Icon = node.icon;
  return (
    <button
      type="button"
      onClick={() => onSelect(node.action)}
      onMouseEnter={() => onHover(index)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(index)}
      onBlur={() => onHover(null)}
      className={`group w-full rounded-xl border px-3.5 py-3 text-left transition-all duration-150 cursor-pointer flex items-center gap-3 backdrop-blur-sm ${
        active
          ? 'border-[#38BDF8] bg-[#103486]/95 shadow-[0_10px_28px_rgba(3,12,38,0.45)] -translate-y-0.5'
          : 'border-[#93C5FD]/22 bg-[#071A48]/75 hover:border-[#38BDF8]/70 hover:bg-[#0D2B72]/85'
      }`}
    >
      <span
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg shrink-0 border"
        style={{
          backgroundColor: `${node.accent}22`,
          borderColor: `${node.accent}55`,
          color: node.accent,
        }}
      >
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-xs xl:text-[13px] font-bold text-[#FFFFFF] onboarding-white-text truncate leading-tight">
            {node.solution}
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#93C5FD]/80 group-hover:text-[#FFFFFF] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
        </div>
        <p className="mt-0.5 text-xs xl:text-xs text-[#BFDBFE]/90 truncate leading-tight">
          {node.need}
        </p>
      </div>
    </button>
  );
};

export const HomeWhyArtistoceanSection: React.FC = () => {
  const { setCurrentView, setActiveModal, currentUser, activeProfile, navigateToProfile } =
    useApp();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const handlePillarSelect = (action: EcosystemAction) => {
    if (action === 'profile') {
      if (activeProfile) {
        navigateToProfile(activeProfile.id);
      } else {
        setActiveModal('onboarding');
      }
      return;
    }
    setCurrentView(action);
  };

  const topNode = ECOSYSTEM_NODES[0];
  const leftNodes = [ECOSYSTEM_NODES[1], ECOSYSTEM_NODES[2], ECOSYSTEM_NODES[3], ECOSYSTEM_NODES[4]];
  const rightNodes = [ECOSYSTEM_NODES[5], ECOSYSTEM_NODES[6], ECOSYSTEM_NODES[7]];

  const strokeColor = (idx: number) => (hoveredIdx === idx ? '#38BDF8' : '#93C5FD');
  const strokeWidth = (idx: number) => (hoveredIdx === idx ? 2.6 : 1.5);
  const strokeOpacity = (idx: number) => (hoveredIdx === idx ? 1 : 0.45);

  return (
    <section
      aria-labelledby="home-why-ao-heading"
      className="relative w-full overflow-hidden border-y border-[#1E40AF]/40 bg-gradient-to-br from-[#051233] via-[#0A2566] to-[#0D358A] text-[#FFFFFF]"
    >
      {/* Subtle Ocean Radial Glows & Architectural Arcs */}
      <div
        className="pointer-events-none absolute -top-28 -left-20 h-96 w-96 rounded-full bg-[#0077CC]/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 right-1/4 h-96 w-96 rounded-full bg-[#38BDF8]/15 blur-3xl"
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 1440 520"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        aria-hidden="true"
      >
        <circle cx="1060" cy="260" r="340" stroke="#93C5FD" strokeWidth="1" strokeDasharray="6 10" />
        <circle cx="1060" cy="260" r="460" stroke="#93C5FD" strokeWidth="1" strokeOpacity="0.45" />
      </svg>

      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-14 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12 2xl:gap-14 items-center">
          {/* LEFT 5 COLS: Hero Banner Headline, Concise Why Choose AO Listings & CTAs */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7DD3FC]">
                One Unified Creative Ecosystem
              </p>
              <h2
                id="home-why-ao-heading"
                className="fredericka-the-great-regular hero-banner-title font-fredericka text-4xl sm:text-5xl xl:text-[54px] text-[#FFFFFF] onboarding-white-text leading-[1.08] tracking-wide"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Why Artistocean?
              </h2>
              <p className="text-sm sm:text-base text-[#D8E7FF] leading-relaxed max-w-2xl">
                More than a platform — one connected home built to help artists showcase their craft, earn directly, and grow together.
              </p>
            </div>

            {/* Clean Scannable Why Choose AO Listings (2-column spread on sm & xl+ for full-width balance) */}
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-x-6 gap-y-3.5 pt-1">
              {WHY_CHOOSE_AO_LIST.map((item) => (
                <li key={item.title} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#38BDF8] shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-[#D8E7FF] leading-snug">
                    <strong className="block font-bold text-[#FFFFFF] onboarding-white-text">
                      {item.title}
                    </strong>
                    <span className="text-[#BFDBFE]/95">{item.detail}</span>
                  </p>
                </li>
              ))}
            </ul>

            {/* Hero Actions */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setCurrentView('why-ao')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FFFFFF] hover:bg-[#F0F7FF] px-6 py-3 text-xs sm:text-sm font-extrabold text-[#0A2566] shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                <span>Explore Why Choose AO</span>
                <ArrowRight className="h-4 w-4 text-[#0A2566]" />
              </button>

              {!currentUser ? (
                <button
                  type="button"
                  onClick={() => setActiveModal('onboarding')}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#93C5FD]/40 bg-[#071A48]/55 hover:bg-[#0D2B72]/80 px-5 py-3 text-xs sm:text-sm font-bold text-[#FFFFFF] onboarding-white-text transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Claim Your AO ID</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCurrentView('discover')}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#93C5FD]/40 bg-[#071A48]/55 hover:bg-[#0D2B72]/80 px-5 py-3 text-xs sm:text-sm font-bold text-[#FFFFFF] onboarding-white-text transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Explore Artists</span>
                </button>
              )}
            </div>
          </div>

          {/* RIGHT 7 COLS: Full-Width Interactive Artist Ocean Ecosystem Infographic */}
          <div className="lg:col-span-7 w-full">
            <div className="w-full rounded-3xl border border-[#93C5FD]/20 bg-[#06163C]/60 backdrop-blur-md p-5 sm:p-6 xl:p-8 shadow-[0_24px_60px_rgba(3,10,30,0.45)]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#93C5FD]/15">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#7DD3FC]">
                  The Artist Ocean Ecosystem
                </span>
                <span className="font-mono text-xs font-semibold text-[#BFDBFE] tabular-nums">
                  7 Connected Pillars · Click to Explore
                </span>
              </div>

              {/* Desktop Hub-and-Spoke Infographic (md+) */}
              <div className="hidden md:block pt-5">
                {/* Top Crown Node: AO Artist Profile */}
                <div className="w-full max-w-[300px] xl:max-w-[330px] mx-auto">
                  <HeroInfographicNode
                    node={topNode}
                    index={0}
                    active={hoveredIdx === 0}
                    onHover={setHoveredIdx}
                    onSelect={handlePillarSelect}
                  />
                </div>

                {/* Vertical Connector Stem */}
                <div className="flex justify-center">
                  <svg
                    width="24"
                    height="32"
                    viewBox="0 0 24 32"
                    fill="none"
                    className="block"
                    aria-hidden="true"
                  >
                    <line
                      x1="12"
                      y1="0"
                      x2="12"
                      y2="32"
                      stroke={strokeColor(0)}
                      strokeWidth={strokeWidth(0)}
                      strokeOpacity={strokeOpacity(0)}
                    />
                    <circle
                      cx="12"
                      cy="5"
                      r="3"
                      fill={hoveredIdx === 0 ? '#38BDF8' : '#93C5FD'}
                    />
                    <circle
                      cx="12"
                      cy="27"
                      r="3"
                      fill={hoveredIdx === 0 ? '#38BDF8' : '#93C5FD'}
                    />
                  </svg>
                </div>

                {/* Main 3-Column Symmetric Spokes */}
                <div className="grid grid-cols-[minmax(0,1fr)_minmax(150px,0.78fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_minmax(185px,0.72fr)_minmax(0,1fr)] items-center gap-0">
                  {/* Left 3 Pillars */}
                  <div className="space-y-4 relative z-10">
                    {leftNodes.map((node, i) => {
                      const globalIdx = i + 1;
                      return (
                        <HeroInfographicNode
                          key={node.solution}
                          node={node}
                          index={globalIdx}
                          active={hoveredIdx === globalIdx}
                          onHover={setHoveredIdx}
                          onSelect={handlePillarSelect}
                        />
                      );
                    })}
                  </div>

                  {/* Center Hub + Precision Bezier Connectors */}
                  <div className="relative flex items-center justify-center min-h-[244px]">
                    <svg
                      viewBox="0 0 260 244"
                      fill="none"
                      preserveAspectRatio="none"
                      className="absolute inset-0 h-full w-full pointer-events-none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="130"
                        cy="122"
                        r="86"
                        fill="none"
                        stroke="#93C5FD"
                        strokeOpacity="0.22"
                        strokeWidth="1.2"
                        strokeDasharray="4 6"
                      />

                      {/* Left 4 Curved Connectors */}
                      <path
                        d="M130 122 C 78 122, 56 25, 0 25"
                        stroke={strokeColor(1)}
                        strokeWidth={strokeWidth(1)}
                        strokeOpacity={strokeOpacity(1)}
                      />
                      <circle cx="3.5" cy="25" r="3" fill={hoveredIdx === 1 ? '#38BDF8' : '#93C5FD'} />

                      <path
                        d="M130 122 C 78 122, 56 88, 0 88"
                        stroke={strokeColor(2)}
                        strokeWidth={strokeWidth(2)}
                        strokeOpacity={strokeOpacity(2)}
                      />
                      <circle cx="3.5" cy="88" r="3" fill={hoveredIdx === 2 ? '#38BDF8' : '#93C5FD'} />

                      <path
                        d="M130 122 C 78 122, 56 156, 0 156"
                        stroke={strokeColor(3)}
                        strokeWidth={strokeWidth(3)}
                        strokeOpacity={strokeOpacity(3)}
                      />
                      <circle cx="3.5" cy="156" r="3" fill={hoveredIdx === 3 ? '#38BDF8' : '#93C5FD'} />

                      <path
                        d="M130 122 C 78 122, 56 219, 0 219"
                        stroke={strokeColor(4)}
                        strokeWidth={strokeWidth(4)}
                        strokeOpacity={strokeOpacity(4)}
                      />
                      <circle cx="3.5" cy="219" r="3" fill={hoveredIdx === 4 ? '#38BDF8' : '#93C5FD'} />

                      {/* Right 3 Curved Connectors */}
                      <path
                        d="M130 122 C 182 122, 204 44, 260 44"
                        stroke={strokeColor(5)}
                        strokeWidth={strokeWidth(5)}
                        strokeOpacity={strokeOpacity(5)}
                      />
                      <circle cx="256.5" cy="44" r="3" fill={hoveredIdx === 5 ? '#38BDF8' : '#93C5FD'} />

                      <path
                        d="M130 122 L 260 122"
                        stroke={strokeColor(6)}
                        strokeWidth={strokeWidth(6)}
                        strokeOpacity={strokeOpacity(6)}
                      />
                      <circle cx="256.5" cy="122" r="3" fill={hoveredIdx === 6 ? '#38BDF8' : '#93C5FD'} />

                      <path
                        d="M130 122 C 182 122, 204 200, 260 200"
                        stroke={strokeColor(7)}
                        strokeWidth={strokeWidth(7)}
                        strokeOpacity={strokeOpacity(7)}
                      />
                      <circle cx="256.5" cy="200" r="3" fill={hoveredIdx === 7 ? '#38BDF8' : '#93C5FD'} />
                    </svg>

                    {/* Central Artist Ocean Hub Orb */}
                    <div className="relative z-10 flex h-34 w-34 xl:h-38 xl:w-38 flex-col items-center justify-center rounded-full border-2 border-[#7DD3FC]/60 bg-gradient-to-b from-[#113A94] via-[#0A2566] to-[#051233] text-center shadow-[0_0_40px_rgba(56,189,248,0.28)] px-3">
                      <img
                        src={ARTIST_OCEAN_LOGO_ICON_PATH}
                        alt="Artist Ocean Hub"
                        className="h-10 w-12 object-contain drop-shadow-xs"
                      />
                      <span className="mt-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#FFFFFF] onboarding-white-text leading-tight">
                        Artist Ocean
                      </span>
                      <span className="mt-0.5 text-xs font-medium text-[#BFDBFE] leading-tight">
                        All-in-One Hub
                      </span>
                    </div>
                  </div>

                  {/* Right 3 Pillars */}
                  <div className="space-y-4 relative z-10">
                    {rightNodes.map((node, i) => {
                      const globalIdx = i + 4;
                      return (
                        <HeroInfographicNode
                          key={node.solution}
                          node={node}
                          index={globalIdx}
                          active={hoveredIdx === globalIdx}
                          onHover={setHoveredIdx}
                          onSelect={handlePillarSelect}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Mobile Compact Hub & Grid (< md) */}
              <div className="md:hidden pt-5 space-y-4">
                <div className="flex flex-col items-center">
                  <div className="inline-flex items-center gap-3 rounded-2xl border border-[#7DD3FC]/45 bg-gradient-to-r from-[#113A94] via-[#0A2566] to-[#06153A] px-4 py-2.5 shadow-lg">
                    <img
                      src={ARTIST_OCEAN_LOGO_ICON_PATH}
                      alt="Artist Ocean"
                      className="h-8 w-9 object-contain"
                    />
                    <div className="text-left">
                      <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#FFFFFF] onboarding-white-text">
                        Artist Ocean
                      </p>
                      <p className="text-xs text-[#BFDBFE]">All-in-One Ecosystem</p>
                    </div>
                  </div>
                  <div className="h-4 w-0.5 bg-[#93C5FD]/40" aria-hidden="true" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ECOSYSTEM_NODES.map((node, idx) => (
                    <HeroInfographicNode
                      key={node.solution}
                      node={node}
                      index={idx}
                      active={hoveredIdx === idx}
                      onHover={setHoveredIdx}
                      onSelect={handlePillarSelect}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
