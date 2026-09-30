import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorCard } from './CreatorCard';
import {
  Heart,
  MessageSquare,
  Share2,
  Sparkles,
  Play,
  PlusCircle,
  MapPin,
  UserPlus,
  UserCheck,
  Compass,
  ArrowRight,
  MessageCircle,
} from 'lucide-react';

export const HomeFeed: React.FC = () => {
  const {
    posts,
    creators,
    creations,
    currentUser,
    activeProfile,
    followedCreatorIds,
    toggleFollow,
    isFollowing,
    navigateToProfile,
    toggleLikePost,
    likedPostIds,
    setSelectedCreation,
    setActiveModal,
    addComment,
    networks,
    circles,
    navigateToCircle,
    openChatWithCreator,
  } = useApp();

  const [filterMode, setFilterMode] = useState<'following' | 'all'>(() => {
    return currentUser ? 'following' : 'all';
  });
  const [commentInput, setCommentInput] = useState<{ [key: string]: string }>({});

  // Filter posts based on selected tab
  const displayedPosts = posts.filter((p) => {
    if (filterMode === 'all') return true;
    return (
      followedCreatorIds.includes(p.creatorId) ||
      (activeProfile && p.creatorId === activeProfile.id)
    );
  });

  // Creators near user (matching locality or region)
  const userLocality = activeProfile?.locality || 'Bengaluru';
  const userRegion = activeProfile?.region || 'Karnataka';

  const nearbyCreators = creators.filter(
    (c) =>
      c.id !== activeProfile?.id &&
      (c.locality.toLowerCase() === userLocality.toLowerCase() ||
        c.region.toLowerCase() === userRegion.toLowerCase())
  );

  // Other recommendations if nearby list is short
  const recommendedCreators = nearbyCreators.length > 0 ? nearbyCreators : creators.slice(0, 4);

  const handleCommentSubmit = (postId: string) => {
    const text = commentInput[postId];
    if (!text || !text.trim()) return;
    addComment(postId, text);
    setCommentInput({ ...commentInput, [postId]: '' });
  };

  return (
    <div className="min-h-screen bg-transparent text-neutral-100 py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Feed Column (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Top header with post trigger */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Your Artistocean
                </h1>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Chronological creative stream from minds you follow
                </p>
              </div>

              {/* Segmented Filter Control */}
              <div className="flex items-center gap-1 p-1 bg-neutral-900 border border-neutral-800 rounded-xl">
                <button
                  onClick={() => setFilterMode('following')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                    filterMode === 'following'
                      ? 'bg-neutral-800 text-white shadow-sm'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Following ({followedCreatorIds.length})
                </button>
                <button
                  onClick={() => setFilterMode('all')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                    filterMode === 'all'
                      ? 'bg-neutral-800 text-white shadow-sm'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Explore All
                </button>
              </div>
            </div>

            {/* Quick Post Box (logged in) or Welcome Banner (logged out) */}
            {currentUser ? (
              <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={
                      activeProfile?.avatar ||
                      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=100&q=80'
                    }
                    alt="Avatar"
                    className="h-12 w-12 rounded-xl object-cover border-2 border-neutral-700 shadow-md shrink-0"
                  />
                  <button
                    onClick={() => setActiveModal('create-post')}
                    className="flex-1 text-left rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-xs text-neutral-400 hover:border-neutral-700 hover:text-neutral-300 transition-colors"
                  >
                    Share what you're working on in your studio today...
                  </button>
                  <button
                    onClick={() => setActiveModal('create-creation')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 px-3.5 py-2.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span>Work</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-cyan-900/40 bg-gradient-to-r from-[#0c182c] via-[#091322] to-[#060c18] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                    <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                      Public Guest View · Artistocean
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-white mt-1">
                    Discover, Follow & Chat with Independent Artists
                  </h2>
                  <p className="text-xs text-slate-300 mt-1 max-w-xl">
                    Follow local creators across music, visual art, poetry, and film. Join free to claim your artist handle.
                  </p>
                </div>
                <button
                  onClick={() => setActiveModal('onboarding')}
                  className="rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-black hover:bg-cyan-400 transition-all shadow-md shrink-0"
                >
                  Create Artist Profile
                </button>
              </div>
            )}

            {/* Feed Stream */}
            {displayedPosts.length === 0 ? (
              <div className="space-y-6">
                <div className="rounded-2xl border border-neutral-850 bg-neutral-900/40 p-8 text-center">
                  <Compass className="mx-auto h-9 w-9 text-neutral-600 mb-2" />
                  <h3 className="font-display font-bold text-white text-base">
                    No posts in your following feed yet
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
                    Follow creators below to see their releases, works-in-progress, and thoughts.
                  </p>
                  <button
                    onClick={() => setFilterMode('all')}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-black hover:bg-cyan-400"
                  >
                    <span>Explore All Recent Posts</span>
                  </button>
                </div>

                <div>
                  <h4 className="font-display font-bold text-white text-sm mb-4">
                    Featured Creators to Follow
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {creators.slice(0, 4).map((c) => (
                      <CreatorCard key={c.id} creator={c} />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {displayedPosts.map((post) => {
                  const author = creators.find((c) => c.id === post.creatorId);
                  const isLiked = likedPostIds.includes(post.id);
                  const linkedCreation = creations.find((c) => c.id === post.creationId);

                  if (!author) return null;

                  return (
                    <article
                      key={post.id}
                      className="rounded-2xl border border-neutral-850 bg-neutral-900/80 p-5 space-y-4 hover:border-neutral-800 transition-colors shadow-sm"
                    >
                      {/* Author Header */}
                      <div className="flex items-center justify-between">
                        <div
                          onClick={() => navigateToProfile(author.id)}
                          className="flex items-center gap-3.5 cursor-pointer group"
                        >
                          <img
                            src={author.avatar}
                            alt={author.name}
                            className="h-14 w-14 rounded-2xl object-cover border-2 border-neutral-700 shadow-md group-hover:border-cyan-400 group-hover:scale-105 transition-all shrink-0"
                          />
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-display font-bold text-white text-sm group-hover:text-cyan-400 transition-colors">
                                {author.artistName}
                              </span>
                              {author.verificationStatus === 'verified' && (
                                <span className="text-cyan-400 text-xs">🔵</span>
                              )}
                              <span className="text-neutral-500 text-[11px]">·</span>
                              <span className="text-neutral-400 text-xs font-medium">
                                {author.primaryCategory}
                              </span>
                            </div>
                            <p className="text-[11px] text-neutral-400 mt-0.5">
                              📍 {author.locality}, {author.region} · {new Date(post.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        {author.id !== activeProfile?.id && (
                          <button
                            onClick={() => toggleFollow(author.id)}
                            className="text-xs font-medium text-cyan-400 hover:text-cyan-300"
                          >
                            {isFollowing(author.id) ? 'Following' : '+ Follow'}
                          </button>
                        )}
                      </div>

                      {/* Post Text */}
                      <p className="text-sm text-neutral-200 leading-relaxed">
                        {post.text}
                      </p>

                      {/* Linked Creation Embed */}
                      {linkedCreation && (
                        <div
                          onClick={() => setSelectedCreation(linkedCreation)}
                          className="cursor-pointer group flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-xl border border-neutral-800 bg-neutral-950 p-3 hover:border-cyan-500/40 transition-colors"
                        >
                          <div className="relative h-16 w-16 sm:h-20 sm:w-20 rounded-lg overflow-hidden shrink-0 bg-neutral-900">
                            <img
                              src={linkedCreation.mediaUrl}
                              alt={linkedCreation.title}
                              className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                            />
                            {linkedCreation.category === 'Music' && (
                              <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                <Play className="h-5 w-5 fill-white text-white" />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-cyan-400">
                              <span>New Creation Release</span>
                              <span>·</span>
                              <span>{linkedCreation.year}</span>
                            </div>
                            <h4 className="font-display font-bold text-white text-sm truncate">
                              {linkedCreation.title}
                            </h4>
                            <p className="text-xs text-neutral-400 line-clamp-1 mt-0.5">
                              {linkedCreation.style} · {linkedCreation.description}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Direct Post Image */}
                      {post.mediaUrl && !linkedCreation && (
                        <div className="rounded-xl overflow-hidden border border-neutral-800">
                          <img
                            src={post.mediaUrl}
                            alt="Post media"
                            className="w-full max-h-96 object-cover"
                          />
                        </div>
                      )}

                      {/* Post Actions: Like, Comment, Share */}
                      <div className="flex items-center justify-between pt-2 border-t border-neutral-850 text-xs text-neutral-400">
                        <div className="flex items-center gap-5">
                          <button
                            onClick={() => toggleLikePost(post.id)}
                            className={`flex items-center gap-1.5 transition-colors ${
                              isLiked ? 'text-rose-400 font-semibold' : 'hover:text-white'
                            }`}
                          >
                            <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-400' : ''}`} />
                            <span className="font-mono tabular-nums">{post.likesCount}</span>
                          </button>

                          <div className="flex items-center gap-1.5">
                            <MessageSquare className="h-4 w-4" />
                            <span className="font-mono tabular-nums">{post.commentsCount}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            if (navigator.clipboard) {
                              navigator.clipboard.writeText(window.location.href);
                              alert('Post link copied to clipboard');
                            }
                          }}
                          className="flex items-center gap-1.5 hover:text-white transition-colors"
                        >
                          <Share2 className="h-4 w-4" />
                          <span>Share</span>
                        </button>
                      </div>

                      {/* Comments List */}
                      {post.comments && post.comments.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-neutral-850/60">
                          {post.comments.map((comment) => (
                            <div key={comment.id} className="flex items-start gap-2.5 text-xs">
                              <img
                                src={comment.userAvatar}
                                alt={comment.userName}
                                className="h-6 w-6 rounded-md object-cover mt-0.5"
                              />
                              <div className="bg-neutral-950 rounded-xl px-3 py-2 flex-1">
                                <span className="font-semibold text-white mr-2">
                                  {comment.userName}
                                </span>
                                <span className="text-neutral-300">{comment.text}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Add Comment input */}
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={commentInput[post.id] || ''}
                          onChange={(e) =>
                            setCommentInput({ ...commentInput, [post.id]: e.target.value })
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleCommentSubmit(post.id);
                          }}
                          placeholder="Write a supportive comment or critique..."
                          className="flex-1 rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-1.5 text-xs text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
                        />
                        <button
                          onClick={() => handleCommentSubmit(post.id)}
                          className="rounded-xl bg-neutral-800 px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:bg-neutral-700"
                        >
                          Post
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Sidebar: Discover Creators Near You (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Creators Near You Card */}
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-bold text-white text-sm">
                    Creators Near You
                  </h3>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    {userLocality} · {userRegion}
                  </p>
                </div>
                <MapPin className="h-4 w-4 text-cyan-400" />
              </div>

              <div className="space-y-4">
                {recommendedCreators.map((creator) => (
                  <CreatorCard key={creator.id} creator={creator} />
                ))}
              </div>
            </div>

            {/* Popular Circles in Region */}
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 space-y-4">
              <h3 className="font-display font-bold text-white text-sm">
                Active Regional Circles
              </h3>

              <div className="space-y-2.5">
                {circles.slice(0, 3).map((circle) => (
                  <div
                    key={circle.id}
                    onClick={() => navigateToCircle(circle.id)}
                    className="cursor-pointer group flex items-center justify-between p-2.5 rounded-xl border border-neutral-850 bg-neutral-950/60 hover:border-neutral-750"
                  >
                    <div>
                      <h4 className="font-semibold text-white text-xs group-hover:text-cyan-400 transition-colors">
                        {circle.name}
                      </h4>
                      <p className="text-[10px] text-neutral-400 mt-0.5">
                        {circle.memberCount.toLocaleString()} creators · {circle.category}
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-neutral-500 group-hover:translate-x-1 transition-transform" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
