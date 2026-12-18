import { CreatorProfile, UserAccount } from '../types';

/**
 * Returns true if the creator record itself is a Music Band / Ensemble profile.
 */
export const isMusicBandProfile = (creator?: CreatorProfile | null): boolean => {
  if (!creator) return false;
  return creator.profileType === 'Music Band / Ensemble' || Boolean(creator.bandDetails);
};

/**
 * Returns true if the creator is an Individual profile (strictly excluding Art Schools,
 * Institutions, Collectives/Troupes, Organizations, Public Figures, and Music Bands).
 */
export const isIndividualProfile = (creator?: CreatorProfile | null): boolean => {
  if (!creator || isMusicBandProfile(creator)) return false;
  if (creator.profileType) {
    return creator.profileType === 'Individual';
  }
  return creator.creatorType === 'independent' && !creator.schoolDetails;
};

/**
 * Returns true ONLY for Individual profiles whose primary Art Discipline is 'Music'
 * (Professional Artist Individual with Music discipline).
 */
export const isIndividualMusicArtist = (creator?: CreatorProfile | null): boolean => {
  if (!creator) return false;
  const isArtistRole =
    creator.userType === 'Professional Artist' ||
    (creator.userType as string) === 'Art Professional';
  return (
    isArtistRole &&
    isIndividualProfile(creator) &&
    creator.primaryCategory === 'Music'
  );
};

/**
 * Strict ArtistOcean Band Eligibility Rule:
 * ONLY an Individual with Music as their Art discipline OR a Direct Music Band / Ensemble
 * can have a Band Profile. All other profile types and disciplines have only a Public Profile.
 */
export const canHaveBandProfile = (creator?: CreatorProfile | null): boolean => {
  if (!creator) return false;
  return isMusicBandProfile(creator) || isIndividualMusicArtist(creator);
};

/**
 * Resolves the logged-in user's non-band Public Profile ID for "My Page" navigation.
 * Guarantees that "My Page" always redirects to the user's Public Profile URL,
 * never to a Music Band / Ensemble page.
 */
export const resolveOwnPublicProfileId = (
  activeProfile: CreatorProfile | null | undefined,
  currentUser: UserAccount | null | undefined,
  creators: CreatorProfile[],
  fallbackId?: string
): string => {
  if (activeProfile && !isMusicBandProfile(activeProfile)) {
    return activeProfile.id;
  }

  if (currentUser?.profileId) {
    const directCreator = creators.find(
      (c) => c.id === currentUser.profileId && !isMusicBandProfile(c)
    );
    if (directCreator) return directCreator.id;
  }

  const bandSource =
    (activeProfile && isMusicBandProfile(activeProfile) ? activeProfile : undefined) ||
    creators.find((c) => c.id === currentUser?.profileId && isMusicBandProfile(c));

  if (bandSource) {
    if (bandSource.bandDetails?.registrantId) {
      const reg = creators.find(
        (c) => c.id === bandSource.bandDetails?.registrantId && !isMusicBandProfile(c)
      );
      if (reg) return reg.id;
    }

    const linkedOwner = creators.find(
      (c) => !isMusicBandProfile(c) && c.createdBandId === bandSource.id
    );
    if (linkedOwner) return linkedOwner.id;
  }

  if (currentUser?.id) {
    const sameUserNonBand = creators.find(
      (c) => c.userId === currentUser.id && !isMusicBandProfile(c)
    );
    if (sameUserNonBand) return sameUserNonBand.id;
  }

  if (fallbackId) {
    const fbCreator = creators.find((c) => c.id === fallbackId);
    if (fbCreator && !isMusicBandProfile(fbCreator)) {
      return fbCreator.id;
    }
  }

  return '';
};
