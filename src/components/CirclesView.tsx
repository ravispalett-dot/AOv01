import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Circle, CreativeCategory } from '../types';
import {
  Users,
  PlusCircle,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  MessageSquare,
  Music,
  Share2,
  Lock,
  MessageCircle,
} from 'lucide-react';

export const CirclesView: React.FC = () => {
  const {
    circles,
    joinedCircleIds,
    joinCircle,
    leaveCircle,
    activeProfile,
    setActiveModal,
    selectedCircleId,
    setSelectedCircleId,
    creators,
    creations,
    posts,
    navigateToProfile,
    openChatWithCreator,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // If a circle is actively selected, show Circle Detail View
  const activeCircle = circles.find((c) => c.id === selectedCircleId);

  // Filter circles
  const filteredCircles = circles.filter(
    (c) => selectedCategory === 'All' || c.category === selectedCategory
  );

  // If viewing active circle details:
  if (activeCircle) {
    const isMember = joinedCircleIds.includes(activeCircle.id);
    const circleMembers = creators.filter(
      (cr) =>
        cr.id === activeCircle.creatorId ||
        cr.primaryCategory === activeCircle.category ||
        cr.categories.includes(activeCircle.category)
    );
    const circleCreations = creations.filter((cr) => cr.category === activeCircle.category);
    const circlePosts = posts.filter((p) => {
      const author = creators.find((c) => c.id === p.creatorId);
      return author?.primaryCategory === activeCircle.category;
    });

    return (
      <div
        className="min-h-screen text-neutral-100 pb-20 transition-colors duration-300"
        style={{ backgroundColor: 'var(--canvas-bg, #002063)' }}
      >
        {/* Circle Cover Banner */}
        <div className="relative h-64 sm:h-72 w-full bg-neutral-900 overflow-hidden">
          <img
            src={activeCircle.coverImage}
            alt={activeCircle.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/60 to-transparent" />

          <div className="absolute top-6 left-4 sm:left-8">
            <button
              onClick={() => setSelectedCircleId(null)}
              className="inline-flex items-center gap-2 rounded-xl bg-black/60 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md hover:bg-black/80 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to all circles</span>
            </button>
          </div>

          <div className="absolute bottom-6 left-4 sm:left-8 right-4 sm:right-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold uppercase tracking-wider mb-1">
                <span>{activeCircle.category} Circle</span>
                <span>·</span>
                <span>Created by {activeCircle.creatorName}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
                {activeCircle.name}
              </h1>
              <p className="text-xs text-neutral-300 mt-1 flex items-center gap-2">
                <Users className="h-4 w-4 text-cyan-400" />
                <span className="font-mono tabular-nums font-bold text-white">
                  {activeCircle.memberCount.toLocaleString()}
                </span>{' '}
                creators in this collective
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => (isMember ? leaveCircle(activeCircle.id) : joinCircle(activeCircle.id))}
                className={`rounded-xl px-5 py-2.5 text-xs font-bold transition-all ${
                  isMember
                    ? 'border border-neutral-700 bg-neutral-850 text-neutral-200 hover:bg-neutral-800'
                    : 'bg-cyan-500 text-black hover:bg-cyan-400 shadow-lg shadow-cyan-500/20'
                }`}
              >
                {isMember ? 'Joined Circle ✓' : 'Join Circle'}
              </button>
            </div>
          </div>
        </div>

        {/* Content Container */}
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: About & Rules */}
            <div className="lg:col-span-4 space-y-6">
              <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-3">
                <h3 className="font-display font-bold text-white text-sm">About This Circle</h3>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  {activeCircle.description}
                </p>
              </div>

              {activeCircle.rules && (
                <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-3">
                  <h3 className="font-display font-bold text-white text-sm">Circle Principles</h3>
                  <ul className="space-y-2 text-xs text-neutral-400">
                    {activeCircle.rules.map((rule, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle className="h-3.5 w-3.5 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Members Preview */}
              <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-3">
                <h3 className="font-display font-bold text-white text-sm">
                  Active Creators in Circle ({circleMembers.length})
                </h3>
                <div className="space-y-2">
                  {circleMembers.map((member) => (
                    <div
                      key={member.id}
                      onClick={() => navigateToProfile(member.id)}
                      className="cursor-pointer flex items-center justify-between p-2.5 rounded-2xl bg-neutral-950/60 hover:bg-neutral-950 transition-colors border border-neutral-850"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={member.avatar}
                          alt={member.name}
                          className="h-14 w-14 rounded-2xl object-cover border-2 border-neutral-700/80 shadow-md shrink-0"
                        />
                        <div>
                          <div className="font-display font-bold text-white text-xs">{member.artistName}</div>
                          <div className="text-[11px] text-neutral-400 mt-0.5">{member.primaryCategory} · {member.locality}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openChatWithCreator(member.id);
                          }}
                          className="rounded-xl p-2 bg-neutral-900 border border-neutral-800 hover:border-cyan-400 text-neutral-400 hover:text-cyan-300 transition-colors"
                          title={`Chat with ${member.artistName}`}
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-xs text-cyan-400 font-medium">View →</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Showcase & Activity */}
            <div className="lg:col-span-8 space-y-6">
              <div>
                <h3 className="font-display font-bold text-white text-base mb-4">
                  Featured Circle Creations
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {circleCreations.map((cr) => (
                    <div
                      key={cr.id}
                      className="rounded-xl border border-neutral-800 bg-neutral-900/80 p-4 space-y-2"
                    >
                      <img
                        src={cr.mediaUrl}
                        alt={cr.title}
                        className="h-32 w-full object-cover rounded-lg"
                      />
                      <h4 className="font-bold text-white text-sm">{cr.title}</h4>
                      <p className="text-xs text-neutral-400 line-clamp-2">{cr.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-display font-bold text-white text-base mb-4">
                  Recent Circle Conversations
                </h3>
                <div className="space-y-4">
                  {circlePosts.map((post) => {
                    const author = creators.find((c) => c.id === post.creatorId);
                    return (
                      <div
                        key={post.id}
                        className="rounded-xl border border-neutral-850 bg-neutral-900/80 p-4 space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          <img
                            src={author?.avatar}
                            alt={author?.name}
                            className="h-7 w-7 rounded-md object-cover"
                          />
                          <span className="text-xs font-semibold text-white">
                            {author?.artistName}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-300">{post.text}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Otherwise, render full Circles Directory
  return (
    <div
      className="min-h-screen text-neutral-100 py-10 transition-colors duration-300"
      style={{ backgroundColor: 'var(--canvas-bg, #002063)' }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              Creative Circles
            </h1>
            <p className="text-sm text-neutral-400 mt-1 max-w-xl">
              Niche artist guilds, regional language collectives, and peer feedback circles.
            </p>
          </div>

          <div>
            {activeProfile?.tier === 'prime' ? (
              <button
                onClick={() => setActiveModal('create-circle')}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-black hover:bg-cyan-400 transition-colors"
              >
                <PlusCircle className="h-4 w-4" />
                <span>+ Create Circle</span>
              </button>
            ) : (
              <button
                onClick={() => setActiveModal('prime')}
                className="inline-flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-neutral-300 hover:border-amber-500/50 hover:text-amber-300 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>Prime Artists Can Create Circles</span>
              </button>
            )}
          </div>
        </div>

        {/* Free vs Prime Notice for Circles */}
        <div className="p-4 rounded-2xl border border-neutral-800 bg-neutral-900/40 flex items-center justify-between text-xs text-neutral-400">
          <div className="flex items-center gap-2">
            <span className="text-emerald-400 font-semibold">Free Users:</span>
            <span>Can join and participate in unlimited Circles.</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-cyan-400 font-semibold">Prime Users:</span>
            <span>Can create and curate custom Circles.</span>
          </div>
        </div>

        {/* Circles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCircles.map((circle) => {
            const isMember = joinedCircleIds.includes(circle.id);
            return (
              <div
                key={circle.id}
                className="group rounded-2xl border border-neutral-850 bg-neutral-900/80 overflow-hidden flex flex-col justify-between hover:border-neutral-750 transition-all hover:shadow-xl"
              >
                <div
                  onClick={() => setSelectedCircleId(circle.id)}
                  className="cursor-pointer relative h-36 w-full overflow-hidden bg-neutral-950"
                >
                  <img
                    src={circle.coverImage}
                    alt={circle.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent" />
                  <div className="absolute bottom-3 left-4 flex items-center gap-1.5 text-xs text-cyan-300 font-semibold">
                    <Users className="h-3.5 w-3.5" />
                    <span>{circle.memberCount.toLocaleString()} creators</span>
                  </div>
                  <span className="absolute top-3 right-3 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-mono text-neutral-300 backdrop-blur-sm">
                    {circle.category}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3
                      onClick={() => setSelectedCircleId(circle.id)}
                      className="font-display font-bold text-white text-base hover:text-cyan-400 transition-colors cursor-pointer"
                    >
                      {circle.name}
                    </h3>
                    <p className="mt-2 text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                      {circle.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-neutral-850 flex items-center justify-between">
                    <button
                      onClick={() => setSelectedCircleId(circle.id)}
                      className="text-xs font-semibold text-neutral-400 hover:text-white flex items-center gap-1"
                    >
                      <span>Explore</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>

                    <button
                      onClick={() => (isMember ? leaveCircle(circle.id) : joinCircle(circle.id))}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        isMember
                          ? 'bg-neutral-800 text-neutral-300'
                          : 'bg-cyan-500 text-black hover:bg-cyan-400'
                      }`}
                    >
                      {isMember ? 'Joined ✓' : 'Join Circle'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
