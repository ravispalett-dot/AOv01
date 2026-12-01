import { CreatorProfile } from '../types';
import { isArtSchoolProfile } from './schoolHeroGallery';

export interface ProfileMainCardTitleParts {
  displayName: string;
  accountType: string;
  primaryDiscipline: string;
  formattedTitle: string;
}

const cleanString = (value?: string | null): string => {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  const lower = trimmed.toLowerCase();
  if (lower === 'undefined' || lower === 'null' || lower === 'none') return '';
  return trimmed;
};

/**
 * Resolves the user's true registered ArtistOcean account type dynamically
 * across all Individual and Institutional / Group user types without mutating
 * stored profile records.
 */
export const resolveRegisteredAccountType = (
  creator?: Partial<CreatorProfile> | null,
  fallbackCreator?: Partial<CreatorProfile> | null
): string => {
  const source = creator || fallbackCreator;
  if (!source) return '';

  const profileType = cleanString(source.profileType || fallbackCreator?.profileType);

  if (
    isArtSchoolProfile(source as CreatorProfile) ||
    profileType === 'Art School'
  ) {
    return 'Art School';
  }

  if (
    profileType === 'Music Band / Ensemble' ||
    profileType === 'Band / Group' ||
    Boolean(source.bandDetails || fallbackCreator?.bandDetails)
  ) {
    return 'Music Band / Ensemble';
  }

  if (
    profileType === 'Collective / Troupe' ||
    profileType === 'Art Group' ||
    Boolean(source.collectiveDetails || fallbackCreator?.collectiveDetails)
  ) {
    return 'Collective / Troupe';
  }

  if (profileType === 'Institution') {
    return 'Institution';
  }

  if (
    profileType === 'Organization' ||
    Boolean(source.organizationDetails || fallbackCreator?.organizationDetails)
  ) {
    return 'Organization';
  }

  if (
    profileType === 'Public Figure' ||
    Boolean(source.publicFigureDetails || fallbackCreator?.publicFigureDetails)
  ) {
    return 'Public Figure';
  }

  // Non-individual custom profile types (fallback if any new type is added later)
  if (profileType && profileType !== 'Individual') {
    return profileType;
  }

  const rawUserType = cleanString(
    (source.userType as string | undefined) ||
      (fallbackCreator?.userType as string | undefined)
  );
  if (rawUserType === 'Art Professional') return 'Professional Artist';
  return rawUserType;
};

/**
 * Resolves the standardized My Profile Main Card title parts:
 * User Name | User Type | Art Discipline
 *
 * Gracefully omits missing/empty values (never renders undefined, null, or dangling pipes)
 * and uses only the primary discipline when multiple disciplines are present.
 */
export const resolveProfileMainCardTitle = (
  creator?: Partial<CreatorProfile> | null,
  fallbackCreator?: Partial<CreatorProfile> | null
): ProfileMainCardTitleParts => {
  const isBand = Boolean(
    creator?.profileType === 'Music Band / Ensemble' ||
      creator?.profileType === 'Band / Group' ||
      creator?.bandDetails ||
      fallbackCreator?.bandDetails
  );

  const displayName =
    (isBand
      ? cleanString(creator?.bandDetails?.bandName) ||
        cleanString(fallbackCreator?.bandDetails?.bandName)
      : '') ||
    cleanString(creator?.artistName) ||
    cleanString(fallbackCreator?.artistName) ||
    cleanString(creator?.groupName) ||
    cleanString(fallbackCreator?.groupName) ||
    cleanString(creator?.name) ||
    cleanString(fallbackCreator?.name) ||
    'ArtistOcean Member';

  const accountType = resolveRegisteredAccountType(creator, fallbackCreator);

  const primaryDiscipline =
    cleanString(creator?.primaryCategory) ||
    cleanString(fallbackCreator?.primaryCategory) ||
    cleanString(creator?.categories?.[0]) ||
    cleanString(fallbackCreator?.categories?.[0]);

  const formattedTitle = [displayName, accountType, primaryDiscipline]
    .filter(Boolean)
    .join(' | ');

  return {
    displayName,
    accountType,
    primaryDiscipline,
    formattedTitle,
  };
};
