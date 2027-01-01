import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React from 'react';
import {
  Heart,
  MessageSquare,
  Share2,
  Bookmark,
  Eye,
  Calendar,
  MapPin,
  Play,
  ArrowRight,
  Flame,
  Megaphone,
  CheckCircle2,
  Compass,
  Sparkles,
} from 'lucide-react';
import { Post, CreatorProfile, Creation, Circle } from '../types';
import { RegionalCircle } from '../utils/circleUtils';
import { getUserPersona } from '../utils/userPersona';

interface AoWallPostCardProps {
  post: Post;
  author: CreatorProfile;
  linkedCreation?: Creation;
  preSeededCircles?: RegionalCircle[];
  currentUser: any;
  activeProfile: any;
  isLiked: boolean;
  isBookmarked: boolean;
  isFollowingAuthor: boolean;
  commentInput: string;
  onCommentChange: (val: string) => void;
  onCommentSubmit: () => void;
  onToggleLike: () => void;
  onToggleBookmark: () => void;
  onToggleFollow: () => void;
  onSelectCreation: (creation: Creation) => void;
  onNavigateToProfile: (creatorId: string) => void;
  onNavigateToCircle?: (circleId: string, circleData?: Circle) => void;
  onRequireAuth: (action: string) => boolean;
  showToast: (msg: string) => void;
  t: (key: any) => string;
}

