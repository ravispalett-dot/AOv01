import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { PushNotification } from '../types';
import { INITIAL_PUSH_NOTIFICATIONS } from '../data/initialNotifications';
import {
  Bell,
  BellRing,
  Megaphone,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Newspaper,
  X,
} from 'lucide-react';

interface MarqueeItem extends PushNotification {
  isNewsRoom?: boolean;
}

const formatShortDate = (iso: string): string => {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

export const NotificationTickerBar: React.FC = () => {
  const {
    pushNotifications,
    newsArticles,
    currentView,
    unreadAlertsCount,
    setCurrentView,
    openNewsRoom,
    navigateToProfile,
    setSelectedCircleId,
    removePushNotification,
    clearAllPushNotifications,
  } = useApp();

  const [isPaused, setIsPaused] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeCycleIndex, setActiveCycleIndex] = useState(0);
  const [tickerSpeed, setTickerSpeed] = useState<'0.5x' | '1x' | '1.5x' | '2x'>('2x');

  // Formatted date strictly matching the reference format: "Sunday, 27 September 2026"
  const formattedDate = useMemo(() => {
    try {
      const now = new Date();
      return new Intl.DateTimeFormat('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(now);
    } catch (e) {
      return 'Sunday, 11 October 2026';
    }
  }, []);

  // Combine AO News Room published headlines (prioritized at front) with platform notifications
  const prioritizedNotifications = useMemo<MarqueeItem[]>(() => {
    const newsItems: MarqueeItem[] = [...(newsArticles || [])]
      .filter((article) => article.showInMarquee !== false)
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
      .map((article) => ({
        id: `newsroom-${article.id}`,
        title: `AO News Room · ${article.category}`,
        message: article.headline,
        type: article.isBreaking ? 'breaking' : 'system',
        category: article.category,
        timestamp: formatShortDate(article.publishedAt),
        isPriority: Boolean(article.isBreaking),
        linkView: 'newsroom',
        targetId: article.id,
        isNewsRoom: true,
      }));

    const list =
      pushNotifications && pushNotifications.length > 0
        ? pushNotifications
        : INITIAL_PUSH_NOTIFICATIONS;
    const sortedPushes: MarqueeItem[] = [...list].sort((a, b) => {
      if (a.isPriority && !b.isPriority) return -1;
      if (!a.isPriority && b.isPriority) return 1;
      return 0;
    });

    return [...newsItems, ...sortedPushes];
  }, [newsArticles, pushNotifications]);

  // Cycle through notifications index for quick previous/next buttons
  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveCycleIndex((prev) =>
      prev === 0 ? Math.max(0, prioritizedNotifications.length - 1) : prev - 1
    );
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveCycleIndex((prev) =>
      prev >= prioritizedNotifications.length - 1 ? 0 : prev + 1
    );
  };

  const handleNotificationClick = (notif?: MarqueeItem) => {
    if (!notif) {
      openNewsRoom();
      setIsDrawerOpen(false);
      return;
    }
    if (notif.isNewsRoom || notif.linkView === 'newsroom') {
      // Open AO News Rooms listing page showing all news in listing order
      openNewsRoom();
      setIsDrawerOpen(false);
      return;
    }
    if (notif.linkView) {
      if (notif.linkView === 'profile' && notif.targetId) {
        navigateToProfile(notif.targetId);
      } else if (notif.linkView === 'circles') {
        setCurrentView('circles');
        if (notif.targetId) setSelectedCircleId(notif.targetId);
      } else {
        setCurrentView(notif.linkView);
      }
    }
    setIsDrawerOpen(false);
  };

  // Get icon for notification type
  const getNotificationIcon = (type: PushNotification['type']) => {
    switch (type) {
      case 'breaking':
        return '🔥';
      case 'creation':
        return '🎨';
      case 'circle':
        return '🌐';
      case 'post':
        return '💬';
      case 'verification':
        return '🛡️';
      case 'event':
        return '📅';
      default:
        return '✨';
    }
  };

  return (
    <>
      {/* ========================================================================= */}
      {/* HEADER ABOVE NOTIFICATION TEXT RUNNING MENU (Continuous on All Pages)     */}
      {/* Reference structure: [ Date | Breaking News Badge | Running Ticker Text ]  */}
      {/* ========================================================================= */}
      <div className="w-full bg-white border-b border-slate-200 text-slate-800 text-xs select-none relative z-50">
        <div className="flex h-9 sm:h-10 w-full items-stretch justify-between overflow-hidden">
          {/* 1. Left Section: Live Date (Reference: Sunday, 27 September 2026) */}
          <div className="hidden md:flex items-center px-4 lg:px-6 bg-slate-50 border-r border-slate-200/90 text-slate-600 font-medium whitespace-nowrap shrink-0 text-[11px] lg:text-xs">
            <span className="tabular-nums tracking-tight">{formattedDate}</span>
          </div>

          {/* 2. Red "Breaking News" Badge (Clickable -> Opens AO News Rooms) */}
          <button
            type="button"
            onClick={() => openNewsRoom()}
            className="flex items-center px-2.5 sm:px-4 py-1 bg-[#ef4444] hover:bg-[#dc2626] text-[#ffffff] font-bold uppercase tracking-wider text-[10px] sm:text-xs shrink-0 shadow-2xs gap-1 sm:gap-1.5 transition-colors cursor-pointer"
            title="Open AO News Rooms — All Official News & Announcements"
          >
            <span className="h-2 w-2 rounded-full bg-[#ffffff] animate-pulse shrink-0" />
            <span className="font-extrabold whitespace-nowrap text-[#ffffff]">
              <span className="hidden sm:inline">Breaking News</span>
              <span className="sm:hidden">News</span>
            </span>
          </button>

          {/* 3. Running Notification Text Ticker (Continuous smooth marquee) */}
          <div
            className="flex-1 overflow-hidden relative flex items-center bg-white cursor-pointer group"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onClick={() => openNewsRoom()}
            title="AO Breaking News & Live Dispatches — Hover to pause, click any headline to open AO News Rooms"
          >
            {/* Smooth Running Marquee Track (repeated for seamless infinite scroll) */}
            <div
              className={`animate-ticker flex items-center gap-8 pl-4 py-1 whitespace-nowrap ${
                isPaused ? '[animation-play-state:paused]' : ''
              }`}
              style={{
                animationDuration: `${(
                  Math.max(24, prioritizedNotifications.length * 10) /
                  (tickerSpeed === '0.5x' ? 0.5 : tickerSpeed === '1x' ? 1 : tickerSpeed === '1.5x' ? 1.5 : 2)
                ).toFixed(1)}s`,
                animationPlayState: isPaused ? 'paused' : 'running',
              }}
            >
              {/* First pass */}
              {prioritizedNotifications.map((notif) => (
                <button
                  type="button"
                  key={`${notif.id}-pass1`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNotificationClick(notif);
                  }}
                  className="inline-flex items-center gap-2 group/item hover:text-cyan-700 transition-colors cursor-pointer"
                >
                  <span className="text-sm shrink-0">
                    {notif.isNewsRoom ? '📰' : getNotificationIcon(notif.type)}
                  </span>
                  {notif.category && (
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded shrink-0 ${
                        notif.isNewsRoom
                          ? 'text-[#0A2566] bg-[#EFF6FF] border border-[#BFDBFE]'
                          : 'text-rose-700 bg-rose-50 border border-rose-200'
                      }`}
                    >
                      {notif.category}
                    </span>
                  )}
                  <span className="font-medium text-slate-800 text-[12px] sm:text-[13px] group-hover/item:underline decoration-cyan-500 underline-offset-2">
                    {notif.message}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0 ml-0.5">
                    ({notif.timestamp})
                  </span>
                  <span className="text-slate-300 font-bold mx-2">|</span>
                </button>
              ))}

              {/* Second pass for infinite continuous ticker illusion */}
              {prioritizedNotifications.map((notif) => (
                <button
                  type="button"
                  key={`${notif.id}-pass2`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNotificationClick(notif);
                  }}
                  className="inline-flex items-center gap-2 group/item hover:text-cyan-700 transition-colors cursor-pointer"
                >
                  <span className="text-sm shrink-0">
                    {notif.isNewsRoom ? '📰' : getNotificationIcon(notif.type)}
                  </span>
                  {notif.category && (
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded shrink-0 ${
                        notif.isNewsRoom
                          ? 'text-[#0A2566] bg-[#EFF6FF] border border-[#BFDBFE]'
                          : 'text-rose-700 bg-rose-50 border border-rose-200'
                      }`}
                    >
                      {notif.category}
                    </span>
                  )}
                  <span className="font-medium text-slate-800 text-[12px] sm:text-[13px] group-hover/item:underline decoration-cyan-500 underline-offset-2">
                    {notif.message}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0 ml-0.5">
                    ({notif.timestamp})
                  </span>
                  <span className="text-slate-300 font-bold mx-2">|</span>
                </button>
              ))}
            </div>

            {/* Subtle Gradient Fade Edges for Professional Broadcast Newsroom look */}
            <div className="absolute left-0 top-0 bottom-0 w-4 bg-gradient-to-r from-white to-transparent pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent pointer-events-none" />
          </div>

          {/* 4. Right Controls: Pause/Play, Next/Prev, All Notifications Drawer Button */}
          <div className="flex items-center px-2 sm:px-3 gap-1 bg-slate-50 border-l border-slate-200 shrink-0">
            {/* Pause / Play Toggle */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsPaused(!isPaused);
              }}
              className="p-1 sm:p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/80 rounded-md transition-colors"
              title={isPaused ? 'Resume running ticker' : 'Pause ticker'}
              aria-label={isPaused ? 'Resume ticker' : 'Pause ticker'}
            >
              {isPaused ? <Play className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> : <Pause className="h-3 w-3 sm:h-3.5 sm:w-3.5" />}
            </button>

            {/* Speed Toggle: Cycles 0.5x -> 1x -> 1.5x -> 2x (Default 2x) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const order: Array<'0.5x' | '1x' | '1.5x' | '2x'> = ['0.5x', '1x', '1.5x', '2x'];
                const next = order[(order.indexOf(tickerSpeed) + 1) % order.length];
                setTickerSpeed(next);
              }}
              className="px-2 py-0.5 text-[10px] font-mono font-bold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded transition-colors hidden sm:inline-flex items-center gap-1 shadow-2xs cursor-pointer"
              title={`Current scroll speed: ${tickerSpeed.toUpperCase()}. Click to cycle 0.5x – 2x`}
            >
              <span>Speed:</span>
              <span className="text-cyan-700 font-extrabold uppercase">{tickerSpeed}</span>
            </button>

            {/* Previous Notification Button */}
            <button
              type="button"
              onClick={handlePrev}
              className="p-1 sm:p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/80 rounded-md transition-colors hidden sm:inline-flex"
              title="Previous notification"
              aria-label="Previous notification"
            >
              <ChevronLeft className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </button>

            {/* Next Notification Button */}
            <button
              type="button"
              onClick={handleNext}
              className="p-1 sm:p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/80 rounded-md transition-colors hidden sm:inline-flex"
              title="Next notification"
              aria-label="Next notification"
            >
              <ChevronRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </button>

            {/* All Push Notifications Tray Button (Megaphone Icon) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsDrawerOpen(!isDrawerOpen);
              }}
              className="ml-0.5 px-2 py-1 flex items-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-cyan-800 bg-white hover:bg-cyan-50 border border-slate-200 rounded-lg shadow-2xs transition-all cursor-pointer"
              title="View all prioritized push notifications"
            >
              <Megaphone className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
              <span className="hidden sm:inline">Pushes</span>
              <span className="font-mono text-[10px] bg-cyan-100 text-cyan-800 font-bold px-1.5 py-0.2 rounded-full tabular-nums">
                {prioritizedNotifications.length}
              </span>
            </button>

            {/* Account Alerts Button (Bell Icon with Unread Unit Counter — Placed Next to Pushes) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentView('alerts');
              }}
              className={`ml-0.5 px-2 py-1 flex items-center gap-1 text-[11px] font-semibold border rounded-lg shadow-2xs transition-all cursor-pointer ${
                currentView === 'alerts'
                  ? 'border-rose-300 bg-rose-50 text-rose-700 font-bold'
                  : unreadAlertsCount > 0
                  ? 'border-rose-200 bg-rose-50/80 hover:bg-rose-100 text-rose-700'
                  : 'border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-200 text-slate-700 hover:text-amber-800'
              }`}
              title={
                unreadAlertsCount > 0
                  ? `Account Alerts (${unreadAlertsCount} unread)`
                  : 'Account Alerts'
              }
              aria-label={
                unreadAlertsCount > 0
                  ? `Open Account Alerts, ${unreadAlertsCount} unread`
                  : 'Open Account Alerts'
              }
            >
              {unreadAlertsCount > 0 ? (
                <BellRing className="h-3.5 w-3.5 text-rose-600 shrink-0" />
              ) : (
                <Bell className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              )}
              <span className="hidden sm:inline">Alerts</span>
              {unreadAlertsCount > 0 && (
                <span className="font-mono text-[10px] bg-rose-600 text-[#FAF9F6] font-extrabold px-1.5 py-0.2 rounded-full tabular-nums">
                  {unreadAlertsCount > 99 ? '99+' : unreadAlertsCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* FULL PUSH NOTIFICATIONS DRAWER / POPUP MODAL                               */}
      {/* ========================================================================= */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-end p-4 sm:p-6 bg-slate-900/30 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden mt-10 animate-in slide-in-from-top-4 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-slate-50/80">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-cyan-600 text-[#FAF9F6] flex items-center justify-center shadow-xs">
                  <Megaphone className="h-4 w-4 text-[#FAF9F6]" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-slate-900">
                    Live Push Notifications
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Prioritizing most recent breaking announcements & activity
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
                title="Close notification tray"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Notification List */}
            <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100 p-2 scrollbar-thin">
              {prioritizedNotifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className="p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer group flex items-start gap-3 relative"
                >
                  <span className="text-xl shrink-0 mt-0.5">
                    {notif.isNewsRoom ? '📰' : getNotificationIcon(notif.type)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-slate-900 group-hover:text-cyan-700 transition-colors">
                          {notif.title}
                        </span>
                        {notif.isPriority && (
                          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 border border-rose-200">
                            Breaking
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono shrink-0">
                        {notif.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {notif.message}
                    </p>
                    {notif.category && (
                      <span className="inline-block mt-1.5 text-[10px] font-medium text-cyan-800 bg-cyan-50 border border-cyan-100 px-2 py-0.5 rounded-md">
                        {notif.category}
                      </span>
                    )}
                  </div>
                  {!notif.isNewsRoom && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removePushNotification(notif.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 rounded transition-opacity"
                      title="Dismiss"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <button
                type="button"
                onClick={() => {
                  openNewsRoom();
                  setIsDrawerOpen(false);
                }}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0A2566] hover:underline cursor-pointer"
              >
                <Newspaper className="h-3.5 w-3.5 text-rose-600" />
                <span>Open AO News Rooms</span>
              </button>
              <button
                type="button"
                onClick={clearAllPushNotifications}
                className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
              >
                Clear pushes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
