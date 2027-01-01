import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React from 'react';
import { MapPin, CheckCircle2, ArrowRight } from 'lucide-react';
import { CreatorProfile } from '../types';
import { useApp } from '../context/AppContext';

interface CreatorsNearYouWidgetProps {
  creators: CreatorProfile[];
  recommendedCreators: CreatorProfile[];
  currentUser: any;
  userLocality: string;
  userRegion: string;
  activeProfile: any;
  setActiveModal: (modal: any) => void;
  showToast: (msg: string) => void;
  navigateToProfile: (id: string) => void;
  openChatWithCreator?: (id: string) => void;
  toggleFollow: (id: string) => void;
  isFollowing: (id: string) => boolean;
  setCurrentView: (view: any) => void;
  compact?: boolean;
}

export const CreatorsNearYouWidget: React.FC<CreatorsNearYouWidgetProps> = ({
  recommendedCreators,
  currentUser,
  userLocality,
  userRegion,
  setActiveModal,
  showToast,
  navigateToProfile,
  toggleFollow,
  isFollowing,
  setCurrentView,
}) => {
  const { navigateToPublicProfile } = useApp();

  const handleCreatorClick = (creatorId: string) => {
    if (navigateToPublicProfile) {
      navigateToPublicProfile(creatorId);
    } else {
      navigateToProfile(creatorId);
    }
  };

  const handleFollowClick = (e: React.MouseEvent, creatorId: string) => {
    e.stopPropagation();
    if (!currentUser) {
      setActiveModal('login');
      showToast('Please sign in or create an account to follow artists.');
      return;
    }
    toggleFollow(creatorId);
  };

  return (
    <div className="ao-main-card-compact text-slate-900 transition-all">
      <div className="ao-card-ribbon" />
      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-stone-200/80">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A14B0C]">
              Regional Guild
            </p>
            <h3 className="font-display font-bold text-sm text-[#0B1E38]">
              Creators Near You
            </h3>
            <p className="text-xs mt-0.5 text-slate-500">
              {userLocality} · {userRegion}
            </p>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-stone-200/90 bg-[#FAF8F4] text-[#0B556A]">
            <MapPin className="h-4 w-4" />
          </div>
        </div>

        {/* Separated Individual Creator Cards */}
        <div className="space-y-2.5">
          {recommendedCreators.length === 0 ? (
            <div className="p-4 text-center rounded-xl border border-dashed border-stone-300 text-xs text-slate-500">
              No creators registered yet
            </div>
          ) : (
            recommendedCreators.map((creator) => {
              const following = Boolean(currentUser && isFollowing(creator.id));
              return (
                <div
                  key={creator.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleCreatorClick(creator.id)}
                  className="ao-sub-panel p-3 flex items-center justify-between gap-2.5 transition-all hover:bg-white hover:border-stone-300 cursor-pointer group"
                >
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCreatorClick(creator.id);
                    }}
                    className="flex items-center gap-2.5 min-w-0 cursor-pointer flex-1"
                  >
                    <div className="relative shrink-0 p-0.5 rounded-xl bg-white border border-stone-200/90">
                      <img
                        src={resolveSafeImageUrl(creator.avatar)}
                        alt={creator.name}
                        className="h-10 w-10 rounded-lg object-cover group-hover:scale-105 transition-transform"
                      />
                      {creator.tier === 'prime' && (
                        <span className="absolute -bottom-1 -right-1 rounded-full bg-[#B45309] px-1 text-xs font-bold text-white onboarding-white-text">
                          ★
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 truncate">
                        <h4 className="font-bold text-xs truncate transition-colors text-[#0B1E38] group-hover:text-[#0B556A]">
                          {creator.artistName}
                        </h4>
                        {creator.verificationStatus === 'verified' && (
                          <CheckCircle2 className="h-3 w-3 inline shrink-0 text-[#0B556A]" />
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 truncate">
                        <span className="text-[#0B556A] font-semibold">{creator.primaryCategory}</span>
                        <span className="mx-1 text-stone-300">·</span>
                        <span>{creator.locality}</span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Action Button */}
                  <button
                    type="button"
                    onClick={(e) => handleFollowClick(e, creator.id)}
                    className={
                      following
                        ? 'ao-btn-stone px-2.5 py-1 text-xs shrink-0 cursor-pointer'
                        : 'ao-btn-navy onboarding-white-text px-2.5 py-1 text-xs shrink-0 cursor-pointer'
                    }
                    title={!currentUser ? 'Sign up to follow' : undefined}
                  >
                    {following ? 'Following' : '+ Follow'}
                  </button>
                </div>
              );
            })
          )}
        </div>

        <button
          type="button"
          onClick={() => setCurrentView('discover')}
          className="ao-btn-stone w-full py-2 text-xs text-[#0B556A] cursor-pointer"
        >
          <span>Explore Artists</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
