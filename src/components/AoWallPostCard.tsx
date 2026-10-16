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
} from 'lucide-react';
import { Post, CreatorProfile, Creation } from '../types';

import { getUserPersona } from '../utils/userPersona';

interface AoWallPostCardProps {
  post: Post;
  author: CreatorProfile;
  linkedCreation?: Creation;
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
  onRequireAuth: (action: string) => boolean;
  showToast: (msg: string) => void;
  t: (key: any) => string;
}

export const AoWallPostCard: React.FC<AoWallPostCardProps> = ({
  post,
  author,
  linkedCreation,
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
  onRequireAuth,
  showToast,
  t,
}) => {
  const authorPersona = getUserPersona(author.userType);
  const activePersona = getUserPersona(activeProfile?.userType);

  return (
    <article className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 space-y-4 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 text-slate-900">
      {/* Post Header: Badges & Author Info */}
      <div className="flex items-center justify-between gap-3">
        <div
          onClick={() => {
            if (!currentUser) {
              onRequireAuth('view artist profiles');
              return;
            }
            onNavigateToProfile(author.id);
          }}
          className="flex items-center gap-3.5 cursor-pointer group min-w-0 flex-1"
        >
          <img
            src={author.avatar}
            alt={author.name}
            className="h-12 w-12 rounded-2xl object-cover border-2 border-slate-200 shadow-sm transition-all shrink-0 group-hover:scale-105"
            style={{ borderColor: authorPersona.cardBorder }}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-display font-bold text-sm sm:text-base truncate transition-colors text-slate-900 group-hover:underline">
                {author.artistName}
              </span>
              {author.verificationStatus === 'verified' && (
                <CheckCircle2 className="h-3.5 w-3.5 inline shrink-0" style={{ color: authorPersona.mainColor }} />
              )}
              {/* Distinct Persona Badge for Author */}
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full border inline-flex items-center gap-1 shadow-2xs"
                style={{
                  backgroundColor: authorPersona.badgeBg,
                  color: authorPersona.badgeText,
                  borderColor: authorPersona.badgeBorder,
                }}
              >
                <span>{authorPersona.icon}</span>
                <span>{authorPersona.title}</span>
              </span>
              <span className="text-slate-400 text-[11px]">·</span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                {author.primaryCategory}
              </span>

              {/* Special Post Type Badges */}
              {post.isTrending && (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 border border-rose-500/20 flex items-center gap-1">
                  <Flame className="h-3 w-3" />
                  <span>Trending</span>
                </span>
              )}
              {post.postType === 'event' && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-600 border border-violet-500/20 flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span>Event</span>
                </span>
              )}
              {post.postType === 'announcement' && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 border border-amber-500/20 flex items-center gap-1">
                  <Megaphone className="h-3 w-3" />
                  <span>Announcement</span>
                </span>
              )}
              {author.profileType && author.profileType !== 'Individual' && (
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-700 border border-indigo-500/20">
                  {author.profileType}
                </span>
              )}
            </div>

            <p className="text-[11px] mt-0.5 truncate text-slate-500">
              📍 {author.locality}, {author.region} · {new Date(post.createdAt).toLocaleDateString()}
              {post.circleName && (
                <span className="ml-1 font-semibold" style={{ color: authorPersona.accentText }}>
                  · ⭕ {post.circleName}
                </span>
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
            className={`text-xs font-semibold px-3 py-1 rounded-full border transition-all shrink-0 ${
              currentUser && isFollowingAuthor
                ? 'bg-slate-100 border-slate-300 text-slate-700'
                : 'hover:opacity-90 shadow-2xs'
            }`}
            style={
              currentUser && isFollowingAuthor
                ? undefined
                : {
                    borderColor: activePersona.mainColor,
                    color: activePersona.mainColor,
                    backgroundColor: activePersona.badgeBg,
                  }
            }
          >
            {currentUser && isFollowingAuthor ? 'Following' : '+ Follow'}
          </button>
        )}
      </div>

      {/* Post Text */}
      <p className="text-sm sm:text-[15px] leading-relaxed font-normal text-slate-800">
        {post.text}
      </p>

      {/* Event Details Card (if post is an event) */}
      {post.eventDetails && (
        <div className="rounded-xl border p-4 transition-all bg-violet-50/70 border-violet-200/80 text-violet-950">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600">
                Cultural Event Schedule
              </span>
              <h4 className="font-display font-bold text-sm sm:text-base text-slate-900">
                {post.eventDetails.title}
              </h4>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 pt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-violet-600" />
                  <span>{post.eventDetails.date}</span>
                </span>
                <span>·</span>
                <span>{post.eventDetails.time}</span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-violet-600" />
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
              className="px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold shadow-sm transition-all shrink-0 active:scale-95"
            >
              RSVP Free
            </button>
          </div>
        </div>
      )}

      {/* Full-Width Post Media / Creation Image */}
      {post.mediaUrl && (
        <div className="-mx-5 sm:-mx-6 overflow-hidden border-y border-slate-200/90 bg-slate-100 transition-all">
          <div
            className="relative group cursor-pointer"
            onClick={() => linkedCreation && onSelectCreation(linkedCreation)}
          >
            <img
              src={post.mediaUrl}
              alt="Post media"
              className="w-full max-h-[560px] sm:max-h-[640px] object-cover hover:scale-[1.01] transition-transform duration-300"
            />
            {linkedCreation && linkedCreation.category === 'Music' && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/35 group-hover:bg-black/25 transition-colors">
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-full text-white shadow-2xl group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: authorPersona.mainColor }}
                >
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
          className="cursor-pointer group flex items-center justify-between gap-3.5 rounded-xl border border-slate-200 bg-slate-50/90 shadow-xs p-3.5 transition-all"
          style={{
            borderColor: authorPersona.border,
          }}
        >
          <div className="min-w-0 flex-1">
            <div
              className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider"
              style={{ color: authorPersona.accentText }}
            >
              <span>Creation Release</span>
              <span>·</span>
              <span>{linkedCreation.year}</span>
              <span>·</span>
              <span>{linkedCreation.style}</span>
            </div>
            <h4
              className="font-display font-bold text-sm truncate transition-colors text-slate-900 group-hover:underline"
              style={{ color: undefined }}
            >
              {linkedCreation.title}
            </h4>
            <p className="text-xs line-clamp-1 mt-0.5 text-slate-500">
              {linkedCreation.description}
            </p>
          </div>
          <span
            className="text-xs font-bold shrink-0 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
            style={{ color: authorPersona.mainColor }}
          >
            <span>View Work</span>
            <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      )}

      {/* Post Interactions Row: Like, Comment, Reach, Bookmark, Share */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
        <div className="flex items-center gap-4 sm:gap-6">
          {/* Likes Count */}
          <button
            type="button"
            onClick={() => {
              if (!onRequireAuth('like posts')) return;
              onToggleLike();
            }}
            className={`flex items-center gap-1.5 transition-colors ${
              isLiked ? 'text-rose-500 font-bold' : 'hover:text-slate-900'
            }`}
            title={currentUser ? (isLiked ? 'Unlike' : 'Like') : 'Sign in to like'}
          >
            <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span className="font-mono tabular-nums font-semibold">{post.likesCount}</span>
          </button>

          {/* Comments Count */}
          <div className="flex items-center gap-1.5" title={`${post.commentsCount} comments`}>
            <MessageSquare className="h-4 w-4" />
            <span className="font-mono tabular-nums font-semibold">{post.commentsCount}</span>
          </div>

          {/* Reach Metric */}
          <div
            className="flex items-center gap-1.5 cursor-default"
            title={`${(post.reachCount || 640).toLocaleString()} reach impressions on AO Wall`}
          >
            <Eye className="h-4 w-4" style={{ color: authorPersona.accentText }} />
            <span className="font-mono tabular-nums font-semibold text-inherit">
              {(post.reachCount || 640) >= 1000
                ? ((post.reachCount || 640) / 1000).toFixed(1) + 'k'
                : (post.reachCount || 640).toLocaleString()}
            </span>
            <span className="text-[11px] opacity-75 hidden sm:inline">{t('reach_label')}</span>
          </div>
        </div>

        {/* Right Actions: Bookmark & Share */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              if (!onRequireAuth('save posts')) return;
              onToggleBookmark();
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all ${
              isBookmarked
                ? 'text-amber-500 bg-amber-400/10 border border-amber-400/25 font-semibold'
                : 'hover:text-slate-900 hover:bg-slate-100'
            }`}
            title={currentUser ? 'Save post' : 'Sign in to save'}
          >
            <Bookmark
              className={`h-4 w-4 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`}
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
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors hover:text-slate-900 hover:bg-slate-100"
            title="Share post"
          >
            <Share2 className="h-4 w-4" />
            <span className="hidden sm:inline text-xs">{t('share_button')}</span>
          </button>
        </div>
      </div>

      {/* Comments List */}
      {post.comments && post.comments.length > 0 && (
        <div className="space-y-2 pt-3 border-t border-slate-100">
          {post.comments.map((comment) => (
            <div key={comment.id} className="flex items-start gap-2.5 text-xs">
              <img
                src={comment.userAvatar}
                alt={comment.userName}
                className="h-7 w-7 rounded-lg object-cover mt-0.5 border border-slate-200 shrink-0"
              />
              <div className="rounded-xl px-3.5 py-2.5 flex-1 bg-slate-100 text-slate-800 border border-slate-200/70">
                <span className="font-semibold mr-2 text-slate-900">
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

      {/* Add Comment input */}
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
          className="flex-1 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200 px-3.5 py-2 text-xs transition-colors shadow-xs"
        />
        <button
          type="button"
          onClick={onCommentSubmit}
          className="rounded-xl px-4 py-2 text-xs font-bold text-white transition-all shadow-xs hover:opacity-95 active:scale-95 cursor-pointer"
          style={{
            backgroundColor: activePersona.mainColor,
          }}
        >
          Post
        </button>
      </div>
    </article>
  );
};
