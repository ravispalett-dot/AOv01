import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Images,
  Mail,
  MapPin,
  Palette,
  Plus,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { getArtistOceanId, isProfessionalArtist } from '../utils/artistOceanId';
import { StandaloneHeroHeader } from './StandaloneHeroHeader';

import kidsPaintingImg from '../assets/images/awards_kids_painting_event_1795088061211.jpg';
import kidsStageHonourImg from '../assets/images/awards_kids_stage_honour_1795088059511.jpg';
import officialCertBgImg from '../assets/images/amar_ramesh_cert_bg.png';
import officialArLogoImg from '../assets/images/amar_ramesh_ar_logo.png';
import officialAoEmblemImg from '../assets/images/amar_ramesh_ao_emblem.png';
import officialAoMartWhiteImg from '../assets/images/amar_ramesh_aomart_white.png';

import { AwardKidsEvent, AwardNomination, AwardPanelContact } from '../types';

interface AwardDiscipline {
  id: string;
  number: string;
  fieldLabel: string;
  title: string;
  status: 'ongoing' | 'upcoming';
  eligibility: string;
  summary: string;
  sampleCitation: string;
}

function mapCategoryToAwardField(category?: string, fallbackField = 'FINE ARTS'): string {
  if (!category) return fallbackField;
  const c = category.trim().toLowerCase();
  if (c === 'visual art' || c.includes('paint') || c.includes('sculpt')) return 'FINE ARTS';
  if (c === 'music' || c.includes('sound') || c.includes('vocal')) return 'MUSIC & SOUND';
  if (c === 'dance' || c === 'theatre' || c.includes('stage') || c.includes('perform')) {
    return 'PERFORMING ARTS';
  }
  if (c === 'writing' || c.includes('literat') || c.includes('poet')) return 'LITERATURE & PEN';
  if (c === 'film' || c === 'photography' || c.includes('cinema')) return 'FILM & PHOTOGRAPHY';
  if (c === 'craft' || c === 'design' || c.includes('mentor')) return 'CRAFT & MENTORSHIP';
  return fallbackField;
}

interface KidsRegistration {
  id: string;
  eventId: string;
  eventTitle: string;
  childName: string;
  ageGroup: string;
  guardianName: string;
  contactInfo: string;
  registeredAt: string;
}

const KIDS_REG_STORAGE_KEY = 'artistocean_ao_kids_event_registrations';

const AWARD_DISCIPLINES: AwardDiscipline[] = [
  {
    id: 'fine-arts',
    number: '01',
    fieldLabel: 'FINE ARTS',
    title: 'Amar Ramesh Fine Arts Laureate',
    status: 'ongoing',
    eligibility:
      'Registered AO Professional painters, sculptors, printmakers, and mixed-media studio artists',
    summary:
      'Honouring enduring studio devotion, refined technique, and original visual storytelling rooted in classical mastery and contemporary artistic expression.',
    sampleCitation:
      'In recognition of outstanding creative distinction, dedicated craftsmanship, and lasting contribution to the discipline of Fine Arts across regional and national galleries.',
  },
  {
    id: 'music-sound',
    number: '02',
    fieldLabel: 'MUSIC & SOUND',
    title: 'Classical, Folk & Contemporary Music Honour',
    status: 'upcoming',
    eligibility:
      'Registered AO Professional vocalists, instrumentalists, composers, and Music Bands',
    summary:
      'Celebrating melodic discipline, live ensemble excellence, and acoustic compositions that carry musical heritage forward with originality.',
    sampleCitation:
      'In recognition of remarkable musical artistry, vocal and instrumental command, and original contributions enriching the living traditions of Music & Sound.',
  },
  {
    id: 'performing-arts',
    number: '03',
    fieldLabel: 'PERFORMING ARTS',
    title: 'Stage, Movement & Theatre Distinction',
    status: 'upcoming',
    eligibility:
      'Registered AO Professional dancers, choreographers, playwrights, and stage directors',
    summary:
      'Recognising disciplined stagecraft, evocative movement choreography, and dramatic works that bring communities together through live performance.',
    sampleCitation:
      'In recognition of expressive mastery in movement and dramaturgy, elevating stage performance and inspiring emerging practitioners in Performing Arts.',
  },
  {
    id: 'literature-writing',
    number: '04',
    fieldLabel: 'LITERATURE & PEN',
    title: 'Literary Voice & Poetic Craft Citation',
    status: 'upcoming',
    eligibility:
      'Registered AO Professional poets, essayists, fiction writers, cultural historians, and playwrights',
    summary:
      'Supporting original literary craft, lyric prose, and cultural documentation written in regional languages and contemporary English.',
    sampleCitation:
      'In recognition of luminous literary expression, intellectual rigour, and cultural resonance achieved through the enduring craft of the written word.',
  },
  {
    id: 'cinema-lens',
    number: '05',
    fieldLabel: 'FILM & PHOTOGRAPHY',
    title: 'Independent Cinema & Documentary Frame Honour',
    status: 'upcoming',
    eligibility:
      'Registered AO Professional filmmakers, cinematographers, and documentary photographers',
    summary:
      'Honouring visual chroniclers creating humanist cinema, documentary essays, and archival photography with unmistakable directorial voice.',
    sampleCitation:
      'In recognition of visionary visual storytelling, compositional discipline, and commitment to independent cinema and documentary photography.',
  },
  {
    id: 'craft-academia',
    number: '06',
    fieldLabel: 'CRAFT & MENTORSHIP',
    title: 'Living Heritage Atelier & Art School Award',
    status: 'upcoming',
    eligibility:
      'Registered AO Professional master artisans, ceramicists, textile weavers, and Art Schools',
    summary:
      'Celebrating master craftspeople and art educators sustaining tactile material lineages and mentoring the next generation of creators.',
    sampleCitation:
      'In recognition of lifelong stewardship of handmade craft traditions and tireless mentorship nurturing emerging independent artists.',
  },
];

const CEREMONY_MILESTONES = [
  {
    step: '01',
    title: 'Open Nominations',
    date: 'Now – 25 Jan 2027',
    detail:
      'Self-nominations, peer citations, and Art School recommendations accepted across all 6 disciplines.',
  },
  {
    step: '02',
    title: 'Curatorial & Jury Review',
    date: 'February 2027',
    detail:
      'Independent jury of senior painters, musicians, theatre directors, and gallery curators evaluates portfolios.',
  },
  {
    step: '03',
    title: 'Laureate Shortlist',
    date: '10 March 2027',
    detail:
      'Finalists announced across Artistocean and featured in the AO Awards editorial dossier.',
  },
  {
    step: '04',
    title: 'Awards Ceremony & Certificate',
    date: 'April 2027',
    detail:
      'Presentation of the official Amar Ramesh Awards Certificate of Achievement and featured curation on Artistocean & AO Mart.',
  },
];

/** Geometric AR + Artist Palette & Brush monogram echoing the official Amar Ramesh Awards flyer */
const AmarRameshEmblem: React.FC<{ className?: string }> = ({ className = 'h-14 w-auto' }) => (
  <svg
    viewBox="0 0 210 88"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 76L44 12H58L90 76H74L67.5 62H45.5L52 49H61.5L51 27L28 76H12Z"
      fill="#FFFFFF"
    />
    <rect x="46" y="65" width="12" height="11" rx="1.5" fill="#FFFFFF" />
    <path
      d="M92 12H121C135 12 144 20 144 33C144 43 138 50 128 53L146 76H128L111 54H105V42H119C125 42 129 38.5 129 33C129 27.5 125 24 119 24H105V76H92V12Z"
      fill="#FFFFFF"
    />
    <path
      d="M174 36C159 36 148 46.5 148 59.5C148 70.5 156.5 78 166.5 78C171.5 78 175 75 175 71.5C175 69.5 174 68 174 66.5C174 64.5 176 63 178.5 63H183.5C192.5 63 199 56.5 199 48.5C199 41 188 36 174 36Z"
      stroke="#FFFFFF"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="161" cy="54" r="3" fill="#FFFFFF" />
    <circle cx="171" cy="46" r="3" fill="#FFFFFF" />
    <circle cx="183" cy="49" r="3" fill="#FFFFFF" />
    <circle cx="163" cy="65" r="3" fill="#FFFFFF" />
    <path
      d="M198 30L178 68C176.5 71 173.5 73.5 170 74.5C171 71 172.5 68 175.5 65.5L195 28L198 30Z"
      fill="#FFFFFF"
    />
  </svg>
);

/** Iconic Treble-Clef + Paintbrush / Nib Quill vertical motif directly inspired by the flyer */
const TrebleBrushQuillMotif: React.FC<{ className?: string }> = ({ className = 'h-48 w-auto' }) => (
  <svg
    viewBox="0 0 88 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M21 6C24 14 27 19 25 26C23 30 19 30 17 26C14 21 17 13 21 6Z"
      fill="#FFFFFF"
    />
    <path d="M22 28L26 39" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
    <path
      d="M26 39C40 52 54 68 50 92C46 116 20 124 22 148C24 170 48 180 65 168C79 158 80 135 64 125C51 117 36 125 36 139C36 149 44 156 53 155"
      stroke="#FFFFFF"
      strokeWidth="4.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M27 42L68 188" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M62 184L74 181L77 212L60 194L62 184Z" fill="#FFFFFF" />
    <path d="M69 194L75 208" stroke="#5C0B1C" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="68.5" cy="192" r="2" fill="#5C0B1C" />
  </svg>
);

/** Stylized tonal deep wine & cherry rose garden silhouette grounding the ceremonial bands */
const CrimsonRoseGardenBorder: React.FC = () => (
  <svg
    viewBox="0 0 1440 130"
    preserveAspectRatio="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full h-12 sm:h-16 block pointer-events-none select-none opacity-50"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="roseFade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4A0817" stopOpacity="0.12" />
        <stop offset="100%" stopColor="#26040C" stopOpacity="0.95" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="1440" height="130" fill="url(#roseFade)" />
    {[
      45, 115, 190, 265, 345, 420, 505, 585, 670, 755, 840, 925, 1010, 1095, 1180, 1260, 1345, 1405,
    ].map((x, i) => {
      const h = 42 + (i % 4) * 16;
      const y = 130 - h;
      const r = 14 + (i % 3) * 4;
      return (
        <g key={x}>
          <path
            d={`M${x} 130 Q${x + (i % 2 === 0 ? 6 : -6)} ${y + h * 0.5} ${x} ${y + r * 0.5}`}
            stroke="#2B040D"
            strokeWidth="3"
            fill="none"
          />
          <ellipse
            cx={x - 10}
            cy={y + h * 0.55}
            rx="9"
            ry="4"
            transform={`rotate(-25 ${x - 10} ${y + h * 0.55})`}
            fill="#360510"
          />
          <ellipse
            cx={x + 10}
            cy={y + h * 0.7}
            rx="9"
            ry="4"
            transform={`rotate(22 ${x + 10} ${y + h * 0.7})`}
            fill="#360510"
          />
          <circle cx={x} cy={y} r={r} fill="#460816" />
          <circle cx={x - r * 0.25} cy={y - r * 0.15} r={r * 0.68} fill="#620E20" />
          <circle cx={x + r * 0.2} cy={y - r * 0.1} r={r * 0.55} fill="#7B1328" />
          <circle cx={x} cy={y - r * 0.2} r={r * 0.32} fill="#961C34" />
        </g>
      );
    })}
  </svg>
);

