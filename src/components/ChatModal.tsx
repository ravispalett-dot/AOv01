import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useApp, PRIME_ANNUAL_PRICE, PRIME_DISPLAY_PRICE } from '../context/AppContext';
import { MembershipSeal } from './seals/MembershipSeal';
import { getArtistOceanId } from '../utils/artistOceanId';
import { requestPrimeCouponCheckout } from '../utils/primeCheckoutIntent';
import {
  X,
  Send,
  MessageCircle,
  Search,
  ArrowLeft,
  ExternalLink,
  Users,
  MapPin,
  Check,
  CheckCheck,
  Crown,
  Lock,
  Plus,
  RefreshCw,
  AlertCircle,
  Ticket,
} from 'lucide-react';
import { CreatorProfile, DirectConversation } from '../types';

function formatMessageTime(iso: string): string {
  try {
    const d = new Date(iso);
    const now = new Date();
    const sameDay =
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();
    if (sameDay) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export const ChatModal: React.FC = () => {
  const {
    isChatOpen,
    setIsChatOpen,
    activeConversationId,
    creators,
    activeProfile,
    currentUser,
    navigateToPublicProfile,
    setActiveModal,
    isViewerPrimeForChat,
    directConversations,
    directMessagesByConv,
    activeDirectRecipientId,
    setActiveDirectRecipientId,
    directChatOnlineIds,
    directChatUnreadTotal,
    directChatLoading,
    directChatSending,
    directChatError,
    primeChatPromptOpen,
    primeChatPromptTargetName,
    closePrimeChatPrompt,
    selectDirectConversation,
    sendDirectMessage,
    markDirectConversationRead,
  } = useApp();

  const [inputText, setInputText] = useState('');
  const [sidebarMode, setSidebarMode] = useState<'conversations' | 'directory'>('conversations');
  const [searchFilter, setSearchFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'artist' | 'student' | 'explorer'>('all');
  const [mobilePane, setMobilePane] = useState<'list' | 'thread'>('list');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const myProfileId = activeProfile?.id || currentUser?.profileId || '';

  // Resolve the active conversation messages
  const currentMessages = useMemo(() => {
    if (!activeConversationId) return [];
    return directMessagesByConv[activeConversationId] || [];
  }, [directMessagesByConv, activeConversationId]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (isChatOpen && activeDirectRecipientId) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [currentMessages.length, isChatOpen, activeDirectRecipientId]);

  // Switch to thread pane on mobile whenever a recipient is selected
  useEffect(() => {
    if (activeDirectRecipientId) {
      setMobilePane('thread');
    }
  }, [activeDirectRecipientId]);

  // Mark active conversation read when new messages arrive while viewing it
  useEffect(() => {
    if (!isChatOpen || !activeConversationId || !myProfileId) return;
    const conv = directConversations.find((c) => c.id === activeConversationId);
    if (conv && (conv.unreadCount || 0) > 0) {
      markDirectConversationRead(activeConversationId);
    }
  }, [isChatOpen, activeConversationId, currentMessages.length, directConversations, myProfileId]);

  useEffect(() => {
    if (!isChatOpen && !primeChatPromptOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (primeChatPromptOpen) closePrimeChatPrompt();
        else if (isChatOpen) setIsChatOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isChatOpen, primeChatPromptOpen, closePrimeChatPrompt, setIsChatOpen]);

  // All other platform users (regardless of userType) for starting 1-to-1 chats
  const directoryMembers = useMemo(() => {
    let list = creators.filter((c) => c.id !== myProfileId);
    if (roleFilter === 'artist') {
      list = list.filter(
        (c) => c.userType === 'Professional Artist' || (c.userType as string) === 'Art Professional'
      );
    } else if (roleFilter === 'student') {
      list = list.filter((c) => c.userType === 'Art Student');
    } else if (roleFilter === 'explorer') {
      list = list.filter((c) => c.userType === 'Art Explorer');
    }

    if (searchFilter.trim()) {
      const q = searchFilter.trim().toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.artistName && c.artistName.toLowerCase().includes(q)) ||
          (c.userType && c.userType.toLowerCase().includes(q)) ||
          (c.primaryCategory && c.primaryCategory.toLowerCase().includes(q)) ||
          (c.locality && c.locality.toLowerCase().includes(q)) ||
          getArtistOceanId(c).toLowerCase().includes(q)
      );
    }
    return list;
  }, [creators, myProfileId, roleFilter, searchFilter]);

  // Helper to resolve the other participant of a conversation
  const getOtherParticipant = (conv: DirectConversation) => {
    const otherId = conv.participantIds.find((id) => id !== myProfileId) || conv.participantIds[0];
    const liveCreator = creators.find((c) => c.id === otherId);
    const meta = conv.participants[otherId];
    return {
      profileId: otherId,
      name: liveCreator?.artistName || liveCreator?.name || meta?.artistName || meta?.name || 'Member',
      avatar: liveCreator?.avatar || meta?.avatar || '',
      userType: liveCreator?.userType || meta?.userType || 'Member',
      primaryCategory: liveCreator?.primaryCategory || '',
      locality: liveCreator?.locality || liveCreator?.cityVillage || liveCreator?.region || '',
      tier: liveCreator?.tier || meta?.tier || 'basic',
      creatorObj: liveCreator,
    };
  };

  // Conversations filtered by search string
  const filteredConversations = useMemo(() => {
    const mine = directConversations.filter((c) => c.participantIds.includes(myProfileId));
    if (!searchFilter.trim()) return mine;
    const q = searchFilter.trim().toLowerCase();
    return mine.filter((conv) => {
      const other = getOtherParticipant(conv);
      return (
        other.name.toLowerCase().includes(q) ||
        other.userType.toLowerCase().includes(q) ||
        (conv.lastMessage?.text || '').toLowerCase().includes(q)
      );
    });
  }, [directConversations, myProfileId, searchFilter, creators]);

  // Resolve currently active recipient details
  const activeRecipient: CreatorProfile | null = useMemo(() => {
    if (!activeDirectRecipientId) return null;
    return creators.find((c) => c.id === activeDirectRecipientId) || null;
  }, [creators, activeDirectRecipientId]);

  const activeConvObj = useMemo(() => {
    if (!activeConversationId) return null;
    return directConversations.find((c) => c.id === activeConversationId) || null;
  }, [directConversations, activeConversationId]);

  const activeRecipientFallback = useMemo(() => {
    if (!activeDirectRecipientId) return null;
    if (activeRecipient) {
      return {
        profileId: activeRecipient.id,
        name: activeRecipient.artistName || activeRecipient.name,
        avatar: activeRecipient.avatar,
        userType: activeRecipient.userType || 'Member',
        primaryCategory: activeRecipient.primaryCategory || '',
        locality: activeRecipient.locality || activeRecipient.cityVillage || activeRecipient.region || '',
        tier: activeRecipient.tier || 'basic',
      };
    }
    if (activeConvObj && activeConvObj.participants[activeDirectRecipientId]) {
      const p = activeConvObj.participants[activeDirectRecipientId];
      return {
        profileId: p.profileId,
        name: p.artistName || p.name,
        avatar: p.avatar || '',
        userType: p.userType || 'Member',
        primaryCategory: '',
        locality: '',
        tier: p.tier || 'basic',
      };
    }
    return null;
  }, [activeDirectRecipientId, activeRecipient, activeConvObj]);

  const isRecipientOnline = Boolean(
    activeDirectRecipientId && directChatOnlineIds.includes(activeDirectRecipientId)
  );

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDirectRecipientId || !inputText.trim() || directChatSending) return;
    const draft = inputText;
    setInputText('');
    const ok = await sendDirectMessage(activeDirectRecipientId, draft);
    if (!ok) {
      // Restore draft if sending failed
      setInputText(draft);
    }
  };

  // =========================================================================
  // 1. PRIME SUBSCRIPTION UPGRADE PROMPT (FOR BASIC SEAL USERS)
  // =========================================================================
  if (primeChatPromptOpen) {
    const myRoleLabel = activeProfile?.userType || 'Member';
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1E38]/75 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
        onClick={(e) => {
          if (e.target === e.currentTarget) closePrimeChatPrompt();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Prime Direct Chat Upgrade Required"
          className="ao-modal-card w-full max-w-lg text-slate-900 my-6 animate-in zoom-in-95 duration-150"
        >
          <div className="ao-card-ribbon" aria-hidden="true" />
          <div className="p-5 sm:p-7 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-stone-200/80 pb-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 leading-none">
                  <h2 className="fredericka-the-great-regular font-fredericka text-2xl sm:text-[26px] font-normal text-[#0B556A]">
                    Prime Direct Chat
                  </h2>
                  <span className="text-stone-300 font-extralight" aria-hidden="true">|</span>
                  <span className="text-sm font-semibold text-[#A14B0C]">Prime Feature</span>
                </div>
                <p className="text-xs text-slate-600 mt-1.5">
                  Direct one-to-one messaging is reserved for active Artistocean Prime members.
                </p>
              </div>
              <button
                type="button"
                onClick={closePrimeChatPrompt}
                className="rounded-xl p-2 text-slate-500 hover:bg-[#FAF8F4] hover:text-[#0B1E38] border border-transparent hover:border-stone-200 transition-colors cursor-pointer shrink-0"
                aria-label="Close upgrade prompt"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="ao-sub-panel p-4 flex items-center gap-4">
              <div className="shrink-0 bg-transparent">
                <MembershipSeal
                  tier="prime"
                  profileType={activeProfile?.profileType}
                  userType={myRoleLabel}
                  isExplorer={myRoleLabel === 'Art Explorer'}
                  size="lg"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#A14B0C]">
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  <span>Basic Seal Account Restricted</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {primeChatPromptTargetName ? (
                    <>
                      Upgrade to <strong className="text-[#0B1E38]">Artistocean Prime</strong> to start a direct one-to-one conversation with{' '}
                      <strong className="text-[#0B1E38]">{primeChatPromptTargetName}</strong> and connect with creators across the community.
                    </>
                  ) : (
                    <>
                      Upgrade to <strong className="text-[#0B1E38]">Artistocean Prime</strong> to initiate and participate in direct one-to-one chats with artists, students, and art explorers.
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="ao-sub-panel p-4 space-y-2 text-xs text-slate-700">
              <div className="font-bold text-[#0B1E38] mb-1">
                Included with Artistocean Prime (₹{PRIME_ANNUAL_PRICE}/year{' '}
                <span className="line-through text-slate-400 font-normal">₹{PRIME_DISPLAY_PRICE}</span>):
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-[#0E7490] shrink-0" />
                <span>Direct 1-to-1 messaging with any member across all user types</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-[#0E7490] shrink-0" />
                <span>Official {myRoleLabel} Prime Seal, WhatsApp &amp; unmasked telephone contact</span>
              </div>
              <div className="flex items-center gap-2">
                <Ticket className="h-3.5 w-3.5 text-[#A14B0C] shrink-0" />
                <span>Event &amp; Personal Coupon Codes supported at checkout</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={closePrimeChatPrompt}
                className="ao-btn-stone px-4 py-2.5 text-xs font-semibold"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={() => {
                  closePrimeChatPrompt();
                  requestPrimeCouponCheckout();
                  setActiveModal('prime');
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:brightness-105 text-slate-950 text-xs font-extrabold shadow-md transition-all cursor-pointer"
              >
                <Crown className="h-4 w-4 fill-slate-950 shrink-0" />
                <span>Upgrade to Prime</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. PRIME DIRECT USER-TO-USER CHAT WORKSPACE
  // =========================================================================
  if (!isChatOpen || !isViewerPrimeForChat) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#0B1E38]/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsChatOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Artist Ocean Direct Chat"
        className="ao-modal-card w-full max-w-5xl h-[90vh] md:h-[85vh] max-h-[780px] flex flex-col overflow-hidden text-slate-900"
      >
        {/* Signature Atelier Top Accent Ribbon */}
        <div className="ao-card-ribbon shrink-0" aria-hidden="true" />

        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* =============================================================== */}
          {/* LEFT SIDEBAR: PARTICIPANT CONVERSATIONS & NEW CHAT DIRECTORY    */}
          {/* =============================================================== */}
          <aside
            className={`w-full md:w-[340px] lg:w-[360px] shrink-0 border-b md:border-b-0 md:border-r border-stone-200/90 bg-[#FDFCFA] flex-col min-h-0 ${
              mobilePane === 'list' ? 'flex flex-1' : 'hidden md:flex'
            }`}
          >
            {/* Sidebar Masthead */}
            <div className="px-4 py-3.5 border-b border-stone-200/80 bg-white/95 flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-4.5 w-4.5 text-[#0E7490] shrink-0" />
                  <h2 className="fredericka-the-great-regular font-fredericka text-xl font-normal text-[#0B556A] leading-none">
                    Direct Chat
                  </h2>
                  {directChatUnreadTotal > 0 && (
                    <span className="px-2 py-0.5 rounded-lg bg-[#0B1E38] text-[#FFFFFF] onboarding-white-text text-xs font-mono font-bold tabular-nums">
                      {directChatUnreadTotal}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  One-to-one Prime member messaging
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setSidebarMode((m) => (m === 'conversations' ? 'directory' : 'conversations'));
                    setSearchFilter('');
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    sidebarMode === 'directory'
                      ? 'bg-[#0B1E38] text-[#FFFFFF] onboarding-white-text border-[#0B1E38]'
                      : 'bg-[#FAF8F4] hover:bg-stone-100 text-[#0B556A] border-stone-200/90'
                  }`}
                  title={sidebarMode === 'directory' ? 'Back to Conversations' : 'Start New Chat'}
                >
                  {sidebarMode === 'directory' ? (
                    <>
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Chats</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" />
                      <span>New</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setIsChatOpen(false)}
                  className="md:hidden rounded-xl p-1.5 text-slate-500 hover:text-[#0B1E38] hover:bg-[#FAF8F4] cursor-pointer"
                  aria-label="Close chat"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            {/* Search Input */}
            <div className="p-3 border-b border-stone-200/80 bg-[#FDFCFA] shrink-0 space-y-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder={
                    sidebarMode === 'directory'
                      ? 'Search any member by name, AO ID, discipline...'
                      : 'Search your conversations...'
                  }
                  className="w-full rounded-xl border border-stone-200/95 bg-white pl-9 pr-8 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0E7490] transition-colors"
                />
                {searchFilter && (
                  <button
                    type="button"
                    onClick={() => setSearchFilter('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {sidebarMode === 'directory' && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'artist', label: 'Artists' },
                      { id: 'student', label: 'Students' },
                      { id: 'explorer', label: 'Explorers' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setRoleFilter(tab.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                        roleFilter === tab.id
                          ? 'bg-[#0B1E38] text-[#FFFFFF] onboarding-white-text border-[#0B1E38]'
                          : 'bg-white text-slate-600 border-stone-200 hover:bg-[#FAF8F4]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sidebar Scrollable List */}
            <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
              {sidebarMode === 'conversations' ? (
                filteredConversations.length === 0 ? (
                  <div className="p-6 text-center space-y-3">
                    <div className="mx-auto h-11 w-11 rounded-2xl bg-[#FAF8F4] border border-stone-200/90 flex items-center justify-center text-[#0E7490]">
                      <MessageCircle className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-[#0B1E38]">
                        {searchFilter ? 'No matching conversations' : 'No conversations yet'}
                      </p>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {searchFilter
                          ? 'Try another search term or browse members to start a new chat.'
                          : 'Start a direct one-to-one chat with any Artist Ocean member.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSidebarMode('directory');
                        setSearchFilter('');
                      }}
                      className="ao-btn-navy onboarding-white-text px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <Users className="h-3.5 w-3.5" />
                      <span>Browse Members</span>
                    </button>
                  </div>
                ) : (
                  filteredConversations.map((conv) => {
                    const other = getOtherParticipant(conv);
                    const isSelected = activeDirectRecipientId === other.profileId;
                    const isOnline = directChatOnlineIds.includes(other.profileId);
                    const unread = conv.unreadCount || 0;

                    return (
                      <button
                        key={conv.id}
                        type="button"
                        onClick={() => {
                          selectDirectConversation(other.profileId);
                          setMobilePane('thread');
                        }}
                        className={`w-full flex items-start gap-3 p-2.5 rounded-2xl text-left transition-all cursor-pointer border ${
                          isSelected
                            ? 'bg-sky-50/80 border-[#0E7490]/50 shadow-2xs'
                            : 'bg-white hover:bg-[#FAF8F4] border-stone-200/70'
                        }`}
                      >
                        <div className="relative shrink-0">
                          {other.avatar ? (
                            <img
                              src={resolveSafeImageUrl(other.avatar)}
                              alt={other.name}
                              className="h-11 w-11 rounded-xl object-cover border border-stone-200"
                            />
                          ) : (
                            <div className="h-11 w-11 rounded-xl bg-[#0B1E38] text-[#FFFFFF] onboarding-white-text flex items-center justify-center text-xs font-bold">
                              {other.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          {isOnline && (
                            <span
                              className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 border-2 border-white"
                              title="Online now"
                            />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#0B1E38] truncate">
                              {other.name}
                            </span>
                            {conv.lastMessage?.createdAt && (
                              <span className="text-xs text-slate-400 font-mono shrink-0">
                                {formatMessageTime(conv.lastMessage.createdAt)}
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-medium text-[#A14B0C] truncate">
                            {other.userType}
                          </div>
                          <div className="mt-1 flex items-center justify-between gap-2">
                            <span className="text-xs text-slate-600 truncate">
                              {conv.lastMessage
                                ? `${conv.lastMessage.senderProfileId === myProfileId ? 'You: ' : ''}${conv.lastMessage.text}`
                                : 'Direct conversation'}
                            </span>
                            {unread > 0 && (
                              <span className="px-1.5 py-0.5 rounded-md bg-[#0E7490] text-[#FFFFFF] onboarding-white-text text-xs font-mono font-bold shrink-0">
                                {unread}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )
              ) : (
                /* Directory Mode: Pick ANY member regardless of userType */
                directoryMembers.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 space-y-1">
                    <Users className="h-6 w-6 text-slate-400 mx-auto mb-1" />
                    <p className="font-semibold text-slate-700">No members found</p>
                    <p>Adjust your search or user type filter.</p>
                  </div>
                ) : (
                  directoryMembers.map((member) => {
                    const isSelected = activeDirectRecipientId === member.id;
                    const isOnline = directChatOnlineIds.includes(member.id);
                    const hasExisting = directConversations.some((c) =>
                      c.participantIds.includes(member.id)
                    );

                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => {
                          selectDirectConversation(member.id);
                          setSidebarMode('conversations');
                          setMobilePane('thread');
                        }}
                        className={`w-full flex items-start gap-3 p-2.5 rounded-2xl text-left transition-all cursor-pointer border ${
                          isSelected
                            ? 'bg-sky-50/80 border-[#0E7490]/50 shadow-2xs'
                            : 'bg-white hover:bg-[#FAF8F4] border-stone-200/70'
                        }`}
                      >
                        <div className="relative shrink-0">
                          <img
                            src={resolveSafeImageUrl(member.avatar)}
                            alt={member.name}
                            className="h-11 w-11 rounded-xl object-cover border border-stone-200"
                          />
                          {isOnline && (
                            <span
                              className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 border-2 border-white"
                              title="Online now"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-xs font-bold text-[#0B1E38] truncate">
                              {member.artistName || member.name}
                            </span>
                            {hasExisting && (
                              <span className="text-xs font-semibold text-[#0B556A] shrink-0">
                                Open
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-semibold text-[#A14B0C] truncate">
                            {member.userType || 'Member'}
                          </div>
                          <div className="text-xs text-slate-500 truncate mt-0.5">
                            {member.primaryCategory}
                            {member.locality ? ` · ${member.locality}` : ''}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )
              )}
            </div>
          </aside>

          {/* =============================================================== */}
          {/* RIGHT PANE: ACTIVE ONE-TO-ONE CONVERSATION THREAD               */}
          {/* =============================================================== */}
          <section
            className={`flex-1 flex-col bg-[#F8F6F1]/70 min-w-0 min-h-0 ${
              mobilePane === 'thread' ? 'flex flex-1' : 'hidden md:flex'
            }`}
          >
            {!activeRecipientFallback ? (
              <div className="flex-1 flex flex-col">
                <div className="px-4 py-3.5 border-b border-stone-200/80 bg-white/95 flex items-center justify-between shrink-0">
                  <span className="text-xs font-bold text-slate-500">
                    Artist Ocean Direct Messages
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsChatOpen(false)}
                    className="rounded-xl p-1.5 text-slate-500 hover:bg-[#FAF8F4] hover:text-[#0B1E38] transition-colors cursor-pointer"
                    aria-label="Close chat"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>

                <div className="flex-1 flex items-center justify-center p-6">
                  <div className="ao-sub-panel max-w-md w-full p-6 text-center space-y-3 bg-white">
                    <div className="mx-auto h-12 w-12 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-[#0E7490]">
                      <MessageCircle className="h-6 w-6" />
                    </div>
                    <h3 className="fredericka-the-great-regular font-fredericka text-2xl font-normal text-[#0B556A]">
                      Select a Conversation
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Choose an existing thread from your inbox or click <strong className="text-[#0B1E38]">+ New</strong> to start a direct one-to-one chat with any Artist, Student, or Explorer on Artist Ocean.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSidebarMode('directory');
                        setMobilePane('list');
                      }}
                      className="ao-btn-navy onboarding-white-text px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Start a New Chat</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Active Thread Header */}
                <div className="px-4 py-3 border-b border-stone-200/80 bg-white/95 flex items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        setMobilePane('list');
                        setActiveDirectRecipientId(null);
                      }}
                      className="md:hidden rounded-xl p-2 bg-[#FAF8F4] border border-stone-200 text-slate-700 hover:text-[#0B1E38] cursor-pointer shrink-0"
                      aria-label="Back to conversations"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>

                    <div className="relative shrink-0">
                      {activeRecipientFallback.avatar ? (
                        <img
                          src={resolveSafeImageUrl(activeRecipientFallback.avatar)}
                          alt={activeRecipientFallback.name}
                          className="h-11 w-11 rounded-xl object-cover border border-stone-200"
                        />
                      ) : (
                        <div className="h-11 w-11 rounded-xl bg-[#0B1E38] text-[#FFFFFF] onboarding-white-text flex items-center justify-center text-xs font-bold">
                          {activeRecipientFallback.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      {isRecipientOnline && (
                        <span
                          className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 border-2 border-white"
                          title="Online now"
                        />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-[#0B1E38] truncate">
                          {activeRecipientFallback.name}
                        </h3>
                        <span className="text-stone-300" aria-hidden="true">|</span>
                        <span className="text-xs font-semibold text-[#A14B0C] truncate">
                          {activeRecipientFallback.userType}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5 truncate">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            isRecipientOnline ? 'text-emerald-700' : 'text-slate-500'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isRecipientOnline ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}
                          />
                          {isRecipientOnline ? 'Online' : 'Direct Thread'}
                        </span>
                        {activeRecipientFallback.primaryCategory && (
                          <>
                            <span>·</span>
                            <span className="truncate">{activeRecipientFallback.primaryCategory}</span>
                          </>
                        )}
                        {activeRecipientFallback.locality && (
                          <>
                            <span>·</span>
                            <span className="inline-flex items-center gap-0.5 truncate">
                              <MapPin className="h-3 w-3 shrink-0" />
                              {activeRecipientFallback.locality}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {activeRecipient && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsChatOpen(false);
                          navigateToPublicProfile(activeRecipient.id);
                        }}
                        className="hidden sm:inline-flex items-center gap-1.5 ao-btn-stone px-3 py-1.5 text-xs font-semibold text-[#0B556A]"
                      >
                        <span>View Profile</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setIsChatOpen(false)}
                      className="rounded-xl p-2 text-slate-500 hover:bg-[#FAF8F4] hover:text-[#0B1E38] border border-transparent hover:border-stone-200 transition-colors cursor-pointer"
                      aria-label="Close chat window"
                    >
                      <X className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>

                {/* Error Banner */}
                {directChatError && (
                  <div className="mx-4 mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 flex items-center gap-2 shrink-0">
                    <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                    <span>{directChatError}</span>
                  </div>
                )}

                {/* Messages Scroll Container */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 min-h-0">
                  {directChatLoading ? (
                    <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
                      <RefreshCw className="h-5 w-5 animate-spin text-[#0E7490]" />
                      <span>Loading conversation...</span>
                    </div>
                  ) : currentMessages.length === 0 ? (
                    <div className="max-w-md mx-auto my-8 ao-sub-panel bg-white p-6 text-center space-y-3">
                      <div className="mx-auto w-14 h-14">
                        {activeRecipientFallback.avatar ? (
                          <img
                            src={resolveSafeImageUrl(activeRecipientFallback.avatar)}
                            alt={activeRecipientFallback.name}
                            className="h-14 w-14 rounded-2xl object-cover border border-stone-200 shadow-xs"
                          />
                        ) : (
                          <div className="h-14 w-14 rounded-2xl bg-[#0B1E38] text-[#FFFFFF] onboarding-white-text flex items-center justify-center text-sm font-bold">
                            {activeRecipientFallback.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-[#0B1E38]">
                          Start chatting with {activeRecipientFallback.name}
                        </h4>
                        <p className="text-xs font-semibold text-[#A14B0C] mt-0.5">
                          {activeRecipientFallback.userType}
                        </p>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Send your first message below to create a private one-to-one conversation. Only you and {activeRecipientFallback.name} can view this thread.
                      </p>
                    </div>
                  ) : (
                    currentMessages.map((msg) => {
                      const isMine = msg.senderProfileId === myProfileId;
                      const isReadByOther = msg.readByProfileIds.some((id) => id !== myProfileId);

                      return (
                        <div
                          key={msg.id}
                          className={`flex items-end gap-2.5 ${
                            isMine ? 'flex-row-reverse' : 'flex-row'
                          } animate-in fade-in duration-150`}
                        >
                          {!isMine && (
                            activeRecipientFallback.avatar ? (
                              <img
                                src={resolveSafeImageUrl(activeRecipientFallback.avatar)}
                                alt={msg.senderName}
                                className="h-7 w-7 rounded-lg object-cover border border-stone-200 shrink-0 mb-5"
                              />
                            ) : (
                              <div className="h-7 w-7 rounded-lg bg-[#0B556A] text-[#FFFFFF] onboarding-white-text flex items-center justify-center text-xs font-bold shrink-0 mb-5">
                                {msg.senderName.slice(0, 2).toUpperCase()}
                              </div>
                            )
                          )}

                          <div
                            className={`max-w-[82%] sm:max-w-[74%] flex flex-col ${
                              isMine ? 'items-end' : 'items-start'
                            }`}
                          >
                            <div
                              className={`rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words shadow-2xs ${
                                isMine
                                  ? 'bg-[#0B1E38] text-[#FFFFFF] onboarding-white-text rounded-br-sm'
                                  : 'bg-white border border-stone-200/90 text-slate-800 rounded-bl-sm'
                              }`}
                            >
                              {msg.text}
                            </div>
                            <div
                              className={`mt-1 px-1 flex items-center gap-1 text-xs text-slate-400 ${
                                isMine ? 'justify-end' : 'justify-start'
                              }`}
                            >
                              <span>{formatMessageTime(msg.createdAt)}</span>
                              {isMine &&
                                (isReadByOther ? (
                                  <CheckCheck className="h-3.5 w-3.5 text-[#0E7490]" />
                                ) : (
                                  <Check className="h-3.5 w-3.5 text-slate-400" />
                                ))}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Composer */}
                <form
                  onSubmit={handleSend}
                  className="p-3 sm:p-4 border-t border-stone-200/80 bg-white flex items-center gap-2.5 shrink-0"
                >
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    maxLength={2000}
                    placeholder={`Write a message to ${activeRecipientFallback.name}...`}
                    className="flex-1 rounded-xl border border-stone-300 bg-[#FDFCFA] px-4 py-2.5 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:border-[#0E7490] focus:bg-white focus:outline-none transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim() || directChatSending}
                    className="ao-btn-navy onboarding-white-text px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
                  >
                    {directChatSending ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
