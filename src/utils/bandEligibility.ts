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
  const normalizedUserEmail = (currentUser?.email || '').trim().toLowerCase();

  const isOwnedByCurrentUser = (c?: CreatorProfile | null): boolean => {
    if (!c) return false;
    if (!currentUser) return true;
    if (currentUser.profileId && c.id === currentUser.profileId) return true;
    if (currentUser.id && c.userId === currentUser.id) return true;
    if (normalizedUserEmail && c.email && c.email.trim().toLowerCase() === normalizedUserEmail) {
      return true;
    }
    if (activeProfile?.id && c.id === activeProfile.id) return true;
    if (activeProfile?.bandDetails?.registrantId && c.id === activeProfile.bandDetails.registrantId) return true;
    return false;
  };

  if (currentUser?.profileId) {
    const directCreator = creators.find(
      (c) => c.id === currentUser.profileId && !isMusicBandProfile(c)
    );
    if (directCreator) return directCreator.id;
  }

  if (activeProfile && !isMusicBandProfile(activeProfile) && isOwnedByCurrentUser(activeProfile)) {
    return activeProfile.id;
  }

  const bandSource =
    (activeProfile && isMusicBandProfile(activeProfile) ? activeProfile : undefined) ||
    (currentUser?.profileId
      ? creators.find((c) => c.id === currentUser.profileId && isMusicBandProfile(c))
      : undefined);

  if (bandSource) {
    if (bandSource.bandDetails?.registrantId) {
      const reg = creators.find(
        (c) => c.id === bandSource.bandDetails?.registrantId && !isMusicBandProfile(c)
      );
      if (reg) return reg.id;
    }

    if (bandSource.id) {
      const linkedOwner = creators.find(
        (c) =>
          !isMusicBandProfile(c) &&
          Boolean(c.createdBandId) &&
          c.createdBandId === bandSource.id &&
          isOwnedByCurrentUser(c)
      );
      if (linkedOwner) return linkedOwner.id;
    }
  }

  if (currentUser?.id) {
    const sameUserNonBand = creators.find(
      (c) => Boolean(c.userId) && c.userId === currentUser.id && !isMusicBandProfile(c)
    );
    if (sameUserNonBand) return sameUserNonBand.id;
  }

  if (normalizedUserEmail) {
    const sameEmailNonBand = creators.find(
      (c) =>
        Boolean(c.email) &&
        c.email!.trim().toLowerCase() === normalizedUserEmail &&
        !isMusicBandProfile(c)
    );
    if (sameEmailNonBand) return sameEmailNonBand.id;
  }

  if (fallbackId) {
    const fbCreator = creators.find((c) => c.id === fallbackId);
    if (fbCreator && !isMusicBandProfile(fbCreator) && isOwnedByCurrentUser(fbCreator)) {
      return fbCreator.id;
    }
  }

  return '';
};
