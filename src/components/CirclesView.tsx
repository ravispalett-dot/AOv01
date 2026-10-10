import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Circle, CreativeCategory } from '../types';
import {
  Users,
  Compass,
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
    activeProfile,
    setActiveModal,
    selectedCircleId,
    setSelectedCircleId,
    creators,
    creations,
    posts,
    navigateToProfile,
    openChatWithCreator,
    setSelectedCreation,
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
              <span className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-950/70 px-4 py-2 text-xs font-semibold text-cyan-300 backdrop-blur-md shadow-lg shadow-cyan-950/50">
                <Compass className="h-4 w-4 text-cyan-400" />
                <span>Preseeded Regional Circle</span>
              </span>
            </div>
          </div>
        </div>

        {/* Content Container */}
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 pt-8">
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
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-bold text-white text-base flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-cyan-400" />
                    Featured Circle Creations ({circleCreations.length > 0 ? circleCreations.length : Math.min(creations.length, 4)})
                  </h3>
                  <span className="text-[11px] text-cyan-400 font-medium">Click to explore full work</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(circleCreations.length > 0 ? circleCreations : creations.slice(0, 4)).map((cr) => {
                    const author = creators.find((c) => c.id === cr.creatorId);
                    return (
                      <div
                        key={cr.id}
                        onClick={() => setSelectedCreation(cr)}
                        className="cursor-pointer rounded-xl border border-neutral-800 bg-neutral-900/80 p-4 space-y-2 hover:border-cyan-500/50 hover:bg-neutral-850 transition-all group shadow-sm"
                      >
                        <div className="relative overflow-hidden rounded-lg aspect-video bg-neutral-950">
                          <img
                            src={cr.mediaUrl}
                            alt={cr.title}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/25 group-hover:bg-black/0 transition-colors" />
                          <span className="absolute bottom-2 right-2 rounded bg-black/75 px-2 py-0.5 text-[10px] font-mono text-cyan-300 backdrop-blur-sm">
                            {cr.mediaType.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <h4 className="font-bold text-white text-sm group-hover:text-cyan-400 transition-colors truncate">
                            {cr.title}
                          </h4>
                          <span className="text-[10px] font-mono text-cyan-400/80 uppercase ml-2 shrink-0">
                            {cr.style || cr.category}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                          {cr.description}
                        </p>
                        <div className="pt-2 flex items-center justify-between text-[11px] text-neutral-400 border-t border-neutral-800/80">
                          <span>By {author?.artistName || 'Circle Artist'}</span>
                          <span className="text-cyan-400 group-hover:underline flex items-center gap-1 font-medium">
                            Explore Media <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="font-display font-bold text-white text-base mb-4 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-cyan-400" />
                  Recent Circle Conversations
                </h3>
                <div className="space-y-4">
                  {(circlePosts.length > 0 ? circlePosts : posts.slice(0, 4)).map((post) => {
                    const author = creators.find((c) => c.id === post.creatorId);
                    return (
                      <div
                        key={post.id}
                        className="rounded-xl border border-neutral-850 bg-neutral-900/80 p-4 space-y-2 hover:border-neutral-750 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div
                            onClick={() => author && navigateToProfile(author.id)}
                            className="flex items-center gap-2 cursor-pointer group"
                          >
                            <img
                              src={author?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                              alt={author?.name}
                              className="h-8 w-8 rounded-lg object-cover border border-neutral-700 group-hover:border-cyan-400 transition-colors"
                            />
                            <div>
                              <span className="text-xs font-semibold text-white group-hover:text-cyan-400 transition-colors">
                                {author?.artistName || 'Circle Member'}
                              </span>
                              <span className="text-[10px] text-neutral-400 ml-2">
                                {author?.locality || 'India'}
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] font-mono text-neutral-500">
                            {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : 'Active conversation'}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-300 leading-relaxed pl-10">{post.text}</p>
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
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-8">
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
            <div className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-950/40 px-4 py-2.5 text-xs font-semibold text-cyan-300">
              <Compass className="h-4 w-4 text-cyan-400" />
              <span>Preseeded Regional Networks</span>
            </div>
          </div>
        </div>

        {/* Open Exploration Notice for Preseeded Circles */}
        <div className="p-4 rounded-2xl border border-neutral-800 bg-neutral-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-neutral-300">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shrink-0">
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <span className="text-white font-semibold">Preseeded Regional Circles:</span>{' '}
              <span className="text-neutral-400">
                Explore preseeded country, state, and district circles across art disciplines. All circles, creations, and conversations are open to explore.
              </span>
            </div>
          </div>
          <span className="text-[11px] font-mono text-cyan-400/90 whitespace-nowrap bg-cyan-500/10 px-2.5 py-1 rounded-lg border border-cyan-500/20">
            Open Exploration Active
          </span>
        </div>

        {/* Circles Grid */}
        {filteredCircles.length === 0 ? (
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-12 text-center space-y-3">
            <Users className="mx-auto h-10 w-10 text-neutral-600 mb-2" />
            <h3 className="font-display font-bold text-white text-base">No creative circles yet</h3>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto">
              Circles gather artists by discipline and region. Create the first circle to connect with other creators!
            </p>
            <button
              onClick={() => setActiveModal('create-circle')}
              className="mt-3 inline-flex items-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-5 py-2.5 text-xs font-bold text-neutral-950 transition-all shadow-md active:scale-95"
            >
              <Sparkles className="h-4 w-4" />
              <span>Create First Circle</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCircles.map((circle) => {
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

                  <div className="mt-5 pt-3 border-t border-neutral-850">
                    <button
                      onClick={() => setSelectedCircleId(circle.id)}
                      className="w-full rounded-xl py-2.5 px-3 text-xs font-semibold transition-all bg-neutral-800/80 hover:bg-cyan-500 hover:text-black text-neutral-200 flex items-center justify-center gap-2 border border-neutral-750 hover:border-cyan-400 group-hover:border-cyan-500/40 shadow-sm"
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
      )}
      </div>
    </div>
  );
};
