import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React from 'react';
import { CreatorProfile } from '../types';
import { useApp } from '../context/AppContext';
import { MembershipSeal } from './seals/MembershipSeal';
import { getUserPersona } from '../utils/userPersona';
import { ArrowRight, CheckCircle2, MapPin } from 'lucide-react';

interface CreatorCardProps {
  creator: CreatorProfile;
  className?: string;
}

export const CreatorCard: React.FC<CreatorCardProps> = ({ creator, className = '' }) => {
  const {
    isFollowing,
    toggleFollow,
    navigateToPublicProfile,
    currentUser,
    setActiveModal,
    showToast,
  } = useApp();
  const creatorPersona = getUserPersona(creator.userType);
  const following = currentUser ? isFollowing(creator.id) : false;

  const handleProfileClick = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigateToPublicProfile(creator.id);
  };

  const handleFollowClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      setActiveModal('login');
      showToast('Please sign in or create an account to follow artists.');
      return;
    }
    toggleFollow(creator.id);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleProfileClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleProfileClick();
        }
      }}
      className={`ao-main-card-compact group flex flex-col justify-between text-slate-900 cursor-pointer hover:-translate-y-0.5 ${className}`}
    >
      {/* Signature Atelier Top Accent Ribbon */}
      <div className="ao-card-ribbon" aria-hidden="true" />

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Top Header: Gallery-Matted Portrait + Clean Editorial Identity */}
          <div className="flex items-start gap-4 min-w-0">
            <div
              onClick={handleProfileClick}
              className="relative shrink-0 cursor-pointer group/avatar"
            >
              <div className="p-1 rounded-2xl bg-white border border-stone-200/90 shadow-[0_6px_16px_-10px_rgba(11,30,56,0.28)]">
                <img
                  src={resolveSafeImageUrl(creator.avatar)}
                  alt={creator.name}
                  className="h-20 w-20 sm:h-24 sm:w-24 rounded-xl object-cover group-hover/avatar:scale-[1.02] transition-transform duration-200"
                />
              </div>
              <div className="absolute -bottom-2 -right-2 drop-shadow-md">
                <MembershipSeal
                  tier={creator.tier}
                  profileType={creator.profileType}
                  userType={creator.userType}
                  size="xs"
                  title={creator.tier === 'prime' ? 'Artistocean Prime Seal' : 'Artistocean Basic Seal'}
                />
              </div>
            </div>

            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-display font-bold text-base sm:text-[17px] text-[#0B1E38] group-hover:text-[#0B556A] transition-colors truncate">
                  {creator.artistName}
                </h3>
                {creator.verificationStatus === 'verified' && (
                  <CheckCircle2 className="h-4 w-4 text-[#0E7490] shrink-0" aria-label="Verified Artist" />
                )}
              </div>

              {/* Clean Unboxed Metadata Strip */}
              <div className="flex items-center gap-1.5 mt-1 flex-wrap text-xs">
                <span className="font-semibold text-[#A14B0C]">{creatorPersona.title}</span>
                <span className="text-stone-300" aria-hidden="true">·</span>
                <span className="font-medium text-slate-700">{creator.primaryCategory}</span>
              </div>

              <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3 w-3 text-[#0E7490] shrink-0" />
                <span className="truncate">
                  {creator.locality}, {creator.region}
                </span>
              </p>

              {creator.artStyle && (
                <div className="text-xs font-medium text-[#0B556A] mt-1.5 line-clamp-1">
                  {creator.artStyle}
                </div>
              )}
            </div>
          </div>

          {/* Curatorial Bio Excerpt */}
          <p className="mt-4 text-xs line-clamp-2 leading-relaxed text-slate-600">
            {creator.bio}
          </p>
        </div>

        {/* Footer Hairline & Actions */}
        <div className="mt-4 pt-3.5 border-t border-stone-200/80 flex items-center justify-between gap-2">
          <div className="text-xs text-slate-500">
            <span className="font-semibold font-mono tabular-nums text-[#0B1E38]">
              {creator.stats.followersCount.toLocaleString()}
            </span>{' '}
            <span>followers</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleFollowClick}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                following
                  ? 'border border-stone-200/95 bg-[#FAF8F4] text-slate-700 hover:bg-stone-100'
                  : 'ao-btn-navy'
              }`}
            >
              {following ? 'Following' : '+ Follow'}
            </button>

            <button
              type="button"
              onClick={handleProfileClick}
              className="ao-btn-stone rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1 cursor-pointer"
              title={`View ${creator.artistName || creator.name}'s Public Profile`}
            >
              <span>Profile</span>
              <ArrowRight className="h-3 w-3 text-[#0E7490]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
