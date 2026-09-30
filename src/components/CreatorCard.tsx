import React from 'react';
import { CreatorProfile } from '../types';
import { useApp } from '../context/AppContext';
import { MessageCircle } from 'lucide-react';

interface CreatorCardProps {
  creator: CreatorProfile;
  className?: string;
}

export const CreatorCard: React.FC<CreatorCardProps> = ({ creator, className = '' }) => {
  const { isFollowing, toggleFollow, navigateToProfile, openChatWithCreator } = useApp();
  const following = isFollowing(creator.id);

  return (
    <div
      className={`group rounded-2xl border border-neutral-850 bg-neutral-900/80 p-5 flex flex-col justify-between hover:border-neutral-700 hover:bg-neutral-850 transition-all hover:shadow-xl ${className}`}
    >
      <div>
        {/* Top Header with Large Prominent Profile Thumbnail & Opposite Chat Icon */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-4 min-w-0 flex-1">
            <div
              onClick={() => navigateToProfile(creator.id)}
              className="relative shrink-0 cursor-pointer group/avatar"
            >
              <img
                src={creator.avatar}
                alt={creator.name}
                className="h-24 w-24 sm:h-28 sm:w-28 rounded-2xl object-cover border-2 border-neutral-700/80 shadow-xl group-hover/avatar:border-cyan-400 group-hover/avatar:scale-[1.02] transition-all duration-200"
              />
              {creator.tier === 'prime' && (
                <span className="absolute -bottom-2 -right-1 rounded-full bg-cyan-500 px-2 py-0.5 text-[9px] font-extrabold text-black shadow-lg">
                  PRIME
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div
                onClick={() => navigateToProfile(creator.id)}
                className="cursor-pointer"
              >
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-display font-bold text-white text-base group-hover:text-cyan-400 transition-colors">
                    {creator.artistName}
                  </h3>
                  {creator.verificationStatus === 'verified' && (
                    <span className="text-cyan-400 text-xs" title="Verified Artist">
                      🔵
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium text-neutral-300 mt-0.5">
                  {creator.primaryCategory}
                </p>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  📍 {creator.locality}, {creator.region}
                </p>
                <div className="text-[11px] text-cyan-400 font-mono mt-1.5 line-clamp-1">
                  {creator.artStyle}
                </div>
              </div>
            </div>
          </div>

          {/* Chat Icon Button (Area opposite to thumbnail image) */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              openChatWithCreator(creator.id);
            }}
            className="rounded-xl p-2.5 bg-neutral-800/90 hover:bg-neutral-750 border border-neutral-700 hover:border-cyan-400 text-neutral-300 hover:text-cyan-300 transition-all shrink-0 shadow-md group/chat flex items-center justify-center"
            title={`Chat with ${creator.artistName}`}
            aria-label={`Chat with ${creator.artistName}`}
          >
            <MessageCircle className="h-4 w-4 text-cyan-400 group-hover/chat:scale-110 transition-transform" />
          </button>
        </div>

        {/* Bio */}
        <p className="mt-4 text-xs text-neutral-300 line-clamp-2 leading-relaxed">
          {creator.bio}
        </p>
      </div>

      {/* Footer Stats & Actions */}
      <div className="mt-5 pt-4 border-t border-neutral-800 flex items-center justify-between">
        <div className="text-xs text-neutral-400">
          <span className="font-semibold text-white font-mono tabular-nums">
            {creator.stats.followersCount}
          </span>{' '}
          followers
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFollow(creator.id);
            }}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              following
                ? 'bg-neutral-800 text-neutral-300'
                : 'bg-cyan-500 text-black hover:bg-cyan-400'
            }`}
          >
            {following ? 'Following' : '+ Follow'}
          </button>

          <button
            onClick={() => navigateToProfile(creator.id)}
            className="rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:text-white transition-colors"
          >
            Profile →
          </button>
        </div>
      </div>
    </div>
  );
};
