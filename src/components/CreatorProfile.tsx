import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Creation, Post } from '../types';
import { ArtExplorerProfile } from './ArtExplorerProfile';
import {
  Share2,
  UserPlus,
  UserCheck,
  MapPin,
  Clock,
  Sparkles,
  ExternalLink,
  Heart,
  MessageSquare,
  Play,
  CheckCircle,
  PlusCircle,
  ShieldCheck,
  Users,
  Compass,
  ArrowRight,
  Globe2,
  Music,
  MessageCircle,
} from 'lucide-react';

export const CreatorProfile: React.FC = () => {
  const {
    creators,
    selectedCreatorId,
    activeProfile,
    isFollowing,
    toggleFollow,
    creations,
    posts,
    socialLinks,
    circles,
    joinedCircleIds,
    joinCircle,
    navigateToCircle,
    setActiveModal,
    setSelectedCreation,
    toggleLikePost,
    toggleLikeCreation,
    likedPostIds,
    likedCreationIds,
    addComment,
    getCreatorNetworks,
    getRegionalCirclesForCreator,
    openChatWithCreator,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'showcase' | 'posts' | 'networks' | 'circles'>('showcase');
  const [commentInput, setCommentInput] = useState<{ [postId: string]: string }>({});

  const creator = creators.find((c) => c.id === selectedCreatorId) || activeProfile || creators[0];

  // If this profile belongs to an Art Explorer, render the dedicated Art Explorer Profile
  if (creator.userType === 'Art Explorer') {
    return <ArtExplorerProfile creator={creator} />;
  }

  const isOwnProfile = activeProfile?.id === creator.id;
  const following = isFollowing(creator.id);

  // Filter creator assets
  const creatorCreations = creations.filter((c) => c.creatorId === creator.id);
  const creatorPosts = posts.filter((p) => p.creatorId === creator.id);
  const creatorSocials = socialLinks.filter((s) => s.creatorId === creator.id);
  const creatorNetworks = getCreatorNetworks(creator);

  // Permutation & combination: Every profile created has exactly 3 preseeded circles: country, state, district
  const creatorCircles = getRegionalCirclesForCreator(creator);

  const handleCommentSubmit = (postId: string) => {
    const text = commentInput[postId];
    if (!text || !text.trim()) return;
    addComment(postId, text);
    setCommentInput({ ...commentInput, [postId]: '' });
  };

  return (
    <div
      className="min-h-screen pb-24 text-neutral-100 transition-colors duration-300"
      style={{ backgroundColor: 'var(--canvas-bg, #002063)' }}
    >
      {/* Profile Header Canvas */}
      <div className="relative border-b border-neutral-850 bg-gradient-to-b from-neutral-900 to-neutral-950 pt-10 pb-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            {/* Identity cluster with prominent large profile photo */}
            <div className="flex flex-col sm:flex-row items-start gap-7">
              <div className="relative shrink-0">
                <img
                  src={creator.avatar}
                  alt={creator.name}
                  className="h-36 w-36 sm:h-44 sm:w-44 rounded-3xl object-cover border-4 border-neutral-700/90 shadow-2xl"
                />
                {creator.tier === 'prime' && (
                  <div
                    className="absolute -bottom-2.5 -right-1 flex items-center gap-1 rounded-full bg-cyan-500 px-2.5 py-1 text-[11px] font-extrabold text-black shadow-xl"
                    title="Prime Artist Tier"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    PRIME
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                    {creator.artistName}
                  </h1>

                  {/* Verified Artist Badge 🔵 */}
                  {creator.verificationStatus === 'verified' && (
                    <span
                      className="inline-flex items-center gap-1 text-cyan-400 text-sm font-semibold"
                      title="Verified Artist"
                    >
                      <CheckCircle className="h-4 w-4 fill-cyan-400 text-neutral-950" />
                      <span className="text-xs">Verified Artist</span>
                    </span>
                  )}

                  {/* Tier Indicator */}
                  {creator.tier === 'prime' ? (
                    <span className="text-xs text-cyan-300 font-medium">
                      🔵 Prime Artist
                    </span>
                  ) : (
                    <span className="text-xs text-emerald-400 font-medium">
                      🟢 Basic Artist
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <span className="text-sm font-medium text-neutral-300">
                    {creator.name}
                  </span>
                  <span className="text-neutral-500">·</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                    {creator.userType || 'Professional Artist'}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
                    {creator.profileType === 'Band / Group'
                      ? 'Music Band / Ensemble'
                      : creator.profileType === 'Art Group'
                      ? 'Collective / Troupe'
                      : creator.profileType || (creator.creatorType === 'group' ? 'Music Band / Ensemble' : 'Individual')}
                  </span>
                  <span className="text-neutral-500">·</span>
                  <span className="text-xs text-neutral-300">
                    {creator.primaryCategory}
                    {creator.artStyle && <span className="text-neutral-400"> ({creator.artStyle})</span>}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-neutral-400">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                    <span>
                      {creator.cityVillage || creator.locality}
                      {creator.district ? `, ${creator.district}` : ''}
                      {`, ${creator.state || creator.region}, ${creator.country}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-neutral-500" />
                    <span>{creator.experienceYears} Years Creative Experience</span>
                  </div>

                  <div>
                    {creator.profileType || (creator.creatorType === 'group'
                      ? `Group: ${creator.groupName || 'Collective'}`
                      : 'Individual Artist')}
                  </div>
                </div>

                {/* Quantitative Clean Stats */}
                <div className="flex items-center gap-6 pt-2 text-xs font-medium text-neutral-400">
                  <div>
                    <span className="font-semibold text-white font-mono tabular-nums">
                      {creator.stats.followersCount}
                    </span>{' '}
                    followers
                  </div>
                  <div>
                    <span className="font-semibold text-white font-mono tabular-nums">
                      {creatorCreations.length}
                    </span>{' '}
                    creations
                  </div>
                  <div>
                    <span className="font-semibold text-white font-mono tabular-nums">
                      {creator.stats.followingCount}
                    </span>{' '}
                    following
                  </div>
                </div>
              </div>
            </div>

            {/* Actions: Follow / Share / Edit */}
            <div className="flex flex-wrap items-center gap-3">
              {!isOwnProfile ? (
                <>
                  <button
                    onClick={() => toggleFollow(creator.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-semibold transition-all ${
                      following
                        ? 'border border-neutral-700 bg-neutral-800 text-white hover:bg-neutral-750'
                        : 'bg-cyan-500 text-black hover:bg-cyan-400 hover:shadow-lg hover:shadow-cyan-500/20'
                    }`}
                  >
                    {following ? (
                      <>
                        <UserCheck className="h-4 w-4" />
                        <span>Following</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" />
                        <span>Follow</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => openChatWithCreator(creator.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2.5 text-xs font-semibold text-neutral-200 hover:border-cyan-500/50 hover:text-cyan-300 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4 text-cyan-400" />
                    <span>Message</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setActiveModal('create-creation')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-black hover:bg-cyan-400 transition-colors"
                  >
                    <PlusCircle className="h-4 w-4" />
                    <span>+ Add Creation</span>
                  </button>

                  {creator.tier === 'basic' && (
                    <button
                      onClick={() => setActiveModal('prime')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 transition-colors"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                      <span>Upgrade to Prime</span>
                    </button>
                  )}

                  {creator.verificationStatus === 'none' && (
                    <button
                      onClick={() => setActiveModal('verification')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-neutral-300 hover:text-white hover:border-neutral-600 transition-colors"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
                      <span>Get Verified</span>
                    </button>
                  )}
                </>
              )}

              <button
                onClick={() => setActiveModal('share-profile')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-neutral-300 hover:border-neutral-700 hover:bg-neutral-850 hover:text-white transition-colors"
              >
                <Share2 className="h-4 w-4 text-neutral-400" />
                <span>Share</span>
              </button>
            </div>
          </div>

          {/* Social Links Row */}
          {creatorSocials.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-neutral-850">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Connect:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {creatorSocials.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900/90 px-3 py-1 text-xs font-medium text-neutral-300 hover:border-cyan-500/50 hover:text-cyan-300 transition-colors"
                  >
                    <span className="capitalize">{link.platform}</span>
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* About Creator Bio */}
          <div className="mt-6 max-w-3xl">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
              About
            </h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              {creator.bio}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-neutral-850 bg-neutral-950/70 backdrop-blur-sm sticky top-16 z-30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 py-3 overflow-x-auto">
            <button
              onClick={() => setActiveTab('showcase')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'showcase'
                  ? 'bg-neutral-800 text-white'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <span>🎨 Showcase</span>
              <span className="text-neutral-500 font-mono">({creatorCreations.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('posts')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'posts'
                  ? 'bg-neutral-800 text-white'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <span>📝 Posts</span>
              <span className="text-neutral-500 font-mono">({creatorPosts.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('networks')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'networks'
                  ? 'bg-neutral-800 text-white'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <span>🌍 Networks</span>
              <span className="text-neutral-500 font-mono">({creatorNetworks.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('circles')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'circles'
                  ? 'bg-neutral-800 text-white'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <span>⭕ Circles</span>
              <span className="text-neutral-500 font-mono">({creatorCircles.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8">
        {/* TAB 1: 🎨 SHOWCASE */}
        {activeTab === 'showcase' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  Creator Showcase
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Permanent collection of original works and releases
                </p>
              </div>

              {isOwnProfile && (
                <button
                  onClick={() => setActiveModal('create-creation')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-1.5 text-xs font-semibold text-neutral-200 hover:border-cyan-500/50 hover:text-cyan-300"
                >
                  <PlusCircle className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Add Work</span>
                </button>
              )}
            </div>

            {creatorCreations.length === 0 ? (
              <div className="rounded-2xl border border-neutral-850 bg-neutral-900/40 p-12 text-center">
                <Music className="mx-auto h-10 w-10 text-neutral-600 mb-3" />
                <h4 className="font-display text-base font-bold text-white">
                  No creations in showcase yet
                </h4>
                <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
                  {isOwnProfile
                    ? 'Publish your first signature piece to showcase your work to creators worldwide.'
                    : 'This creator has not published showcase items yet.'}
                </p>
                {isOwnProfile && (
                  <button
                    onClick={() => setActiveModal('create-creation')}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-black"
                  >
                    <PlusCircle className="h-4 w-4" />
                    <span>Upload First Creation</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {creatorCreations.map((work) => {
                  const isLiked = likedCreationIds.includes(work.id);
                  return (
                    <div
                      key={work.id}
                      className="group flex flex-col justify-between rounded-2xl border border-neutral-850 bg-neutral-900/80 overflow-hidden hover:border-neutral-700 transition-all hover:shadow-xl"
                    >
                      <div
                        onClick={() => setSelectedCreation(work)}
                        className="cursor-pointer relative aspect-video w-full overflow-hidden bg-neutral-950"
                      >
                        <img
                          src={work.mediaUrl}
                          alt={work.title}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

                        {work.category === 'Music' && (
                          <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-cyan-500/90 px-3 py-1 text-xs font-bold text-black backdrop-blur-sm">
                            <Play className="h-3 w-3 fill-black" />
                            <span>Play Demo</span>
                          </div>
                        )}

                        <span className="absolute top-3 right-3 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-mono text-neutral-300 backdrop-blur-sm">
                          {work.year}
                        </span>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2 text-[11px] text-neutral-400 mb-1">
                            <span>{work.category}</span>
                            <span>·</span>
                            <span>{work.style}</span>
                          </div>

                          <h4
                            onClick={() => setSelectedCreation(work)}
                            className="font-display font-bold text-white text-base hover:text-cyan-400 transition-colors cursor-pointer"
                          >
                            {work.title}
                          </h4>

                          <p className="mt-2 text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                            {work.description}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-neutral-850 flex items-center justify-between text-xs text-neutral-400">
                          <button
                            onClick={() => toggleLikeCreation(work.id)}
                            className={`flex items-center gap-1.5 transition-colors ${
                              isLiked ? 'text-rose-400' : 'hover:text-white'
                            }`}
                          >
                            <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-400' : ''}`} />
                            <span className="font-mono tabular-nums">{work.likesCount}</span>
                          </button>

                          {work.externalUrl && (
                            <a
                              href={work.externalUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 text-cyan-400 hover:underline"
                            >
                              <span>Stream</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: 📝 POSTS */}
        {activeTab === 'posts' && (
          <div className="max-w-2xl mx-auto space-y-6">
            {isOwnProfile && (
              <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4">
                <button
                  onClick={() => setActiveModal('create-post')}
                  className="w-full text-left rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-xs text-neutral-400 hover:border-neutral-700 hover:text-neutral-300 transition-colors"
                >
                  Share an update, creative milestone, or behind-the-scenes thought...
                </button>
              </div>
            )}

            {creatorPosts.length === 0 ? (
              <div className="rounded-2xl border border-neutral-850 bg-neutral-900/40 p-12 text-center">
                <p className="text-sm text-neutral-400">No posts from this creator yet.</p>
              </div>
            ) : (
              creatorPosts.map((post) => {
                const isLiked = likedPostIds.includes(post.id);
                const linkedCreation = creations.find((c) => c.id === post.creationId);

                return (
                  <div
                    key={post.id}
                    className="rounded-2xl border border-neutral-850 bg-neutral-900/80 p-5 space-y-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={creator.avatar}
                        alt={creator.name}
                        className="h-14 w-14 rounded-2xl object-cover border-2 border-neutral-700 shadow-md shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-display font-bold text-white text-sm">{creator.artistName}</span>
                          {creator.verificationStatus === 'verified' && (
                            <span className="text-cyan-400 text-xs">🔵</span>
                          )}
                        </div>
                        <span className="text-[11px] text-neutral-400">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-neutral-200 leading-relaxed">
                      {post.text}
                    </p>

                    {/* Linked Creation Card Preview */}
                    {linkedCreation && (
                      <div
                        onClick={() => setSelectedCreation(linkedCreation)}
                        className="cursor-pointer flex items-center gap-3 rounded-xl border border-neutral-800 bg-neutral-950 p-3 hover:border-cyan-500/40 transition-colors"
                      >
                        <img
                          src={linkedCreation.mediaUrl}
                          alt={linkedCreation.title}
                          className="h-14 w-14 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] text-cyan-400 font-semibold uppercase">
                            Featured Creation
                          </span>
                          <h5 className="font-display font-bold text-white text-xs truncate">
                            {linkedCreation.title}
                          </h5>
                          <span className="text-[11px] text-neutral-400">
                            {linkedCreation.style} · {linkedCreation.year}
                          </span>
                        </div>
                        <Play className="h-5 w-5 text-cyan-400" />
                      </div>
                    )}

                    {post.mediaUrl && !linkedCreation && (
                      <div className="rounded-xl overflow-hidden border border-neutral-800">
                        <img src={post.mediaUrl} alt="Post attachment" className="w-full max-h-96 object-cover" />
                      </div>
                    )}

                    {/* Interaction Buttons */}
                    <div className="flex items-center gap-6 pt-2 border-t border-neutral-850 text-xs text-neutral-400">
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

                    {/* Comments list */}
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
                              <span className="font-semibold text-white mr-2">{comment.userName}</span>
                              <span className="text-neutral-300">{comment.text}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Comment input */}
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
                        placeholder="Write a comment..."
                        className="flex-1 rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
                      />
                      <button
                        onClick={() => handleCommentSubmit(post.id)}
                        className="rounded-xl bg-neutral-800 px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:bg-neutral-700"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 3: 🌍 NETWORKS */}
        {activeTab === 'networks' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-display text-xl font-bold text-white">
                Geographic & Genre Networks
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Automatically mapped administrative hierarchy and genre affiliations
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {creatorNetworks.map((net) => (
                <div
                  key={net.id}
                  className="rounded-2xl border border-neutral-850 bg-neutral-900/80 p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase text-cyan-400">
                        <Globe2 className="h-3.5 w-3.5" />
                        {net.level} Level Network
                      </span>
                      <span className="text-xs font-mono text-neutral-400">
                        {net.creatorCount.toLocaleString()} creators
                      </span>
                    </div>

                    <h4 className="font-display text-lg font-bold text-white">
                      {net.name}
                    </h4>
                    <p className="text-xs text-neutral-400 mt-2 leading-relaxed">
                      {net.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-neutral-850 flex items-center justify-between text-xs">
                    <span className="text-neutral-500">
                      Category: {net.category}
                    </span>
                    <button
                      onClick={() => setActiveTab('showcase')}
                      className="text-cyan-400 font-medium hover:underline flex items-center gap-1"
                    >
                      <span>Explore Network</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ⭕ CIRCLES */}
        {activeTab === 'circles' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  Preseeded Regional Circles
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Hierarchical location circles (Country, State, District) for {creator.artistName || creator.name}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {creatorCircles.map((circle) => {
                const isMember = joinedCircleIds.includes(circle.id);
                return (
                  <div
                    key={circle.id}
                    className="group rounded-2xl border border-neutral-850 bg-neutral-900/80 overflow-hidden flex flex-col justify-between hover:border-neutral-700 transition-all"
                  >
                    <div
                      onClick={() => navigateToCircle(circle.id)}
                      className="cursor-pointer relative h-28 w-full bg-neutral-950 overflow-hidden"
                    >
                      <img
                        src={circle.coverImage}
                        alt={circle.name}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent" />
                      <div className="absolute top-2.5 right-2.5">
                        <span
                          className={`text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-md font-semibold backdrop-blur-md ${
                            circle.levelLabel === 'India (Default)'
                              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                              : circle.levelLabel === 'State Circle'
                              ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                              : circle.levelLabel === 'District Circle'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          {circle.levelLabel || 'Circle'}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-4 flex items-center gap-1 text-xs text-cyan-300 font-semibold">
                        <Users className="h-3.5 w-3.5" />
                        <span>{circle.memberCount.toLocaleString()} creators</span>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h4
                          onClick={() => navigateToCircle(circle.id, circle)}
                          className="font-display font-bold text-white text-base hover:text-cyan-400 transition-colors cursor-pointer"
                        >
                          {circle.name}
                        </h4>
                        <p className="mt-1.5 text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                          {circle.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-neutral-850">
                        <button
                          onClick={() => navigateToCircle(circle.id, circle)}
                          className="w-full py-2 px-3 rounded-xl bg-neutral-800/80 hover:bg-cyan-500 hover:text-black text-neutral-200 border border-neutral-750 hover:border-cyan-400 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 shadow-sm"
                        >
                          <span>Explore Circle & Contents</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
