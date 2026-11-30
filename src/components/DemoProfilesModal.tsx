import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../context/AppContext';
import {
  X,
  Users,
  Search,
  Crown,
  CheckCircle2,
  Clock,
  Sparkles,
  Database,
  ShieldAlert,
  LogOut,
  PlusCircle,
  Music,
  GraduationCap,
  Compass,
  Award,
  AlertTriangle,
  ArrowRight,
  Phone,
  MapPin,
  Building2,
  Star,
} from 'lucide-react';
import {
  DEMO_PRIMARY_ARTIST_ID,
  DEMO_EXPIRING_PRIME_ID,
  DEMO_BASIC_STUDENT_ID,
  DEMO_EXPLORER_ID,
  DEMO_ORGANIZATION_ID,
  DEMO_PUBLIC_FIGURE_ID,
} from '../data/demoTestData';
import { getPrimeSubscriptionStatus } from '../utils/primeSubscription';

type ProfileFilterTab = 'all' | 'prime' | 'basic' | 'groups';

interface QuickScenario {
  id: string;
  label: string;
  badge: string;
  name: string;
  mobile: string;
  summary: string;
  accentClass: string;
  badgeClass: string;
  icon: React.ReactNode;
}

const QUICK_SCENARIOS: QuickScenario[] = [
  {
    id: DEMO_PRIMARY_ARTIST_ID,
    label: 'Prime Artist + Band',
    badge: 'PRIME · VERIFIED',
    name: 'Aarav Kulkarni',
    mobile: '9845011223',
    summary: 'Linked Music Band, 6 creations, AO Mart listings & orders, awards, events',
    accentClass: 'border-amber-300/90 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/60 hover:border-amber-400',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    icon: <Crown className="h-4 w-4 text-amber-600" />,
  },
  {
    id: DEMO_EXPIRING_PRIME_ID,
    label: 'Expiring Prime (<15d)',
    badge: 'RENEWAL TEST · 9D LEFT',
    name: 'Meera Nair',
    mobile: '9847022334',
    summary: 'Tests <15 days countdown alert, Seal Inspect expiry & multi-year renewal',
    accentClass: 'border-rose-300/90 bg-gradient-to-br from-rose-50/90 via-white to-amber-50/50 hover:border-rose-400',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
    icon: <Clock className="h-4 w-4 text-rose-600" />,
  },
  {
    id: DEMO_BASIC_STUDENT_ID,
    label: 'Basic Art Student',
    badge: 'BASIC · UPGRADE TEST',
    name: 'Rohan Kulkarni',
    mobile: '9820033445',
    summary: 'Tests Basic→Prime upgrade, coupon flow, pending verification & Prime chat lock',
    accentClass: 'border-cyan-300/90 bg-gradient-to-br from-cyan-50/80 via-white to-sky-50/60 hover:border-cyan-400',
    badgeClass: 'bg-cyan-100 text-cyan-900 border-cyan-300',
    icon: <GraduationCap className="h-4 w-4 text-cyan-700" />,
  },
  {
    id: DEMO_EXPLORER_ID,
    label: 'Art Explorer',
    badge: 'EXPLORER · COLLECTOR',
    name: 'Nandini Rao',
    mobile: '9880044556',
    summary: 'Tests curated collections, event RSVPs, circles, following & AO Mart buyer flow',
    accentClass: 'border-emerald-300/90 bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/50 hover:border-emerald-400',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    icon: <Compass className="h-4 w-4 text-emerald-700" />,
  },
  {
    id: DEMO_ORGANIZATION_ID,
    label: 'Organization',
    badge: 'ORGANIZATION · PRIME',
    name: 'Kala Sangama Cultural Foundation',
    mobile: '9845077901',
    summary: 'Cultural trust & grants foundation with Organization Prime & Verified Seals',
    accentClass: 'border-indigo-300/90 bg-gradient-to-br from-indigo-50/80 via-white to-slate-50/60 hover:border-indigo-400',
    badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    icon: <Building2 className="h-4 w-4 text-indigo-700" />,
  },
  {
    id: DEMO_PUBLIC_FIGURE_ID,
    label: 'Public Figure',
    badge: 'PUBLIC FIGURE · PRIME',
    name: 'Vidushi Shanta Devi',
    mobile: '9845077902',
    summary: 'Renowned Hindustani vocalist with Public Figure Prime & Verified Seals',
    accentClass: 'border-violet-300/90 bg-gradient-to-br from-violet-50/80 via-white to-amber-50/50 hover:border-violet-400',
    badgeClass: 'bg-violet-100 text-violet-900 border-violet-300',
    icon: <Star className="h-4 w-4 text-violet-700" />,
  },
];

