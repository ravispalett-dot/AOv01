import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { PushNotification } from '../types';
import { INITIAL_PUSH_NOTIFICATIONS } from '../data/initialNotifications';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Sparkles,
  ExternalLink,
  X,
  Volume2,
  CheckCircle2,
  Radio,
  Flame,
  Globe,
  ChevronDown,
  Check,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../translations/languages';

export const NotificationTickerBar: React.FC = () => {
  const {
    pushNotifications,
    setCurrentView,
    navigateToProfile,
    setSelectedCircleId,
    removePushNotification,
    clearAllPushNotifications,
    currentLanguage,
    setLanguage,
    t,
  } = useApp();

  const [isPaused, setIsPaused] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeCycleIndex, setActiveCycleIndex] = useState(0);
  const [tickerSpeed, setTickerSpeed] = useState<'normal' | 'slow'>('normal');
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  // Active language option
  const activeLang = useMemo(() => {
    return (
      SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage) ||
      SUPPORTED_LANGUAGES[0]
    );
  }, [currentLanguage]);

  // Click outside listener for language menu dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        langMenuRef.current &&
        !langMenuRef.current.contains(event.target as Node)
      ) {
        setIsLanguageMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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

  // Sort and prioritize recent notifications (guaranteed fallback to ensure ticker is present on ALL pages):
  const prioritizedNotifications = useMemo(() => {
    const list =
      pushNotifications && pushNotifications.length > 0
        ? pushNotifications
        : INITIAL_PUSH_NOTIFICATIONS;
    return [...list].sort((a, b) => {
      if (a.isPriority && !b.isPriority) return -1;
      if (!a.isPriority && b.isPriority) return 1;
      return 0;
    });
  }, [pushNotifications]);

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

  const handleNotificationClick = (notif: PushNotification) => {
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

          {/* 2. Red "Breaking News" Badge (Reference: Red block with white text) */}
          <div className="flex items-center px-3 sm:px-4 py-1 bg-[#ef4444] text-white font-bold uppercase tracking-wider text-[11px] sm:text-xs shrink-0 shadow-2xs gap-1.5 transition-colors">
            <span className="h-2 w-2 rounded-full bg-white animate-pulse shrink-0" />
            <span className="font-extrabold whitespace-nowrap">Breaking News</span>
          </div>

          {/* 3. Running Notification Text Ticker (Continuous smooth marquee) */}
          <div
            className="flex-1 overflow-hidden relative flex items-center bg-white cursor-pointer group"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onClick={() => handleNotificationClick(prioritizedNotifications[activeCycleIndex])}
            title="Running Live Push Notifications - Hover to pause, click to view details"
          >
            {/* Smooth Running Marquee Track (repeated for seamless infinite scroll at reduced gentle speed) */}
            <div
              className={`animate-ticker flex items-center gap-8 pl-4 py-1 whitespace-nowrap ${
                isPaused ? '[animation-play-state:paused]' : ''
              }`}
              style={{
                animationDuration: tickerSpeed === 'slow' ? '240s' : '160s',
                animationPlayState: isPaused ? 'paused' : 'running',
              }}
            >
              {/* First pass */}
              {prioritizedNotifications.map((notif, idx) => (
                <div
                  key={`${notif.id}-pass1`}
                  className="inline-flex items-center gap-2 group/item hover:text-cyan-700 transition-colors"
                >
                  <span className="text-sm shrink-0">{getNotificationIcon(notif.type)}</span>
                  {notif.category && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.2 rounded shrink-0">
                      {notif.category}
                    </span>
                  )}
                  <span className="font-medium text-slate-800 text-[12px] sm:text-[13px] hover:underline decoration-cyan-500 underline-offset-2">
                    {notif.message}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0 ml-0.5">
                    ({notif.timestamp})
                  </span>
                  <span className="text-slate-300 font-bold mx-2">|</span>
                </div>
              ))}

              {/* Second pass for infinite continuous ticker illusion */}
              {prioritizedNotifications.map((notif, idx) => (
                <div
                  key={`${notif.id}-pass2`}
                  className="inline-flex items-center gap-2 group/item hover:text-cyan-700 transition-colors"
                >
                  <span className="text-sm shrink-0">{getNotificationIcon(notif.type)}</span>
                  {notif.category && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.2 rounded shrink-0">
                      {notif.category}
                    </span>
                  )}
                  <span className="font-medium text-slate-800 text-[12px] sm:text-[13px] hover:underline decoration-cyan-500 underline-offset-2">
                    {notif.message}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0 ml-0.5">
                    ({notif.timestamp})
                  </span>
                  <span className="text-slate-300 font-bold mx-2">|</span>
                </div>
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

            {/* Speed Toggle: Reduced Pace (160s) or Extra Slow (240s) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setTickerSpeed(tickerSpeed === 'normal' ? 'slow' : 'normal');
              }}
              className="px-2 py-0.5 text-[10px] font-mono font-bold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded transition-colors hidden sm:inline-flex items-center gap-1 shadow-2xs"
              title={
                tickerSpeed === 'normal'
                  ? 'Current: Gentle pace (160s). Click for extra slow (240s)'
                  : 'Current: Extra slow pace (240s). Click for gentle pace (160s)'
              }
            >
              <span>Speed:</span>
              <span className="text-cyan-700 font-extrabold">{tickerSpeed === 'normal' ? 'Gentle' : '0.5x'}</span>
            </button>

            {/* Language Selection Button (Moved to Header Notification Marquee next to Marquee speed controllers) */}
            <div className="relative" ref={langMenuRef}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsLanguageMenuOpen(!isLanguageMenuOpen);
                }}
                className="flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:text-cyan-800 bg-white hover:bg-cyan-50/80 border border-slate-200 rounded transition-colors shadow-2xs cursor-pointer"
                title={`Language / ಭಾಷೆ: ${activeLang.nativeName} (${activeLang.name})`}
                aria-label="Change Language"
                aria-expanded={isLanguageMenuOpen}
              >
                <Globe className="h-3 w-3 text-cyan-600 shrink-0" />
                <span className="text-xs leading-none">{activeLang.flag}</span>
                <span className="hidden sm:inline text-[11px] font-medium">{activeLang.nativeName}</span>
                <span className="sm:hidden font-mono text-[10px] uppercase font-bold text-cyan-700">
                  {activeLang.code}
                </span>
                <ChevronDown
                  className={`h-2.5 w-2.5 text-slate-400 transition-transform duration-200 ${
                    isLanguageMenuOpen ? 'rotate-180 text-cyan-600' : ''
                  }`}
                />
              </button>

              {/* Language Dropdown Menu */}
              {isLanguageMenuOpen && (
                <div
                  className="absolute right-0 top-full mt-1.5 w-72 sm:w-80 rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xl shadow-slate-300/60 p-2 z-50 animate-in fade-in zoom-in-95 duration-150"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Header */}
                  <div className="px-3 py-2 border-b border-slate-100 mb-1 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-cyan-600" />
                      <div>
                        <h4 className="text-xs font-bold leading-tight text-slate-900">
                          {t('lang_selector_title')}
                        </h4>
                        <p className="text-[10px] text-slate-500">
                          Regional Indian & Global Communities
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-50 text-cyan-700 font-bold border border-cyan-200">
                      {SUPPORTED_LANGUAGES.length}
                    </span>
                  </div>

                  {/* Languages List */}
                  <div className="space-y-1 max-h-72 overflow-y-auto pr-0.5 scrollbar-thin">
                    {SUPPORTED_LANGUAGES.map((lang) => {
                      const isSelected = lang.code === currentLanguage;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => {
                            setLanguage(lang.code);
                            setIsLanguageMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-cyan-50 border border-cyan-200 text-cyan-950 font-semibold'
                              : 'hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-base shrink-0 leading-none">{lang.flag}</span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold">{lang.nativeName}</span>
                                <span
                                  className={`text-[10px] ${
                                    isSelected ? 'opacity-90' : 'text-slate-400'
                                  }`}
                                >
                                  ({lang.name})
                                </span>
                              </div>
                              <span
                                className={`text-[10px] block mt-0.5 ${
                                  isSelected ? 'text-cyan-700 font-semibold' : 'text-slate-500'
                                }`}
                              >
                                {lang.region}
                              </span>
                            </div>
                          </div>

                          {isSelected && (
                            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500 text-neutral-950 shrink-0">
                              <Check className="h-3 w-3 stroke-[3]" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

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

            {/* All Push Notifications Tray Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsDrawerOpen(!isDrawerOpen);
              }}
              className="ml-0.5 px-2 py-1 flex items-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-cyan-800 bg-white hover:bg-cyan-50 border border-slate-200 rounded-lg shadow-2xs transition-all"
              title="View all prioritized push notifications"
            >
              <Bell className="h-3 w-3 text-rose-500 shrink-0" />
              <span className="hidden sm:inline">Pushes</span>
              <span className="font-mono text-[10px] bg-rose-100 text-rose-800 font-bold px-1.5 py-0.2 rounded-full">
                {prioritizedNotifications.length}
              </span>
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
                <div className="h-7 w-7 rounded-lg bg-rose-500 text-white flex items-center justify-center shadow-xs">
                  <Bell className="h-4 w-4" />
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
                  <span className="text-xl shrink-0 mt-0.5">{getNotificationIcon(notif.type)}</span>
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
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="text-[11px]">
                Running continuous news ticker above main header
              </span>
              <button
                type="button"
                onClick={clearAllPushNotifications}
                className="text-[11px] font-semibold text-rose-600 hover:underline"
              >
                Clear all
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