export const AoWallPostCard: React.FC<AoWallPostCardProps> = ({
  post,
  author,
  linkedCreation,
  preSeededCircles,
  currentUser,
  activeProfile,
  isLiked,
  isBookmarked,
  isFollowingAuthor,
  commentInput,
  onCommentChange,
  onCommentSubmit,
  onToggleLike,
  onToggleBookmark,
  onToggleFollow,
  onSelectCreation,
  onNavigateToProfile,
  onNavigateToCircle,
  onRequireAuth,
  showToast,
  t,
}) => {
  const authorPersona = getUserPersona(author.userType);

  return (
    <article className="ao-main-card-compact text-slate-900">
      {/* Signature Atelier Top Accent Ribbon */}
      <div className="ao-card-ribbon" aria-hidden="true" />

      <div className="p-5 sm:p-6 space-y-4">
        {/* Post Header: Clean Unboxed Author Metadata */}
        <div className="flex items-start justify-between gap-3">
          <div
            onClick={() => {
              if (!currentUser) {
                onRequireAuth('view artist profiles');
                return;
              }
              onNavigateToProfile(author.id);
            }}
            className="flex items-start gap-3.5 cursor-pointer group min-w-0 flex-1"
          >
            <div className="p-0.5 rounded-2xl bg-white border border-stone-200/90 shadow-2xs shrink-0">
              <img
                src={resolveSafeImageUrl(author.avatar)}
                alt={author.name}
                className="h-12 w-12 rounded-xl object-cover transition-transform duration-200 group-hover:scale-[1.03]"
              />
            </div>

            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-display font-bold text-sm sm:text-base text-[#0B1E38] group-hover:text-[#0B556A] transition-colors truncate">
                  {author.artistName}
                </span>
                {author.verificationStatus === 'verified' && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#0E7490] inline shrink-0" />
                )}
                <span className="text-stone-300 text-xs" aria-hidden="true">|</span>
                <span className="text-xs font-semibold text-[#A14B0C]">{authorPersona.title}</span>
                <span className="text-stone-300 text-xs" aria-hidden="true">·</span>
                <span className="text-xs font-medium text-slate-700">{author.primaryCategory}</span>

                {post.isTrending && (
                  <>
                    <span className="text-stone-300 text-xs" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700">
                      <Flame className="h-3 w-3" />
                      <span>Trending</span>
                    </span>
                  </>
                )}
                {(linkedCreation || post.postType === 'creation') && (
                  <>
                    <span className="text-stone-300 text-xs" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0B556A]">
                      <Sparkles className="h-3 w-3" />
                      <span>Showcase</span>
                    </span>
                  </>
                )}
                {post.postType === 'event' && (
                  <>
                    <span className="text-stone-300 text-xs" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0B556A]">
                      <Calendar className="h-3 w-3" />
                      <span>Event</span>
                    </span>
                  </>
                )}
                {post.postType === 'announcement' && (
                  <>
                    <span className="text-stone-300 text-xs" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#A14B0C]">
                      <Megaphone className="h-3 w-3" />
                      <span>Announcement</span>
                    </span>
                  </>
                )}
                {author.profileType && author.profileType !== 'Individual' && (
                  <>
                    <span className="text-stone-300 text-xs" aria-hidden="true">·</span>
                    <span className="text-xs font-medium text-slate-500">{author.profileType}</span>
                  </>
                )}
              </div>

              <p className="text-xs mt-1 truncate text-slate-500 flex items-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-[#0E7490] shrink-0" />
                  <span>{author.locality}, {author.region}</span>
                </span>
                <span className="text-stone-300" aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {Number.isNaN(Date.parse(post.createdAt))
                    ? post.createdAt
                    : new Date(post.createdAt).toLocaleDateString()}
                </span>
                {post.circleName && (!preSeededCircles || preSeededCircles.length === 0) && (
                  <>
                    <span className="text-stone-300" aria-hidden="true">·</span>
                    <span className="font-semibold text-[#0B556A]">{post.circleName}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Follow Button */}
          {author.id !== activeProfile?.id && (
            <button
              type="button"
              onClick={() => {
                if (!currentUser) {
                  onRequireAuth('follow artists');
                  return;
                }
                onToggleFollow();
              }}
              className={`text-xs font-semibold px-3.5 py-1.5 rounded-xl border transition-all shrink-0 cursor-pointer whitespace-nowrap ${
                currentUser && isFollowingAuthor
                  ? 'bg-[#FAF8F4] border-stone-200/95 text-slate-700 hover:bg-stone-100'
                  : 'ao-btn-navy'
              }`}
            >
              {currentUser && isFollowingAuthor ? 'Following' : '+ Follow'}
            </button>
          )}
        </div>

        {/* Pre-Seeded AO Circle Groups Strip (Clickable) */}
        {preSeededCircles && preSeededCircles.length > 0 && (
          <div className="rounded-xl border border-stone-200/80 bg-[#FAF8F4]/90 px-3 py-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B1E38] shrink-0">
              <Compass className="h-3.5 w-3.5 text-[#0B556A] shrink-0" />
              <span>{preSeededCircles.length > 1 ? 'Pre-Seeded Groups:' : 'AO Circle:'}</span>
            </span>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
              {preSeededCircles.map((circle, idx) => (
                <React.Fragment key={circle.id}>
                  {idx > 0 && (
                    <span className="text-stone-300" aria-hidden="true">
                      ·
                    </span>
                  )}
                  {onNavigateToCircle ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigateToCircle(circle.id, circle);
                      }}
                      className="font-semibold text-[#0B556A] hover:text-[#0B1E38] hover:underline transition-colors cursor-pointer text-left"
                      title={`Open ${circle.name}`}
                    >
                      {circle.name}
                    </button>
                  ) : (
                    <span className="font-semibold text-[#0B556A]">{circle.name}</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        {/* Post Text */}
        <p className="text-sm sm:text-[15px] leading-relaxed font-normal text-slate-800 whitespace-pre-line">
          {post.text}
        </p>

        {/* Event Details Panel (Warm Archival Stone) */}
        {post.eventDetails && (
          <div className="ao-sub-panel p-4 transition-all">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="text-xs font-bold tracking-wide text-[#A14B0C]">
                  Cultural Event Schedule
                </span>
                <h4 className="font-display font-bold text-sm sm:text-base text-[#0B1E38]">
                  {post.eventDetails.title}
                </h4>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[#0E7490]" />
                    <span>{post.eventDetails.date}</span>
                  </span>
                  <span className="text-stone-300" aria-hidden="true">·</span>
                  <span>{post.eventDetails.time}</span>
                  <span className="text-stone-300" aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#0E7490]" />
                    <span>{post.eventDetails.venue}, {post.eventDetails.city}</span>
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!onRequireAuth('RSVP to events')) return;
                  showToast(`RSVP registered for ${post.eventDetails?.title}!`);
                }}
                className="ao-btn-navy px-4 py-2 rounded-xl text-xs font-bold shrink-0 whitespace-nowrap cursor-pointer"
              >
                RSVP Free
              </button>
            </div>
          </div>
        )}

        {/* Full-Width Post Media / Creation Image */}
        {post.mediaUrl && (
          <div className="-mx-5 sm:-mx-6 overflow-hidden border-y border-stone-200/80 bg-[#FAF8F4] transition-all">
            <div
              className="relative group cursor-pointer"
              onClick={() => linkedCreation && onSelectCreation(linkedCreation)}
            >
              <img
                src={resolveSafeImageUrl(post.mediaUrl)}
                alt="Post media"
                className="w-full max-h-[560px] sm:max-h-[640px] object-cover group-hover:scale-[1.01] transition-transform duration-300"
              />
              {linkedCreation && linkedCreation.category === 'Music' && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#0B1E38]/35 group-hover:bg-[#0B1E38]/25 transition-colors">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0B1E38] border border-white/25 text-[#FFFFFF] onboarding-white-text shadow-2xl group-hover:scale-110 transition-transform">
                    <Play className="h-6 w-6 fill-current translate-x-0.5" />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Linked Creation Release Bar */}
        {linkedCreation && (
          <div
            onClick={() => onSelectCreation(linkedCreation)}
            className="ao-sub-panel cursor-pointer group flex items-center justify-between gap-3.5 p-3.5 hover:border-stone-300 transition-all"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#A14B0C]">
                <span>Creation Release</span>
                <span className="text-stone-300" aria-hidden="true">·</span>
                <span className="tabular-nums">{linkedCreation.year}</span>
                <span className="text-stone-300" aria-hidden="true">·</span>
                <span>{linkedCreation.style}</span>
              </div>
              <h4 className="font-display font-bold text-sm truncate text-[#0B1E38] group-hover:text-[#0B556A] transition-colors">
                {linkedCreation.title}
              </h4>
              <p className="text-xs line-clamp-1 mt-0.5 text-slate-600">
                {linkedCreation.description}
              </p>
            </div>
            <span className="text-xs font-bold shrink-0 inline-flex items-center gap-1 text-[#0B556A] group-hover:translate-x-0.5 transition-transform">
              <span>View Work</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        )}

        {/* Post Interactions Row: Like, Comment, Reach, Bookmark, Share */}
        <div className="flex items-center justify-between pt-3 border-t border-stone-200/80 text-xs text-slate-500">
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => {
                if (!onRequireAuth('like posts')) return;
                onToggleLike();
              }}
              className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                isLiked ? 'text-rose-600 font-bold' : 'hover:text-[#0B1E38]'
              }`}
              title={currentUser ? (isLiked ? 'Unlike' : 'Like') : 'Sign in to like'}
            >
              <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-600 text-rose-600' : ''}`} />
              <span className="font-mono tabular-nums font-semibold">{post.likesCount}</span>
            </button>

            <div className="flex items-center gap-1.5" title={`${post.commentsCount} comments`}>
              <MessageSquare className="h-4 w-4" />
              <span className="font-mono tabular-nums font-semibold">{post.commentsCount}</span>
            </div>

            <div
              className="flex items-center gap-1.5 cursor-default"
              title={`${(post.reachCount || 640).toLocaleString()} reach impressions on AO Wall`}
            >
              <Eye className="h-4 w-4 text-[#0E7490]" />
              <span className="font-mono tabular-nums font-semibold text-slate-700">
                {(post.reachCount || 640) >= 1000
                  ? ((post.reachCount || 640) / 1000).toFixed(1) + 'k'
                  : (post.reachCount || 640).toLocaleString()}
              </span>
              <span className="text-xs text-slate-500 hidden sm:inline">{t('reach_label')}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                if (!onRequireAuth('save posts')) return;
                onToggleBookmark();
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                isBookmarked
                  ? 'text-[#A14B0C] bg-amber-50 border border-amber-200/90 font-semibold'
                  : 'hover:text-[#0B1E38] hover:bg-[#FAF8F4]'
              }`}
              title={currentUser ? 'Save post' : 'Sign in to save'}
            >
              <Bookmark
                className={`h-4 w-4 ${isBookmarked ? 'fill-[#A14B0C] text-[#A14B0C]' : ''}`}
              />
              <span className="hidden sm:inline text-xs">
                {isBookmarked ? t('saved_button') : t('save_button')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (navigator.clipboard) {
                  navigator.clipboard.writeText(window.location.href);
                  showToast('Post link copied to clipboard');
                }
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl transition-colors hover:text-[#0B1E38] hover:bg-[#FAF8F4] cursor-pointer"
              title="Share post"
            >
              <Share2 className="h-4 w-4" />
              <span className="hidden sm:inline text-xs">{t('share_button')}</span>
            </button>
          </div>
        </div>

        {/* Comments List */}
        {post.comments && post.comments.length > 0 && (
          <div className="space-y-2 pt-3 border-t border-stone-200/80">
            {post.comments.map((comment) => (
              <div key={comment.id} className="flex items-start gap-2.5 text-xs">
                <img
                  src={resolveSafeImageUrl(comment.userAvatar)}
                  alt={comment.userName}
                  className="h-7 w-7 rounded-lg object-cover mt-0.5 border border-stone-200 shrink-0"
                />
                <div className="rounded-xl px-3.5 py-2.5 flex-1 bg-[#FAF8F4] text-slate-800 border border-stone-200/80">
                  <span className="font-semibold mr-2 text-[#0B1E38]">
                    {comment.userName}
                  </span>
                  <span className="text-slate-700">
                    {comment.text}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Comment Input */}
        <div className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={commentInput || ''}
            onChange={(e) => onCommentChange(e.target.value)}
            onFocus={() => {
              if (!currentUser) onRequireAuth('comment');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onCommentSubmit();
            }}
            placeholder={
              currentUser
                ? 'Write a supportive comment or critique...'
                : 'Sign In or Create Account to comment...'
            }
            className="flex-1 rounded-xl border border-stone-300/90 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0E7490] focus:ring-2 focus:ring-[#0E7490]/15 px-3.5 py-2 text-xs transition-colors shadow-[0_1px_2px_rgba(11,30,56,0.04)]"
          />
          <button
            type="button"
            onClick={onCommentSubmit}
            className="ao-btn-navy rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
          >
            Post
          </button>
        </div>
      </div>
    </article>
  );
};
