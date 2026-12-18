import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Copy } from 'lucide-react';
import { Circle, CreatorProfile } from '../types';
import { ArtistOceanLogo } from './ArtistOceanLogo';
import {
  getPubliclyReadableBiography,
  loadAutobiographyCollection,
} from '../utils/autobiographyStore';
import { AutoBiographyEditorialView } from './AutoBiographyEditorialView';

interface ArtistAutobiographyPageProps {
  creator: CreatorProfile;
  registeredUserType: string;
  isStudent: boolean;
  isExplorer: boolean;
  isPrime: boolean;
  explorerCircles: Circle[];
  autoBiographyTitle: string;
  autoBiographyFullText: string;
  autoBiographyPhilosophy: string;
  publicProfileUrl: string;
  onBackToPublicProfile: () => void;
  backButtonLabel?: string;
  onEditInMyProfile?: () => void;
  onNavigateToCircle?: (circleId: string, circle: Circle) => void;
  showToast: (msg: string) => void;
  isOwnProfile?: boolean;
  isLoggedIn?: boolean;
}

export const ArtistAutobiographyPage: React.FC<ArtistAutobiographyPageProps> = ({
  creator,
  registeredUserType,
  autoBiographyFullText,
  autoBiographyPhilosophy,
  publicProfileUrl,
  onBackToPublicProfile,
  backButtonLabel = 'Back to Public Profile',
  onEditInMyProfile,
  showToast,
  isOwnProfile = false,
  isLoggedIn = false,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  // Strictly enforce: only a logged-in user viewing their OWN profile has edit affordance
  const canOwnerEdit = Boolean(isLoggedIn && isOwnProfile);

  const collection = useMemo(
    () =>
      loadAutobiographyCollection(creator, {
        fallbackBioText: autoBiographyFullText,
        fallbackPhilosophy: autoBiographyPhilosophy,
      }),
    [creator, autoBiographyFullText, autoBiographyPhilosophy]
  );

  const activeDoc = useMemo(() => {
    if (canOwnerEdit) {
      return (
        collection.biographies.find((b) => b.id === collection.activeBiographyId) ||
        collection.biographies[0] ||
        null
      );
    }
    return getPubliclyReadableBiography(collection);
  }, [collection, canOwnerEdit]);

  const dedicatedBioUrl = useMemo(() => {
    const base = publicProfileUrl || window.location.href;
    if (base.includes('?')) {
      return base.includes('bio=1') ? base : `${base}&bio=1`;
    }
    return `${base}?bio=1`;
  }, [publicProfileUrl]);

  const handleCopyShareLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(dedicatedBioUrl);
      setCopiedLink(true);
      showToast('Public biography link copied.');
      window.setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#F8F6F1] text-stone-900 antialiased">
      {/* Minimal Editorial Header with Prominent Back Button */}
      <header className="sticky top-0 z-40 w-full bg-[#F8F6F1]/95 backdrop-blur-md border-b border-stone-200/90">
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-10 py-3 flex items-center justify-between gap-4">
          {/* Zone 1: Back Button + Brand Wordmark */}
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <button
              type="button"
              onClick={onBackToPublicProfile}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-stone-800 px-3.5 py-2 text-xs font-semibold shadow-2xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              aria-label={backButtonLabel}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{backButtonLabel}</span>
            </button>

            <div className="hidden md:block h-5 w-px bg-stone-300/80" aria-hidden="true" />

            <button
              type="button"
              onClick={onBackToPublicProfile}
              className="hidden md:flex items-center focus:outline-none cursor-pointer shrink-0"
              title="Return to Public Profile"
            >
              <ArtistOceanLogo isDark={false} size="sm" showText={true} />
            </button>
          </div>

          {/* Zone 2: Read-Only Share & Owner Edit Button */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300/90 bg-white hover:bg-stone-100 text-stone-700 px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedLink ? (
                <Check className="h-3.5 w-3.5 text-emerald-700" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-stone-600" />
              )}
              <span>{copiedLink ? 'Copied' : 'Share'}</span>
            </button>

            {canOwnerEdit && onEditInMyProfile && (
              <button
                type="button"
                onClick={onEditInMyProfile}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#142D52] text-white onboarding-white-text px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
              >
                <span>Edit Autobiography</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Pure Read-Only Editorial Biography View */}
      <AutoBiographyEditorialView
        creator={creator}
        document={activeDoc}
        registeredUserType={registeredUserType}
        publicBiographyUrl={dedicatedBioUrl}
        isOwnerPreview={canOwnerEdit}
        onBackToPublicProfile={onBackToPublicProfile}
        showToast={showToast}
      />
    </div>
  );
};
