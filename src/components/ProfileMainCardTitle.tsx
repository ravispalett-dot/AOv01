import React from 'react';
import { CreatorProfile } from '../types';
import { resolveProfileMainCardTitle } from '../utils/profileMainCardTitle';

interface ProfileMainCardTitleProps {
  creator: Partial<CreatorProfile>;
  fallbackCreator?: Partial<CreatorProfile>;
  variant?: 'light' | 'dark';
  verificationStatus?: 'verified' | 'pending';
  className?: string;
}

/**
 * Standardized My Profile Main Card Title component across all ArtistOcean user types:
 *   User Name | User Type | Art Discipline
 */
export const ProfileMainCardTitle: React.FC<ProfileMainCardTitleProps> = ({
  creator,
  fallbackCreator,
  variant = 'light',
  verificationStatus,
  className = '',
}) => {
  const { displayName, accountType, primaryDiscipline, formattedTitle } =
    resolveProfileMainCardTitle(creator, fallbackCreator);

  const isDark = variant === 'dark';

  return (
    <h1
      aria-label={formattedTitle}
      className={`flex flex-wrap items-baseline gap-x-2.5 gap-y-1 min-w-0 leading-none ${className}`}
    >
      <span
        className={`fredericka-the-great-regular font-fredericka text-[26px] sm:text-[32px] xl:text-[36px] font-normal tracking-[0.02em] ${
          isDark ? 'text-white drop-shadow' : 'text-[#0B556A]'
        }`}
        style={{ fontFamily: '"Fredericka the Great", serif' }}
      >
        {displayName}
      </span>

      {accountType && (
        <>
          <span
            className={`font-sans text-lg sm:text-xl font-extralight select-none ${
              isDark ? 'text-white/40' : 'text-stone-300'
            }`}
            aria-hidden="true"
          >
            |
          </span>
          <span
            className={`font-sans text-sm sm:text-[15.5px] xl:text-[17px] font-semibold tracking-[-0.01em] ${
              isDark ? 'text-amber-300' : 'text-[#A14B0C]'
            }`}
          >
            {accountType}
          </span>
        </>
      )}

      {primaryDiscipline && (
        <>
          <span
            className={`font-sans text-lg sm:text-xl font-extralight select-none ${
              isDark ? 'text-white/40' : 'text-stone-300'
            }`}
            aria-hidden="true"
          >
            |
          </span>
          <span
            className={`font-sans text-sm sm:text-[15.5px] xl:text-[17px] font-medium tracking-[-0.01em] ${
              isDark ? 'text-cyan-200' : 'text-slate-700'
            }`}
          >
            {primaryDiscipline}
          </span>
        </>
      )}

      {verificationStatus && (
        <>
          <span
            className={`font-sans text-lg sm:text-xl font-extralight select-none ${
              isDark ? 'text-white/40' : 'text-stone-300'
            }`}
            aria-hidden="true"
          >
            |
          </span>
          <span
            className={`font-sans text-xs sm:text-[13px] font-semibold tracking-tight px-2 py-0.5 rounded-md border self-center ${
              verificationStatus === 'verified'
                ? isDark
                  ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : isDark
                ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                : 'bg-amber-50 border-amber-200/90 text-[#9A4A10]'
            }`}
          >
            {verificationStatus === 'verified' ? 'Verified' : 'Pending'}
          </span>
        </>
      )}
    </h1>
  );
};
