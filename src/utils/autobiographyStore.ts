import { CreatorProfile } from '../types';
import { safeStorage } from '../context/AppContext';

export type BiographyWritingStyle =
  | 'Professional Biography'
  | 'Inspirational Life Story'
  | 'Personal Autobiography'
  | 'Literary Biography'
  | 'Short Public Biography';

export type BiographyVisibility = 'public' | 'unlisted' | 'private';
export type BiographyStatus = 'draft' | 'published';

export interface BiographyPhoto {
  id: string;
  url: string;
  caption: string;
}

export interface BiographyCustomEntry {
  id: string;
  prompt: string;
  answer: string;
  date?: string;
}

export interface CareerRecord {
  id: string;
  role: string;
  organization: string;
  startDate: string;
  endDate: string;
  description: string;
  image?: string;
  imageCaption?: string;
}

export interface AchievementRecord {
  id: string;
  title: string;
  category: string;
  date: string;
  description: string;
  image?: string;
  imageCaption?: string;
}

export interface AutobiographySectionData {
  // Section 1: Personal Profile
  fullName: string;
  penName: string;
  dob: string;
  pob: string;
  currentLocation: string;
  nationality: string;
  languages: string;
  shortIntro: string;
  profilePhoto: string;

  // Section 2: Family Background & Ancestry
  fatherBg: string;
  motherBg: string;
  grandparentsHistory: string;
  hometownBackground: string;
  familyValues: string;
  siblings: string;
  childhoodCircumstances: string;

  // Section 3: Childhood & Early Influences (0–12 Years)
  growingUpPlace: string;
  childhoodEnvironment: string;
  earliestMemories: string;
  favouriteActivities: string;
  childhoodDreams: string;
  influentialPeople: string;
  definingMemories: string;

  // Section 4: Education & Teenage Years (13–18 Years)
  schoolsAttended: string;
  academicPerformance: string;
  teachersMentors: string;
  socialExperiences: string;
  extracurriculars: string;
  adolescentChallenges: string;
  teenageDreams: string;

  // Section 5: Higher Education & Youth (19–25 Years)
  universityDetails: string;
  degreesCertifications: string;
  trainingCertifications: string;
  earlyProfessionalExperience: string;
  earlyAchievements: string;
  turningPoints25: string;
  aspirations25: string;

  // Section 6: Professional Journey & Career
  firstJobOrBusiness: string;
  careerProgression: string;
  industryContributions: string;
  professionalPhilosophy: string;
  careerRecords: CareerRecord[];

  // Section 7: Marriage, Relationships & Family Life (Optional)
  spouseInfo: string;
  marriageMilestones: string;
  childrenFamily: string;
  significantRelationships: string;
  familyResponsibilities: string;
  memorableFamilyEvents: string;

  // Section 8: Achievements & Milestones
  majorPersonalAchievements: string;
  educationalAccomplishments: string;
  momentsOfPride: string;
  achievementsRecords: AchievementRecord[];

  // Section 9: Challenges, Struggles & Turning Points
  majorDifficulties: string;
  financialProfessionalStruggles: string;
  personalSetbacks: string;
  difficultPeriodDecisions: string;
  howChallengesOvercome: string;
  perspectiveChangingExperiences: string;
  lessonsFromFailures: string;

  // Section 10: Interests, Passions & Personal Philosophy
  hobbies: string;
  artisticPursuits: string;
  sportsFitness: string;
  socialActivities: string;
  spiritualBeliefs: string;
  personalBeliefsValues: string;
  guidingPrinciples: string;

  // Section 11: Social Contributions & Recognition
  communityInvolvement: string;
  charitableActivities: string;
  mentorshipLeadership: string;
  contributionsToSociety: string;
  publicRecognition: string;
  causesSupported: string;

  // Section 12: Present Life & Future Vision
  currentOccupation: string;
  currentProjects: string;
  personalPriorities: string;
  futureGoals: string;
  unfulfilledAmbitions: string;
  hopeToAccomplish: string;

  // Section 13: Legacy & Message to Future Generations
  rememberedFor: string;
  valuesForFuture: string;
  adviceToYouth: string;
  messageToYoungerSelf: string;
  messageToFamilySociety: string;
  finalReflection: string;

  // Per-section multiple photographs & custom Q&A / additional life events
  sectionPhotos: Record<number, BiographyPhoto[]>;
  customEntries: Record<number, BiographyCustomEntry[]>;
}

export interface BiographyChapter {
  id: string;
  title: string;
  ageRange: string;
  content: string;
  quote?: string;
  milestones?: string[];
  photos: BiographyPhoto[];
  insufficientInfoNote?: string;
  // Backward compatibility fields
  imageUrl?: string;
  imageCaption?: string;
}

export interface AutobiographyDocument {
  id: string;
  ownerId: string;
  title: string;
  headline: string;
  version: number;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  writingStyle: BiographyWritingStyle;
  status: BiographyStatus;
  visibility: BiographyVisibility;
  /** @deprecated kept for backwards migration */
  publicationStatus?: BiographyVisibility;
  showDobPublicly: boolean;
  showFamilySectionPublicly: boolean;
  consentConfirmed: boolean;
  sections: AutobiographySectionData;
  chapters: BiographyChapter[];
}

