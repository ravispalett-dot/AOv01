import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  PhoneCall,
  Plus,
  Search,
  User,
  X,
} from 'lucide-react';
import { StandaloneHeroHeader } from './StandaloneHeroHeader';

interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  type: 'Residency' | 'Grant' | 'Commission' | 'Exhibition' | 'Teaching' | 'Performance';
  discipline: string;
  location: string;
  compensation: string;
  deadline: string;
  contactPerson?: string;
  mobileNumber?: string;
  description: string;
  requirements: string;
}

const INITIAL_OPPORTUNITIES: OpportunityItem[] = [
  {
    id: 'opp-kochi-residency',
    title: 'Coastal Studio Ceramic & Mixed-Media Residency',
    organization: 'Fort Kochi Contemporary Atelier',
    type: 'Residency',
    discipline: 'Visual Arts & Craft',
    location: 'Kochi, Kerala (On-site · 8 Weeks)',
    compensation: '₹90,000 Stipend + Kiln Studio + Accommodation',
    deadline: '12 December 2026',
    contactPerson: 'Meera Menon · Residency Coordinator',
    mobileNumber: '+91 98470 41280',
    description:
      'Eight-week fully supported studio residency inviting two visual artists or ceramicists to produce a new site-responsive exhibition.',
    requirements: 'Portfolio of 8–12 recent works and a 300-word project outline.',
  },
  {
    id: 'opp-chamber-music-festival',
    title: 'Open Call for Acoustic Ensembles & Folk Fusion Bands',
    organization: 'Deccan Sound Heritage Festival',
    type: 'Performance',
    discipline: 'Music & Sound',
    location: 'Hyderabad, Telangana',
    compensation: '₹1,20,000 Performance Fee + Travel & Production',
    deadline: '18 December 2026',
    contactPerson: 'Arjun Reddy · Programming Desk',
    mobileNumber: '+91 98490 66315',
    description:
      'Curated main-stage slots for independent bands, classical ensembles, and contemporary acoustic collectives during the 3-day winter festival.',
    requirements: 'Two live performance recordings and technical rider.',
  },
  {
    id: 'opp-public-mural-commission',
    title: 'Architectural Courtyard Relief & Mural Commission',
    organization: 'Bengaluru Cultural Commons',
    type: 'Commission',
    discipline: 'Visual Arts & Design',
    location: 'Bengaluru, Karnataka',
    compensation: '₹4,50,000 All-Inclusive Commission Budget',
    deadline: '28 December 2026',
    contactPerson: 'Kavitha Rao · Lead Curator',
    mobileNumber: '+91 98801 77420',
    description:
      'Seeking a visual artist or multidisciplinary studio to design and execute a permanent 28-foot weather-resilient terracotta and pigment installation.',
    requirements: 'Prior public-space work samples and preliminary material concept.',
  },
  {
    id: 'opp-visiting-faculty-printmaking',
    title: 'Visiting Faculty — Contemporary Printmaking & Book Arts',
    organization: 'Shantiniketan Independent Art Collective',
    type: 'Teaching',
    discipline: 'Art Education',
    location: 'Santiniketan, West Bengal (Spring Term)',
    compensation: '₹75,000 / Month Honorarium + Campus Studio',
    deadline: '06 January 2027',
    contactPerson: 'Subhash Sen · Academic Chair',
    mobileNumber: '+91 98300 52910',
    description:
      'Lead weekly intaglio, woodcut, and artist-book critiques for undergraduate fellows while maintaining an independent studio practice.',
    requirements: '5+ years studio practice and teaching or workshop facilitation experience.',
  },
  {
    id: 'opp-doc-film-fellowship',
    title: 'South Asian Arts & Craft Documentary Micro-Grant',
    organization: 'Artistocean Archival Fund',
    type: 'Grant',
    discipline: 'Film & Photography',
    location: 'Remote / Pan-India',
    compensation: '₹1,50,000 Non-Recoupable Production Grant',
    deadline: '15 January 2027',
    contactPerson: 'Rohan Kulkarni · Grants Office',
    mobileNumber: '+91 99002 34819',
    description:
      'Funding short documentary films and long-form photographic essays chronicling endangered regional art forms and living craft lineages.',
    requirements: 'Treatment deck, 2-minute sample reel or 10-image sequence, and budget summary.',
  },
  {
    id: 'opp-spring-salon-exhibition',
    title: 'Curated Spring Salon — Emerging Painters & Sculptors',
    organization: 'AO Mart & Partner Galleries',
    type: 'Exhibition',
    discipline: 'Visual Arts',
    location: 'Mumbai & Online AO Mart Showcase',
    compensation: 'Zero Listing Fee · 85% Artist Commission Split',
    deadline: '25 January 2027',
    contactPerson: 'Neha Deshmukh · Gallery Liaison',
    mobileNumber: '+91 98204 81560',
    description:
      'Physical gallery preview in Kala Ghoda paired with a featured collector release on AO Mart for selected verified Professional Artists.',
    requirements: '3 to 5 available original works with dimensions and provenance notes.',
  },
];

