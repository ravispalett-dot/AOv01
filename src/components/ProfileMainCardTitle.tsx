import React from 'react';
import { CreatorProfile } from '../types';
import { resolveProfileMainCardTitle } from '../utils/profileMainCardTitle';

interface ProfileMainCardTitleProps {
  creator: Partial<CreatorProfile>;
  fallbackCreator?: Partial<CreatorProfile>;
  variant?: 'light' | 'dark';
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
    </h1>
  );
};