export interface AutobiographyCollection {
  activeBiographyId: string;
  biographies: AutobiographyDocument[];
}

export interface TimelineItem {
  id: string;
  stage: string;
  dateLabel: string;
  title: string;
  description: string;
}

export const WRITING_STYLES: Array<{
  id: BiographyWritingStyle;
  label: string;
  description: string;
}> = [
  {
    id: 'Professional Biography',
    label: 'Professional Biography',
    description: 'Authoritative third-person monograph tailored for curators, press, and institutions.',
  },
  {
    id: 'Inspirational Life Story',
    label: 'Inspirational Life Story',
    description: 'Highlights perseverance, turning points, and creative breakthroughs.',
  },
  {
    id: 'Personal Autobiography',
    label: 'Personal Autobiography',
    description: 'Warm, reflective first-person memoir written in your own authentic voice.',
  },
  {
    id: 'Literary Biography',
    label: 'Literary Biography',
    description: 'Rich editorial prose with nuanced cultural texture and lyrical cadence.',
  },
  {
    id: 'Short Public Biography',
    label: 'Short Public Biography',
    description: 'Concise, scannable edition ideal for exhibition catalogues and program notes.',
  },
];

export interface WizardSectionMeta {
  step: number;
  title: string;
  shortTitle: string;
  ageRange: string;
  description: string;
  optional?: boolean;
}

export const WIZARD_SECTIONS: WizardSectionMeta[] = [
  {
    step: 1,
    title: 'Personal Profile',
    shortTitle: 'Personal Profile',
    ageRange: 'Identity & Overview',
    description: 'Foundational identity details, professional name, birthplace, languages, and portrait.',
  },
  {
    step: 2,
    title: 'Family Background & Ancestry',
    shortTitle: 'Family & Ancestry',
    ageRange: 'Roots & Heritage',
    description: 'Parents, grandparents, hometown culture, family traditions, and early home life.',
  },
  {
    step: 3,
    title: 'Childhood & Early Influences',
    shortTitle: 'Childhood',
    ageRange: '0–12 Years',
    description: 'Where you grew up, earliest memories, favourite activities, and early inspirations.',
  },
  {
    step: 4,
    title: 'Education & Teenage Years',
    shortTitle: 'Teenage Years',
    ageRange: '13–18 Years',
    description: 'Schools attended, mentors, creative talents, friendships, and adolescent dreams.',
  },
  {
    step: 5,
    title: 'Higher Education & Youth',
    shortTitle: 'Higher Education',
    ageRange: '19–25 Years',
    description: 'University studies, degrees, training, first professional steps, and turning points.',
  },
  {
    step: 6,
    title: 'Professional Journey & Career',
    shortTitle: 'Career & Practice',
    ageRange: 'Career Progression',
    description: 'Employment, creative practice, studios, organizations, business ventures, and philosophy.',
  },
  {
    step: 7,
    title: 'Marriage, Relationships & Family Life',
    shortTitle: 'Family Life',
    ageRange: 'Personal Life · Optional',
    description: 'Spouse or life partner, children, and meaningful personal milestones. All fields optional.',
    optional: true,
  },
  {
    step: 8,
    title: 'Achievements & Milestones',
    shortTitle: 'Achievements',
    ageRange: 'Honours & Works',
    description: 'Awards, creative works, publications, educational honours, and proudest moments.',
  },
  {
    step: 9,
    title: 'Challenges, Struggles & Turning Points',
    shortTitle: 'Challenges',
    ageRange: 'Resilience & Growth',
    description: 'Obstacles faced, pivotal decisions in hard times, and wisdom drawn from setbacks.',
  },
  {
    step: 10,
    title: 'Interests, Passions & Personal Philosophy',
    shortTitle: 'Philosophy',
    ageRange: 'Values & Passions',
    description: 'Hobbies, creative pursuits, sports, beliefs, and the principles guiding your life.',
  },
  {
    step: 11,
    title: 'Social Contributions & Recognition',
    shortTitle: 'Social Impact',
    ageRange: 'Community & Service',
    description: 'Community involvement, mentorship, philanthropy, and causes you champion.',
  },
  {
    step: 12,
    title: 'Present Life & Future Vision',
    shortTitle: 'Present & Vision',
    ageRange: 'Today & Ahead',
    description: 'Current practice, active projects, priorities, and goals you hope to accomplish.',
  },
  {
    step: 13,
    title: 'Legacy & Message to Future Generations',
    shortTitle: 'Legacy & Message',
    ageRange: 'Enduring Reflection',
    description: 'What you wish to be remembered for, advice to young people, and your final reflection.',
  },
];

