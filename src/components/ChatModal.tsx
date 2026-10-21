import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Send,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Search,
  CheckCircle,
  Bot,
  User,
  ArrowRight,
  ArrowLeft,
  ExternalLink,
} from 'lucide-react';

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
  const [mobileTab, setMobileTab] = useState<'list' | 'chat'>('list');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to bottom of chat
  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatOpen, isChatLoading, activeConversationId]);

  if (!isChatOpen) return null;

  // Build list of conversations
  // 1. Admin Concierge
  // 2. Followed creators
  // 3. Plus active conversation creator if not in followed
  const followedCreators = creators.filter(
    (c) => followedCreatorIds.includes(c.id) && c.id !== activeProfile?.id
  );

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-4xl h-[90vh] md:h-[85vh] max-h-[750px] rounded-2xl border border-neutral-800 bg-neutral-900 shadow-2xl flex flex-col md:flex-row overflow-hidden">
        {/* Left Column: Conversations List */}
        <div className={`w-full md:w-80 border-b md:border-b-0 md:border-r border-neutral-800 bg-neutral-950 flex-col ${
          mobileTab === 'list' ? 'flex flex-1' : 'hidden md:flex'
        }`}>
          {/* Header */}
          <div className="p-3.5 sm:p-4 border-b border-neutral-850 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-cyan-400" />
              <h2 className="font-display font-bold text-white text-base">Messages</h2>
            </div>
            <button
              onClick={() => setIsChatOpen(false)}
              className="rounded-lg p-1.5 text-neutral-400 hover:text-white hover:bg-neutral-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Search Contacts */}
          <div className="p-3 border-b border-neutral-850">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search artists..."
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 pl-9 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* Conversations Directory */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {/* Admin Channel */}
            <button
              onClick={() => {
                setActiveConversationId('admin');
                setMobileTab('chat');
              }}
              className={`w-full flex items-start gap-3.5 p-3 rounded-2xl text-left transition-colors cursor-pointer ${
                isChattingWithAdmin
                  ? 'bg-neutral-800/90 border border-neutral-700'
                  : 'hover:bg-neutral-900 border border-transparent'
              }`}
            >
              <div className="relative shrink-0">
                <div className="h-14 w-14 rounded-2xl bg-amber-500/10 border-2 border-amber-500/40 text-amber-400 flex items-center justify-center shadow-md">
                  <ShieldCheck className="h-7 w-7" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-400 border-2 border-neutral-950" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs truncate">Artistocean Admin</span>
                  <span className="text-[10px] text-amber-400 font-mono">STAFF</span>
                </div>
                <p className="text-[11px] text-neutral-400 truncate mt-0.5">
                  Platform Concierge & Verification
                </p>
              </div>
            </button>

            {/* Followed Artists Header */}
            <div className="pt-3 px-2 pb-1">
              <span className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider">
                Followed Artists ({followedCreators.length})
              </span>
            </div>

            {followedCreators.length === 0 ? (
              <p className="text-xs text-neutral-500 px-3 py-2 italic">
                Follow artists to start direct conversations with their creative studios.
              </p>
            ) : (
              followedCreators.map((creator) => {
                const isSelected = activeConversationId === creator.id;
                return (
                  <button
                    key={creator.id}
                    onClick={() => {
                      setActiveConversationId(creator.id);
                      setMobileTab('chat');
                    }}
                    className={`w-full flex items-start gap-3.5 p-2.5 rounded-2xl text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-neutral-800/90 border border-neutral-700'
                        : 'hover:bg-neutral-900 border border-transparent'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={creator.avatar}
                        alt={creator.name}
                        className="h-14 w-14 rounded-2xl object-cover border-2 border-neutral-700/80 shadow-md"
                      />
                      <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-400 border-2 border-neutral-950" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-display font-bold text-white text-xs truncate flex items-center gap-1">
                          {creator.artistName}
                          {creator.verificationStatus === 'verified' && (
                            <span className="text-cyan-400 text-[10px]">🔵</span>
                          )}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-300 truncate mt-0.5">
                        {creator.primaryCategory} · {creator.locality}
                      </p>
                    </div>
                  </button>
                );
              })
            )}

            {/* If chatting with a creator not in followed */}
            {activeCreator && !followedCreatorIds.includes(activeCreator.id) && (
              <div className="pt-2">
                <span className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider px-2">
                  Active Direct Chat
                </span>
                <button
                  onClick={() => setActiveConversationId(activeCreator.id)}
                  className="w-full flex items-start gap-3.5 p-2.5 rounded-2xl text-left bg-neutral-800/90 border border-neutral-700 mt-1"
                >
                  <img
                    src={activeCreator.avatar}
                    alt={activeCreator.name}
                    className="h-14 w-14 rounded-2xl object-cover border-2 border-neutral-700/80 shadow-md shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="font-display font-bold text-white text-xs truncate">
                      {activeCreator.artistName}
                    </span>
                    <p className="text-[11px] text-neutral-300 truncate mt-0.5">
                      {activeCreator.primaryCategory} · {activeCreator.locality}
                    </p>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Chat Thread */}
        <div className={`flex-1 flex-col bg-neutral-900 ${
          mobileTab === 'chat' ? 'flex flex-1' : 'hidden md:flex'
        }`}>
          {/* Thread Header */}
          <div className="p-3 sm:p-4 border-b border-neutral-800 bg-neutral-900/90 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
              {/* Mobile Back Button to Contacts */}
              <button
                type="button"
                onClick={() => setMobileTab('list')}
                className="md:hidden flex items-center justify-center p-2 rounded-xl bg-neutral-800 border border-neutral-700 text-neutral-300 hover:text-white cursor-pointer shrink-0"
                title="Back to contacts list"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              {isChattingWithAdmin ? (
                <div className="h-14 w-14 rounded-2xl bg-amber-500/10 border-2 border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0 shadow-md">
                  <ShieldCheck className="h-7 w-7" />
                </div>
              ) : (
                <img
                  src={
                    activeCreator?.avatar ||
                    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=100&q=80'
                  }
                  alt="Avatar"
                  className="h-14 w-14 rounded-2xl object-cover border-2 border-neutral-700/80 shadow-md shrink-0"
                />
              )}

              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-display font-bold text-white text-sm">
                    {isChattingWithAdmin
                      ? 'Artistocean Concierge & Admin'
                      : activeCreator?.artistName || 'Creator'}
                  </h3>
                  {activeCreator?.verificationStatus === 'verified' && (
                    <span className="text-cyan-400 text-xs">🔵</span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-neutral-400">
                  <span className="flex items-center gap-1 text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Active Online
                  </span>
                  <span>·</span>
                  <span className="text-neutral-500">
                    {isChattingWithAdmin
                      ? 'Official Support'
                      : `${activeCreator?.primaryCategory} (${activeCreator?.locality})`}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!isChattingWithAdmin && activeCreator && (
                <button
                  onClick={() => {
                    setIsChatOpen(false);
                    navigateToProfile(activeCreator.id);
                  }}
                  className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-1.5 text-xs text-neutral-200 hover:text-white"
                >
                  <span>View Profile</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              )}

              <button
                onClick={() => setIsChatOpen(false)}
                className="rounded-lg p-2 text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                title="Close chat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Scrollable Messages Thread */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {currentMessages.length === 0 ? (
              <div className="text-center py-12 text-xs text-neutral-500">
                <Bot className="h-8 w-8 mx-auto text-neutral-600 mb-2" />
                No messages yet. Send a message or pick a suggestion below to start the conversation!
              </div>
            ) : (
              currentMessages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    {!isUser && (
                      <img
                        src={msg.senderAvatar}
                        alt={msg.senderName}
                        className="h-8 w-8 rounded-lg object-cover mt-0.5 border border-neutral-700"
                      />
                    )}

                    <div className={`max-w-[78%] space-y-1 ${isUser ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                          isUser
                            ? 'bg-cyan-500 text-black font-medium rounded-tr-sm'
                            : 'bg-neutral-950 border border-neutral-800 text-neutral-200 rounded-tl-sm'
                        }`}
                      >
                        {msg.text}
                      </div>

                      <div
                        className={`text-[10px] text-neutral-500 px-1 ${
                          isUser ? 'text-right' : 'text-left'
                        }`}
                      >
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {/* Typing Indicator */}
            {isChatLoading && (
              <div className="flex items-center gap-2 text-xs text-neutral-400 pl-2">
                <div className="flex items-center gap-1 bg-neutral-950 border border-neutral-800 rounded-full px-3 py-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-bounce" />
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.2s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.4s]" />
                  <span className="text-[11px] text-neutral-400 ml-1.5">Thinking...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggested Prompt Chips */}
          <div className="px-4 py-2 bg-neutral-950/60 border-t border-neutral-850 flex items-center gap-2 overflow-x-auto text-[11px]">
            <span className="text-neutral-500 font-semibold shrink-0">Quick prompts:</span>
            {isChattingWithAdmin ? (
              <>
                <button
                  onClick={() =>
                    sendSuggestedPrompt('How do I apply for the verified artist badge on Artistocean?')
                  }
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-700 whitespace-nowrap"
                >
                  How to get Verified 🔵?
                </button>
                <button
                  onClick={() =>
                    sendSuggestedPrompt('What benefits come with the Prime Artist tier for ₹499/year?')
                  }
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-700 whitespace-nowrap"
                >
                  Prime Tier details
                </button>
                <button
                  onClick={() =>
                    sendSuggestedPrompt('How do pre-seeded regional Circles work for my discipline?')
                  }
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-700 whitespace-nowrap"
                >
                  Regional Circles
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() =>
                    sendSuggestedPrompt(
                      `Loved your work! What inspired your latest creation in ${activeCreator?.locality || 'your studio'}?`
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-700 whitespace-nowrap"
                >
                  Ask about studio inspiration
                </button>
                <button
                  onClick={() =>
                    sendSuggestedPrompt(
                      `What advice would you give an independent artist working in ${activeCreator?.primaryCategory || 'the arts'}?`
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-700 whitespace-nowrap"
                >
                  Advice for creators
                </button>
                <button
                  onClick={() =>
                    sendSuggestedPrompt(
                      'Are you open to collaborations or session contributions?'
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-700 whitespace-nowrap"
                >
                  Collaborate
                </button>
              </>
            )}
          </div>

          {/* Composer Input */}
          <form
            onSubmit={handleSend}
            className="p-3 sm:p-4 border-t border-neutral-800 bg-neutral-950 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isChattingWithAdmin
                  ? 'Message Admin Support...'
                  : `Message ${activeCreator?.artistName || 'artist'}...`
              }
              className="flex-1 rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2.5 text-xs text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
            />

            <button
              type="submit"
              disabled={!inputText.trim() || isChatLoading}
              className="inline-flex items-center justify-center rounded-xl bg-cyan-500 p-2.5 text-black hover:bg-cyan-400 transition-colors disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
