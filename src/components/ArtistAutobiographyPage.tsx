import React, { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  Palette,
  School,
  Users,
} from 'lucide-react';
import { Circle, CreatorProfile } from '../types';
import { ArtistOceanLogo } from './ArtistOceanLogo';
import { getArtistOceanId } from '../utils/artistOceanId';
import {
  getIndividualTierSealSrc,
  getSealRoleLabel,
  getVerificationSealSrc,
  isIndividualProfileForSeal,
} from './seals/MembershipSeal';
import { resolveSafeImageUrl } from '../utils/resolveSafeImageUrl';

const getSealUrl = (src: string) => {
  if (!src) return '';
  if (src.endsWith('.svg')) {
    return `${src}${src.includes('?') ? '&' : '?'}v=transparent_seal_20261123`;
  }
  return `${src}${src.includes('?') ? '&' : '?'}v=immut_seal_20261009`;
};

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
  onNavigateToCircle?: (circleId: string, circle: Circle) => void;
  showToast: (msg: string) => void;
}

const SERIF_FONT = "'Playfair Display', Georgia, 'Times New Roman', serif";

export const ArtistAutobiographyPage: React.FC<ArtistAutobiographyPageProps> = ({
  creator,
  registeredUserType,
  isStudent,
  isExplorer,
  isPrime,
  explorerCircles,
  autoBiographyTitle,
  autoBiographyFullText,
  autoBiographyPhilosophy,
  publicProfileUrl,
  onBackToPublicProfile,
  onNavigateToCircle,
  showToast,
}) => {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const displayName = creator.artistName || creator.name;
  const monogram = (displayName || 'A').trim().charAt(0).toUpperCase();
  const artistOceanId = getArtistOceanId(creator);

  const isIndividualSealProfile = isIndividualProfileForSeal(creator.profileType, creator.userType);
  const isVerifiedAccount = creator.verificationStatus === 'verified';
  const sealRoleLabel = getSealRoleLabel(creator.profileType, creator.userType, isExplorer);
  const verificationSealImg = getSealUrl(getVerificationSealSrc(creator.verificationStatus));
  const tierSealImg = getSealUrl(
    getIndividualTierSealSrc(
      isPrime ? 'prime' : 'basic',
      creator.userType,
      isExplorer,
      creator.profileType
    )
  );

  const locationDisplay =
    [creator.locality || creator.cityVillage, creator.district, creator.state, creator.country || 'India']
      .filter(Boolean)
      .filter((val, idx, arr) => arr.indexOf(val) === idx)
      .join(', ') || 'India';

  const resolvedTitle =
    (autoBiographyTitle || '').trim() ||
    (isStudent
      ? 'Artist Apprentice & Fine Arts Scholar Auto Biography'
      : 'Professional Master Practitioner Auto Biography');

  const resolvedFullText =
    (autoBiographyFullText || '').trim() ||
    (creator.bio || '').trim() ||
    `${displayName} is a dedicated ${registeredUserType.toLowerCase()} in ${creator.primaryCategory || 'the arts'}, cultivating an authentic body of original studio works, performances, and regional creative collaborations across India.`;

  const resolvedPhilosophy = (autoBiographyPhilosophy || '').trim();
  const yearsActive = creator.experienceYears || (isStudent ? 2 : 8);

  const handleCopyShareLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(publicProfileUrl);
      setCopiedLink(true);
      showToast('Public profile link copied.');
      window.setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#F8F6F1] text-slate-900 antialiased">
      {/* Minimal Header (Artopedia Style) */}
      <header className="sticky top-0 z-40 w-full bg-[#F8F6F1]/95 backdrop-blur-md border-b border-stone-200/90">
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-10 py-3.5 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Artist Ocean Brand Logo */}
          <button
            type="button"
            onClick={onBackToPublicProfile}
            className="group flex items-center text-left focus:outline-none rounded-lg transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer shrink-0"
            title={`Return to ${displayName}'s Public Profile`}
            aria-label={`Return to ${displayName}'s Public Profile`}
          >
            <div className="sm:hidden">
              <ArtistOceanLogo isDark={false} size="sm" showText={true} />
            </div>
            <div className="hidden sm:block">
              <ArtistOceanLogo isDark={false} size="md" showText={true} />
            </div>
          </button>

          {/* Right: Share + Back to Public Profile */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-stone-200/95 bg-white hover:bg-[#FAF8F4] hover:border-stone-300 text-slate-700 px-3 py-2 text-xs font-semibold shadow-[0_1px_2px_rgba(11,30,56,0.04)] transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedLink ? (
                <Check className="h-3.5 w-3.5 text-emerald-700" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[#9E7422]" />
              )}
              <span>{copiedLink ? 'Copied' : 'Share'}</span>
            </button>

            <button
              type="button"
              onClick={onBackToPublicProfile}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#192868]/15 bg-[#192868] hover:bg-[#101C4D] text-white onboarding-white-text px-3.5 sm:px-4 py-2 text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              <span>Back to Public Profile</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Independent Autobiography Article Body */}
      <main className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-10 py-8 sm:py-12 space-y-8">
        {/* Editorial Page Masthead */}
        <div className="space-y-2 pb-6 border-b border-stone-200/90">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#9E7422]">
            <span>Artistic Journey &amp; Narrative</span>
            <span aria-hidden="true">·</span>
            <span>{registeredUserType}</span>
          </div>
          <h1
            style={{ fontFamily: SERIF_FONT, textWrap: 'balance' }}
            className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#192868] leading-tight"
          >
            Auto Biography
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
            Official artistic narrative, studio background, and creative philosophy of{' '}
            <span className="font-semibold text-[#192868]">{displayName}</span>.
          </p>
        </div>

        {/* Profile Picture & Identity Showcase Card (Mirrors My Profile -> Auto Biography) */}
        <section className="rounded-2xl border border-[#E5DAC0] bg-white p-5 sm:p-7 shadow-[0_12px_30px_-22px_rgba(9,20,52,0.18)] flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6">
          {/* Avatar + Official Seals Overlay */}
          <div className="relative shrink-0">
            <div className="h-28 w-28 sm:h-32 sm:w-32 md:h-36 md:w-36 aspect-square rounded-2xl overflow-hidden ring-4 ring-[#FAF6EA] shadow-md border border-[#E5DAC0] bg-[#192868] flex items-center justify-center">
              {!avatarFailed && creator.avatar ? (
                <img
                  src={resolveSafeImageUrl(creator.avatar)}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span
                  style={{ fontFamily: SERIF_FONT }}
                  className="text-4xl font-bold text-[#FCE28E]"
                >
                  {monogram}
                </span>
              )}
            </div>

            {isIndividualSealProfile && (
              <div
                className="absolute -bottom-2 -right-2 flex items-center gap-1 drop-shadow-md"
                title={`${sealRoleLabel} Verified Identity & Membership Seals`}
              >
                <img
                  src={verificationSealImg}
                  alt={isVerifiedAccount ? 'AO Verified Seal' : 'Verification in Progress Seal'}
                  className="h-9 w-9 object-contain rounded-full bg-white ring-2 ring-white select-none"
                />
                <img
                  src={tierSealImg}
                  alt={`${sealRoleLabel} ${isPrime ? 'Prime' : 'Basic'} Seal`}
                  className="h-10 w-10 object-contain rounded-full bg-white ring-2 ring-white select-none"
                />
              </div>
            )}
          </div>

          {/* Identity Metadata */}
          <div className="flex-1 min-w-0 text-center sm:text-left space-y-2.5">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h2
                style={{ fontFamily: SERIF_FONT }}
                className="text-xl sm:text-2xl font-bold text-[#192868]"
              >
                {displayName}
              </h2>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full border border-[#DFC686] bg-[#FAF6EA] text-[#192868]">
                {registeredUserType}
              </span>
              {isVerifiedAccount && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Verified Artist</span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1.5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                <MapPin className="h-3.5 w-3.5 text-[#9E7422] shrink-0" />
                <span>{locationDisplay}</span>
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                <Palette className="h-3.5 w-3.5 text-[#192868] shrink-0" />
                <span>
                  {creator.primaryCategory} ({creator.artStyle || 'Contemporary / Heritage'})
                </span>
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-slate-500 tabular-nums">
                <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>{yearsActive}+ Years Active</span>
              </span>
            </div>

            {resolvedPhilosophy && (
              <blockquote className="text-xs sm:text-[13px] text-[#192868] italic bg-[#FCFBF7] px-3.5 py-2.5 rounded-xl border border-[#EFE8D8] leading-relaxed">
                &ldquo;{resolvedPhilosophy}&rdquo;
              </blockquote>
            )}
          </div>
        </section>

        {/* Primary Auto Biography Article Card */}
        <article className="rounded-2xl border border-[#E5DAC0] bg-white p-6 sm:p-9 shadow-[0_12px_30px_-22px_rgba(9,20,52,0.18)] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#EFE8D8]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#9E7422] bg-[#FAF6EA] px-3 py-1 rounded-md border border-[#E5DAC0]">
              {resolvedTitle}
            </span>
            <span className="text-xs font-mono text-slate-500">AO ID: {artistOceanId}</span>
          </div>

          <div className="text-[15px] sm:text-base text-slate-700 leading-[1.9] whitespace-pre-line space-y-4">
            {resolvedFullText}
          </div>

          <div className="pt-5 border-t border-[#EFE8D8] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Approved biography format for {registeredUserType} profiles</span>
            </div>
            <span className="font-mono text-xs text-slate-400">
              Artistocean Cultural Registry
            </span>
          </div>
        </article>

        {/* Structural Highlights Grid (Mirrors My Profile -> Auto Biography) */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* 1. Discipline Focus */}
          <div className="rounded-2xl border border-[#E5DAC0] bg-white p-5 space-y-2 shadow-2xs">
            <div className="flex items-center gap-2 text-[#192868]">
              <Palette className="h-4 w-4 text-[#9E7422]" />
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#192868]">
                Discipline Focus
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Primary: <strong className="text-slate-900">{creator.primaryCategory}</strong>
              <br />
              Specialization:{' '}
              <span className="text-slate-700">
                {creator.artStyle || 'Heritage & Experimental Fusion'}
              </span>
            </p>
          </div>

          {/* 2. Practitioner Stage */}
          <div className="rounded-2xl border border-[#E5DAC0] bg-white p-5 space-y-2 shadow-2xs">
            <div className="flex items-center gap-2 text-[#192868]">
              {isStudent ? (
                <School className="h-4 w-4 text-[#9E7422]" />
              ) : (
                <Briefcase className="h-4 w-4 text-[#9E7422]" />
              )}
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#192868]">
                {isStudent ? 'Academic Affiliation' : 'Practitioner Stage'}
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {isStudent
                ? 'Fine Arts Scholar & Emerging Practitioner'
                : `${yearsActive}+ Years Independent & Commissioned Practice`}
            </p>
          </div>

          {/* 3. Regional Collective */}
          <div className="rounded-2xl border border-[#E5DAC0] bg-white p-5 space-y-2 shadow-2xs">
            <div className="flex items-center gap-2 text-[#192868]">
              <Users className="h-4 w-4 text-[#9E7422]" />
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#192868]">
                Regional Collective
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Enrolled in <strong className="text-slate-900">{explorerCircles.length} Circles</strong>{' '}
              across National, State &amp; District networks.
            </p>
            {explorerCircles.length > 0 && onNavigateToCircle && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {explorerCircles.slice(0, 2).map((circle) => (
                  <button
                    key={circle.id}
                    type="button"
                    onClick={() => onNavigateToCircle(circle.id, circle)}
                    className="text-[11px] font-semibold text-[#192868] hover:text-[#9E7422] underline underline-offset-2 cursor-pointer"
                  >
                    {circle.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Bottom Return Strip */}
        <div className="pt-4 border-t border-stone-200/90 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToPublicProfile}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DFC686] bg-white hover:bg-[#FAF6EA] text-[#192868] px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="h-4 w-4 text-[#9E7422]" />
            <span>Return to {displayName}&apos;s Public Profile</span>
          </button>
          <span className="hidden sm:inline text-xs text-slate-500">
            Artist Ocean · Official Autobiography Page
          </span>
        </div>
      </main>
    </div>
  );
};