export const createEmptySections = (creator?: CreatorProfile): AutobiographySectionData => {
  const location = creator
    ? [creator.locality || creator.cityVillage, creator.state, creator.country]
        .filter(Boolean)
        .filter((v, idx, arr) => arr.indexOf(v) === idx)
        .join(', ')
    : '';
  return {
    fullName: creator?.name || '',
    penName: creator?.artistName || creator?.name || '',
    dob: '',
    pob: '',
    currentLocation: location,
    nationality: creator?.country === 'India' || !creator?.country ? 'Indian' : creator.country,
    languages: '',
    shortIntro: creator?.bio || '',
    profilePhoto: creator?.avatar || '',
    fatherBg: '',
    motherBg: '',
    grandparentsHistory: '',
    hometownBackground: '',
    familyValues: '',
    siblings: '',
    childhoodCircumstances: '',
    growingUpPlace: '',
    childhoodEnvironment: '',
    earliestMemories: '',
    favouriteActivities: '',
    childhoodDreams: '',
    influentialPeople: '',
    definingMemories: '',
    schoolsAttended: '',
    academicPerformance: '',
    teachersMentors: '',
    socialExperiences: '',
    extracurriculars: '',
    adolescentChallenges: '',
    teenageDreams: '',
    universityDetails: '',
    degreesCertifications: '',
    trainingCertifications: '',
    earlyProfessionalExperience: '',
    earlyAchievements: '',
    turningPoints25: '',
    aspirations25: '',
    firstJobOrBusiness: '',
    careerProgression: '',
    industryContributions: '',
    professionalPhilosophy: '',
    careerRecords: [],
    spouseInfo: '',
    marriageMilestones: '',
    childrenFamily: '',
    significantRelationships: '',
    familyResponsibilities: '',
    memorableFamilyEvents: '',
    majorPersonalAchievements: '',
    educationalAccomplishments: '',
    momentsOfPride: '',
    achievementsRecords: [],
    majorDifficulties: '',
    financialProfessionalStruggles: '',
    personalSetbacks: '',
    difficultPeriodDecisions: '',
    howChallengesOvercome: '',
    perspectiveChangingExperiences: '',
    lessonsFromFailures: '',
    hobbies: '',
    artisticPursuits: '',
    sportsFitness: '',
    socialActivities: '',
    spiritualBeliefs: '',
    personalBeliefsValues: '',
    guidingPrinciples: '',
    communityInvolvement: '',
    charitableActivities: '',
    mentorshipLeadership: '',
    contributionsToSociety: '',
    publicRecognition: '',
    causesSupported: '',
    currentOccupation: creator ? `${creator.primaryCategory} Practitioner` : '',
    currentProjects: '',
    personalPriorities: '',
    futureGoals: '',
    unfulfilledAmbitions: '',
    hopeToAccomplish: '',
    rememberedFor: '',
    valuesForFuture: '',
    adviceToYouth: '',
    messageToYoungerSelf: '',
    messageToFamilySociety: '',
    finalReflection: '',
    sectionPhotos: {},
    customEntries: {},
  };
};

export const createInitialAutobiographyDoc = (
  creator: CreatorProfile,
  options?: {
    title?: string;
    fallbackBioText?: string;
    fallbackPhilosophy?: string;
    status?: BiographyStatus;
    visibility?: BiographyVisibility;
  }
): AutobiographyDocument => {
  const now = new Date().toISOString();
  const displayName = creator.artistName || creator.name;
  const sections = createEmptySections(creator);
  if (options?.fallbackPhilosophy && !sections.guidingPrinciples) {
    sections.guidingPrinciples = options.fallbackPhilosophy;
  }
  const leadNarrative =
    (options?.fallbackBioText || creator.bio || '').trim() ||
    `${displayName} is an independent ${creator.primaryCategory || 'creative'} practitioner cultivating an authentic body of original studio work, performances, and cultural collaborations.`;

  const chapters: BiographyChapter[] = [
    {
      id: `ch-1-${Date.now()}`,
      title: 'Artistic Roots & Creative Identity',
      ageRange: 'Foundational Years',
      content: leadNarrative,
      quote: options?.fallbackPhilosophy || undefined,
      photos: creator.coverPhoto
        ? [
            {
              id: `ph-cover-${Date.now()}`,
              url: creator.coverPhoto,
              caption: `${displayName} — Studio & Creative Practice`,
            },
          ]
        : [],
    },
  ];

  return {
    id: `bio-${creator.id}-${Date.now()}`,
    ownerId: creator.id,
    title: options?.title || `${displayName} — Autobiography`,
    headline: `${creator.primaryCategory || 'Creative'} Practitioner & Cultural Voice`,
    version: 2,
    createdAt: now,
    updatedAt: now,
    publishedAt: options?.status === 'draft' ? undefined : now,
    writingStyle: 'Professional Biography',
    status: options?.status || 'published',
    visibility: options?.visibility || 'public',
    showDobPublicly: true,
    showFamilySectionPublicly: true,
    consentConfirmed: true,
    sections,
    chapters,
  };
};

const getCollectionKey = (creatorId: string) => `artistocean_autobiography_v2_${creatorId}`;
const getLegacyKey = (creatorId: string) => `artistocean_autobiography_${creatorId}`;

const normalizeChapter = (ch: any, idx: number): BiographyChapter => {
  const photos: BiographyPhoto[] = Array.isArray(ch?.photos) ? ch.photos : [];
  if (photos.length === 0 && ch?.imageUrl) {
    photos.push({
      id: `migrated-photo-${idx}`,
      url: ch.imageUrl,
      caption: ch.imageCaption || '',
    });
  }
  return {
    id: ch?.id || `ch-${idx + 1}`,
    title: ch?.title || `Chapter ${idx + 1}`,
    ageRange: ch?.ageRange || '',
    content: ch?.content || '',
    quote: ch?.quote || '',
    milestones: Array.isArray(ch?.milestones) ? ch.milestones : [],
    photos,
    insufficientInfoNote: ch?.insufficientInfoNote || '',
  };
};