export const DemoProfilesModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    creators,
    activeProfile,
    currentUser,
    isAdmin,
    loginAsCreator,
    loadDemoTestData,
    switchUserPersona,
    setCurrentView,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<ProfileFilterTab>('all');

  useEffect(() => {
    if (activeModal !== 'demo-profiles') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveModal(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal, setActiveModal]);

  const filteredCreators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return creators.filter((profile) => {
      const primeStatus = getPrimeSubscriptionStatus(profile);
      if (filterTab === 'prime' && !primeStatus.isEffectivePrime) return false;
      if (filterTab === 'basic' && primeStatus.isEffectivePrime) return false;
      if (filterTab === 'groups') {
        const isGroup =
          profile.profileType === 'Band / Group' ||
          profile.profileType === 'Music Band / Ensemble' ||
          profile.profileType === 'Collective / Troupe' ||
          profile.profileType === 'Art Group' ||
          profile.profileType === 'Art School' ||
          profile.profileType === 'Institution' ||
          profile.profileType === 'Organization' ||
          profile.profileType === 'Public Figure' ||
          Boolean(profile.bandDetails);
        if (!isGroup) return false;
      }

      if (!q) return true;
      const haystack = [
        profile.artistName,
        profile.name,
        profile.mobileNumber,
        profile.primaryCategory,
        profile.profileType,
        profile.userType,
        profile.cityVillage,
        profile.district,
        profile.state,
        profile.artStyle,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [creators, searchQuery, filterTab]);

  if (activeModal !== 'demo-profiles') return null;

  const handleSelectProfile = (profileId: string) => {
    const exists = creators.some((c) => c.id === profileId);
    if (exists) {
      loginAsCreator(profileId);
    } else {
      loadDemoTestData({ loginProfileId: profileId });
    }
    setActiveModal(null);
  };

  const handlePopulateDemoData = () => {
    loadDemoTestData({
      enrichCurrentProfile: Boolean(activeProfile),
      loginProfileId: activeProfile ? undefined : DEMO_PRIMARY_ARTIST_ID,
    });
    setActiveModal(null);
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-[#0B1E38]/75 backdrop-blur-md animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-profiles-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
    >
      <div className="ao-modal-card w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden text-slate-900 shadow-[0_28px_70px_-20px_rgba(11,30,56,0.65)]">
        {/* Signature Atelier Top Accent Ribbon */}
        <div className="ao-card-ribbon shrink-0" aria-hidden="true" />

        {/* Sticky Header */}
        <div className="px-5 sm:px-6 pt-4 pb-3.5 border-b border-stone-200/90 bg-[#FAF8F4]/90 flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1E38] text-amber-300 shadow-xs">
              <Users className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="demo-profiles-modal-title"
                className="fredericka-the-great-regular font-fredericka text-xl sm:text-2xl font-normal tracking-[0.02em] text-[#0B556A] leading-tight"
              >
                Demo &amp; Registered Profiles
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Instant 1-click account switching for testing Prime seals, renewals, bands, circles, AO Wall &amp; AO Mart
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="rounded-xl p-2 text-slate-500 hover:text-[#0B1E38] hover:bg-white border border-transparent hover:border-stone-200 transition-colors cursor-pointer shrink-0"
            title="Close"
            aria-label="Close Demo Profiles modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-5 bg-[#FDFCFA]">
          {/* Section 1: Featured 1-Click Test Scenarios */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#A14B0C]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#0B1E38]">
                  Quick 1-Click Test Personas
                </span>
              </div>
              {activeProfile && !isAdmin && (
                <span className="text-xs font-medium text-slate-600">
                  Active:{' '}
                  <strong className="text-[#0B556A]">{activeProfile.artistName || activeProfile.name}</strong>
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {QUICK_SCENARIOS.map((scenario) => {
                const isActive = activeProfile?.id === scenario.id && !isAdmin;
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => handleSelectProfile(scenario.id)}
                    className={`group relative flex flex-col justify-between rounded-xl border p-3 text-left transition-all cursor-pointer active:scale-[0.99] ${
                      scenario.accentClass
                    } ${isActive ? 'ring-2 ring-[#0E7490] ring-offset-1' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/90 border border-stone-200/80 shadow-2xs">
                          {scenario.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-900 truncate">
                              {scenario.name}
                            </span>
                            {isActive && (
                              <CheckCircle2 className="h-3.5 w-3.5 text-[#0E7490] shrink-0" />
                            )}
                          </div>
                          <div className="text-[11px] font-medium text-slate-600">
                            {scenario.label} · {scenario.mobile}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-bold tracking-wide ${scenario.badgeClass}`}
                      >
                        {scenario.badge}
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
                      {scenario.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: All Registered & Demo Profiles */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0B1E38]">
                  All Available Profiles ({filteredCreators.length}/{creators.length})
                </span>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-1 rounded-xl border border-stone-200 bg-[#FAF8F4] p-1">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'prime', label: 'Prime' },
                    { id: 'basic', label: 'Basic' },
                    { id: 'groups', label: 'Orgs, Bands & Figures' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterTab(tab.id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      filterTab === tab.id
                        ? 'bg-[#0B1E38] text-[#FFFFFF] onboarding-white-text shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by artist name, mobile, city, discipline, or role..."
                className="w-full rounded-xl border border-stone-200 bg-white pl-9 pr-9 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0E7490] focus:outline-none focus:ring-2 focus:ring-[#0E7490]/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Profile Rows */}
            {creators.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-[#FAF8F4] p-6 text-center space-y-3">
                <p className="text-sm font-bold text-slate-800">No demo or registered profiles loaded yet</p>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Load the complete ArtistOcean demo pack with 10 rich profiles, linked Music Band, expiring Prime seal test account, 20+ AO Wall posts, AO Mart items, events, and awards.
                </p>
                <button
                  type="button"
                  onClick={handlePopulateDemoData}
                  className="ao-btn-navy inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  <Database className="h-3.5 w-3.5" />
                  <span>Load All 10 Demo Profiles &amp; Test Data</span>
                </button>
              </div>
            ) : filteredCreators.length === 0 ? (
              <div className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-5 text-center text-xs text-slate-600">
                No profiles match your search or filter. Try clearing the filter.
              </div>
            ) : (
              <div className="space-y-2">
                {filteredCreators.map((profile) => {
                  const isCurrent = activeProfile?.id === profile.id && !isAdmin;
                  const primeStatus = getPrimeSubscriptionStatus(profile);
                  const isBand =
                    profile.profileType === 'Band / Group' ||
                    profile.profileType === 'Music Band / Ensemble' ||
                    Boolean(profile.bandDetails);
                  const isSchool =
                    profile.profileType === 'Art School' || profile.profileType === 'Institution';
                  const isOrganization = profile.profileType === 'Organization';
                  const isPublicFigure = profile.profileType === 'Public Figure';
                  const locationStr = [profile.cityVillage || profile.district, profile.state]
                    .filter(Boolean)
                    .join(', ');

                  return (
                    <div
                      key={profile.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3 transition-all ${
                        isCurrent
                          ? 'border-[#0E7490] bg-cyan-50/40 shadow-2xs'
                          : 'border-stone-200/90 bg-white hover:border-stone-300 hover:bg-[#FAF8F4]/70'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={profile.avatar}
                          alt={profile.artistName || profile.name}
                          className="h-11 w-11 rounded-xl object-cover border border-stone-200 shrink-0"
                        />
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-bold text-slate-900 truncate">
                              {profile.artistName || profile.name}
                            </span>

                            {primeStatus.isEffectivePrime ? (
                              primeStatus.isExpiringSoon && primeStatus.daysRemaining !== null ? (
                                <span className="inline-flex items-center gap-1 rounded-md border border-rose-300 bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                                  <AlertTriangle className="h-3 w-3" />
                                  Prime · {primeStatus.daysRemaining}d left
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                  <Crown className="h-3 w-3 text-amber-600" />
                                  Prime
                                </span>
                              )
                            ) : (
                              <span className="inline-flex items-center rounded-md border border-stone-200 bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                                Basic
                              </span>
                            )}

                            {profile.verificationStatus === 'verified' && (
                              <span className="inline-flex items-center gap-0.5 rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                <CheckCircle2 className="h-3 w-3" />
                                Verified
                              </span>
                            )}

                            {isBand && (
                              <span className="inline-flex items-center gap-0.5 rounded-md border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                                <Music className="h-3 w-3" />
                                Band
                              </span>
                            )}

                            {isSchool && (
                              <span className="inline-flex items-center gap-0.5 rounded-md border border-sky-200 bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700">
                                <Award className="h-3 w-3" />
                                Art School
                              </span>
                            )}

                            {isOrganization && (
                              <span className="inline-flex items-center gap-0.5 rounded-md border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                                <Building2 className="h-3 w-3" />
                                Organization
                              </span>
                            )}

                            {isPublicFigure && (
                              <span className="inline-flex items-center gap-0.5 rounded-md border border-violet-200 bg-violet-50 px-1.5 py-0.5 text-[10px] font-semibold text-violet-700">
                                <Star className="h-3 w-3" />
                                Public Figure
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-600">
                            <span className="font-medium text-slate-700">
                              {isOrganization
                                ? 'Organization'
                                : isPublicFigure
                                ? 'Public Figure'
                                : profile.userType || 'Artist'}{' '}
                              · {profile.primaryCategory}
                            </span>
                            {locationStr && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-slate-400" />
                                {locationStr}
                              </span>
                            )}
                            {profile.mobileNumber && (
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                                <Phone className="h-3 w-3 text-slate-400" />
                                {profile.mobileNumber}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        {isCurrent ? (
                          <span className="inline-flex items-center gap-1 rounded-xl border border-cyan-300 bg-cyan-100/80 px-3 py-1.5 text-xs font-bold text-[#0B556A]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Active
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSelectProfile(profile.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1E38] hover:bg-[#0E2A4F] px-3.5 py-1.5 text-xs font-bold text-[#FFFFFF] onboarding-white-text transition-colors cursor-pointer active:scale-95"
                          >
                            <span>Switch</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Footer Actions */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-stone-200/90 bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePopulateDemoData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E7490]/35 bg-cyan-50 hover:bg-cyan-100 text-[#0B556A] px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer"
              title="Populate / refresh demo content across all internal pages"
            >
              <Database className="h-3.5 w-3.5" />
              <span>Load / Refresh Demo Data</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveModal('onboarding');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-slate-800 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
            >
              <PlusCircle className="h-3.5 w-3.5 text-emerald-600" />
              <span>Create New</span>
            </button>

            <button
              type="button"
              onClick={() => {
                switchUserPersona('admin');
                setActiveModal(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/80 bg-amber-50 hover:bg-amber-100 text-amber-900 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
            >
              <ShieldAlert className="h-3.5 w-3.5 text-amber-700" />
              <span>Admin</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {currentUser && (
              <button
                type="button"
                onClick={() => {
                  switchUserPersona('guest');
                  setCurrentView('landing');
                  setActiveModal(null);
                  showToast('Switched to logged-out guest view');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-slate-700 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Guest View</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-slate-800 px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