/** Official Amar Ramesh Awards Certificate of Achievement Plate matching the official PDF design & text */
const OfficialCertificatePlate: React.FC<{
  recipientName: string;
  fieldLabel: string;
  citation: string;
  compact?: boolean;
}> = ({ recipientName, fieldLabel, citation }) => {
  const displayRecipient = recipientName.trim() || 'Mr. Mohan Kumar';
  const fieldLower = fieldLabel.toLowerCase();

  return (
    <div className="w-full @container">
      <div
        className="relative w-full aspect-[1240/1754] overflow-hidden rounded-xl shadow-[0_20px_50px_rgba(20,2,6,0.5)] ring-1 ring-[#F7DCE2]/25 select-none bg-[#B8060B]"
        aria-label={`Amar Ramesh Awards Certificate of Achievement preview for ${displayRecipient} in ${fieldLabel}`}
      >
        {/* Official Crimson Gradient, Rose Garden & Bottom Ribbon Artwork from PDF */}
        <img
          src={resolveSafeImageUrl(officialCertBgImg)}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover pointer-events-none"
        />

        {/* Delicate Top-Left Sweeping White Arc & Bottom-Right Ribbon Highlight */}
        <svg
          viewBox="0 0 1240 1754"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute inset-0 h-full w-full pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M0 198 Q182 114 358 0"
            stroke="#FFFFFF"
            strokeOpacity="0.82"
            strokeWidth="2.6"
          />
          <path
            d="M428 1754 Q885 1695 1240 1602"
            stroke="#FFFFFF"
            strokeOpacity="0.72"
            strokeWidth="2.4"
          />
        </svg>

        {/* Foreground Flex-Column Flow scaled proportionally to plate width via cqw */}
        <div className="relative z-10 flex h-full w-full flex-col justify-between pt-[4.2%] pb-[28.5%]">
          {/* Top Header Block */}
          <div className="shrink-0 flex flex-col items-center text-center px-[7%]">
            <img
              src={resolveSafeImageUrl(officialArLogoImg)}
              alt="AR Amar Ramesh Awards Emblem"
              className="h-[12.2cqw] w-auto object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.25)]"
            />

            <h2 className="mt-[1.5cqw] font-extrabold uppercase tracking-[0.06em] text-[length:3.5cqw] leading-none text-[#FFFFFF] onboarding-white-text">
              AMAR RAMESH AWARDS
            </h2>

            {/* Crisp Horizontal White Hairline Rule */}
            <div className="w-[62%] h-px bg-[#FFFFFF]/85 my-[1.8cqw]" aria-hidden="true" />

            <p className="fredericka-the-great-regular font-fredericka font-normal tracking-wide text-[length:5.4cqw] leading-[1.15] text-[#FFFFFF] onboarding-white-text">
              Certificate of Achievement
            </p>

            <p className="mt-[0.7cqw] font-normal text-[length:2.9cqw] leading-[1.2] text-[#FFFFFF] onboarding-white-text">
              In the Field of{' '}
              <strong className="font-extrabold uppercase tracking-wide text-[#FFFFFF] onboarding-white-text">
                {fieldLabel}
              </strong>
            </p>
          </div>

          {/* Middle Certification Block with Left Graphic Motif & Vertical White Accent Line */}
          <div className="my-auto flex items-center pl-[5%] pr-[6.5%] py-[1.2cqw]">
            <div className="w-[17.5%] shrink-0 flex items-center justify-center pr-[2cqw]">
              <TrebleBrushQuillMotif className="h-[37cqw] w-auto max-w-full opacity-95 drop-shadow-[0_2px_8px_rgba(40,4,10,0.3)]" />
            </div>

            <div className="flex-1 min-w-0 border-l border-[#FFFFFF]/90 pl-[3cqw] py-[0.5cqw] text-left space-y-[1.7cqw]">
              <div>
                <p className="font-medium text-[length:2.85cqw] leading-[1.35] text-[#FFFFFF] onboarding-white-text drop-shadow-[0_1px_2px_rgba(60,0,10,0.45)]">
                  This is to Certify that,
                </p>
                <p className="fredericka-the-great-regular font-fredericka font-normal text-[#FFFFFF] onboarding-white-text tracking-wide break-words mt-[0.5cqw] text-[length:5.2cqw] leading-[1.14] drop-shadow-[0_1px_3px_rgba(60,0,10,0.4)]">
                  {displayRecipient}
                </p>
              </div>

              <div className="pt-[0.4cqw] space-y-[1.35cqw]">
                <p className="font-medium text-[length:2.8cqw] leading-[1.46] tracking-[0.01em] text-[#FFFFFF] onboarding-white-text drop-shadow-[0_1px_2px_rgba(60,0,10,0.45)]">
                  {citation}
                </p>
                <p className="font-medium text-[length:2.8cqw] leading-[1.46] tracking-[0.01em] text-[#FFFFFF] onboarding-white-text drop-shadow-[0_1px_2px_rgba(60,0,10,0.45)]">
                  Conferred under the ArtistOcean Cultural Honour Roll for excellence, perseverance, and creative leadership in {fieldLower}.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Co-Branding Lockup */}
          <div className="shrink-0 flex items-center justify-center mt-[1.4cqw] gap-[3.6cqw] px-[5%]">
            <img
              src={resolveSafeImageUrl(officialAoEmblemImg)}
              alt="ArtistOcean"
              className="h-[9.8cqw] w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]"
            />
            <span className="w-px h-[7.6cqw] bg-[#FFFFFF]/85 shrink-0" aria-hidden="true" />
            <img
              src={resolveSafeImageUrl(officialAoMartWhiteImg)}
              alt="AO Mart by ArtistOcean"
              className="h-[7.8cqw] w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const AOAwardsPage: React.FC = () => {
  const {
    creators,
    setCurrentView,
    navigateToProfile,
    showToast,
    activeProfile,
    isAdmin,
    submitAwardNomination,
    submitAwardPanelContact,
    awardPastEvents,
    awardKidsEvents,
  } = useApp();

  // Interactive Certificate of Achievement preview state
  const [previewDisciplineId, setPreviewDisciplineId] = useState<string>('fine-arts');
  const [previewRecipientName, setPreviewRecipientName] = useState<string>('Mr. Mohan Kumar');

  // Earlier Events Post Gallery viewer state (driven live from Admin Console)
  const [viewingPostId, setViewingPostId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number>(0);

  // Kids Events filter & registration state (driven live from Admin Console)
  const [kidsAgeFilter, setKidsAgeFilter] = useState<'all' | '5-8' | '9-12' | '13-15'>('all');
  const [registeringKidsEvent, setRegisteringKidsEvent] = useState<AwardKidsEvent | null>(null);
  const [childName, setChildName] = useState('');
  const [childAgeGroup, setChildAgeGroup] = useState('Ages 5–8');
  const [guardianName, setGuardianName] = useState('');
  const [guardianContact, setGuardianContact] = useState('');
  const [kidsRegistrations, setKidsRegistrations] = useState<KidsRegistration[]>(() => {
    try {
      const saved = window.localStorage.getItem(KIDS_REG_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Nomination modal state (Step 1: AO ID lookup & confirm -> Step 2: Citation & Body of Work -> Step 3: Success)
  const [isNominationOpen, setIsNominationOpen] = useState(false);
  const [nomineeAoId, setNomineeAoId] = useState('');
  const [presetDiscipline, setPresetDiscipline] = useState('FINE ARTS');
  const [isArtistConfirmed, setIsArtistConfirmed] = useState(false);
  const [nomineeRationale, setNomineeRationale] = useState('');
  const [nominationError, setNominationError] = useState('');
  const [submittedNomination, setSubmittedNomination] = useState<AwardNomination | null>(null);
  const [copiedDisciplineId, setCopiedDisciplineId] = useState<string | null>(null);

  // Contact Awards Panel modal state (persisted to Admin Panel -> Contact Panel Inbox)
  const [isContactPanelOpen, setIsContactPanelOpen] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactMobile, setContactMobile] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactContent, setContactContent] = useState('');
  const [contactError, setContactError] = useState('');
  const [submittedContact, setSubmittedContact] = useState<AwardPanelContact | null>(null);

  const ongoingDisciplines = useMemo(
    () => AWARD_DISCIPLINES.filter((d) => d.status === 'ongoing'),
    []
  );

  const upcomingDisciplines = useMemo(
    () => AWARD_DISCIPLINES.filter((d) => d.status === 'upcoming'),
    []
  );

  const registeredProfessionalArtists = useMemo(
    () => creators.filter((c) => isProfessionalArtist(c.userType)),
    [creators]
  );

  const cleanedNomineeAoId = nomineeAoId.trim().toUpperCase();

  const matchedProfessionalArtist = useMemo(() => {
    if (cleanedNomineeAoId.length < 6) return null;
    return (
      registeredProfessionalArtists.find(
        (c) => (c.aoId || getArtistOceanId(c)).toUpperCase() === cleanedNomineeAoId
      ) || null
    );
  }, [cleanedNomineeAoId, registeredProfessionalArtists]);

  const matchedNonProfessionalCreator = useMemo(() => {
    if (matchedProfessionalArtist || cleanedNomineeAoId.length < 6) return null;
    return (
      creators.find(
        (c) =>
          !isProfessionalArtist(c.userType) &&
          (c.aoId || getArtistOceanId(c)).toUpperCase() === cleanedNomineeAoId
      ) || null
    );
  }, [cleanedNomineeAoId, creators, matchedProfessionalArtist]);

  const fetchedArtistDetails = useMemo(() => {
    if (!matchedProfessionalArtist) return null;
    const name =
      matchedProfessionalArtist.artistName || matchedProfessionalArtist.name || 'Registered Artist';
    const fieldOfAchievement = mapCategoryToAwardField(
      matchedProfessionalArtist.primaryCategory,
      presetDiscipline
    );
    const cityState =
      [
        matchedProfessionalArtist.cityVillage || matchedProfessionalArtist.locality,
        matchedProfessionalArtist.state || matchedProfessionalArtist.region,
      ]
        .filter(Boolean)
        .join(', ') ||
      matchedProfessionalArtist.country ||
      'India';

    return {
      profileId: matchedProfessionalArtist.id,
      aoId: (
        matchedProfessionalArtist.aoId || getArtistOceanId(matchedProfessionalArtist)
      ).toUpperCase(),
      name,
      avatar: matchedProfessionalArtist.avatar,
      primaryCategory: matchedProfessionalArtist.primaryCategory,
      fieldOfAchievement,
      cityState,
    };
  }, [matchedProfessionalArtist, presetDiscipline]);

  const activeDiscipline = useMemo(
    () => AWARD_DISCIPLINES.find((d) => d.id === previewDisciplineId) || AWARD_DISCIPLINES[0],
    [previewDisciplineId]
  );

  const viewingGalleryPost = useMemo(
    () => (viewingPostId ? awardPastEvents.find((ev) => ev.id === viewingPostId) || null : null),
    [awardPastEvents, viewingPostId]
  );

  const filteredKidsEvents = useMemo(() => {
    if (kidsAgeFilter === 'all') return awardKidsEvents;
    return awardKidsEvents.filter(
      (ev) => ev.ageBucket === kidsAgeFilter || ev.ageBucket === 'all'
    );
  }, [awardKidsEvents, kidsAgeFilter]);

  // Pull real creator awards from registered profiles on Artistocean
  const creatorHonors = useMemo(() => {
    const list: Array<{
      id: string;
      creatorId: string;
      artistName: string;
      discipline: string;
      location: string;
      avatar: string;
      awardTitle: string;
      year: string;
      description: string;
    }> = [];

    creators.forEach((creator) => {
      if (Array.isArray(creator.awards) && creator.awards.length > 0) {
        const locationLabel =
          [
            creator.cityVillage || creator.locality,
            creator.state || creator.region,
            creator.country,
          ]
            .filter(Boolean)
            .slice(0, 2)
            .join(', ') || 'Global';
        creator.awards.forEach((aw) => {
          list.push({
            id: `${creator.id}-${aw.id}`,
            creatorId: creator.id,
            artistName: creator.artistName || creator.name,
            discipline: creator.primaryCategory || 'Fine Arts',
            location: locationLabel,
            avatar: creator.avatar,
            awardTitle: aw.awardName,
            year: aw.awardedYear || aw.awardGrantedYear || '2026',
            description: aw.awardDescription || creator.primaryCategory || 'Artistocean Honour',
          });
        });
      }
    });
    return list.slice(0, 6);
  }, [creators]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openGalleryPost = (eventId: string, initialPhotoIndex = 0) => {
    setViewingPostId(eventId);
    setLightboxIndex(initialPhotoIndex);
  };

  const closeGalleryPost = () => {
    setViewingPostId(null);
    setLightboxIndex(0);
  };

  const resetNominationModalState = (presetField?: string) => {
    setPresetDiscipline(presetField || 'FINE ARTS');
    setNomineeAoId('');
    setIsArtistConfirmed(false);
    setNomineeRationale('');
    setNominationError('');
    setSubmittedNomination(null);
  };

  const openContactPanelModal = () => {
    setContactName(activeProfile?.artistName || activeProfile?.name || '');
    setContactMobile('');
    setContactSubject('');
    setContactContent('');
    setContactError('');
    setSubmittedContact(null);
    setIsContactPanelOpen(true);
  };

  const closeContactPanelModal = () => {
    setIsContactPanelOpen(false);
    setContactError('');
  };

  const handleContactPanelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim()) {
      setContactError('Please enter your Name.');
      return;
    }
    if (!contactMobile.trim() || contactMobile.trim().replace(/\D/g, '').length < 7) {
      setContactError('Please enter a valid Mobile Number.');
      return;
    }
    if (!contactSubject.trim()) {
      setContactError('Please enter a Subject.');
      return;
    }
    if (!contactContent.trim()) {
      setContactError('Please enter your message in the Content field.');
      return;
    }

    const saved = submitAwardPanelContact({
      name: contactName.trim(),
      mobileNumber: contactMobile.trim(),
      subject: contactSubject.trim(),
      content: contactContent.trim(),
    });

    if (!saved) {
      setContactError('Unable to submit your enquiry. Please check all fields and try again.');
      return;
    }

    setContactError('');
    setSubmittedContact(saved);
  };

  const openNominationModal = (presetField?: string, _presetName?: string) => {
    resetNominationModalState(presetField);
    setIsNominationOpen(true);
  };

  const closeNominationModal = () => {
    setIsNominationOpen(false);
    setSubmittedNomination(null);
    setNominationError('');
  };

  const handleConfirmArtistDetails = () => {
    setNominationError('');
    if (!fetchedArtistDetails) {
      setNominationError(
        'Please enter a valid registered AO Professional Artist ID so we can fetch and verify the artist details first.'
      );
      return;
    }
    setIsArtistConfirmed(true);
  };

  const handleShareDiscipline = async (item: AwardDiscipline) => {
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/ao-awards#${item.status === 'ongoing' ? 'ao-ongoing-category' : 'ao-categories'}`
        : 'https://artistocean.com/ao-awards';
    const statusLabel =
      item.status === 'ongoing' ? 'Ongoing 2026 Art Discipline' : 'Upcoming 2026 Category';
    const shareTitle = `Invite to Nominate · ${item.fieldLabel} — Amar Ramesh Awards`;
    const shareText = `You're invited to nominate a registered Artistocean Professional Artist for the Amar Ramesh Awards — ${item.fieldLabel} (${item.title}) [${statusLabel}]. Note: Only Professional Artists registered on Artistocean with a valid AO Professional Artist ID are eligible.\n\nNominate here: ${shareUrl}`;

    let sharedViaNative = false;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        sharedViaNative = true;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    if (!sharedViaNative) {
      try {
        await navigator.clipboard.writeText(shareText);
      } catch {
        // Fallback if clipboard API is unavailable
      }
      setCopiedDisciplineId(item.id);
      window.setTimeout(() => {
        setCopiedDisciplineId((prev) => (prev === item.id ? null : prev));
      }, 2400);
      showToast(
        `Nomination invite copied for ${item.fieldLabel} — share it to invite nominations.`
      );
    } else {
      showToast(`Shared nomination invite for ${item.fieldLabel}.`);
    }
  };

  const handleSubmitNomination = (e: React.FormEvent) => {
    e.preventDefault();
    setNominationError('');

    if (!fetchedArtistDetails || !isArtistConfirmed) {
      setNominationError(
        'Please enter an AO Professional Artist ID and confirm the fetched artist details first.'
      );
      return;
    }

    if (nomineeRationale.trim().length < 10) {
      setNominationError(
        'Please enter a meaningful Citation & Body of Work (at least 10 characters) before submitting.'
      );
      return;
    }

    const created = submitAwardNomination({
      nomineeAoId: fetchedArtistDetails.aoId,
      nomineeProfileId: fetchedArtistDetails.profileId,
      nomineeName: fetchedArtistDetails.name,
      nomineeAvatar: fetchedArtistDetails.avatar,
      discipline: fetchedArtistDetails.fieldOfAchievement,
      location: fetchedArtistDetails.cityState,
      rationale: nomineeRationale.trim(),
    });

    if (created) {
      setSubmittedNomination(created);
      setNomineeRationale('');
    }
  };

  const openKidsRegistration = (event: AwardKidsEvent) => {
    setRegisteringKidsEvent(event);
    setChildAgeGroup(event.ageGroup === 'All Ages (5–15)' ? 'Ages 9–12' : event.ageGroup);
    if (!guardianName && activeProfile) {
      setGuardianName(activeProfile.name || activeProfile.artistName || '');
      setGuardianContact(activeProfile.email || activeProfile.mobileNumber || '');
    }
  };

  const handleKidsRegistrationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!registeringKidsEvent) return;
    if (!childName.trim() || !guardianName.trim() || !guardianContact.trim()) {
      showToast('Please fill in child name, parent/guardian name, and contact info.');
      return;
    }

    const entry: KidsRegistration = {
      id: `kids-reg-${Date.now()}`,
      eventId: registeringKidsEvent.id,
      eventTitle: registeringKidsEvent.title,
      childName: childName.trim(),
      ageGroup: childAgeGroup,
      guardianName: guardianName.trim(),
      contactInfo: guardianContact.trim(),
      registeredAt: new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date()),
    };

    const next = [entry, ...kidsRegistrations];
    setKidsRegistrations(next);
    try {
      window.localStorage.setItem(KIDS_REG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota
    }

    setChildName('');
    setRegisteringKidsEvent(null);
    showToast(`Registered ${entry.childName} for ${entry.eventTitle}.`);
  };

  const registeredKidsEventIds = useMemo(
    () => new Set(kidsRegistrations.map((r) => r.eventId)),
    [kidsRegistrations]
  );

  return (
    <div className="min-h-screen bg-[#340510] text-[#FDF2F4]">
      {/* ================================================================= */}
      {/* 1. CEREMONIAL CHERRY & DEEP WINE HERO (COMPACT, NO CERTIFICATE)   */}
      {/* ================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#8E142B] via-[#660D20] to-[#3A0612]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-5 sm:pt-6 pb-4 sm:pb-6 relative z-10">
          <StandaloneHeroHeader theme="crimson" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            {/* Main Ceremonial Editorial Block */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center gap-3.5">
                <AmarRameshEmblem className="h-10 sm:h-12 w-auto" />
                <div className="h-6 w-px bg-[#F7DCE2]/30 hidden sm:block" aria-hidden="true" />
                <p className="hidden sm:block text-xs font-bold uppercase tracking-[0.22em] text-[#FDE68A]">
                  ArtistOcean Annual Cultural Honour
                </p>
              </div>

              <div className="space-y-2">
                <h1 className="fredericka-the-great-regular hero-banner-title font-fredericka text-3xl sm:text-5xl lg:text-[54px] tracking-wide uppercase text-[#FFFFFF] onboarding-white-text leading-[1.06]">
                  Amar Ramesh Awards
                </h1>
                <p className="text-lg sm:text-xl font-light text-[#FDF2F4] tracking-wide">
                  Certificate of Achievement{' '}
                  <span className="block sm:inline font-normal text-[#F7DCE2]">
                    in the Field of{' '}
                    <strong className="font-bold text-[#FFFFFF] onboarding-white-text tracking-wider">
                      FINE ARTS
                    </strong>
                  </span>
                </p>
              </div>

              <p className="text-sm text-[#F7DCE2]/92 leading-relaxed max-w-2xl">
                Presented by Artistocean to honour dedicated painters, musicians, stage performers, writers, filmmakers, master artisans, and young fine arts prodigies whose creative discipline uplifts cultural life.
              </p>

              {/* Primary CTA + Secondary Anchor */}
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openNominationModal('FINE ARTS')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] hover:bg-[#FDF2F4] px-6 py-2.5 text-sm font-extrabold text-[#660D20] shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-4 w-4 text-[#660D20]" />
                  <span>Nominate an Artist</span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('ao-earlier-events')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#F7DCE2]/35 bg-[#3A0612]/55 hover:bg-[#3A0612]/80 px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] onboarding-white-text transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Earlier Events &amp; Gallery</span>
                  <ArrowRight className="h-4 w-4 text-[#F7DCE2]" />
                </button>
              </div>

              {/* Clean Unboxed Metadata Strip */}
              <div className="pt-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-[#F7DCE2]/90">
                <span className="font-semibold text-[#FFFFFF] onboarding-white-text tabular-nums">
                  6 Creative Fields
                </span>
                <span aria-hidden="true">·</span>
                <span>Juried Annual Recognition</span>
                <span aria-hidden="true">·</span>
                <span>Junior Kids Events &amp; Signed Archival Certificate</span>
              </div>
            </div>

            {/* Official ArtistOcean Peacock Feather Award Trophy Showcase */}
            <div className="lg:col-span-4 flex justify-center lg:justify-end items-center">
              <div className="relative w-[205px] sm:w-[235px] lg:w-[255px]">
                {/* Warm golden ceremonial backlight glow */}
                <div
                  className="pointer-events-none absolute -inset-3 rounded-3xl bg-gradient-to-b from-[#FDE68A]/25 via-[#D4AF37]/12 to-transparent blur-2xl"
                  aria-hidden="true"
                />
                <div className="relative overflow-hidden rounded-2xl border border-[#FDE68A]/40 bg-[#120D1F] shadow-[0_22px_50px_rgba(18,2,8,0.65)] ring-1 ring-[#FFFFFF]/10">
                  <img
                    src="/assets/aistudio/Peacock_Feather_Artist_Ocean_Award_1__ef56489c.png"
                    alt="Official ArtistOcean Peacock Feather Award Trophy"
                    className="w-full h-auto block object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <CrimsonRoseGardenBorder />
      </section>

      {/* ================================================================= */}
      {/* 2. ONGOING ART DISCIPLINE — PROMINENT FEATURED SPOTLIGHT BAND     */}
      {/* ================================================================= */}
      <section
        id="ao-ongoing-category"
        className="border-y-2 border-[#8E142B]/30 bg-[#FBF2F4] text-[#3A0612] scroll-mt-20"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 sm:py-12">
          {/* Prominent Ceremonial Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b-2 border-[#8E142B]/18">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#8E142B]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#8E142B] animate-pulse" aria-hidden="true" />
                <span>Now Open · 2026 Featured Award Cycle</span>
              </div>
              <h2 className="fredericka-the-great-regular font-fredericka text-3xl sm:text-4xl lg:text-[42px] text-[#3A0612] tracking-wide leading-[1.08]">
                Ongoing Art Discipline
              </h2>
            </div>

            <div className="rounded-xl border border-[#8E142B]/25 bg-white/80 px-4 py-3 max-w-md flex items-start gap-2.5 shadow-xs">
              <ShieldCheck className="h-5 w-5 text-[#8E142B] shrink-0 mt-0.5" />
              <p className="text-xs text-[#4A0D1C] leading-relaxed">
                Only Professional Artists registered on Artistocean with a valid{' '}
                <strong className="font-bold text-[#3A0612]">
                  AO Professional Artist ID
                </strong>{' '}
                are eligible to be nominated in this discipline.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            {ongoingDisciplines.map((item) => {
              const isCopied = copiedDisciplineId === item.id;
              return (
                <article
                  key={item.id}
                  className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#8E142B] via-[#660D20] to-[#340510] p-6 sm:p-8 lg:p-9 border border-[#FDE68A]/35 border-l-4 border-l-[#FDE68A] shadow-xl shadow-[#3A0612]/18"
                >
                  {/* Subtle decorative crest glow */}
                  <div
                    className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#FDE68A]/10 blur-3xl"
                    aria-hidden="true"
                  />

                  <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-center">
                    <div className="lg:col-span-8 space-y-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FDE68A] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-[#3A0612]">
                          <Award className="h-3.5 w-3.5 text-[#660D20]" />
                          <span>
                            {item.number}. {item.fieldLabel}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#FDE68A]/45 bg-[#2B040D]/60 px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-[#FDE68A]">
                          <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                          <span>Accepting 2026 Nominations Now</span>
                        </span>
                      </div>

                      <h3 className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl lg:text-[36px] text-[#FFFFFF] onboarding-white-text tracking-wide leading-tight">
                        {item.title}
                      </h3>

                      <p className="text-sm sm:text-base text-[#FDF2F4]/95 leading-relaxed max-w-2xl">
                        {item.summary}
                      </p>

                      <div className="rounded-xl bg-[#26040C]/65 border border-[#F7DCE2]/18 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#FDE68A]">
                            Discipline Scope
                          </p>
                          <p className="mt-1 text-[#FFFFFF]/95 onboarding-white-text leading-relaxed">
                            {item.eligibility}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#FDE68A]">
                            Nomination Requirement
                          </p>
                          <p className="mt-1 text-[#FFFFFF]/95 onboarding-white-text leading-relaxed">
                            Registered Artistocean Professional Artist (AO Professional Artist ID required)
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-4 flex flex-col gap-3 lg:items-stretch lg:border-l lg:border-[#F7DCE2]/18 lg:pl-7">
                      <div className="space-y-1 mb-1">
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FDE68A]">
                          Official 2026 Call
                        </p>
                        <p className="text-xs text-[#F7DCE2]/90 leading-relaxed">
                          Submit a deserving Professional Artist for confidential jury evaluation in {item.fieldLabel}.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => openNominationModal(item.fieldLabel)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] hover:bg-[#FDF2F4] px-6 py-3.5 text-sm sm:text-base font-extrabold text-[#660D20] shadow-md transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="h-4 w-4 text-[#660D20]" />
                        <span>Nominate in {item.fieldLabel}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleShareDiscipline(item)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#F7DCE2]/35 bg-[#2B040D]/60 hover:bg-[#2B040D]/85 px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] onboarding-white-text transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-4 w-4 text-emerald-300" />
                            <span>Invite Link Copied</span>
                          </>
                        ) : (
                          <>
                            <Share2 className="h-4 w-4 text-[#F7DCE2]" />
                            <span>Share &amp; Invite to Nominate</span>
                          </>
                        )}
                      </button>

                      <p className="text-xs text-[#F7DCE2]/75 text-center">
                        Confidential jury review · Official signed archival certificate
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. INTERACTIVE CERTIFICATE PREVIEW — SOLID DEEP VELVET WINE       */}
      {/* ================================================================= */}
      <section
        id="ao-certificate-preview"
        className="border-b border-[#F7DCE2]/12 bg-[#3B0613] scroll-mt-24"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left 6 Cols: Official Amar Ramesh Awards Certificate of Achievement Preview */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="w-full max-w-[460px] rounded-2xl bg-[#26040C] p-2.5 border border-[#F7DCE2]/20">
                <OfficialCertificatePlate
                  recipientName={previewRecipientName}
                  fieldLabel={activeDiscipline.fieldLabel}
                  citation={activeDiscipline.sampleCitation}
                />
              </div>
            </div>

            {/* Right 6 Cols: Customize & Nominate Controls */}
            <div className="lg:col-span-6 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FDE68A]">
                  Official Citation Preview
                </p>
                <h2 className="fredericka-the-great-regular font-fredericka mt-1 text-2xl sm:text-3xl text-[#FFFFFF] onboarding-white-text tracking-wide leading-tight">
                  See the Certificate of Achievement in Your Discipline
                </h2>
                <p className="mt-1.5 text-sm text-[#F7DCE2]/88 leading-relaxed">
                  Select any Fine Arts field and enter an artist&apos;s name below to preview the official Amar Ramesh Awards citation format before submitting a nomination.
                </p>
              </div>

              <div className="space-y-3.5 rounded-2xl border border-[#F7DCE2]/18 bg-[#2A040D] p-5">
                <div>
                  <label
                    htmlFor="certificate-recipient-input"
                    className="block text-xs font-semibold text-[#F7DCE2] mb-1.5"
                  >
                    Preview Recipient Name
                  </label>
                  <input
                    id="certificate-recipient-input"
                    type="text"
                    value={previewRecipientName}
                    onChange={(e) => setPreviewRecipientName(e.target.value)}
                    placeholder="e.g., Mr. Mohan Kumar"
                    className="w-full rounded-xl border border-[#F7DCE2]/30 bg-[#FFF9FA] px-3.5 py-2 text-sm font-medium text-[#2A050D] placeholder:text-[#7A1126]/50 focus:border-[#FDE68A] focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#F7DCE2] mb-1.5">
                    Select Field of Achievement
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {AWARD_DISCIPLINES.map((disc) => {
                      const selected = disc.id === previewDisciplineId;
                      return (
                        <button
                          key={disc.id}
                          type="button"
                          onClick={() => setPreviewDisciplineId(disc.id)}
                          className={`px-3 py-1.5 rounded-lg border text-left text-xs font-semibold transition-colors cursor-pointer ${
                            selected
                              ? 'border-[#FDE68A]/70 bg-[#8E142B] text-[#FFFFFF] onboarding-white-text'
                              : 'border-[#F7DCE2]/18 bg-[#3B0613] text-[#F7DCE2] hover:border-[#F7DCE2]/45 hover:bg-[#4F0918]'
                          }`}
                        >
                          <span className="block truncate">{disc.fieldLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#F7DCE2]/15 flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F7DCE2]">
                    <Calendar className="h-3.5 w-3.5 text-[#FDE68A] shrink-0" />
                    <span>
                      {activeDiscipline.status === 'ongoing'
                        ? 'Ongoing · 2026 Discipline'
                        : 'Upcoming'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleShareDiscipline(activeDiscipline)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#F7DCE2]/25 bg-[#3B0613] hover:bg-[#560A1A] px-3 py-2 text-xs font-semibold text-[#FDF2F4] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copiedDisciplineId === activeDiscipline.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-300" />
                          <span className="text-emerald-200">Invite Copied</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="h-3.5 w-3.5 text-[#F7DCE2]" />
                          <span>Share &amp; Invite</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openNominationModal(
                          activeDiscipline.fieldLabel,
                          previewRecipientName.trim() !== 'Mr. Mohan Kumar'
                            ? previewRecipientName.trim()
                            : ''
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFFFFF] hover:bg-[#FDF2F4] px-4 py-2 text-xs font-extrabold text-[#660D20] cursor-pointer whitespace-nowrap"
                    >
                      <span>Nominate in {activeDiscipline.fieldLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#660D20]" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. EARLIER EVENTS & VISUAL ARCHIVE — SIMPLE POST GALLERY          */}
      {/* ================================================================= */}
      <section
        id="ao-earlier-events"
        className="border-b border-[#E8CDD3] bg-[#FBF2F4] text-[#3A0612] scroll-mt-24"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-5 border-b border-[#E5C9D0]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8E142B]">
                Earlier Events &amp; Visual Archive
              </p>
              <h2 className="fredericka-the-great-regular font-fredericka mt-1 text-2xl sm:text-3xl text-[#3A0612] tracking-wide leading-tight">
                Past Events Post Gallery
              </h2>
            </div>
            <div className="flex flex-col sm:items-end gap-1.5">
              <p className="text-xs sm:text-sm text-[#5C1A28] max-w-md md:text-right">
                Moments from earlier Amar Ramesh Awards gatherings. Select any post to view photos.
              </p>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setCurrentView('admin')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8E142B] hover:text-[#3A0612] transition-colors cursor-pointer"
                >
                  <span>Post to Gallery in Admin Panel</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {awardPastEvents.length === 0 ? (
            <div className="mt-6 rounded-xl border border-[#E5C9D0] bg-white p-8 text-center">
              <p className="text-sm text-[#5C1A28]">
                Past event posts will appear here as soon as they are published from the Admin Panel.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {awardPastEvents.map((ev) => {
                const coverPhoto = ev.gallery.find((p) => Boolean(p.src)) || ev.gallery[0];
                const photoCount = ev.gallery.length;
                const locationText = [ev.venue, ev.city].filter(Boolean).join(', ');

                return (
                  <article
                    key={ev.id}
                    className="group rounded-xl border border-[#E5C9D0] bg-white overflow-hidden hover:border-[#8E142B]/60 transition-colors flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => openGalleryPost(ev.id, 0)}
                      className="text-left flex-1 flex flex-col cursor-pointer"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#3A0612]">
                        {coverPhoto?.src ? (
                          <img
                            src={resolveSafeImageUrl(coverPhoto.src)}
                            alt={coverPhoto.alt || ev.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
                          />
                        ) : (
                          <div className="h-full w-full bg-gradient-to-b from-[#851329] to-[#340510] p-4 flex flex-col items-center justify-center text-center">
                            <TrebleBrushQuillMotif className="h-14 w-auto opacity-90" />
                            <p className="mt-2 text-xs font-bold text-[#FFFFFF] onboarding-white-text">
                              {ev.title}
                            </p>
                          </div>
                        )}

                        {photoCount > 0 && (
                          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-[#2A040D]/85 px-2 py-0.5 text-xs font-semibold text-[#FFFFFF] onboarding-white-text">
                            <Images className="h-3 w-3 text-[#FDE68A]" />
                            <span>
                              {photoCount} {photoCount === 1 ? 'Photo' : 'Photos'}
                            </span>
                          </span>
                        )}
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-mono font-bold text-[#8E142B] tabular-nums">
                              {ev.date || ev.year}
                            </span>
                            {locationText && (
                              <span className="text-[#6B2133] truncate max-w-[60%] inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 shrink-0" />
                                <span className="truncate">{locationText}</span>
                              </span>
                            )}
                          </div>

                          <h3 className="text-sm sm:text-base font-bold text-[#3A0612] leading-snug line-clamp-2 group-hover:text-[#8E142B] transition-colors">
                            {ev.title}
                          </h3>

                          {ev.summary && (
                            <p className="text-xs text-[#5C1A28] leading-relaxed line-clamp-2">
                              {ev.summary}
                            </p>
                          )}
                        </div>

                        <div className="pt-2 border-t border-[#F2E0E4] flex items-center justify-between text-xs font-semibold text-[#8E142B]">
                          <span>View Gallery Post</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </div>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. KIDS SECTION FOR EVENTS — SOLID DEEP CHERRY WINE               */}
      {/* ================================================================= */}
      <section
        id="ao-kids-events"
        className="border-b border-[#F7DCE2]/12 bg-[#5A0B1C] scroll-mt-24"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
          {/* Kids Editorial Intro + 2-Photo Visual Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pb-6 border-b border-[#F7DCE2]/15">
            <div className="lg:col-span-6 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#FDE68A]">
                <Palette className="h-4 w-4" />
                <span>Amar Ramesh Junior · Ages 5–15</span>
              </div>
              <h2 className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#FFFFFF] onboarding-white-text tracking-wide leading-tight">
                Kids Fine Arts &amp; Junior Events
              </h2>
              <p className="text-sm text-[#F7DCE2]/92 leading-relaxed">
                Nurturing curiosity, colour, rhythm, and creative confidence from an early age. Mentored courtyard painting festivals, folk art workshops, and a dedicated Junior Certificate of Achievement stage for young artists aged 5 to 15.
              </p>
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-[#F7DCE2]/85">
                <span className="font-semibold text-[#FFFFFF] onboarding-white-text">
                  Little Strokes (5–8 yrs)
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#FFFFFF] onboarding-white-text">
                  Young Palette (9–12 yrs)
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#FFFFFF] onboarding-white-text">
                  Junior Masters (13–15 yrs)
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <figure className="rounded-xl overflow-hidden border border-[#F7DCE2]/20 bg-[#3A0612]">
                <div className="aspect-[16/10] overflow-hidden bg-[#24030B]">
                  <img
                    src={resolveSafeImageUrl(kidsPaintingImg)}
                    alt="Children painting watercolors on wooden easels at the Amar Ramesh Junior Painting Festival"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="px-3 py-2 text-xs text-[#F7DCE2]">
                  Courtyard Painting Festival · Watercolors &amp; Folk Art
                </figcaption>
              </figure>

              <figure className="rounded-xl overflow-hidden border border-[#F7DCE2]/20 bg-[#3A0612]">
                <div className="aspect-[16/10] overflow-hidden bg-[#24030B]">
                  <img
                    src={resolveSafeImageUrl(kidsStageHonourImg)}
                    alt="Young artist receiving the Junior Certificate of Achievement on stage"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="px-3 py-2 text-xs text-[#F7DCE2]">
                  Junior Certificate of Achievement · Stage Recognition
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Age Group Filter Bar */}
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#FFFFFF] onboarding-white-text">
                Upcoming Kids Events Calendar
              </h3>
              <p className="text-xs text-[#F7DCE2]/85 mt-0.5">
                Filter by age bracket and reserve a spot for your child or art school batch.
              </p>
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#3A0612] border border-[#F7DCE2]/18 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'all', label: 'All Ages (5–15)' },
                  { id: '5-8', label: 'Ages 5–8' },
                  { id: '9-12', label: 'Ages 9–12' },
                  { id: '13-15', label: 'Ages 13–15' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setKidsAgeFilter(tab.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    kidsAgeFilter === tab.id
                      ? 'bg-[#FFFFFF] text-[#660D20]'
                      : 'text-[#F7DCE2] hover:text-[#FFFFFF]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Kids Events Grid */}
          {filteredKidsEvents.length === 0 ? (
            <div className="mt-5 rounded-xl border border-[#F7DCE2]/18 bg-[#3A0612] p-6 text-center text-sm text-[#F7DCE2]">
              No upcoming kids events posted for this age bracket yet.
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredKidsEvents.map((ev) => {
                const isRegistered = registeredKidsEventIds.has(ev.id);
                return (
                  <article
                    key={ev.id}
                    className="rounded-xl border border-[#F7DCE2]/18 bg-[#3A0612] p-4 sm:p-5 flex flex-col justify-between hover:border-[#FDE68A]/45 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#FDE68A] uppercase tracking-wider text-xs">
                          {ev.ageGroup} · {ev.discipline}
                        </span>
                        <span className="text-[#F7DCE2]/90 tabular-nums font-medium">
                          {ev.date}
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-[#FFFFFF] onboarding-white-text leading-snug">
                        {ev.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-[#FDF2F4]/88 leading-relaxed">
                        {ev.summary}
                      </p>

                      <div className="pt-2 space-y-1 text-xs text-[#F7DCE2]/90 border-t border-[#F7DCE2]/12">
                        <p className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-[#FDE68A]/85 shrink-0" />
                          <span>{ev.time}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#FDE68A]/85 shrink-0" />
                          <span>{ev.venue}</span>
                        </p>
                        <p className="flex items-center gap-1.5 text-[#F7DCE2]">
                          <Sparkles className="h-3.5 w-3.5 text-[#FDE68A] shrink-0" />
                          <span>{ev.materialsNote}</span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#F7DCE2]/12 flex items-center justify-between gap-3">
                      <span className="text-xs text-[#F7DCE2]/75">
                        Open to individual &amp; school entries
                      </span>
                      {isRegistered ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Child Registered</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openKidsRegistration(ev)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#FDF2F4] px-3.5 py-1.5 text-xs font-extrabold text-[#660D20] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Users className="h-3.5 w-3.5 text-[#660D20]" />
                          <span>Register Child</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Recorded Kids Registrations (User's Own Local Registrations) */}
          {kidsRegistrations.length > 0 && (
            <div className="mt-5 rounded-xl border border-[#F7DCE2]/20 bg-[#3A0612] p-4 sm:p-5">
              <h4 className="text-sm font-bold text-[#FFFFFF] onboarding-white-text">
                Your Kids Event Registrations ({kidsRegistrations.length})
              </h4>
              <div className="mt-2.5 divide-y divide-[#F7DCE2]/12">
                {kidsRegistrations.map((reg) => (
                  <div
                    key={reg.id}
                    className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#FFFFFF] onboarding-white-text">
                        {reg.childName}
                      </span>
                      <span className="mx-1.5 text-[#F7DCE2]/40" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[#FDE68A] font-semibold">{reg.ageGroup}</span>
                      <span className="mx-1.5 text-[#F7DCE2]/40" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[#FDF2F4]/90">{reg.eventTitle}</span>
                    </div>
                    <span className="text-[#F7DCE2]/75 tabular-nums shrink-0">
                      Guardian: {reg.guardianName} · {reg.registeredAt}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 6. UPCOMING AWARD CATEGORIES — SOFT ROSE-BLUSH ALTERNATING BAND   */}
      {/* ================================================================= */}
      <section
        id="ao-categories"
        className="border-b border-[#E8CDD3] bg-[#FBF2F4] text-[#3A0612] scroll-mt-24"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-5 border-b border-[#E5C9D0]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8E142B]">
                2026 Award Categories · Upcoming Fields
              </p>
              <h2 className="fredericka-the-great-regular font-fredericka mt-1 text-2xl sm:text-3xl text-[#3A0612] tracking-wide leading-tight">
                Fields of Fine Arts Recognition
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5C1A28] max-w-md">
              Each laureate receives the signed Amar Ramesh Awards Certificate of Achievement and featured curation across Artistocean.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcomingDisciplines.map((item) => {
              const isCopied = copiedDisciplineId === item.id;
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E5C9D0] bg-white p-4 sm:p-5 transition-colors hover:border-[#8E142B]/55"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-bold text-[#8E142B] tabular-nums">
                        {item.number}. {item.fieldLabel}
                      </span>
                      <span className="text-[#7A1126]/70 tabular-nums font-medium">2026</span>
                    </div>

                    <h3 className="mt-2 text-base font-bold text-[#3A0612] leading-snug">
                      {item.title}
                    </h3>

                    <p className="mt-1.5 text-xs sm:text-sm text-[#5C1A28] leading-relaxed">
                      {item.summary}
                    </p>

                    <dl className="mt-3 pt-3 border-t border-[#F0DCE1] text-xs">
                      <div>
                        <dt className="text-xs font-bold uppercase tracking-wider text-[#8E142B]">
                          Eligibility
                        </dt>
                        <dd className="mt-0.5 text-[#4A1723]">{item.eligibility}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F0DCE1] space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C1A28]">
                        <Clock className="h-3.5 w-3.5 text-[#8E142B] shrink-0" />
                        <span>Upcoming</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => openNominationModal(item.fieldLabel)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#8E142B] hover:text-[#3A0612] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Nominate</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleShareDiscipline(item)}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E5C9D0] bg-[#FBF2F4] hover:bg-[#F3DDE2] px-3 py-1.5 text-xs font-semibold text-[#5C1A28] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" />
                          <span className="text-emerald-800">Invite Copied — Ready to Share</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="h-3.5 w-3.5 text-[#8E142B]" />
                          <span>Share &amp; Invite to Nominate</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 7. CEREMONY TIMELINE, HONOUR ROLL & CLOSING CTA — SOLID DEEP WINE */}
      {/* (Received Nominations remain strictly confidential in Admin)      */}
      {/* ================================================================= */}
      <section id="ao-calendar" className="bg-[#340510] scroll-mt-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-9">
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FDE68A]">
                  Awards Calendar
                </p>
                <h2 className="fredericka-the-great-regular font-fredericka mt-1 text-2xl sm:text-3xl text-[#FFFFFF] onboarding-white-text tracking-wide leading-tight">
                  From Nomination to Ceremony
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openNominationModal('FINE ARTS')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FFFFFF] hover:bg-[#FDF2F4] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#660D20] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-4 w-4 text-[#660D20]" />
                  <span>Submit Nomination</span>
                </button>
                <button
                  type="button"
                  onClick={openContactPanelModal}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#FDE68A]/55 bg-[#5A0B1C] hover:bg-[#7A1126] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#FFFFFF] onboarding-white-text transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Mail className="h-4 w-4 text-[#FDE68A]" />
                  <span>Contact Panel</span>
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {CEREMONY_MILESTONES.map((stage) => (
                <div
                  key={stage.step}
                  className="rounded-xl border border-[#F7DCE2]/16 bg-[#26040C] p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#FDE68A] tabular-nums">
                      {stage.step}
                    </span>
                    <span className="text-[#F7DCE2]/85 font-medium tabular-nums">
                      {stage.date}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#FFFFFF] onboarding-white-text">
                    {stage.title}
                  </h3>
                  <p className="text-xs text-[#FDF2F4]/85 leading-relaxed">{stage.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recognised Artists from Platform Profiles */}
          {creatorHonors.length > 0 && (
            <div className="pt-7 border-t border-[#F7DCE2]/15">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FDE68A]">
                    Honour Roll
                  </p>
                  <h2 className="fredericka-the-great-regular font-fredericka mt-1 text-2xl sm:text-3xl text-[#FFFFFF] onboarding-white-text tracking-wide leading-tight">
                    Recognised Artists Across Artistocean
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentView('discover')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#F7DCE2] hover:text-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Explore all creators</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {creatorHonors.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateToProfile(item.creatorId)}
                    className="text-left rounded-xl border border-[#F7DCE2]/16 bg-[#26040C] p-4 hover:border-[#FDE68A]/45 hover:bg-[#420715] transition-colors cursor-pointer flex items-start gap-3.5"
                  >
                    <img
                      src={resolveSafeImageUrl(item.avatar)}
                      alt={item.artistName}
                      className="h-11 w-11 rounded-lg object-cover border border-[#F7DCE2]/25 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-xs text-[#FDE68A] font-semibold">
                        <Award className="h-3.5 w-3.5 shrink-0" />
                        <span className="tabular-nums">{item.year}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{item.discipline}</span>
                      </div>
                      <h3 className="mt-0.5 text-sm font-bold text-[#FFFFFF] onboarding-white-text truncate">
                        {item.awardTitle}
                      </h3>
                      <div className="mt-1 text-xs text-[#F7DCE2]/85 flex items-center gap-1.5 truncate">
                        <span className="font-semibold text-[#FDF2F4] truncate">
                          {item.artistName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-0.5 text-[#F7DCE2]/75 truncate">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {item.location}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Closing Cherry & Deep Wine CTA */}
          <div className="rounded-2xl bg-gradient-to-r from-[#8E142B] to-[#560A1A] border border-[#F7DCE2]/22 p-6 sm:p-7">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-2 max-w-2xl">
                <AmarRameshEmblem className="h-9 w-auto" />
                <h2 className="fredericka-the-great-regular hero-banner-title font-fredericka text-xl sm:text-2xl text-[#FFFFFF] onboarding-white-text tracking-wide leading-tight">
                  Know an artist whose work deserves the Amar Ramesh Award?
                </h2>
                <p className="text-xs sm:text-sm text-[#F7DCE2] leading-relaxed">
                  Nominations are open exclusively to Professional Artists registered on Artistocean with a valid AO Professional Artist ID. Need guidance or have an awards enquiry? Reach out directly to the Awards Panel.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => openNominationModal('FINE ARTS')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FFFFFF] hover:bg-[#FDF2F4] px-5 py-2.5 text-sm font-extrabold text-[#660D20] cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-4 w-4 text-[#660D20]" />
                  <span>Submit Nomination</span>
                </button>
                <button
                  type="button"
                  onClick={openContactPanelModal}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#FDE68A]/55 bg-[#2B040D]/60 hover:bg-[#2B040D]/85 px-5 py-2.5 text-sm font-bold text-[#FFFFFF] onboarding-white-text transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Mail className="h-4 w-4 text-[#FDE68A]" />
                  <span>Contact Panel</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* POST GALLERY VIEWER MODAL                                         */}
      {/* ================================================================= */}
      {viewingGalleryPost && (() => {
        const photos = viewingGalleryPost.gallery;
        const safeIdx = photos.length > 0 ? Math.min(lightboxIndex, photos.length - 1) : 0;
        const currentPhoto = photos[safeIdx];
        const locationText = [viewingGalleryPost.venue, viewingGalleryPost.city]
          .filter(Boolean)
          .join(', ');

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A0308]/92 backdrop-blur-sm p-4"
            onClick={closeGalleryPost}
          >
            <div
              className="w-full max-w-3xl rounded-2xl border border-[#F7DCE2]/20 bg-[#2A050D] overflow-hidden shadow-2xl max-h-[92vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-3.5 border-b border-[#F7DCE2]/12 flex items-center justify-between gap-4 shrink-0">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FDE68A] truncate">
                    {viewingGalleryPost.date || viewingGalleryPost.year}
                    {locationText ? ` · ${locationText}` : ''}
                  </p>
                  <h3 className="text-sm sm:text-base font-bold text-[#FFFFFF] onboarding-white-text truncate">
                    {viewingGalleryPost.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={closeGalleryPost}
                  className="p-1.5 rounded-lg text-[#F7DCE2] hover:text-[#FFFFFF] hover:bg-[#FFFFFF]/10 cursor-pointer shrink-0"
                  aria-label="Close gallery post"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative bg-[#150206] flex items-center justify-center min-h-[260px] max-h-[56vh] overflow-hidden">
                {currentPhoto?.src ? (
                  <img
                    src={resolveSafeImageUrl(currentPhoto.src)}
                    alt={currentPhoto.alt || viewingGalleryPost.title}
                    referrerPolicy="no-referrer"
                    className="max-h-[56vh] w-auto object-contain"
                  />
                ) : (
                  <div className="w-full py-14 px-6 bg-gradient-to-b from-[#851329] to-[#340510] flex flex-col items-center justify-center text-center">
                    <TrebleBrushQuillMotif className="h-28 w-auto" />
                    <h4 className="mt-3 text-lg font-bold text-[#FFFFFF] onboarding-white-text">
                      {currentPhoto?.fallbackTitle || viewingGalleryPost.title}
                    </h4>
                    <p className="mt-1 text-xs text-[#F7DCE2]">
                      {currentPhoto?.fallbackSubtitle || locationText}
                    </p>
                  </div>
                )}

                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1))
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-[#1A0308]/80 hover:bg-[#1A0308] border border-[#FFFFFF]/25 text-[#FFFFFF] onboarding-white-text flex items-center justify-center cursor-pointer"
                      aria-label="Previous photo"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxIndex((prev) => (prev + 1) % photos.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-[#1A0308]/80 hover:bg-[#1A0308] border border-[#FFFFFF]/25 text-[#FFFFFF] onboarding-white-text flex items-center justify-center cursor-pointer"
                      aria-label="Next photo"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Caption, Post Summary & Thumbnail Strip */}
              <div className="p-4 sm:p-5 space-y-3 overflow-y-auto">
                <div className="flex items-start justify-between gap-4 text-xs text-[#FDF2F4]">
                  <p className="leading-relaxed">
                    {currentPhoto?.caption || viewingGalleryPost.summary}
                  </p>
                  {photos.length > 1 && (
                    <span className="font-mono tabular-nums shrink-0 text-[#FDE68A]">
                      {safeIdx + 1} / {photos.length}
                    </span>
                  )}
                </div>

                {viewingGalleryPost.summary &&
                  currentPhoto?.caption &&
                  currentPhoto.caption !== viewingGalleryPost.summary && (
                    <p className="text-xs text-[#F7DCE2]/80 leading-relaxed pt-2 border-t border-[#F7DCE2]/12">
                      {viewingGalleryPost.summary}
                    </p>
                  )}

                {photos.length > 1 && (
                  <div className="flex items-center gap-2 pt-2 border-t border-[#F7DCE2]/12 overflow-x-auto no-scrollbar">
                    {photos.map((photo, idx) => (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className={`h-12 w-16 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                          idx === safeIdx
                            ? 'border-[#FDE68A] opacity-100'
                            : 'border-transparent opacity-60 hover:opacity-90'
                        }`}
                      >
                        {photo.src ? (
                          <img
                            src={resolveSafeImageUrl(photo.src)}
                            alt={photo.alt}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full bg-[#5A0B1C] flex items-center justify-center text-xs font-bold text-[#F7DCE2]">
                            Plate
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ================================================================= */}
      {/* KIDS EVENT REGISTRATION MODAL                                     */}
      {/* ================================================================= */}
      {registeringKidsEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#180207]/80 backdrop-blur-xs p-4"
          onClick={() => setRegisteringKidsEvent(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#F7DCE2]/25 bg-[#FFF9FA] text-slate-900 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-[#8E142B] via-[#660D20] to-[#3A0612] px-6 py-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FDE68A]">
                  Amar Ramesh Junior · Kids Event Registration
                </p>
                <h3 className="text-lg font-extrabold text-[#FFFFFF] onboarding-white-text mt-0.5">
                  {registeringKidsEvent.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRegisteringKidsEvent(null)}
                className="p-1.5 rounded-lg text-[#F7DCE2] hover:text-[#FFFFFF] hover:bg-[#FFFFFF]/15 cursor-pointer"
                aria-label="Close registration modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleKidsRegistrationSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Child&apos;s Full Name
                  </label>
                  <input
                    type="text"
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    placeholder="e.g., Aarav Menon"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#7A1126] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Age Group
                  </label>
                  <select
                    value={childAgeGroup}
                    onChange={(e) => setChildAgeGroup(e.target.value)}
                    className="w-full"
                  >
                    <option value="Ages 5–8">Little Strokes (Ages 5–8)</option>
                    <option value="Ages 9–12">Young Palette (Ages 9–12)</option>
                    <option value="Ages 13–15">Junior Masters (Ages 13–15)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Parent / Guardian or Art Teacher Name
                </label>
                <input
                  type="text"
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  placeholder="Parent or guardian name"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#7A1126] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contact Phone or Email
                </label>
                <input
                  type="text"
                  value={guardianContact}
                  onChange={(e) => setGuardianContact(e.target.value)}
                  placeholder="Phone number or email address"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#7A1126] focus:outline-none"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setRegisteringKidsEvent(null)}
                  className="rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#8E142B] to-[#560A1A] hover:from-[#700F22] hover:to-[#410713] px-5 py-2 text-xs font-bold text-[#FAF9F6] onboarding-white-text cursor-pointer"
                >
                  Confirm Registration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* NOMINATION MODAL (2-STEP VERIFIED AO ID -> CONFIRM -> CITATION)   */}
      {/* ================================================================= */}
      {isNominationOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#180207]/80 backdrop-blur-xs p-4 overflow-y-auto"
          onClick={closeNominationModal}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#F7DCE2]/25 bg-[#FFF9FA] text-slate-900 overflow-hidden shadow-2xl my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#8E142B] via-[#660D20] to-[#3A0612] px-6 py-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FDE68A]">
                  Amar Ramesh Awards · 2026
                </p>
                <h3 className="text-lg font-extrabold text-[#FFFFFF] onboarding-white-text mt-0.5">
                  {submittedNomination ? 'Nomination Successful' : 'Submit a Nomination'}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeNominationModal}
                className="p-1.5 rounded-lg text-[#F7DCE2] hover:text-[#FFFFFF] hover:bg-[#FFFFFF]/15 cursor-pointer"
                aria-label="Close nomination form"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {submittedNomination ? (
              /* STEP 3: NOMINATION SUCCESSFUL MESSAGE */
              <div className="p-6 space-y-5">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 flex items-start gap-3.5">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-[#FFFFFF] shrink-0">
                    <CheckCircle2 className="h-6 w-6 text-[#FFFFFF]" />
                  </div>
                  <div>
                    <p className="font-mono text-xs font-bold text-emerald-800 tabular-nums">
                      Reference {submittedNomination.id}
                    </p>
                    <h4 className="mt-1 text-lg font-extrabold text-slate-950">
                      Nomination Submitted Successfully!
                    </h4>
                    <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                      Thank you for submitting your nomination for the Amar Ramesh Awards. Your submission is recorded confidentially in the Artist Ocean Admin Dashboard for jury review.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-stone-200 bg-white p-4 space-y-2.5 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <span className="block text-xs text-slate-500">
                        AO Professional Artist ID
                      </span>
                      <span className="font-mono font-bold text-slate-950">
                        {submittedNomination.nomineeAoId}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-500">
                        Nominee Name / Ensemble / Academy
                      </span>
                      <span className="font-bold text-slate-950">
                        {submittedNomination.nomineeName}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-500">
                        Field of Achievement
                      </span>
                      <span className="font-semibold text-[#7A1126]">
                        {submittedNomination.discipline}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-500">City / State</span>
                      <span className="font-semibold text-slate-800">
                        {submittedNomination.location}
                      </span>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-stone-200">
                    <span className="block text-xs text-slate-500 mb-0.5">
                      Citation &amp; Body of Work
                    </span>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {submittedNomination.rationale}
                    </p>
                  </div>
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-end gap-2.5">
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        closeNominationModal();
                        setCurrentView('admin');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      <span>View in Admin Dashboard</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => resetNominationModalState(presetDiscipline)}
                    className="rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Nominate Another Artist
                  </button>
                  <button
                    type="button"
                    onClick={closeNominationModal}
                    className="rounded-xl bg-gradient-to-r from-[#8E142B] to-[#560A1A] hover:from-[#700F22] hover:to-[#410713] px-5 py-2 text-xs font-bold text-[#FAF9F6] onboarding-white-text cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitNomination} noValidate className="p-6 space-y-4">
                {/* Step Indicator */}
                <div className="flex items-center justify-between text-xs border-b border-stone-200 pb-3">
                  <span
                    className={`font-semibold ${
                      !isArtistConfirmed ? 'text-[#7A1126]' : 'text-emerald-700'
                    }`}
                  >
                    01. Verify AO Artist ID
                  </span>
                  <span aria-hidden="true" className="text-stone-300">
                    /
                  </span>
                  <span
                    className={`font-semibold ${
                      isArtistConfirmed ? 'text-[#7A1126]' : 'text-slate-400'
                    }`}
                  >
                    02. Citation &amp; Submit
                  </span>
                </div>

                {/* Eligibility Notice */}
                <div className="rounded-xl border border-[#7A1126]/20 bg-[#FDF2F4] px-4 py-3 flex items-start gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-[#7A1126] shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-800 leading-relaxed">
                    <strong className="font-bold text-[#660D20]">Eligibility Note:</strong> Only Professional Artists registered on Artistocean (AO) are eligible. Enter the nominee&apos;s{' '}
                    <strong className="font-semibold text-slate-950">
                      AO Professional Artist ID
                    </strong>{' '}
                    to fetch their verified details.
                  </p>
                </div>

                {!isArtistConfirmed ? (
                  /* STEP 1: ENTER AO ID -> AUTO-FETCH ARTIST DETAILS -> CONFIRM */
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label
                          htmlFor="ao-nominee-id-input"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          AO Professional Artist ID <span className="text-[#7A1126]">*</span>
                        </label>
                        {activeProfile && isProfessionalArtist(activeProfile.userType) && (
                          <button
                            type="button"
                            onClick={() => {
                              const myId = (
                                activeProfile.aoId || getArtistOceanId(activeProfile)
                              ).toUpperCase();
                              setNomineeAoId(myId);
                              setNominationError('');
                            }}
                            className="text-xs font-bold text-[#7A1126] hover:underline cursor-pointer"
                          >
                            Use my AO ID (
                            {(
                              activeProfile.aoId || getArtistOceanId(activeProfile)
                            ).toUpperCase()}
                            )
                          </button>
                        )}
                      </div>
                      <input
                        id="ao-nominee-id-input"
                        type="text"
                        value={nomineeAoId}
                        onChange={(e) => {
                          setNomineeAoId(
                            e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')
                          );
                          setIsArtistConfirmed(false);
                          setNominationError('');
                        }}
                        placeholder="e.g., AOKAB102"
                        maxLength={12}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 font-mono text-sm uppercase tracking-wider text-slate-900 focus:border-[#7A1126] focus:outline-none"
                        required
                      />
                      {!cleanedNomineeAoId && registeredProfessionalArtists.length > 0 && (
                        <p className="mt-1.5 text-xs text-slate-500">
                          Registered AO Professional Artist IDs on platform:{' '}
                          {registeredProfessionalArtists.slice(0, 3).map((artist, idx) => {
                            const id = (artist.aoId || getArtistOceanId(artist)).toUpperCase();
                            return (
                              <React.Fragment key={artist.id}>
                                {idx > 0 && ', '}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setNomineeAoId(id);
                                    setNominationError('');
                                  }}
                                  className="font-mono font-semibold text-[#7A1126] hover:underline cursor-pointer"
                                >
                                  {id}
                                </button>
                              </React.Fragment>
                            );
                          })}
                        </p>
                      )}
                    </div>

                    {/* Fetched Artist Details Preview */}
                    {fetchedArtistDetails ? (
                      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3.5">
                        <div className="flex items-center gap-3 pb-3 border-b border-emerald-200/70">
                          {fetchedArtistDetails.avatar ? (
                            <img
                              src={resolveSafeImageUrl(fetchedArtistDetails.avatar)}
                              alt={fetchedArtistDetails.name}
                              className="h-11 w-11 rounded-xl object-cover border border-emerald-200 shrink-0"
                            />
                          ) : (
                            <div className="h-11 w-11 rounded-xl bg-[#7A1126] text-[#FFFFFF] flex items-center justify-center font-bold text-sm shrink-0">
                              {fetchedArtistDetails.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800">
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                              <span>Artist Details Fetched from Artistocean</span>
                            </p>
                            <p className="font-mono text-xs font-bold text-slate-900">
                              {fetchedArtistDetails.aoId}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-2.5 text-xs">
                          <div className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5">
                            <span className="block text-xs font-semibold text-slate-500">
                              Nominee Name / Ensemble / Academy{' '}
                              <span className="text-[#7A1126]">*</span>
                            </span>
                            <span className="mt-0.5 block text-sm font-bold text-slate-950">
                              {fetchedArtistDetails.name}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5">
                              <span className="block text-xs font-semibold text-slate-500">
                                Field of Achievement
                              </span>
                              <span className="mt-0.5 block text-sm font-bold text-[#7A1126]">
                                {fetchedArtistDetails.fieldOfAchievement}
                              </span>
                              {fetchedArtistDetails.primaryCategory && (
                                <span className="block text-xs text-slate-500">
                                  Category: {fetchedArtistDetails.primaryCategory}
                                </span>
                              )}
                            </div>

                            <div className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5">
                              <span className="block text-xs font-semibold text-slate-500">
                                City / State
                              </span>
                              <span className="mt-0.5 block text-sm font-bold text-slate-900">
                                {fetchedArtistDetails.cityState}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : matchedNonProfessionalCreator ? (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 leading-relaxed">
                        <strong>Ineligible Account Type:</strong>{' '}
                        {matchedNonProfessionalCreator.artistName ||
                          matchedNonProfessionalCreator.name}{' '}
                        is registered as{' '}
                        <strong>{matchedNonProfessionalCreator.userType}</strong>. Only registered{' '}
                        <strong>Professional Artists</strong> on Artistocean can be nominated.
                      </div>
                    ) : cleanedNomineeAoId.length >= 8 ? (
                      <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 leading-relaxed">
                        No registered AO Professional Artist found for ID{' '}
                        <strong className="font-mono">{cleanedNomineeAoId}</strong>. Please verify the 8-character AO ID from the artist&apos;s Artistocean profile.
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        Enter the full 8-character AO Professional Artist ID (e.g. AOKAB102) to automatically fetch Nominee Name, Field of Achievement, and City / State.
                      </p>
                    )}

                    {nominationError && (
                      <p
                        role="alert"
                        className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
                      >
                        {nominationError}
                      </p>
                    )}

                    <div className="pt-2 flex items-center justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={closeNominationModal}
                        className="rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmArtistDetails}
                        disabled={!fetchedArtistDetails}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                          fetchedArtistDetails
                            ? 'bg-gradient-to-r from-[#8E142B] to-[#560A1A] hover:from-[#700F22] hover:to-[#410713] text-[#FAF9F6] onboarding-white-text cursor-pointer'
                            : 'bg-stone-200 text-stone-500 cursor-not-allowed'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Confirm Artist Details</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* STEP 2: CONFIRMED ARTIST SUMMARY + CITATION & BODY OF WORK -> SUBMIT */
                  <div className="space-y-4">
                    {fetchedArtistDetails && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-emerald-200/70">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>Confirmed Artist Details</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setIsArtistConfirmed(false);
                              setNominationError('');
                            }}
                            className="text-xs font-semibold text-[#7A1126] hover:underline cursor-pointer"
                          >
                            Change Artist
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="block text-xs text-slate-500">
                              AO Professional Artist ID
                            </span>
                            <span className="font-mono font-bold text-slate-950">
                              {fetchedArtistDetails.aoId}
                            </span>
                          </div>
                          <div>
                            <span className="block text-xs text-slate-500">
                              Nominee Name / Ensemble / Academy
                            </span>
                            <span className="font-bold text-slate-950">
                              {fetchedArtistDetails.name}
                            </span>
                          </div>
                          <div>
                            <span className="block text-xs text-slate-500">
                              Field of Achievement
                            </span>
                            <span className="font-semibold text-[#7A1126]">
                              {fetchedArtistDetails.fieldOfAchievement}
                            </span>
                          </div>
                          <div>
                            <span className="block text-xs text-slate-500">City / State</span>
                            <span className="font-semibold text-slate-900">
                              {fetchedArtistDetails.cityState}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label
                          htmlFor="ao-nominee-citation-input"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          Citation &amp; Body of Work <span className="text-[#7A1126]">*</span>
                        </label>
                        <span className="font-mono text-xs text-slate-500 tabular-nums">
                          {nomineeRationale.length} / 1000
                        </span>
                      </div>
                      <textarea
                        id="ao-nominee-citation-input"
                        rows={5}
                        maxLength={1000}
                        value={nomineeRationale}
                        onChange={(e) => {
                          setNomineeRationale(e.target.value);
                          setNominationError('');
                        }}
                        placeholder="Describe the nominee's artistic journey, notable works, exhibitions, performances, mentorship, or cultural impact..."
                        className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#7A1126] focus:outline-none resize-y"
                        required
                        autoFocus
                      />
                    </div>

                    {nominationError && (
                      <p
                        role="alert"
                        className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
                      >
                        {nominationError}
                      </p>
                    )}

                    <div className="pt-2 flex items-center justify-between gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsArtistConfirmed(false);
                          setNominationError('');
                        }}
                        className="rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        Back
                      </button>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={closeNominationModal}
                          className="rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded-xl bg-gradient-to-r from-[#8E142B] to-[#560A1A] hover:from-[#700F22] hover:to-[#410713] px-5 py-2 text-xs font-bold text-[#FAF9F6] onboarding-white-text cursor-pointer"
                        >
                          Submit Nomination
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* CONTACT AWARDS PANEL MODAL                                        */}
      {/* ================================================================= */}
      {isContactPanelOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A0308]/80 backdrop-blur-xs p-4"
          onClick={closeContactPanelModal}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#F7DCE2]/25 bg-white shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto text-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Deep Wine Header */}
            <div className="bg-gradient-to-r from-[#8E142B] to-[#4A0817] px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-[#FFFFFF]/12 border border-[#FDE68A]/35 flex items-center justify-center shrink-0">
                  <Mail className="h-4 w-4 text-[#FDE68A]" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FDE68A]">
                    Amar Ramesh Awards
                  </p>
                  <h3 className="fredericka-the-great-regular font-fredericka text-xl text-[#FFFFFF] onboarding-white-text leading-tight">
                    Contact Panel
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={closeContactPanelModal}
                className="h-8 w-8 rounded-lg bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 text-[#FFFFFF] onboarding-white-text flex items-center justify-center cursor-pointer"
                aria-label="Close Contact Panel modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {submittedContact ? (
              <div className="p-6 space-y-4">
                <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-slate-900">
                      Message Sent to the Awards Panel
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Thank you, <strong>{submittedContact.name}</strong>. Our Amar Ramesh Awards panel has received your enquiry and will respond via your mobile number shortly.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Reference ID</span>
                    <span className="font-mono font-bold text-[#7A1126]">
                      {submittedContact.id.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Name</span>
                    <span className="font-semibold text-slate-900">{submittedContact.name}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Mobile Number</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {submittedContact.mobileNumber}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-stone-200">
                    <span className="block text-slate-500 mb-0.5">Subject</span>
                    <span className="font-semibold text-slate-900">{submittedContact.subject}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 mb-0.5">Content</span>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                      {submittedContact.content}
                    </p>
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={openContactPanelModal}
                    className="rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Send Another Message
                  </button>
                  <button
                    type="button"
                    onClick={closeContactPanelModal}
                    className="rounded-xl bg-gradient-to-r from-[#8E142B] to-[#560A1A] hover:from-[#700F22] hover:to-[#410713] px-5 py-2 text-xs font-bold text-[#FAF9F6] onboarding-white-text cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContactPanelSubmit} className="p-6 space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Have questions regarding nomination eligibility, ceremony schedules, junior events, or panel review? Submit your message directly to the Amar Ramesh Awards Panel.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="ao-contact-panel-name"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Name <span className="text-[#7A1126]">*</span>
                    </label>
                    <input
                      id="ao-contact-panel-name"
                      type="text"
                      value={contactName}
                      onChange={(e) => {
                        setContactName(e.target.value);
                        setContactError('');
                      }}
                      placeholder="Your full name"
                      className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#7A1126] focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ao-contact-panel-mobile"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Mobile Number <span className="text-[#7A1126]">*</span>
                    </label>
                    <input
                      id="ao-contact-panel-mobile"
                      type="tel"
                      value={contactMobile}
                      onChange={(e) => {
                        setContactMobile(e.target.value);
                        setContactError('');
                      }}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#7A1126] focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="ao-contact-panel-subject"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Subject <span className="text-[#7A1126]">*</span>
                  </label>
                  <input
                    id="ao-contact-panel-subject"
                    type="text"
                    value={contactSubject}
                    onChange={(e) => {
                      setContactSubject(e.target.value);
                      setContactError('');
                    }}
                    placeholder="e.g., Nomination eligibility or ceremony query"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#7A1126] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="ao-contact-panel-content"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Content <span className="text-[#7A1126]">*</span>
                  </label>
                  <textarea
                    id="ao-contact-panel-content"
                    rows={4}
                    value={contactContent}
                    onChange={(e) => {
                      setContactContent(e.target.value);
                      setContactError('');
                    }}
                    placeholder="Write your enquiry or message for the Awards Panel..."
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#7A1126] focus:outline-none resize-y"
                    required
                  />
                </div>

                {contactError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
                  >
                    {contactError}
                  </p>
                )}

                <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={closeContactPanelModal}
                    className="rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8E142B] to-[#560A1A] hover:from-[#700F22] hover:to-[#410713] px-5 py-2.5 text-xs font-bold text-[#FAF9F6] onboarding-white-text cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Submit</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