const normalizeDocument = (raw: any, creator: CreatorProfile): AutobiographyDocument => {
  const base = createEmptySections(creator);
  const rawSec = raw?.sections || {};
  const careerRecords: CareerRecord[] = Array.isArray(rawSec.careerRecords)
    ? rawSec.careerRecords.map((r: any, idx: number) => ({
        id: r?.id || `career-${idx}`,
        role: r?.role || '',
        organization: r?.organization || '',
        startDate: r?.startDate || r?.years || '',
        endDate: r?.endDate || '',
        description: r?.description || '',
        image: r?.image || '',
        imageCaption: r?.imageCaption || '',
      }))
    : [];

  const achievementsRecords: AchievementRecord[] = Array.isArray(rawSec.achievementsRecords)
    ? rawSec.achievementsRecords.map((a: any, idx: number) => ({
        id: a?.id || `ach-${idx}`,
        title: a?.title || '',
        category: a?.category || 'Honour & Recognition',
        date: a?.date || '',
        description: a?.description || '',
        image: a?.image || '',
        imageCaption: a?.imageCaption || '',
      }))
    : [];

  const visibility: BiographyVisibility =
    raw?.visibility || raw?.publicationStatus || 'public';
  const status: BiographyStatus = raw?.status || 'published';

  return {
    id: raw?.id || `bio-${creator.id}-primary`,
    ownerId: raw?.ownerId || creator.id,
    title: raw?.title || `${creator.artistName || creator.name} — Autobiography`,
    headline: raw?.headline || `${creator.primaryCategory || 'Creative'} Practitioner`,
    version: 2,
    createdAt: raw?.createdAt || raw?.updatedAt || new Date().toISOString(),
    updatedAt: raw?.updatedAt || new Date().toISOString(),
    publishedAt: raw?.publishedAt || (status === 'published' ? raw?.updatedAt || new Date().toISOString() : undefined),
    writingStyle: raw?.writingStyle || 'Professional Biography',
    status,
    visibility,
    showDobPublicly: raw?.showDobPublicly !== false,
    showFamilySectionPublicly: raw?.showFamilySectionPublicly !== false,
    consentConfirmed: Boolean(raw?.consentConfirmed ?? true),
    sections: {
      ...base,
      ...rawSec,
      careerRecords,
      achievementsRecords,
      sectionPhotos: rawSec.sectionPhotos && typeof rawSec.sectionPhotos === 'object' ? rawSec.sectionPhotos : {},
      customEntries: rawSec.customEntries && typeof rawSec.customEntries === 'object' ? rawSec.customEntries : {},
    },
    chapters: Array.isArray(raw?.chapters) && raw.chapters.length > 0
      ? raw.chapters.map(normalizeChapter)
      : createInitialAutobiographyDoc(creator).chapters,
  };
};

export const loadAutobiographyCollection = (
  creator: CreatorProfile,
  defaults?: { fallbackBioText?: string; fallbackPhilosophy?: string }
): AutobiographyCollection => {
  try {
    const savedV2 = safeStorage.getItem(getCollectionKey(creator.id));
    if (savedV2) {
      const parsed = JSON.parse(savedV2);
      if (parsed && Array.isArray(parsed.biographies) && parsed.biographies.length > 0) {
        const biographies = parsed.biographies.map((b: any) => normalizeDocument(b, creator));
        const activeId = biographies.some((b: AutobiographyDocument) => b.id === parsed.activeBiographyId)
          ? parsed.activeBiographyId
          : biographies[0].id;
        return { activeBiographyId: activeId, biographies };
      }
    }

    // Migrate legacy single-doc format if present
    const legacy = safeStorage.getItem(getLegacyKey(creator.id));
    if (legacy) {
      const parsedLegacy = JSON.parse(legacy);
      if (parsedLegacy && parsedLegacy.sections) {
        const doc = normalizeDocument(parsedLegacy, creator);
        return { activeBiographyId: doc.id, biographies: [doc] };
      }
    }
  } catch {
    // fallback below
  }

  const initial = createInitialAutobiographyDoc(creator, {
    fallbackBioText: defaults?.fallbackBioText,
    fallbackPhilosophy: defaults?.fallbackPhilosophy,
    status: 'published',
    visibility: 'public',
  });
  return { activeBiographyId: initial.id, biographies: [initial] };
};

export const saveAutobiographyCollection = (
  creatorId: string,
  collection: AutobiographyCollection
): void => {
  safeStorage.setItem(getCollectionKey(creatorId), JSON.stringify(collection));
};

/** Returns the published biography visible to public / non-owner viewers (or null if none is publicly readable). */
export const getPubliclyReadableBiography = (
  collection: AutobiographyCollection
): AutobiographyDocument | null => {
  const active = collection.biographies.find((b) => b.id === collection.activeBiographyId);
  if (active && active.status === 'published' && active.visibility !== 'private') {
    return active;
  }
  const fallback = collection.biographies.find(
    (b) => b.status === 'published' && b.visibility !== 'private'
  );
  return fallback || null;
};

