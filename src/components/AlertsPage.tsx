import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserAlert, UserAlertCategory, UserAlertPriority } from '../types';
import { getUserPersona } from '../utils/userPersona';
import {
  Bell,
  BellOff,
  Check,
  CheckCheck,
  Trash2,
  RotateCcw,
  Search,
  ArrowUpDown,
  ShieldAlert,
  ShieldCheck,
  Crown,
  Lock,
  Megaphone,
  UserCheck,
  MailOpen,
  Clock,
  LogIn,
  AlertTriangle,
} from 'lucide-react';
import { StandaloneHeroHeader } from './StandaloneHeroHeader';

type AlertFilterTab = 'all' | 'unread' | 'read' | 'deleted';
type AlertSortMode = 'newest' | 'oldest' | 'priority' | 'unread-first' | 'category';

const CATEGORY_META: Record<
  UserAlertCategory,
  { label: string; colorClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  account: {
    label: 'Account Info',
    colorClass: 'bg-sky-50 text-sky-700 border-sky-200',
    icon: UserCheck,
  },
  verification: {
    label: 'Verification',
    colorClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: ShieldCheck,
  },
  prime: {
    label: 'Prime Membership',
    colorClass: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: Crown,
  },
  security: {
    label: 'Security',
    colorClass: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: Lock,
  },
  action_required: {
    label: 'Action Required',
    colorClass: 'bg-orange-50 text-orange-800 border-orange-200',
    icon: AlertTriangle,
  },
  announcement: {
    label: 'Admin Notice',
    colorClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    icon: Megaphone,
  },
};

const PRIORITY_WEIGHT: Record<UserAlertPriority, number> = {
  urgent: 3,
  high: 2,
  normal: 1,
};

const PRIORITY_BADGE: Record<UserAlertPriority, { label: string; className: string }> = {
  urgent: {
    label: 'Urgent',
    className: 'bg-rose-600 text-white border-rose-700',
  },
  high: {
    label: 'High Priority',
    className: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  normal: {
    label: 'Standard',
    className: 'bg-slate-100 text-slate-600 border-slate-200',
  },
};

const formatAlertTimestamp = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })} · ${date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
};

