import React from 'react';
import { CreatorProfile } from '../types';
import { useApp } from '../context/AppContext';
import { MessageCircle } from 'lucide-react';
import { MembershipSeal } from './seals/MembershipSeal';
import { getUserPersona } from '../utils/userPersona';

interface CreatorCardProps {
  creator: CreatorProfile;
  className?: string;
}

export const CreatorCard: React.FC<CreatorCardProps> = ({ creator, className = '' }) => {
  const {
    isFollowing,
    toggleFollow,
    navigateToProfile,
    openChatWithCreator,
    currentUser,
    isArtExplorer,
    setActiveModal,
    showToast,
    currentView,
  } = useApp();
  const creatorPersona = getUserPersona(creator.userType);
  const following = currentUser ? isFollowing(creator.id) : false;
  const isLightMode = !currentUser || isArtExplorer || currentView === 'landing' || currentView === 'profile';

  const handleProfileClick = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!currentUser) {
      setActiveModal('login');
      showToast('Please sign in or create an account to view artist profiles.');
      return;
    }
    navigateToProfile(creator.id);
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

  const handleChatClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      setActiveModal('login');
      showToast('Please sign in or create an account to message artists.');
      return;
    }
    openChatWithCreator(creator.id);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleProfileClick}
      className={`group rounded-2xl border p-5 flex flex-col justify-between transition-all cursor-pointer ${
        isLightMode
          ? 'border-slate-200/90 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50/60 shadow-xs hover:shadow-sm'
          : 'border-neutral-850 bg-neutral-900/80 text-neutral-100 hover:border-slate-700 hover:bg-neutral-850 hover:shadow-lg'
      } ${className}`}
    >
      <div>
        {/* Top Header with Large Prominent Profile Thumbnail & Opposite Chat Icon */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-4 min-w-0 flex-1">
            <div
              onClick={handleProfileClick}
              className="relative shrink-0 cursor-pointer group/avatar"
            >
              <img
                src={creator.avatar}
                alt={creator.name}
                className={`h-24 w-24 sm:h-28 sm:w-28 rounded-2xl object-cover border-2 shadow-xl group-hover/avatar:border-cyan-400 group-hover/avatar:scale-[1.02] transition-all duration-200 ${
                  isLightMode ? 'border-slate-200' : 'border-neutral-700/80'
                }`}
              />
                <div className="absolute -bottom-2 -right-1 drop-shadow-md">
                  <MembershipSeal
                    tier={creator.tier}
                    size="xs"
                    title={creator.tier === 'prime' ? 'Artistocean Prime Seal' : 'Artistocean Basic Seal'}
                  />
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div
                  onClick={handleProfileClick}
                  className="cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3
                      className={`font-display font-bold text-base transition-colors ${
                        isLightMode
                          ? 'text-slate-900 group-hover:text-cyan-700'
                          : 'text-white group-hover:text-cyan-400'
                      }`}
                    >
                      {creator.artistName}
                    </h3>
                    {/* Visual Membership Seal applied next to artist name */}
                    <div className="inline-flex shrink-0">
                      <MembershipSeal
                        tier={creator.tier}
                        size="xs"
                        title={creator.tier === 'prime' ? 'Artistocean Prime Seal' : 'Artistocean Basic Seal'}
                      />
                    </div>
                    {creator.verificationStatus === 'verified' && (
                      <span className="text-cyan-500 text-xs" title="Verified Artist">
                        🔵
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full border inline-flex items-center gap-1 shadow-2xs"
                      style={{
                        backgroundColor: creatorPersona.badgeBg,
                        color: creatorPersona.badgeText,
                        borderColor: creatorPersona.badgeBorder,
                      }}
                    >
                      <span>{creatorPersona.icon}</span>
                      <span>{creatorPersona.title}</span>
                    </span>
                    <span className={`text-xs font-medium ${isLightMode ? 'text-slate-600' : 'text-neutral-300'}`}>
                      {creator.primaryCategory}
                    </span>
                  </div>
                <p className={`text-[11px] mt-0.5 ${isLightMode ? 'text-slate-500' : 'text-neutral-400'}`}>
                  📍 {creator.locality}, {creator.region}
                </p>
                <div className={`text-[11px] font-mono mt-1.5 line-clamp-1 ${isLightMode ? 'text-slate-700 font-semibold' : 'text-cyan-400'}`}>
                  {creator.artStyle}
                </div>
              </div>
            </div>
          </div>

          {/* Chat Icon Button (Area opposite to thumbnail image) */}
          <button
            type="button"
            onClick={handleChatClick}
            className={`rounded-xl p-2.5 border transition-all shrink-0 shadow-sm group/chat flex items-center justify-center ${
              isLightMode
                ? 'bg-slate-100 hover:bg-slate-200/90 border-slate-200 hover:border-slate-300 text-slate-700'
                : 'bg-neutral-800/90 hover:bg-neutral-750 border-neutral-700 hover:border-cyan-400 text-neutral-300 hover:text-cyan-300 shadow-md'
            }`}
            title={`Chat with ${creator.artistName}`}
            aria-label={`Chat with ${creator.artistName}`}
          >
            <MessageCircle className="h-4 w-4 text-slate-600 group-hover/chat:scale-110 transition-transform" />
          </button>
        </div>

        {/* Bio */}
        <p className={`mt-4 text-xs line-clamp-2 leading-relaxed ${isLightMode ? 'text-slate-600' : 'text-neutral-300'}`}>
          {creator.bio}
        </p>
      </div>

      {/* Footer Stats & Actions */}
      <div className={`mt-5 pt-4 border-t flex items-center justify-between ${isLightMode ? 'border-slate-100' : 'border-neutral-800'}`}>
        <div className={`text-xs ${isLightMode ? 'text-slate-500' : 'text-neutral-400'}`}>
          <span className={`font-semibold font-mono tabular-nums ${isLightMode ? 'text-slate-900' : 'text-white'}`}>
            {creator.stats.followersCount}
          </span>{' '}
          followers
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleFollowClick}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all shadow-2xs ${
              following
                ? isLightMode
                  ? 'bg-slate-100 text-slate-700 border border-slate-200'
                  : 'bg-neutral-800 text-neutral-300'
                : 'hover:opacity-90 active:scale-95'
            }`}
            style={
              !following
                ? {
                    backgroundColor: creatorPersona.mainColor,
                    color: '#ffffff',
                  }
                : undefined
            }
          >
            {following ? 'Following' : '+ Follow'}
          </button>

          <button
            type="button"
            onClick={handleProfileClick}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
              isLightMode
                ? 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                : 'border-neutral-800 bg-neutral-900 text-neutral-300 hover:text-white'
            }`}
          >
            Profile →
          </button>
        </div>
      </div>
    </div>
  );
};