export const getSectionCompletionCount = (
  sections: AutobiographySectionData,
  step: number
): { filled: number; total: number } => {
  const check = (vals: Array<string | undefined>) => {
    const filled = vals.filter((v) => Boolean(v && v.trim().length > 0)).length;
    return { filled, total: vals.length };
  };
  switch (step) {
    case 1:
      return check([
        sections.fullName,
        sections.penName,
        sections.dob,
        sections.pob,
        sections.currentLocation,
        sections.nationality,
        sections.languages,
        sections.shortIntro,
      ]);
    case 2:
      return check([
        sections.fatherBg,
        sections.motherBg,
        sections.grandparentsHistory,
        sections.hometownBackground,
        sections.familyValues,
        sections.siblings,
        sections.childhoodCircumstances,
      ]);
    case 3:
      return check([
        sections.growingUpPlace,
        sections.childhoodEnvironment,
        sections.earliestMemories,
        sections.favouriteActivities,
        sections.childhoodDreams,
        sections.influentialPeople,
        sections.definingMemories,
      ]);
    case 4:
      return check([
        sections.schoolsAttended,
        sections.academicPerformance,
        sections.teachersMentors,
        sections.socialExperiences,
        sections.extracurriculars,
        sections.adolescentChallenges,
        sections.teenageDreams,
      ]);
    case 5:
      return check([
        sections.universityDetails,
        sections.degreesCertifications,
        sections.trainingCertifications,
        sections.earlyProfessionalExperience,
        sections.earlyAchievements,
        sections.turningPoints25,
        sections.aspirations25,
      ]);
    case 6: {
      const base = check([
        sections.firstJobOrBusiness,
        sections.careerProgression,
        sections.industryContributions,
        sections.professionalPhilosophy,
      ]);
      const hasRecords = sections.careerRecords.length > 0 ? 1 : 0;
      return { filled: base.filled + hasRecords, total: base.total + 1 };
    }
    case 7:
      return check([
        sections.spouseInfo,
        sections.marriageMilestones,
        sections.childrenFamily,
        sections.significantRelationships,
        sections.familyResponsibilities,
        sections.memorableFamilyEvents,
      ]);
    case 8: {
      const base = check([
        sections.majorPersonalAchievements,
        sections.educationalAccomplishments,
        sections.momentsOfPride,
      ]);
      const hasRecords = sections.achievementsRecords.length > 0 ? 1 : 0;
      return { filled: base.filled + hasRecords, total: base.total + 1 };
    }
    case 9:
      return check([
        sections.majorDifficulties,
        sections.financialProfessionalStruggles,
        sections.personalSetbacks,
        sections.difficultPeriodDecisions,
        sections.howChallengesOvercome,
        sections.perspectiveChangingExperiences,
        sections.lessonsFromFailures,
      ]);
    case 10:
      return check([
        sections.hobbies,
        sections.artisticPursuits,
        sections.sportsFitness,
        sections.socialActivities,
        sections.spiritualBeliefs,
        sections.personalBeliefsValues,
        sections.guidingPrinciples,
      ]);
    case 11:
      return check([
        sections.communityInvolvement,
        sections.charitableActivities,
        sections.mentorshipLeadership,
        sections.contributionsToSociety,
        sections.publicRecognition,
        sections.causesSupported,
      ]);
    case 12:
      return check([
        sections.currentOccupation,
        sections.currentProjects,
        sections.personalPriorities,
        sections.futureGoals,
        sections.unfulfilledAmbitions,
        sections.hopeToAccomplish,
      ]);
    case 13:
      return check([
        sections.rememberedFor,
        sections.valuesForFuture,
        sections.adviceToYouth,
        sections.messageToYoungerSelf,
        sections.messageToFamilySociety,
        sections.finalReflection,
      ]);
    default:
      return { filled: 0, total: 1 };
  }
};

export const computeOverallCompletion = (sections: AutobiographySectionData): number => {
  let filled = 0;
  let total = 0;
  for (let step = 1; step <= 13; step++) {
    const res = getSectionCompletionCount(sections, step);
    filled += res.filled;
    total += res.total;
  }
  if (total === 0) return 0;
  return Math.min(100, Math.round((filled / total) * 100));
};