export const AlertsPage: React.FC = () => {
  const {
    currentUser,
    activeProfile,
    activeUserAlerts,
    unreadAlertsCount,
    markAlertAsRead,
    markAlertAsUnread,
    markAllAlertsAsRead,
    deleteUserAlert,
    restoreUserAlert,
    permanentlyDeleteUserAlert,
    setActiveModal,
    setCurrentView,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AlertFilterTab>('all');
  const [sortBy, setSortBy] = useState<AlertSortMode>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | UserAlertCategory>('all');

  const activePersona = getUserPersona(activeProfile?.userType || (currentUser ? 'Art Explorer' : null));

  const counts = useMemo(() => {
    const allActive = activeUserAlerts.filter((a) => !a.isDeleted);
    const unread = allActive.filter((a) => !a.isRead);
    const read = allActive.filter((a) => a.isRead);
    const deleted = activeUserAlerts.filter((a) => a.isDeleted);
    return {
      all: allActive.length,
      unread: unread.length,
      read: read.length,
      deleted: deleted.length,
    };
  }, [activeUserAlerts]);

  const filteredAndSortedAlerts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = activeUserAlerts.filter((alert) => {
      if (activeTab === 'deleted') {
        if (!alert.isDeleted) return false;
      } else {
        if (alert.isDeleted) return false;
        if (activeTab === 'unread' && alert.isRead) return false;
        if (activeTab === 'read' && !alert.isRead) return false;
      }

      if (selectedCategory !== 'all' && alert.category !== selectedCategory) {
        return false;
      }

      if (q) {
        const matchesTitle = alert.title.toLowerCase().includes(q);
        const matchesMsg = alert.message.toLowerCase().includes(q);
        const matchesCat = (CATEGORY_META[alert.category]?.label || alert.category).toLowerCase().includes(q);
        if (!matchesTitle && !matchesMsg && !matchesCat) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();

      if (sortBy === 'oldest') {
        return timeA - timeB;
      }
      if (sortBy === 'priority') {
        const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        return diff !== 0 ? diff : timeB - timeA;
      }
      if (sortBy === 'unread-first') {
        if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
        return timeB - timeA;
      }
      if (sortBy === 'category') {
        const cmp = (CATEGORY_META[a.category]?.label || a.category).localeCompare(
          CATEGORY_META[b.category]?.label || b.category
        );
        return cmp !== 0 ? cmp : timeB - timeA;
      }
      // default: newest first
      return timeB - timeA;
    });
  }, [activeUserAlerts, activeTab, selectedCategory, searchQuery, sortBy]);

  if (!currentUser) {
    return (
      <div className="min-h-screen w-full bg-[#F8F6F1]">
        <section className="border-b border-stone-200/90 bg-white">
          <div className="ao-card-ribbon" />
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-5 sm:pt-6 pb-8 sm:pb-10">
            <StandaloneHeroHeader theme="light" />
            <div className="max-w-2xl space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A14B0C]">
                Personal Notifications &amp; Advisories
              </p>
              <h1
                className="fredericka-the-great-regular font-fredericka text-3xl sm:text-4xl text-[#0B556A] tracking-wide"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Account Alerts
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Private account updates, verification milestones, and official notices published by Artistocean Admin.
              </p>
            </div>
          </div>
        </section>

        <div className="min-h-[55vh] flex items-center justify-center px-4 py-12">
          <div className="max-w-md w-full ao-main-card text-center">
            <div className="ao-card-ribbon" />
            <div className="p-8 space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF8F4] border border-stone-200 text-[#0B556A]">
              <Bell className="h-7 w-7" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display text-xl font-bold text-[#0B1E38]">
                Sign in to View Your Account Alerts
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Account alerts published by Artistocean Admin are private to each member account. Sign in to check your unread, read, and archived notifications.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setActiveModal('login')}
                className="ao-btn-navy onboarding-white-text inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('landing')}
                className="ao-btn-stone inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>Return Home</span>
              </button>
            </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F8F6F1]">
      {/* Standalone Hero Banner matching Standard Main Card Aesthetic */}
      <section className="border-b border-stone-200/90 bg-white">
        <div className="ao-card-ribbon" />
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-5 sm:pt-6 pb-8 sm:pb-10">
          <StandaloneHeroHeader theme="light" />
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A14B0C] mb-1">
                Personal Notifications &amp; Advisories
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1
                  className="fredericka-the-great-regular font-fredericka text-3xl sm:text-4xl text-[#0B556A] tracking-wide"
                  style={{ fontFamily: '"Fredericka the Great", serif' }}
                >
                  Account Alerts
                </h1>
                <span className="text-stone-300 font-light">|</span>
                <span className="text-xs sm:text-sm font-semibold text-[#0B1E38]">
                  {activeProfile?.artistName || currentUser.name}
                </span>
                {unreadAlertsCount > 0 && (
                  <>
                    <span className="text-stone-300 font-light">|</span>
                    <span className="text-xs font-mono tabular-nums font-bold text-rose-700">
                      {unreadAlertsCount > 99 ? '99+' : unreadAlertsCount} Unread
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Personal account updates, verification notices, and official advisories published for your account by Artistocean Admin.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {unreadAlertsCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAlertsAsRead}
                  className="ao-btn-stone inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer"
                >
                  <CheckCheck className="h-4 w-4 text-emerald-700" />
                  <span>Mark All as Read ({unreadAlertsCount})</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Summary KPI Strip */}
        <div className="ao-main-card-compact">
          <div className="ao-card-ribbon" />
          <div className="p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text shadow-xs'
                  : 'border-stone-200/90 bg-[#FAF8F4] hover:bg-stone-100 text-slate-800'
              }`}
            >
              <span className={`text-[11px] font-semibold block ${activeTab === 'all' ? 'text-slate-300' : 'text-slate-500'}`}>
                All Active Alerts
              </span>
              <span className="font-mono text-xl font-extrabold tabular-nums mt-0.5 block">
                {counts.all}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('unread')}
              className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                activeTab === 'unread'
                  ? 'border-rose-600 bg-rose-600 text-white shadow-xs'
                  : 'border-rose-200/80 bg-rose-50/60 hover:bg-rose-50 text-rose-900'
              }`}
            >
              <span className={`text-[11px] font-semibold block ${activeTab === 'unread' ? 'text-rose-100' : 'text-rose-700'}`}>
                Unread
              </span>
              <span className="font-mono text-xl font-extrabold tabular-nums mt-0.5 block">
                {counts.unread}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('read')}
              className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                activeTab === 'read'
                  ? 'border-emerald-700 bg-emerald-700 text-white shadow-xs'
                  : 'border-emerald-200/80 bg-emerald-50/60 hover:bg-emerald-50 text-emerald-900'
              }`}
            >
              <span className={`text-[11px] font-semibold block ${activeTab === 'read' ? 'text-emerald-100' : 'text-emerald-700'}`}>
                Read
              </span>
              <span className="font-mono text-xl font-extrabold tabular-nums mt-0.5 block">
                {counts.read}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('deleted')}
              className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                activeTab === 'deleted'
                  ? 'border-slate-700 bg-slate-700 text-white shadow-xs'
                  : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <span className={`text-[11px] font-semibold block ${activeTab === 'deleted' ? 'text-slate-200' : 'text-slate-500'}`}>
                Deleted
              </span>
              <span className="font-mono text-xl font-extrabold tabular-nums mt-0.5 block">
                {counts.deleted}
              </span>
            </button>
          </div>
        </div>

        {/* Filter Tabs, Search & Sorter Toolbar */}
        <div className="ao-main-card-compact p-4 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Folder Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Alerts', count: counts.all },
                  { id: 'unread', label: 'Unread', count: counts.unread },
                  { id: 'read', label: 'Read', count: counts.read },
                  { id: 'deleted', label: 'Deleted', count: counts.deleted },
                ] as { id: AlertFilterTab; label: string; count: number }[]
              ).map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                    }`}
                    style={isSelected ? { backgroundColor: activePersona.mainColor } : undefined}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.2 rounded-full ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Sorter + Category + Search */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:flex-initial sm:w-52">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search alerts..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-slate-400"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as 'all' | UserAlertCategory)}
                aria-label="Filter by alert category"
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:bg-white focus:border-slate-400 cursor-pointer"
              >
                <option value="all">All Categories</option>
                {(Object.keys(CATEGORY_META) as UserAlertCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_META[cat].label}
                  </option>
                ))}
              </select>

              <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                <ArrowUpDown className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as AlertSortMode)}
                  aria-label="Sort alerts"
                  className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
                >
                  <option value="newest">Sort: Newest First</option>
                  <option value="oldest">Sort: Oldest First</option>
                  <option value="priority">Sort: Priority (Urgent First)</option>
                  <option value="unread-first">Sort: Unread First</option>
                  <option value="category">Sort: Category (A–Z)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Alerts List */}
        {filteredAndSortedAlerts.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/90 bg-white p-12 text-center shadow-xs space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <BellOff className="h-7 w-7" />
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {activeTab === 'unread'
                ? 'No Unread Alerts'
                : activeTab === 'read'
                ? 'No Read Alerts Yet'
                : activeTab === 'deleted'
                ? 'Deleted Folder is Empty'
                : 'No Account Alerts Yet'}
            </h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              {activeTab === 'unread'
                ? 'You are all caught up! Any new account alerts pushed by Admin will trigger a badge on the Alerts bell icon and appear here.'
                : activeTab === 'deleted'
                ? 'Alerts you delete from your inbox appear here so you can review, restore, or permanently remove them.'
                : 'Whenever Artistocean Admin publishes account-related alerts specifically for your profile, they will appear in this inbox.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredAndSortedAlerts.map((alert: UserAlert) => {
              const catMeta = CATEGORY_META[alert.category] || CATEGORY_META.account;
              const CatIcon = catMeta.icon;
              const prioMeta = PRIORITY_BADGE[alert.priority] || PRIORITY_BADGE.normal;
              const isUnreadActive = !alert.isRead && !alert.isDeleted;

              return (
                <div
                  key={alert.id}
                  className={`rounded-2xl border p-4 sm:p-5 transition-all shadow-2xs ${
                    alert.isDeleted
                      ? 'border-slate-200 bg-slate-50/90 opacity-90'
                      : isUnreadActive
                      ? 'border-rose-200/90 bg-white ring-1 ring-rose-100 shadow-xs'
                      : 'border-slate-200/80 bg-white/95'
                  }`}
                  style={
                    isUnreadActive
                      ? { borderLeftWidth: '4px', borderLeftColor: activePersona.mainColor }
                      : undefined
                  }
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${catMeta.colorClass}`}
                      >
                        <CatIcon className="h-5 w-5" />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          {isUnreadActive && (
                            <span
                              className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
                              Unread
                            </span>
                          )}
                          {alert.isRead && !alert.isDeleted && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <Check className="h-2.5 w-2.5" />
                              Read
                            </span>
                          )}
                          {alert.isDeleted && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                              <Trash2 className="h-2.5 w-2.5" />
                              Deleted
                            </span>
                          )}

                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${catMeta.colorClass}`}
                          >
                            {catMeta.label}
                          </span>

                          {alert.priority !== 'normal' && (
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${prioMeta.className}`}
                            >
                              {prioMeta.label}
                            </span>
                          )}
                        </div>

                        <h3
                          className={`text-sm sm:text-base leading-snug ${
                            isUnreadActive ? 'font-extrabold text-slate-950' : 'font-bold text-slate-800'
                          }`}
                        >
                          {alert.title}
                        </h3>

                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                          {alert.message}
                        </p>

                        <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400 font-medium">
                          <span className="inline-flex items-center gap-1">
                            <ShieldAlert className="h-3 w-3 text-amber-500" />
                            <span>Published by {alert.publishedBy}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-[10px]">
                            <Clock className="h-3 w-3" />
                            <span>{formatAlertTimestamp(alert.createdAt)}</span>
                          </span>
                          {alert.readAt && !alert.isDeleted && (
                            <span className="font-mono text-[10px] text-emerald-600">
                              Read {formatAlertTimestamp(alert.readAt)}
                            </span>
                          )}
                          {alert.deletedAt && alert.isDeleted && (
                            <span className="font-mono text-[10px] text-slate-500">
                              Deleted {formatAlertTimestamp(alert.deletedAt)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap sm:flex-col items-center sm:items-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      {!alert.isDeleted ? (
                        <>
                          {!alert.isRead ? (
                            <button
                              type="button"
                              onClick={() => markAlertAsRead(alert.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-bold shadow-2xs transition-colors cursor-pointer"
                              title="Mark this alert as read"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Mark as Read</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => markAlertAsUnread(alert.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                              title="Mark this alert as unread"
                            >
                              <MailOpen className="h-3.5 w-3.5 text-slate-500" />
                              <span>Mark Unread</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => deleteUserAlert(alert.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                            title="Move alert to Deleted"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => restoreUserAlert(alert.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-700 px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer"
                            title="Restore alert to inbox"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Restore</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => permanentlyDeleteUserAlert(alert.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer"
                            title="Permanently delete alert"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete Forever</span>
                          </button>
                        </>
                      )}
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
