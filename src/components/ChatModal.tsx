import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Send,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Search,
  Bot,
  User,
  ArrowLeft,
  ExternalLink,
  Palette,
  GraduationCap,
  Compass,
  Users,
  Radio,
  MapPin,
  CheckCheck,
} from 'lucide-react';
import { CreatorProfile } from '../types';

export const ChatModal: React.FC = () => {
  const {
    isChatOpen,
    setIsChatOpen,
    activeConversationId,
    setActiveConversationId,
    chatMessages,
    isChatLoading,
    sendChatMessage,
    creators,
    followedCreatorIds,
    activeProfile,
    navigateToProfile,
  } = useApp();

  const [inputText, setInputText] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [userTypeFilter, setUserTypeFilter] = useState<'all' | 'artist' | 'student' | 'explorer' | 'admin'>('all');
  const [mobileTab, setMobileTab] = useState<'list' | 'chat'>('list');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to bottom of chat
  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatOpen, isChatLoading, activeConversationId]);

  // When activeConversationId changes, switch to chat tab on mobile
  useEffect(() => {
    if (activeConversationId) {
      setMobileTab('chat');
    }
  }, [activeConversationId]);

  // Compute live people directory
  // Exclude only the currently logged in active profile from the list so user doesn't chat with themselves
  const onlineCreators = useMemo(() => {
    return creators.filter((c) => c.id !== activeProfile?.id);
  }, [creators, activeProfile?.id]);

  const proArtists = useMemo(() => {
    return onlineCreators.filter(
      (c) => c.userType === 'Professional Artist' || (c.userType as string) === 'Art Professional'
    );
  }, [onlineCreators]);

  const artStudents = useMemo(() => {
    return onlineCreators.filter((c) => c.userType === 'Art Student');
  }, [onlineCreators]);

  const artExplorers = useMemo(() => {
    return onlineCreators.filter((c) => c.userType === 'Art Explorer');
  }, [onlineCreators]);

  // Filter list by user type tab & search string
  const filteredPeople = useMemo(() => {
    let list = onlineCreators;
    if (userTypeFilter === 'artist') {
      list = proArtists;
    } else if (userTypeFilter === 'student') {
      list = artStudents;
    } else if (userTypeFilter === 'explorer') {
      list = artExplorers;
    } else if (userTypeFilter === 'admin') {
      list = [];
    }

    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.artistName && c.artistName.toLowerCase().includes(q)) ||
          (c.userType && c.userType.toLowerCase().includes(q)) ||
          (c.primaryCategory && c.primaryCategory.toLowerCase().includes(q)) ||
          (c.locality && c.locality.toLowerCase().includes(q)) ||
          (c.artStyle && c.artStyle.toLowerCase().includes(q))
      );
    }
    return list;
  }, [onlineCreators, proArtists, artStudents, artExplorers, userTypeFilter, searchFilter]);

  if (!isChatOpen) return null;

  const activeCreator = creators.find((c) => c.id === activeConversationId);
  const isChattingWithAdmin = activeConversationId === 'admin';

  // Current active conversation messages
  const currentMessages = chatMessages.filter(
    (m) => m.conversationId === activeConversationId
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isChatLoading) return;
    const textToSend = inputText;
    setInputText('');
    sendChatMessage(activeConversationId, textToSend);
  };

  const sendSuggestedPrompt = (prompt: string) => {
    if (isChatLoading) return;
    sendChatMessage(activeConversationId, prompt);
  };

  // Helper badge renderer for user types
  const renderUserTypePill = (userType?: string, compact: boolean = false) => {
    const isPro = userType === 'Professional Artist' || userType === 'Art Professional';
    const isStu = userType === 'Art Student';
    const isExp = userType === 'Art Explorer';

    if (isPro) {
      return (
        <span
          className={`inline-flex items-center gap-1 font-bold rounded-full border shadow-2xs ${
            compact ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-0.5'
          } bg-amber-500/15 text-amber-300 border-amber-500/30`}
        >
          <Sparkles className="h-3 w-3 text-amber-400 shrink-0" />
          <span>Professional Artist</span>
        </span>
      );
    }
    if (isStu) {
      return (
        <span
          className={`inline-flex items-center gap-1 font-bold rounded-full border shadow-2xs ${
            compact ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-0.5'
          } bg-sky-500/15 text-sky-300 border-sky-500/30`}
        >
          <GraduationCap className="h-3 w-3 text-sky-400 shrink-0" />
          <span>Art Student</span>
        </span>
      );
    }
    if (isExp) {
      return (
        <span
          className={`inline-flex items-center gap-1 font-bold rounded-full border shadow-2xs ${
            compact ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-0.5'
          } bg-orange-500/15 text-orange-300 border-orange-500/30`}
        >
          <Compass className="h-3 w-3 text-orange-400 shrink-0" />
          <span>Art Explorer</span>
        </span>
      );
    }
    return (
      <span
        className={`inline-flex items-center gap-1 font-bold rounded-full border ${
          compact ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-0.5'
        } bg-neutral-800 text-neutral-300 border-neutral-700`}
      >
        <User className="h-3 w-3" />
        <span>{userType || 'Creator'}</span>
      </span>
    );
  };

  const totalOnlineCount = onlineCreators.length + 1; // All creators + Admin

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl h-[92vh] md:h-[88vh] max-h-[820px] rounded-3xl border border-neutral-800 bg-neutral-900 shadow-2xl flex flex-col md:flex-row overflow-hidden">
        {/* ========================================================================= */}
        {/* LEFT COLUMN: LIVE PEOPLE DIRECTORY & ONLINE USERS LIST                   */}
        {/* ========================================================================= */}
        <div
          className={`w-full md:w-[360px] lg:w-[380px] shrink-0 border-b md:border-b-0 md:border-r border-neutral-800 bg-neutral-950 flex-col ${
            mobileTab === 'list' ? 'flex flex-1' : 'hidden md:flex'
          }`}
        >
          {/* Header & Online Counter */}
          <div className="p-4 border-b border-neutral-850 flex items-center justify-between bg-neutral-950/95 sticky top-0 z-10">
            <div>
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <MessageCircle className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-white text-base leading-tight">Live Chat & People</h2>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                    </span>
                    <span className="text-[11px] font-bold text-emerald-400">
                      {totalOnlineCount} People Online
                    </span>
                    <span className="text-[10px] text-neutral-500">· All Users Active</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsChatOpen(false)}
              className="md:hidden rounded-xl p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
              title="Close chat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Search Box */}
          <div className="p-3 border-b border-neutral-850 bg-neutral-950">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search by name, user type, discipline..."
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900/90 pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
              />
              {searchFilter && (
                <button
                  type="button"
                  onClick={() => setSearchFilter('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white text-xs"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* User Type Category Tabs */}
          <div className="px-3 py-2 border-b border-neutral-850 flex items-center gap-1 overflow-x-auto no-scrollbar bg-neutral-950/80 text-xs">
            <button
              type="button"
              onClick={() => setUserTypeFilter('all')}
              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] whitespace-nowrap transition-all cursor-pointer ${
                userTypeFilter === 'all'
                  ? 'bg-neutral-800 text-white border border-neutral-700 shadow-2xs'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
              }`}
            >
              All Live ({totalOnlineCount})
            </button>
            <button
              type="button"
              onClick={() => setUserTypeFilter('artist')}
              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] whitespace-nowrap transition-all cursor-pointer ${
                userTypeFilter === 'artist'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-neutral-400 hover:text-amber-300 hover:bg-neutral-900'
              }`}
            >
              ✨ Artists ({proArtists.length})
            </button>
            <button
              type="button"
              onClick={() => setUserTypeFilter('student')}
              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] whitespace-nowrap transition-all cursor-pointer ${
                userTypeFilter === 'student'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'text-neutral-400 hover:text-sky-300 hover:bg-neutral-900'
              }`}
            >
              🎓 Students ({artStudents.length})
            </button>
            <button
              type="button"
              onClick={() => setUserTypeFilter('explorer')}
              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] whitespace-nowrap transition-all cursor-pointer ${
                userTypeFilter === 'explorer'
                  ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
                  : 'text-neutral-400 hover:text-orange-300 hover:bg-neutral-900'
              }`}
            >
              🎨 Explorers ({artExplorers.length})
            </button>
            <button
              type="button"
              onClick={() => setUserTypeFilter('admin')}
              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] whitespace-nowrap transition-all cursor-pointer ${
                userTypeFilter === 'admin'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-neutral-400 hover:text-emerald-300 hover:bg-neutral-900'
              }`}
            >
              🛡️ Support (1)
            </button>
          </div>

          {/* Live Online People Directory */}
          <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5 divide-y divide-neutral-900/60">
            {/* 1. Admin Concierge (Shown if 'all' or 'admin' selected) */}
            {(userTypeFilter === 'all' || userTypeFilter === 'admin') && (
              <button
                type="button"
                onClick={() => {
                  setActiveConversationId('admin');
                  setMobileTab('chat');
                }}
                className={`w-full flex items-start gap-3 p-3 rounded-2xl text-left transition-all cursor-pointer ${
                  isChattingWithAdmin
                    ? 'bg-neutral-800/90 border border-neutral-700 shadow-md ring-1 ring-cyan-500/30'
                    : 'hover:bg-neutral-900/80 border border-transparent'
                }`}
              >
                <div className="relative shrink-0">
                  <div className="h-12 w-12 rounded-2xl bg-amber-500/10 border-2 border-amber-500/40 text-amber-400 flex items-center justify-center shadow-md">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-neutral-950" />
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-white text-xs truncate">Artistocean Concierge</span>
                    <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                      STAFF
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Online 24/7
                    </span>
                    <span className="text-neutral-600">·</span>
                    <span className="text-[11px] text-neutral-400 truncate">Platform Support & Verification</span>
                  </div>
                </div>
              </button>
            )}

            {/* Section Header: Live Community People */}
            {userTypeFilter !== 'admin' && (
              <div className="pt-2 px-2 pb-1 flex items-center justify-between">
                <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                  <Radio className="h-3 w-3 text-emerald-400 animate-pulse" />
                  Live People ({filteredPeople.length})
                </span>
                <span className="text-[10px] text-neutral-500">Click to start chatting</span>
              </div>
            )}

            {/* List of Online Creators */}
            {filteredPeople.map((creator) => {
              const isSelected = activeConversationId === creator.id;
              const isFollowed = followedCreatorIds.includes(creator.id);
              const hasMessages = chatMessages.some((m) => m.conversationId === creator.id);

              return (
                <button
                  key={creator.id}
                  type="button"
                  onClick={() => {
                    setActiveConversationId(creator.id);
                    setMobileTab('chat');
                  }}
                  className={`w-full flex items-start gap-3 p-2.5 rounded-2xl text-left transition-all cursor-pointer group ${
                    isSelected
                      ? 'bg-neutral-800/90 border border-neutral-700 shadow-md ring-1 ring-cyan-500/30'
                      : 'hover:bg-neutral-900 border border-transparent'
                  }`}
                >
                  {/* Avatar + Live Online Indicator */}
                  <div className="relative shrink-0">
                    <img
                      src={creator.avatar}
                      alt={creator.name}
                      className="h-12 w-12 rounded-2xl object-cover border-2 border-neutral-700/80 shadow-md group-hover:scale-105 transition-transform"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-neutral-950" />
                    </span>
                  </div>

                  {/* Identity & Metadata */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-display font-bold text-white text-xs truncate">
                          {creator.artistName || creator.name}
                        </span>
                        {creator.verificationStatus === 'verified' && (
                          <span className="text-cyan-400 text-xs shrink-0" title="Verified Artist 🔵">
                            🔵
                          </span>
                        )}
                      </div>
                      {isFollowed && (
                        <span className="text-[9px] font-bold text-cyan-300 bg-cyan-950 px-1.5 py-0.2 rounded border border-cyan-800 shrink-0">
                          Followed
                        </span>
                      )}
                    </div>

                    {/* Prominent User Type Pill */}
                    <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                      {renderUserTypePill(creator.userType, true)}
                    </div>

                    {/* Discipline & Location */}
                    <div className="mt-1 flex items-center gap-1 text-[11px] text-neutral-400 truncate">
                      <span className="text-neutral-300 font-medium truncate">
                        {creator.primaryCategory}
                      </span>
                      <span>·</span>
                      <span className="truncate flex items-center gap-0.5 text-neutral-400">
                        <MapPin className="h-2.5 w-2.5 shrink-0 text-neutral-500" />
                        {creator.locality || creator.region || 'India'}
                      </span>
                      {hasMessages && (
                        <span className="ml-auto text-[10px] text-emerald-400 font-bold shrink-0">
                          Active thread
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}

            {filteredPeople.length === 0 && userTypeFilter !== 'admin' && (
              <div className="p-6 text-center text-xs text-neutral-500 space-y-1">
                <Users className="h-7 w-7 text-neutral-600 mx-auto mb-1" />
                <p className="font-semibold text-neutral-400">No people found matching "{searchFilter}"</p>
                <p className="text-[11px]">Try clearing search or choosing another user type tab.</p>
              </div>
            )}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: INTERACTIVE CHAT THREAD                                     */}
        {/* ========================================================================= */}
        <div
          className={`flex-1 flex-col bg-neutral-900 ${
            mobileTab === 'chat' ? 'flex flex-1' : 'hidden md:flex'
          }`}
        >
          {/* Thread Header */}
          <div className="p-3.5 sm:p-4 border-b border-neutral-800 bg-neutral-900/95 flex items-center justify-between gap-3 sticky top-0 z-10">
            <div className="flex items-center gap-3 min-w-0">
              {/* Mobile Back Button to People Directory */}
              <button
                type="button"
                onClick={() => setMobileTab('list')}
                className="md:hidden flex items-center justify-center p-2 rounded-xl bg-neutral-800 border border-neutral-700 text-neutral-300 hover:text-white cursor-pointer shrink-0"
                title="Back to live people list"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              {/* Avatar */}
              {isChattingWithAdmin ? (
                <div className="h-12 w-12 rounded-2xl bg-amber-500/10 border-2 border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0 shadow-md">
                  <ShieldCheck className="h-6 w-6" />
                </div>
              ) : (
                <div className="relative shrink-0">
                  <img
                    src={
                      activeCreator?.avatar ||
                      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=100&q=80'
                    }
                    alt={activeCreator?.name || 'User'}
                    className="h-12 w-12 rounded-2xl object-cover border-2 border-neutral-700 shadow-md"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-neutral-950" />
                  </span>
                </div>
              )}

              {/* Title & User Type Badging */}
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-display font-bold text-white text-sm sm:text-base truncate">
                    {isChattingWithAdmin
                      ? 'Artistocean Concierge & Admin'
                      : activeCreator?.artistName || activeCreator?.name || 'Creator'}
                  </h3>
                  {activeCreator?.verificationStatus === 'verified' && (
                    <span className="text-cyan-400 text-xs shrink-0" title="Verified Creator">
                      🔵
                    </span>
                  )}
                  {!isChattingWithAdmin && renderUserTypePill(activeCreator?.userType, true)}
                </div>

                <div className="flex items-center gap-2 text-[11px] text-neutral-400 mt-0.5">
                  <span className="flex items-center gap-1 text-emerald-400 font-bold">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Online Now
                  </span>
                  <span>·</span>
                  <span className="text-neutral-400 truncate">
                    {isChattingWithAdmin
                      ? 'Official Support Desk'
                      : `${activeCreator?.primaryCategory || 'Creative'} · ${activeCreator?.locality || 'Bengaluru'}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions: View Profile & Close */}
            <div className="flex items-center gap-2 shrink-0">
              {!isChattingWithAdmin && activeCreator && (
                <button
                  type="button"
                  onClick={() => {
                    setIsChatOpen(false);
                    navigateToProfile(activeCreator.id);
                  }}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-800 hover:bg-neutral-700/80 px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:text-white transition-all shadow-xs cursor-pointer"
                >
                  <span>Profile Card</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                className="rounded-xl p-2 text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                title="Close chat window"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Scrollable Messages Thread */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {/* If empty thread: show rich intro card matching their user type */}
            {currentMessages.length === 0 ? (
              <div className="max-w-md mx-auto my-6 p-6 rounded-3xl border border-neutral-800 bg-neutral-950/70 text-center space-y-3.5 shadow-xl">
                <div className="relative mx-auto w-16 h-16">
                  {isChattingWithAdmin ? (
                    <div className="h-16 w-16 rounded-2xl bg-amber-500/10 border-2 border-amber-500/40 text-amber-400 flex items-center justify-center shadow-md">
                      <ShieldCheck className="h-8 w-8" />
                    </div>
                  ) : (
                    <img
                      src={activeCreator?.avatar}
                      alt={activeCreator?.name}
                      className="h-16 w-16 rounded-2xl object-cover border-2 border-neutral-700 shadow-lg"
                    />
                  )}
                  <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-neutral-950" />
                  </span>
                </div>

                <div>
                  <h4 className="font-display font-extrabold text-white text-base">
                    {isChattingWithAdmin
                      ? 'Welcome to Artistocean Concierge'
                      : `Chat with ${activeCreator?.artistName || activeCreator?.name}`}
                  </h4>
                  <div className="mt-1 flex items-center justify-center">
                    {isChattingWithAdmin ? (
                      <span className="text-xs text-amber-300 font-bold">24/7 Platform Verification & Member Support</span>
                    ) : (
                      renderUserTypePill(activeCreator?.userType, false)
                    )}
                  </div>
                </div>

                <p className="text-xs text-neutral-400 leading-relaxed max-w-sm mx-auto">
                  {isChattingWithAdmin
                    ? 'Ask about applying for the blue verified badge 🔵, Prime artist tier privileges, or setting up regional Circles.'
                    : activeCreator?.userType === 'Art Student'
                    ? `Connect with ${activeCreator?.artistName} about Chitrakala Parishath fine arts training, apprentice coursework, and pigment experimentation.`
                    : activeCreator?.userType === 'Art Explorer'
                    ? `Discuss art heritage patronage, Karnataka gallery events, and favorite contemporary collection discoveries with ${activeCreator?.artistName}.`
                    : `Engage with ${activeCreator?.artistName} on ${activeCreator?.artStyle || 'creative compositions'}, studio techniques, commissions, and artistic collaborations.`}
                </p>

                <div className="pt-2 text-[11px] text-neutral-500 flex items-center justify-center gap-1.5 font-medium">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Real-time AI-assisted interaction enabled</span>
                </div>
              </div>
            ) : (
              currentMessages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'} animate-in fade-in duration-150`}
                  >
                    {!isUser && (
                      <img
                        src={
                          msg.senderAvatar ||
                          (isChattingWithAdmin
                            ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'
                            : activeCreator?.avatar)
                        }
                        alt={msg.senderName}
                        className="h-8 w-8 rounded-xl object-cover mt-0.5 border border-neutral-700 shrink-0"
                      />
                    )}

                    <div className={`max-w-[82%] sm:max-w-[75%] space-y-1 ${isUser ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-sm ${
                          isUser
                            ? 'bg-cyan-500 text-slate-950 font-medium rounded-tr-xs'
                            : 'bg-neutral-950 border border-neutral-800 text-neutral-100 rounded-tl-xs'
                        }`}
                      >
                        {msg.text}
                      </div>

                      <div
                        className={`text-[10px] text-neutral-500 px-1.5 flex items-center gap-1 ${
                          isUser ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <span>
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        {isUser && <CheckCheck className="h-3 w-3 text-cyan-400" />}
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {/* Typing Indicator */}
            {isChatLoading && (
              <div className="flex items-center gap-2.5 text-xs text-neutral-400 pl-1 animate-in fade-in">
                <img
                  src={
                    isChattingWithAdmin
                      ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'
                      : activeCreator?.avatar
                  }
                  alt="Typing avatar"
                  className="h-7 w-7 rounded-xl object-cover border border-neutral-700"
                />
                <div className="flex items-center gap-1.5 bg-neutral-950 border border-neutral-800 rounded-2xl px-3.5 py-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-bounce" />
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.2s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.4s]" />
                  <span className="text-[11px] text-neutral-400 ml-1.5 font-medium">
                    {isChattingWithAdmin
                      ? 'Concierge is writing...'
                      : `${activeCreator?.artistName || 'Creator'} is typing...`}
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Context Prompt Chips customized per userType */}
          <div className="px-4 py-2 bg-neutral-950/80 border-t border-neutral-850 flex items-center gap-2 overflow-x-auto no-scrollbar text-[11px]">
            <span className="text-neutral-500 font-semibold shrink-0">Quick prompts:</span>
            {isChattingWithAdmin ? (
              <>
                <button
                  type="button"
                  onClick={() => sendSuggestedPrompt('How do I apply for the verified artist badge on Artistocean?')}
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-cyan-500/50 whitespace-nowrap transition-colors cursor-pointer"
                >
                  How to get Verified 🔵?
                </button>
                <button
                  type="button"
                  onClick={() => sendSuggestedPrompt('What benefits come with the Prime Artist tier for ₹499/year?')}
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-amber-500/50 whitespace-nowrap transition-colors cursor-pointer"
                >
                  Prime Tier details
                </button>
                <button
                  type="button"
                  onClick={() => sendSuggestedPrompt('How do pre-seeded regional Circles work for my discipline?')}
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-sky-500/50 whitespace-nowrap transition-colors cursor-pointer"
                >
                  Regional Circles
                </button>
              </>
            ) : activeCreator?.userType === 'Art Student' ? (
              <>
                <button
                  type="button"
                  onClick={() => sendSuggestedPrompt(`How is your fine arts apprentice journey going at your academy?`)}
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-sky-200 hover:text-white hover:border-sky-500 whitespace-nowrap transition-colors cursor-pointer"
                >
                  🎓 Academy & apprentice studies
                </button>
                <button
                  type="button"
                  onClick={() => sendSuggestedPrompt(`What techniques or pigment studies are you experimenting with right now?`)}
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-sky-500 whitespace-nowrap transition-colors cursor-pointer"
                >
                  🎨 Creative experiments
                </button>
                <button
                  type="button"
                  onClick={() => sendSuggestedPrompt(`Who are your biggest artistic inspirations and mentors?`)}
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-sky-500 whitespace-nowrap transition-colors cursor-pointer"
                >
                  🌟 Influences & mentors
                </button>
              </>
            ) : activeCreator?.userType === 'Art Explorer' ? (
              <>
                <button
                  type="button"
                  onClick={() => sendSuggestedPrompt(`What are your favorite regional art traditions or recent exhibitions you visited?`)}
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-orange-200 hover:text-white hover:border-orange-500 whitespace-nowrap transition-colors cursor-pointer"
                >
                  🎨 Heritage art traditions
                </button>
                <button
                  type="button"
                  onClick={() => sendSuggestedPrompt(`What kind of art creations do you look for when curating your personal collection?`)}
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-orange-500 whitespace-nowrap transition-colors cursor-pointer"
                >
                  🖼️ Collection recommendations
                </button>
                <button
                  type="button"
                  onClick={() => sendSuggestedPrompt(`Are there any upcoming cultural festivals or circle exhibitions you recommend?`)}
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-orange-500 whitespace-nowrap transition-colors cursor-pointer"
                >
                  🏛️ Gallery & Circle events
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() =>
                    sendSuggestedPrompt(
                      `Loved your work! What inspired your latest creation in ${activeCreator?.locality || 'your studio'}?`
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-amber-200 hover:text-white hover:border-amber-500 whitespace-nowrap transition-colors cursor-pointer"
                >
                  ✨ Studio inspiration
                </button>
                <button
                  type="button"
                  onClick={() =>
                    sendSuggestedPrompt(
                      `What advice would you give an independent artist working in ${activeCreator?.primaryCategory || 'the arts'}?`
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-amber-500 whitespace-nowrap transition-colors cursor-pointer"
                >
                  💡 Master advice
                </button>
                <button
                  type="button"
                  onClick={() =>
                    sendSuggestedPrompt(
                      'Are you open to collaborative commissions or creative sessions?'
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-amber-500 whitespace-nowrap transition-colors cursor-pointer"
                >
                  🤝 Collaborations
                </button>
              </>
            )}
          </div>

          {/* Composer Input Form */}
          <form
            onSubmit={handleSend}
            className="p-3 sm:p-4 border-t border-neutral-800 bg-neutral-950 flex items-center gap-2.5"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isChattingWithAdmin
                  ? 'Message Admin Support...'
                  : `Message ${activeCreator?.artistName || activeCreator?.name || 'artist'}...`
              }
              className="flex-1 rounded-2xl border border-neutral-800 bg-neutral-900 px-4 py-3 text-xs sm:text-sm text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-all"
            />

            <button
              type="submit"
              disabled={!inputText.trim() || isChatLoading}
              className="inline-flex items-center justify-center rounded-2xl bg-cyan-500 px-4 py-3 text-black font-bold hover:bg-cyan-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0 shadow-md"
            >
              <Send className="h-4 w-4 mr-1" />
              <span className="text-xs hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