export const buildLifeTimeline = (
  sections: AutobiographySectionData,
  options?: { includeDob?: boolean; includeFamily?: boolean }
): TimelineItem[] => {
  const items: TimelineItem[] = [];
  const includeDob = options?.includeDob !== false;
  const includeFamily = options?.includeFamily !== false;

  if ((includeDob && sections.dob) || sections.pob) {
    const yearStr = includeDob && sections.dob ? sections.dob.slice(0, 4) : 'Origins';
    items.push({
      id: 'tl-birth',
      stage: 'Origins',
      dateLabel: includeDob && sections.dob ? sections.dob : 'Birthplace',
      title: sections.pob ? `Born in ${sections.pob}` : 'Early Beginnings',
      description:
        sections.hometownBackground ||
        sections.familyValues ||
        `Formative cultural roots in ${sections.pob || sections.currentLocation || 'home region'} (${yearStr}).`,
    });
  }

  if (sections.growingUpPlace || sections.definingMemories || sections.earliestMemories) {
    items.push({
      id: 'tl-childhood',
      stage: 'Childhood',
      dateLabel: '0–12 Years',
      title: sections.growingUpPlace
        ? `Growing Up in ${sections.growingUpPlace}`
        : 'Childhood & Early Influences',
      description:
        sections.definingMemories ||
        sections.earliestMemories ||
        sections.childhoodEnvironment,
    });
  }

  if (sections.schoolsAttended || sections.extracurriculars || sections.teenageDreams) {
    items.push({
      id: 'tl-school',
      stage: 'Education',
      dateLabel: '13–18 Years',
      title: sections.schoolsAttended || 'Secondary Education & Formative Training',
      description:
        sections.extracurriculars ||
        sections.academicPerformance ||
        sections.teenageDreams,
    });
  }

  if (sections.universityDetails || sections.degreesCertifications || sections.turningPoints25) {
    items.push({
      id: 'tl-higher-ed',
      stage: 'Higher Education',
      dateLabel: '19–25 Years',
      title: sections.universityDetails || sections.degreesCertifications || 'Higher Education & Youth',
      description:
        sections.turningPoints25 ||
        sections.earlyProfessionalExperience ||
        sections.degreesCertifications,
    });
  }

  if (sections.firstJobOrBusiness) {
    items.push({
      id: 'tl-first-job',
      stage: 'Career Beginning',
      dateLabel: 'Career Start',
      title: 'First Professional Role',
      description: sections.firstJobOrBusiness,
    });
  }

  sections.careerRecords.forEach((rec) => {
    if (rec.role || rec.organization) {
      const range = [rec.startDate, rec.endDate].filter(Boolean).join(' – ') || 'Career Milestone';
      items.push({
        id: `tl-career-${rec.id}`,
        stage: 'Career',
        dateLabel: range,
        title: [rec.role, rec.organization].filter(Boolean).join(' · '),
        description: rec.description || 'Professional contribution and creative leadership.',
      });
    }
  });

  if (includeFamily && (sections.marriageMilestones || sections.memorableFamilyEvents)) {
    items.push({
      id: 'tl-family',
      stage: 'Family Milestone',
      dateLabel: 'Family Life',
      title: sections.spouseInfo ? `Family & Life with ${sections.spouseInfo}` : 'Family Milestones',
      description: sections.marriageMilestones || sections.memorableFamilyEvents,
    });
  }

  sections.achievementsRecords.forEach((ach) => {
    if (ach.title) {
      items.push({
        id: `tl-ach-${ach.id}`,
        stage: 'Achievement',
        dateLabel: ach.date || 'Milestone',
        title: ach.title,
        description: ach.description || ach.category || 'Notable artistic recognition.',
      });
    }
  });

  if (sections.perspectiveChangingExperiences || sections.howChallengesOvercome) {
    items.push({
      id: 'tl-turning',
      stage: 'Turning Point',
      dateLabel: 'Resilience',
      title: 'Pivotal Turning Point',
      description: sections.perspectiveChangingExperiences || sections.howChallengesOvercome,
    });
  }

  if (sections.currentOccupation || sections.currentProjects) {
    items.push({
      id: 'tl-present',
      stage: 'Present Day',
      dateLabel: 'Present',
      title: sections.currentOccupation || 'Current Creative Practice',
      description: sections.currentProjects || sections.futureGoals || 'Ongoing artistic practice and cultural work.',
    });
  }

  return items;
};

/**
 * Factual, strictly non-hallucinating local editorial composer used as fallback
 * if the server Gemini endpoint is unreachable or unconfigured.
 */
