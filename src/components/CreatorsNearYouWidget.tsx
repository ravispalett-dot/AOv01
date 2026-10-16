import React from 'react';
import { MapPin, CheckCircle2, MessageCircle, ArrowRight } from 'lucide-react';
import { CreatorProfile } from '../types';
import { getUserPersona } from '../utils/userPersona';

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
  openChatWithCreator: (id: string) => void;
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
  activeProfile,
  setActiveModal,
  showToast,
  navigateToProfile,
  openChatWithCreator,
  toggleFollow,
  isFollowing,
  setCurrentView,
  compact = false,
}) => {
  const activePersona = getUserPersona(activeProfile?.userType);

  const handleCreatorClick = (creatorId: string) => {
    if (!currentUser) {
      setActiveModal('login');
      showToast('Please sign in or create an account to view artist profiles.');
      return;
    }
    navigateToProfile(creatorId);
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
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-sm text-slate-900 transition-all">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <h3 className="font-display font-bold text-sm text-slate-900">
            Creators Near You
          </h3>
          <p className="text-[11px] mt-0.5 text-slate-500">
            {userLocality} · {userRegion}
          </p>
        </div>
        <div
          className="flex h-8 w-8 items-center justify-center rounded-xl border text-xs shadow-2xs"
          style={{
            backgroundColor: activePersona.badgeBg,
            borderColor: activePersona.badgeBorder,
          }}
        >
          <MapPin className="h-4 w-4" style={{ color: activePersona.mainColor }} />
        </div>
      </div>

      {/* Separated Individual Creator Cards */}
      <div className="space-y-2.5">
        {recommendedCreators.length === 0 ? (
          <div className="p-4 text-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-400">
            No creators registered yet
          </div>
        ) : (
          recommendedCreators.map((creator) => {
            const creatorPersona = getUserPersona(creator.userType);
            return (
              <div
                key={creator.id}
                role="button"
                tabIndex={0}
                onClick={() => handleCreatorClick(creator.id)}
                className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3 flex items-center justify-between gap-3 transition-all hover:bg-white hover:scale-[1.01] cursor-pointer shadow-xs group"
                style={{
                  borderLeft: `3px solid ${creatorPersona.mainColor}`,
                }}
              >
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCreatorClick(creator.id);
                  }}
                  className="flex items-center gap-3 min-w-0 cursor-pointer flex-1"
                >
                  <div className="relative shrink-0">
                    <img
                      src={creator.avatar}
                      alt={creator.name}
                      className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl object-cover border border-slate-200 shadow-xs group-hover:scale-105 transition-transform"
                    />
                    {creator.tier === 'prime' && (
                      <span className="absolute -bottom-1 -right-1 rounded-full bg-amber-400 px-1 py-0.2 text-[8px] font-black text-slate-950 shadow-2xs">
                        ★
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 truncate">
                      <h4 className="font-semibold text-xs truncate transition-colors text-slate-900 group-hover:underline">
                        {creator.artistName}
                      </h4>
                      {creator.verificationStatus === 'verified' && (
                        <CheckCircle2 className="h-3 w-3 inline shrink-0" style={{ color: creatorPersona.mainColor }} />
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-0.5 truncate flex-wrap">
                      <span
                        className="text-[9px] font-bold px-1.5 py-0.2 rounded-full border inline-flex items-center gap-0.5"
                        style={{
                          backgroundColor: creatorPersona.badgeBg,
                          color: creatorPersona.badgeText,
                          borderColor: creatorPersona.badgeBorder,
                        }}
                      >
                        <span>{creatorPersona.icon}</span>
                        <span>{creatorPersona.title}</span>
                      </span>
                      <span className="text-slate-600 font-semibold">{creator.primaryCategory}</span>
                      <span>•</span>
                      <span className="truncate">{creator.locality}</span>
                    </div>
                  </div>
                </div>

                {/* Quick Action Buttons */}
                {!currentUser ? (
                  <button
                    type="button"
                    onClick={(e) => handleFollowClick(e, creator.id)}
                    className="px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-all shrink-0 shadow-xs"
                    style={{
                      borderColor: creatorPersona.mainColor,
                      color: creatorPersona.mainColor,
                      backgroundColor: creatorPersona.badgeBg,
                    }}
                    title="Sign up to follow"
                  >
                    + Follow
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 shrink-0">
                    {!compact && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openChatWithCreator(creator.id);
                        }}
                        className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors"
                        title={`Message ${creator.artistName}`}
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => handleFollowClick(e, creator.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                        currentUser && isFollowing(creator.id)
                          ? 'bg-slate-100 border-slate-300 text-slate-700'
                          : 'hover:opacity-90 shadow-2xs'
                      }`}
                      style={
                        currentUser && isFollowing(creator.id)
                          ? undefined
                          : {
                              borderColor: creatorPersona.mainColor,
                              color: creatorPersona.mainColor,
                              backgroundColor: creatorPersona.badgeBg,
                            }
                      }
                    >
                      {currentUser && isFollowing(creator.id) ? 'Following' : '+ Follow'}
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <button
        type="button"
        onClick={() => setCurrentView('discover')}
        className="w-full py-2 rounded-xl text-xs font-semibold border border-slate-200 hover:bg-slate-50 text-slate-700 transition-all flex items-center justify-center gap-1.5 shadow-xs"
      >
        <span>Explore Artists</span>
        <ArrowRight className="h-3 w-3" />
      </button>
    </div>
  );
};