const OPPORTUNITY_TYPES: Array<'All' | OpportunityItem['type']> = [
  'All',
  'Residency',
  'Grant',
  'Commission',
  'Exhibition',
  'Performance',
  'Teaching',
];

const STORAGE_CUSTOM_KEY = 'artistocean_ao_opportunities_custom';
const STORAGE_SAVED_KEY = 'artistocean_ao_opportunities_saved';
const STORAGE_APPLIED_KEY = 'artistocean_ao_opportunities_applied';

export const AOOpportunitiesPage: React.FC = () => {
  const { activeProfile, setCurrentView, goBack, showToast } = useApp();

  const [selectedType, setSelectedType] = useState<'All' | OpportunityItem['type']>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [customOpportunities, setCustomOpportunities] = useState<OpportunityItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_CUSTOM_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_SAVED_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedIds, setAppliedIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_APPLIED_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Apply modal state
  const [applyingOpp, setApplyingOpp] = useState<OpportunityItem | null>(null);
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [applicantNote, setApplicantNote] = useState('');

  // Post opportunity modal state (Open to public — anyone can post)
  const [isPostOpen, setIsPostOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newOrg, setNewOrg] = useState('');
  const [newType, setNewType] = useState<OpportunityItem['type']>('Commission');
  const [newDiscipline, setNewDiscipline] = useState('Visual Arts');
  const [newLocation, setNewLocation] = useState('');
  const [newComp, setNewComp] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [newContactPerson, setNewContactPerson] = useState('');
  const [newMobile, setNewMobile] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [copiedPhoneId, setCopiedPhoneId] = useState<string | null>(null);

  const allOpportunities = useMemo(
    () => [...customOpportunities, ...INITIAL_OPPORTUNITIES],
    [customOpportunities]
  );

  const filteredOpportunities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allOpportunities.filter((opp) => {
      if (selectedType !== 'All' && opp.type !== selectedType) return false;
      if (!q) return true;
      return (
        opp.title.toLowerCase().includes(q) ||
        opp.organization.toLowerCase().includes(q) ||
        opp.discipline.toLowerCase().includes(q) ||
        opp.location.toLowerCase().includes(q) ||
        (opp.contactPerson || '').toLowerCase().includes(q) ||
        (opp.mobileNumber || '').toLowerCase().includes(q) ||
        opp.description.toLowerCase().includes(q)
      );
    });
  }, [allOpportunities, selectedType, searchQuery]);

  const handleCopyMobile = (id: string, phone: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(phone).catch(() => {});
    }
    setCopiedPhoneId(id);
    showToast(`Copied contact number ${phone}`);
    window.setTimeout(() => {
      setCopiedPhoneId((prev) => (prev === id ? null : prev));
    }, 2000);
  };

  const toggleSave = (id: string) => {
    const next = savedIds.includes(id)
      ? savedIds.filter((item) => item !== id)
      : [...savedIds, id];
    setSavedIds(next);
    try {
      window.localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(next));
    } catch {
      // ignore storage limits
    }
    showToast(
      savedIds.includes(id) ? 'Removed from saved opportunities' : 'Saved to your opportunities list'
    );
  };

  const openApplyModal = (opp: OpportunityItem) => {
    setApplyingOpp(opp);
    setApplicantName(activeProfile?.artistName || activeProfile?.name || '');
    setApplicantEmail(activeProfile?.email || '');
    setApplicantNote('');
  };

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingOpp) return;
    if (!applicantName.trim() || !applicantNote.trim()) {
      showToast('Please provide your name and a brief statement of interest.');
      return;
    }

    const next = appliedIds.includes(applyingOpp.id)
      ? appliedIds
      : [...appliedIds, applyingOpp.id];
    setAppliedIds(next);
    try {
      window.localStorage.setItem(STORAGE_APPLIED_KEY, JSON.stringify(next));
    } catch {
      // ignore storage limits
    }

    showToast(`Application submitted to ${applyingOpp.organization}.`);
    setApplyingOpp(null);
  };

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newOrg.trim() || !newMobile.trim() || !newDesc.trim()) {
      showToast('Please complete the title, organization, mobile number, and description.');
      return;
    }

    if (newMobile.trim().replace(/\D/g, '').length < 7) {
      showToast('Please enter a valid mobile number so artists can reach you.');
      return;
    }

    const created: OpportunityItem = {
      id: `opp-custom-${Date.now()}`,
      title: newTitle.trim(),
      organization: newOrg.trim(),
      type: newType,
      discipline: newDiscipline.trim() || 'Multidisciplinary',
      location: newLocation.trim() || 'Remote / Global',
      compensation: newComp.trim() || 'Honorarium / Stipend',
      deadline: newDeadline.trim() || 'Rolling Admissions',
      contactPerson: newContactPerson.trim() || undefined,
      mobileNumber: newMobile.trim(),
      description: newDesc.trim(),
      requirements: 'Submit your Artistocean profile link or contact directly via mobile.',
    };

    const next = [created, ...customOpportunities];
    setCustomOpportunities(next);
    try {
      window.localStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify(next));
    } catch {
      // ignore storage limits
    }

    setNewTitle('');
    setNewOrg('');
    setNewLocation('');
    setNewComp('');
    setNewDeadline('');
    setNewContactPerson('');
    setNewMobile('');
    setNewDesc('');
    setIsPostOpen(false);
    showToast(`Published "${created.title}" to Artist Jobs.`);
  };

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-slate-900">
      {/* Editorial Hero */}
      <section className="border-b border-stone-200/90 bg-white">
        <div className="ao-card-ribbon" />
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-5 sm:pt-6 pb-12 sm:pb-16">
          <StandaloneHeroHeader theme="light" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A14B0C]">
                <Briefcase className="h-4 w-4" />
                <span>Open Calls · Residencies · Commissions</span>
              </div>
              <h1
                className="fredericka-the-great-regular font-fredericka text-4xl sm:text-5xl text-[#0B556A] tracking-wide leading-[1.1] max-w-3xl"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Artist Jobs
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                Public board for paid commissions, studio residencies, festival slots, art school roles, and creative gigs. Open to the public — anyone can post an opportunity directly.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
                <span className="font-semibold text-[#0B1E38] font-mono tabular-nums">
                  {allOpportunities.length} Active Listings
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{savedIds.length} Saved</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{appliedIds.length} Applied</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-emerald-700">Open Public Posting Enabled</span>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsPostOpen(true)}
                className="ao-btn-navy onboarding-white-text inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold transition-all cursor-pointer whitespace-nowrap"
              >
                <Plus className="h-4 w-4 text-white" />
                <span>Post Opportunities</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('awards')}
                className="ao-btn-stone inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Explore AO Awards</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filter Controls */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-stone-200">
          <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-xl overflow-x-auto no-scrollbar">
            {OPPORTUNITY_TYPES.map((type) => {
              const active = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, city, or discipline..."
              className="w-full rounded-xl border border-stone-300 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>

        {/* Opportunities List */}
        {filteredOpportunities.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-stone-200 bg-white p-12 text-center">
            <p className="text-base font-bold text-slate-900">No matching opportunities found</p>
            <p className="text-xs text-slate-500 mt-1">
              Try clearing your search filter or viewing all opportunity categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedType('All');
                setSearchQuery('');
              }}
              className="mt-4 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 ao-main-card">
            <div className="ao-card-ribbon" />
            <div className="divide-y divide-stone-200/80">
            {filteredOpportunities.map((opp) => {
              const isSaved = savedIds.includes(opp.id);
              const isApplied = appliedIds.includes(opp.id);

              return (
                <article
                  key={opp.id}
                  className="p-6 sm:p-7 flex flex-col lg:flex-row lg:items-start justify-between gap-6 hover:bg-stone-50/70 transition-colors"
                >
                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                      <span className="font-bold text-cyan-800 uppercase tracking-wider text-[11px]">
                        {opp.type}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-700">{opp.organization}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.discipline}</span>
                    </div>

                    <h2 className="text-lg sm:text-xl font-bold text-slate-950 leading-snug">
                      {opp.title}
                    </h2>

                    <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                      {opp.description}
                    </p>

                    <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span>{opp.location}</span>
                      </span>
                      <span className="font-semibold text-slate-900">{opp.compensation}</span>
                      <span className="inline-flex items-center gap-1.5 tabular-nums text-slate-500">
                        <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span>Deadline: {opp.deadline}</span>
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 pt-0.5">
                      <span className="font-semibold text-slate-700">Submission:</span>{' '}
                      {opp.requirements}
                    </p>

                    {/* Prominent Contact Person & Direct Mobile Number Strip */}
                    {opp.mobileNumber && (
                      <div className="mt-3 rounded-xl border border-[#0A2566]/18 bg-gradient-to-r from-[#EFF6FF] via-[#F8FAFC] to-[#FFFFFF] px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs max-w-2xl">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A2566] text-[#FFFFFF] shrink-0 shadow-xs">
                            <PhoneCall className="h-4.5 w-4.5 text-[#FFFFFF]" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                              <span className="font-bold uppercase tracking-[0.14em] text-[#0A2566]/75">
                                Contact Person
                              </span>
                              {opp.contactPerson && (
                                <>
                                  <span className="text-slate-300" aria-hidden="true">
                                    ·
                                  </span>
                                  <span className="inline-flex items-center gap-1 font-semibold text-slate-800 truncate">
                                    <User className="h-3 w-3 text-[#0A2566]/70 shrink-0" />
                                    <span className="truncate">{opp.contactPerson}</span>
                                  </span>
                                </>
                              )}
                            </div>
                            <a
                              href={`tel:${opp.mobileNumber}`}
                              className="mt-0.5 block font-mono text-base sm:text-lg font-extrabold tracking-wide text-[#0A2566] hover:text-cyan-700 transition-colors tabular-nums"
                            >
                              {opp.mobileNumber}
                            </a>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={`tel:${opp.mobileNumber}`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A2566] hover:bg-[#071A48] px-3.5 py-2 text-xs font-bold text-[#FFFFFF] onboarding-white-text transition-colors whitespace-nowrap"
                          >
                            <PhoneCall className="h-3.5 w-3.5 text-[#FFFFFF]" />
                            <span>Call Now</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyMobile(opp.id, opp.mobileNumber!)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              copiedPhoneId === opp.id
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-700'
                            }`}
                            title="Copy mobile number"
                          >
                            {copiedPhoneId === opp.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5 text-slate-500" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-row lg:flex-col items-center lg:items-end justify-between lg:justify-start gap-2.5 shrink-0">
                    {isApplied ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 whitespace-nowrap">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Application Sent</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openApplyModal(opp)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 px-5 py-2.5 text-xs font-bold text-[#FAF9F6] onboarding-white-text transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Apply Now</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#FAF9F6]" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleSave(opp.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isSaved
                          ? 'border-amber-300 bg-amber-50 text-amber-900'
                          : 'border-stone-300 bg-white hover:bg-stone-50 text-slate-700'
                      }`}
                    >
                      <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-amber-600 text-amber-600' : ''}`} />
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
            </div>
          </div>
        )}

        {/* Cross-link Strip to AO Mart */}
        <div className="mt-12 ao-main-card">
          <div className="ao-card-ribbon" />
          <div className="p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <img
              src="/assets/aistudio/ao-mart-logo_c9fdd1bb.svg"
              alt="AO Mart"
              className="h-9 sm:h-10 w-auto object-contain block shrink-0"
            />
            <div className="hidden sm:block h-8 w-px bg-stone-200" />
            <div>
              <h3 className="text-base font-bold text-[#0B1E38]">
                Sell original works directly from your studio
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Verified Professional Artists can list original artworks, editions, and collectibles directly on AO Mart.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCurrentView('mart')}
            className="ao-btn-navy onboarding-white-text inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Open AO Mart</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-white" />
          </button>
          </div>
        </div>
      </section>

      {/* Apply Modal */}
      {applyingOpp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
          onClick={() => setApplyingOpp(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-6 sm:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-100">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-800">
                  {applyingOpp.type} · {applyingOpp.organization}
                </p>
                <h3 className="text-lg font-bold text-slate-950 mt-0.5">{applyingOpp.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setApplyingOpp(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-stone-100 cursor-pointer"
                aria-label="Close application modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Artist / Studio Name
                </label>
                <input
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder="Your full or artist name"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={applicantEmail}
                  onChange={(e) => setApplicantEmail(e.target.value)}
                  placeholder="artist@example.com"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Statement of Interest &amp; Portfolio Highlights
                </label>
                <textarea
                  rows={4}
                  value={applicantNote}
                  onChange={(e) => setApplicantNote(e.target.value)}
                  placeholder="Share relevant works, portfolio links, or availability..."
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none resize-none"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setApplyingOpp(null)}
                  className="rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-slate-950 hover:bg-slate-800 px-5 py-2 text-xs font-bold text-[#FAF9F6] onboarding-white-text cursor-pointer"
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Post Opportunity Modal */}
      {isPostOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
          onClick={() => setIsPostOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-6 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-bold text-slate-950">Post to Artist Jobs</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Open to the public — anyone can post a job, commission, residency, or open call. Your mobile number will be shown on the listing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPostOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-stone-100 cursor-pointer"
                aria-label="Close post opportunity form"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handlePostSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Opportunity Title
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Winter Sculpture Fellowship 2026"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Host Organization / Gallery
                  </label>
                  <input
                    type="text"
                    value={newOrg}
                    onChange={(e) => setNewOrg(e.target.value)}
                    placeholder="e.g., Malabar Arts Foundation"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Opportunity Type
                  </label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as OpportunityItem['type'])}
                    className="w-full"
                  >
                    {OPPORTUNITY_TYPES.filter((t) => t !== 'All').map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Discipline
                  </label>
                  <input
                    type="text"
                    value={newDiscipline}
                    onChange={(e) => setNewDiscipline(e.target.value)}
                    placeholder="e.g., Visual Arts, Music, Theatre"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g., Mumbai / Remote"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Grant / Fee / Stipend
                  </label>
                  <input
                    type="text"
                    value={newComp}
                    onChange={(e) => setNewComp(e.target.value)}
                    placeholder="e.g., ₹1,00,000 Stipend"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Application Deadline
                  </label>
                  <input
                    type="text"
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    placeholder="e.g., 20 January 2027"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="artist-jobs-contact-person"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Contact Person Name
                  </label>
                  <input
                    id="artist-jobs-contact-person"
                    type="text"
                    value={newContactPerson}
                    onChange={(e) => setNewContactPerson(e.target.value)}
                    placeholder="e.g., Priya Nair · Coordinator"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="artist-jobs-mobile"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Contact Mobile Number <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="artist-jobs-mobile"
                    type="tel"
                    value={newMobile}
                    onChange={(e) => setNewMobile(e.target.value)}
                    placeholder="e.g., +91 98765 43210"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    required
                  />
                </div>
              </div>
              <p className="-mt-2 text-[11px] text-slate-500">
                Highlighted on the Artist Jobs listing with one-tap Call &amp; Copy buttons so artists can reach you directly.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Outline the scope, schedule, and who should apply..."
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none resize-none"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsPostOpen(false)}
                  className="rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-slate-950 hover:bg-slate-800 px-5 py-2 text-xs font-bold text-[#FAF9F6] onboarding-white-text cursor-pointer"
                >
                  Publish Opportunity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