export const composeFactualBiographyLocally = (
  sections: AutobiographySectionData,
  writingStyle: BiographyWritingStyle,
  creator: CreatorProfile
): { headline: string; chapters: BiographyChapter[] } => {
  const isFirstPerson = writingStyle === 'Personal Autobiography';
  const name = (sections.fullName || creator.name || 'The Artist').trim();
  const pen = (sections.penName || creator.artistName || '').trim();
  const displayName = pen && pen !== name ? `${name} (known professionally as ${pen})` : name;
  const discipline = creator.primaryCategory || 'the arts';
  const subj = isFirstPerson ? 'I' : name;
  const poss = isFirstPerson ? 'my' : 'their';

  const collectPhotos = (steps: number[]): BiographyPhoto[] => {
    const out: BiographyPhoto[] = [];
    for (const s of steps) {
      const list = sections.sectionPhotos[s] || [];
      out.push(...list);
    }
    return out;
  };

  const joinParts = (parts: Array<string | undefined | null>) =>
    parts
      .map((p) => (p || '').trim())
      .filter(Boolean)
      .join(' ');

  const chapters: BiographyChapter[] = [];

  // Chapter 1: Roots, Family & Early Years (Sections 1, 2, 3)
  const ch1Parts: string[] = [];
  if (sections.shortIntro) {
    ch1Parts.push(sections.shortIntro.trim());
  } else {
    ch1Parts.push(
      isFirstPerson
        ? `My name is ${displayName}, a dedicated practitioner in ${discipline}${sections.currentLocation ? ` based in ${sections.currentLocation}` : ''}.`
        : `${displayName} is a dedicated practitioner in ${discipline}${sections.currentLocation ? ` based in ${sections.currentLocation}` : ''}.`
    );
  }
  if (sections.pob || sections.dob) {
    const birthDetails = [
      sections.dob ? `on ${sections.dob}` : '',
      sections.pob ? `in ${sections.pob}` : '',
    ]
      .filter(Boolean)
      .join(' ');
    ch1Parts.push(
      isFirstPerson
        ? `I was born ${birthDetails}.`
        : `${name} was born ${birthDetails}.`
    );
  }
  if (sections.fatherBg || sections.motherBg || sections.grandparentsHistory) {
    const ancestry = [
      sections.fatherBg ? `Father's background: ${sections.fatherBg}.` : '',
      sections.motherBg ? `Mother's background: ${sections.motherBg}.` : '',
      sections.grandparentsHistory ? `${sections.grandparentsHistory}` : '',
    ]
      .filter(Boolean)
      .join(' ');
    ch1Parts.push(ancestry);
  }
  if (sections.hometownBackground || sections.familyValues || sections.childhoodCircumstances) {
    ch1Parts.push(
      joinParts([
        sections.hometownBackground,
        sections.familyValues,
        sections.childhoodCircumstances,
      ])
    );
  }
  if (sections.growingUpPlace || sections.earliestMemories || sections.definingMemories || sections.influentialPeople) {
    ch1Parts.push(
      joinParts([
        sections.growingUpPlace ? `Growing up in ${sections.growingUpPlace},` : '',
        sections.childhoodEnvironment,
        sections.earliestMemories,
        sections.favouriteActivities,
        sections.influentialPeople ? `Key early influences included ${sections.influentialPeople}.` : '',
        sections.definingMemories,
      ])
    );
  }
  const ch1Insufficient =
    !sections.hometownBackground && !sections.earliestMemories && !sections.fatherBg
      ? 'Add more details in Sections 2–3 (Family Background & Childhood) to enrich this opening chapter.'
      : undefined;

  chapters.push({
    id: `ch-roots-${Date.now()}`,
    title:
      writingStyle === 'Literary Biography'
        ? 'Origins, Ancestry & Early Light'
        : 'Origins, Family Roots & Childhood',
    ageRange: '0–12 Years',
    content: ch1Parts.filter(Boolean).join('\n\n'),
    photos: collectPhotos([1, 2, 3]),
    insufficientInfoNote: ch1Insufficient,
  });

  // Chapter 2: Education & Formative Youth (Sections 4, 5)
  const ch2Parts: string[] = [];
  if (sections.schoolsAttended || sections.academicPerformance || sections.teachersMentors) {
    ch2Parts.push(
      joinParts([
        sections.schoolsAttended ? `${subj} attended ${sections.schoolsAttended}.` : '',
        sections.academicPerformance,
        sections.teachersMentors ? `Mentorship and guidance came from ${sections.teachersMentors}.` : '',
        sections.extracurriculars,
        sections.adolescentChallenges,
        sections.teenageDreams,
      ])
    );
  }
  if (sections.universityDetails || sections.degreesCertifications || sections.earlyProfessionalExperience) {
    ch2Parts.push(
      joinParts([
        sections.universityDetails ? `Higher education was pursued at ${sections.universityDetails}.` : '',
        sections.degreesCertifications ? `Qualifications include ${sections.degreesCertifications}.` : '',
        sections.trainingCertifications,
        sections.earlyProfessionalExperience,
        sections.earlyAchievements,
        sections.turningPoints25,
        sections.aspirations25,
      ])
    );
  }
  if (ch2Parts.length > 0 || writingStyle !== 'Short Public Biography') {
    chapters.push({
      id: `ch-education-${Date.now() + 1}`,
      title: 'Education, Mentorship & Formative Years',
      ageRange: '13–25 Years',
      content:
        ch2Parts.filter(Boolean).join('\n\n') ||
        `Formal schooling, higher education, and youth milestones for ${name} have not yet been detailed in Sections 4–5.`,
      photos: collectPhotos([4, 5]),
      insufficientInfoNote:
        ch2Parts.length === 0
          ? 'Complete Sections 4–5 (Education & Higher Education) so AI can craft this chapter with your actual academic journey.'
          : undefined,
    });
  }

  // Chapter 3: Professional Journey, Career & Achievements (Sections 6, 8)
  const ch3Parts: string[] = [];
  if (sections.firstJobOrBusiness || sections.careerProgression) {
    ch3Parts.push(joinParts([sections.firstJobOrBusiness, sections.careerProgression]));
  }
  if (sections.careerRecords.length > 0) {
    const careerSummaries = sections.careerRecords
      .filter((r) => r.role || r.organization)
      .map((r) => {
        const range = [r.startDate, r.endDate].filter(Boolean).join('–');
        return `${r.role || 'Role'}${r.organization ? ` at ${r.organization}` : ''}${range ? ` (${range})` : ''}${r.description ? `: ${r.description}` : ''}`;
      });
    if (careerSummaries.length > 0) {
      ch3Parts.push(careerSummaries.join('\n'));
    }
  }
  if (sections.industryContributions || sections.professionalPhilosophy) {
    ch3Parts.push(joinParts([sections.industryContributions, sections.professionalPhilosophy]));
  }
  if (sections.majorPersonalAchievements || sections.momentsOfPride || sections.achievementsRecords.length > 0) {
    const achLines = sections.achievementsRecords
      .filter((a) => a.title)
      .map((a) => `${a.title}${a.date ? ` (${a.date})` : ''}${a.description ? ` — ${a.description}` : ''}`);
    ch3Parts.push(
      joinParts([
        sections.majorPersonalAchievements,
        sections.educationalAccomplishments,
        achLines.length > 0 ? `Key milestones include ${achLines.join('; ')}.` : '',
        sections.momentsOfPride,
      ])
    );
  }

  const ch3Photos = [
    ...collectPhotos([6, 8]),
    ...sections.careerRecords
      .filter((r) => r.image)
      .map((r) => ({ id: `cimg-${r.id}`, url: r.image!, caption: r.imageCaption || `${r.role} · ${r.organization}` })),
    ...sections.achievementsRecords
      .filter((a) => a.image)
      .map((a) => ({ id: `aimg-${a.id}`, url: a.image!, caption: a.imageCaption || a.title })),
  ];

  chapters.push({
    id: `ch-career-${Date.now() + 2}`,
    title:
      writingStyle === 'Inspirational Life Story'
        ? 'Craft, Mastery & Defining Milestones'
        : 'Professional Journey, Works & Recognition',
    ageRange: 'Career & Achievements',
    content:
      ch3Parts.filter(Boolean).join('\n\n') ||
      `Professional positions, creative projects, and honours in ${discipline} can be added in Sections 6 and 8 to populate this chapter.`,
    photos: ch3Photos,
    insufficientInfoNote:
      ch3Parts.length === 0
        ? 'Add your career records and milestones in Sections 6 & 8 to complete this chapter.'
        : undefined,
  });

  // Chapter 4: Challenges, Personal Life & Philosophy (Sections 7, 9, 10)
  if (writingStyle !== 'Short Public Biography') {
    const ch4Parts: string[] = [];
    if (sections.majorDifficulties || sections.howChallengesOvercome || sections.lessonsFromFailures) {
      ch4Parts.push(
        joinParts([
          sections.majorDifficulties,
          sections.financialProfessionalStruggles,
          sections.personalSetbacks,
          sections.difficultPeriodDecisions,
          sections.howChallengesOvercome,
          sections.perspectiveChangingExperiences,
          sections.lessonsFromFailures,
        ])
      );
    }
    if (sections.spouseInfo || sections.marriageMilestones || sections.childrenFamily) {
      ch4Parts.push(
        joinParts([
          sections.spouseInfo ? `Life partner: ${sections.spouseInfo}.` : '',
          sections.marriageMilestones,
          sections.childrenFamily,
          sections.memorableFamilyEvents,
        ])
      );
    }
    if (sections.hobbies || sections.artisticPursuits || sections.guidingPrinciples || sections.personalBeliefsValues) {
      ch4Parts.push(
        joinParts([
          sections.hobbies ? `Beyond formal practice, ${poss} interests include ${sections.hobbies}.` : '',
          sections.artisticPursuits,
          sections.sportsFitness,
          sections.personalBeliefsValues,
          sections.guidingPrinciples,
        ])
      );
    }

    if (ch4Parts.length > 0) {
      chapters.push({
        id: `ch-resilience-${Date.now() + 3}`,
        title: 'Challenges, Personal Life & Guiding Philosophy',
        ageRange: 'Turning Points & Reflection',
        content: ch4Parts.filter(Boolean).join('\n\n'),
        quote: sections.guidingPrinciples || sections.lessonsFromFailures || undefined,
        photos: collectPhotos([7, 9, 10]),
      });
    }
  }

  // Chapter 5: Social Impact, Present Life & Legacy (Sections 11, 12, 13)
  const ch5Parts: string[] = [];
  if (sections.communityInvolvement || sections.charitableActivities || sections.mentorshipLeadership) {
    ch5Parts.push(
      joinParts([
        sections.communityInvolvement,
        sections.charitableActivities,
        sections.mentorshipLeadership,
        sections.contributionsToSociety,
        sections.causesSupported,
      ])
    );
  }
  if (sections.currentOccupation || sections.currentProjects || sections.futureGoals) {
    ch5Parts.push(
      joinParts([
        sections.currentOccupation ? `Today, ${subj} ${isFirstPerson ? 'am' : 'is'} focused on ${sections.currentOccupation}.` : '',
        sections.currentProjects,
        sections.futureGoals,
        sections.hopeToAccomplish,
      ])
    );
  }
  if (sections.rememberedFor || sections.adviceToYouth || sections.finalReflection) {
    ch5Parts.push(
      joinParts([
        sections.rememberedFor,
        sections.valuesForFuture,
        sections.adviceToYouth,
        sections.messageToFamilySociety,
        sections.finalReflection,
      ])
    );
  }

  chapters.push({
    id: `ch-legacy-${Date.now() + 4}`,
    title: 'Present Vision, Service & Enduring Legacy',
    ageRange: 'Present & Legacy',
    content:
      ch5Parts.filter(Boolean).join('\n\n') ||
      `Share your current projects, community work, and message to future generations in Sections 11–13 to complete your closing chapter.`,
    quote: sections.adviceToYouth || sections.finalReflection || undefined,
    photos: collectPhotos([11, 12, 13]),
    insufficientInfoNote:
      ch5Parts.length === 0
        ? 'Complete Sections 11–13 (Social Impact, Present Vision & Legacy) to enrich your closing chapter.'
        : undefined,
  });

  const headline =
    sections.currentOccupation ||
    `${discipline} Practitioner${sections.currentLocation ? ` · ${sections.currentLocation}` : ''}`;

  return { headline, chapters };
};
