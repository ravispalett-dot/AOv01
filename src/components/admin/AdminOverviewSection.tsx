import { resolveSafeImageUrl } from "../../utils/resolveSafeImageUrl";
import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ArrowRight,
  Award,
  Bell,
  CalendarDays,
  CheckCircle2,
  MessageSquarePlus,
  Newspaper,
  Radio,
  ShieldCheck,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { AdminSectionId, formatAdminDate, formatINR } from './adminTypes';

interface AdminOverviewSectionProps {
  onNavigate: (section: AdminSectionId) => void;
}

export const AdminOverviewSection: React.FC<AdminOverviewSectionProps> = ({ onNavigate }) => {
  const {
    creators,
    verifications,
    awardNominations,
    awardPanelContacts,
    platformFeedback,
    newsArticles,
    martItems,
    martOrders,
    userAlerts,
    posts,
    circles,
    openNewsRoom,
  } = useApp();

  const verifiedCount = creators.filter((c) => c.verificationStatus === 'verified').length;
  const primeCount = creators.filter((c) => c.tier === 'prime').length;
  const suspendedCount = creators.filter((c) => c.isSuspended).length;
  const pendingVerifications = verifications.filter((v) => v.status === 'pending');
  const newNominations = awardNominations.filter((n) => n.status === 'submitted');
  const newPanelContacts = awardPanelContacts.filter((c) => c.status === 'new');
  const newFeedback = platformFeedback.filter((f) => f.status === 'new');
  const liveMarqueeArticles = newsArticles.filter((a) => a.showInMarquee !== false);
  const activeMartItems = martItems.filter((i) => i.isActive);
  const martRevenue = martOrders.reduce((sum, order) => sum + order.grandTotal, 0);
  const pendingOrderItems = martOrders.reduce(
    (sum, o) => sum + o.items.filter((it) => it.status === 'received' || it.status === 'packed').length,
    0
  );

  // Real discipline breakdown computed directly from creators
  const disciplineBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    creators.forEach((c) => {
      const key = c.primaryCategory || 'Other';
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    const entries = Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
    const max = entries[0]?.count || 1;
    return entries.map((e) => ({
      ...e,
      percent: Math.round((e.count / Math.max(1, creators.length)) * 100),
      barWidth: Math.max(8, Math.round((e.count / max) * 100)),
    }));
  }, [creators]);

  const sortedNews = useMemo(
    () =>
      [...newsArticles]
        .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
        .slice(0, 4),
    [newsArticles]
  );

  const actionQueue = [
    {
      id: 'verifications' as AdminSectionId,
      label: 'Verification Applications',
      count: pendingVerifications.length,
      detail:
        pendingVerifications.length > 0
          ? `${pendingVerifications.length} artist credentials awaiting review`
          : 'All verification applications reviewed',
      tone: pendingVerifications.length > 0 ? 'text-amber-700' : 'text-emerald-700',
      cta: 'Review Queue',
    },
    {
      id: 'nominations' as AdminSectionId,
      label: 'Amar Ramesh Awards Nominations',
      count: newNominations.length,
      detail:
        newNominations.length > 0
          ? `${newNominations.length} newly submitted dossiers for jury triage`
          : `${awardNominations.length} total nominations recorded`,
      tone: newNominations.length > 0 ? 'text-amber-700' : 'text-slate-600',
      cta: 'Inspect Dossiers',
    },
    {
      id: 'awards-contacts' as AdminSectionId,
      label: 'Awards Contact Panel Inbox',
      count: newPanelContacts.length,
      detail:
        newPanelContacts.length > 0
          ? `${newPanelContacts.length} new enquiries submitted via Contact Panel`
          : `${awardPanelContacts.length} total panel messages received`,
      tone: newPanelContacts.length > 0 ? 'text-rose-700' : 'text-slate-600',
      cta: 'Open Panel Inbox',
    },
    {
      id: 'feedback' as AdminSectionId,
      label: 'Community Suggestions & Feedback',
      count: newFeedback.length,
      detail:
        newFeedback.length > 0
          ? `${newFeedback.length} unread submissions from Why Artist Ocean`
          : `${platformFeedback.length} total items triaged`,
      tone: newFeedback.length > 0 ? 'text-rose-700' : 'text-slate-600',
      cta: 'Open Inbox',
    },
    {
      id: 'commerce' as AdminSectionId,
      label: 'AO Mart Order Fulfillment',
      count: pendingOrderItems,
      detail:
        pendingOrderItems > 0
          ? `${pendingOrderItems} artwork items awaiting pack or dispatch`
          : `${martOrders.length} orders · ${activeMartItems.length} active artworks`,
      tone: pendingOrderItems > 0 ? 'text-amber-700' : 'text-emerald-700',
      cta: 'Manage Mart',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Executive Welcome Strip */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#0A2566] tracking-wide">
            Artist Ocean Operations
          </p>
          <h1 className="fredericka-the-great-regular text-3xl sm:text-4xl text-slate-900 leading-tight">
            Platform Command Center
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Manage creator governance, Amar Ramesh Awards dossiers, AO News Rooms publishing, AO Mart commerce, and community moderation from a single workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('newsroom')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0A2566] hover:bg-[#071A48] px-4 py-2.5 text-xs font-bold text-[#ffffff] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Newspaper className="h-3.5 w-3.5" />
            <span>Publish News</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('awards-events')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-bold text-[#7A1126] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <CalendarDays className="h-3.5 w-3.5 text-[#7A1126]" />
            <span>Post Awards / Kids Event</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('alerts')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Bell className="h-3.5 w-3.5 text-[#0A2566]" />
            <span>Broadcast Alert</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('creators')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Users className="h-3.5 w-3.5 text-slate-600" />
            <span>Manage Directory</span>
          </button>
        </div>
      </div>

      {/* Top 4 Primary KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('creators')}
          className="group rounded-xl border border-slate-200 bg-white hover:border-[#0A2566]/40 p-5 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Registered Members</span>
            <Users className="h-4 w-4 text-slate-400 group-hover:text-[#0A2566] transition-colors" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <span className="text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {creators.length.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-emerald-700 font-mono tabular-nums">
              {verifiedCount} verified
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            {primeCount} Prime · {suspendedCount} suspended
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('newsroom')}
          className="group rounded-xl border border-slate-200 bg-white hover:border-[#0A2566]/40 p-5 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">AO News Rooms</span>
            <Newspaper className="h-4 w-4 text-slate-400 group-hover:text-[#0A2566] transition-colors" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <span className="text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {newsArticles.length}
            </span>
            <span className="text-xs font-semibold text-rose-700 font-mono tabular-nums">
              {liveMarqueeArticles.length} in marquee
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Live dispatches &amp; top-bar breaking headlines
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('commerce')}
          className="group rounded-xl border border-slate-200 bg-white hover:border-[#0A2566]/40 p-5 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">AO Mart Volume</span>
            <ShoppingBag className="h-4 w-4 text-slate-400 group-hover:text-[#0A2566] transition-colors" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <span className="text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {formatINR(martRevenue)}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            {martOrders.length} orders · {activeMartItems.length} active artworks
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('nominations')}
          className="group rounded-xl border border-slate-200 bg-white hover:border-[#0A2566]/40 p-5 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Pending Reviews</span>
            <ShieldCheck className="h-4 w-4 text-slate-400 group-hover:text-[#0A2566] transition-colors" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <span className="text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {pendingVerifications.length + newNominations.length + newFeedback.length}
            </span>
            <span className="text-xs font-semibold text-amber-700">
              items open
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            {pendingVerifications.length} verif · {newNominations.length} awards · {newFeedback.length} feedback
          </p>
        </button>
      </div>

      {/* Main 2-Column Operations Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left 7 Cols: Action Queue & Recent News Dispatches */}
        <div className="xl:col-span-7 space-y-6">
          {/* Action Queue */}
          <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Action Queue</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Operational queues sorted by immediate attention
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {userAlerts.length} alerts sent
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {actionQueue.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-semibold text-slate-900">
                        {item.label}
                      </span>
                      <span className={`text-xs font-mono font-bold tabular-nums ${item.tone}`}>
                        {item.count > 0 ? `${item.count} pending` : 'Clear'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{item.detail}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A2566] hover:underline whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Latest AO News Rooms Dispatches */}
          <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Latest AO News Rooms Dispatches</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Recently published announcements running across the platform
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('newsroom')}
                className="text-xs font-bold text-[#0A2566] hover:underline cursor-pointer whitespace-nowrap"
              >
                Manage All ({newsArticles.length})
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {sortedNews.map((article) => (
                <div
                  key={article.id}
                  className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50/70 transition-colors"
                >
                  <img
                    src={resolveSafeImageUrl(article.imageUrl)}
                    alt={article.headline}
                    className="h-12 w-16 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      <span className="font-semibold text-[#0A2566]">{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatAdminDate(article.publishedAt)}
                      </span>
                      {article.showInMarquee !== false && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-emerald-700">Live in Marquee</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                      {article.headline}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openNewsRoom(article.id)}
                    className="text-xs font-semibold text-slate-600 hover:text-[#0A2566] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Read
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right 5 Cols: Discipline Distribution & Ecosystem Footprint */}
        <div className="xl:col-span-5 space-y-6">
          {/* Creator Discipline Breakdown */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Creator Discipline Distribution</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Live breakdown across {creators.length} registered profiles
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('creators')}
                className="text-xs font-bold text-[#0A2566] hover:underline cursor-pointer"
              >
                Directory
              </button>
            </div>

            <div className="space-y-3 pt-1">
              {disciplineBreakdown.map((row) => (
                <div key={row.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 truncate pr-3">{row.name}</span>
                    <span className="font-mono text-slate-600 tabular-nums shrink-0">
                      {row.count} <span className="text-slate-400">({row.percent}%)</span>
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0A2566] transition-all duration-300"
                      style={{ width: `${row.barWidth}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Platform Footprint Summary */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Ecosystem Footprint</h2>
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div className="border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-500">Verification Rate</span>
                <div className="mt-1 text-xl font-bold text-slate-900 font-mono tabular-nums">
                  {creators.length > 0 ? Math.round((verifiedCount / creators.length) * 100) : 0}%
                </div>
                <span className="text-xs text-slate-400 tabular-nums">
                  {verifiedCount} of {creators.length} verified
                </span>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-500">Prime Adoption</span>
                <div className="mt-1 text-xl font-bold text-slate-900 font-mono tabular-nums">
                  {creators.length > 0 ? Math.round((primeCount / creators.length) * 100) : 0}%
                </div>
                <span className="text-xs text-slate-400 tabular-nums">
                  {primeCount} Prime memberships
                </span>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-500">Wall Posts &amp; Circles</span>
                <div className="mt-1 text-xl font-bold text-slate-900 font-mono tabular-nums">
                  {posts.length} / {circles.length}
                </div>
                <span className="text-xs text-slate-400">
                  Active feed posts &amp; circles
                </span>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-500">Awards Dossiers</span>
                <div className="mt-1 text-xl font-bold text-slate-900 font-mono tabular-nums">
                  {awardNominations.length}
                </div>
                <span className="text-xs text-slate-400 tabular-nums">
                  {awardNominations.filter((n) => n.status === 'shortlisted' || n.status === 'awarded').length} shortlisted / awarded
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onNavigate('ticker')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <Radio className="h-3.5 w-3.5 text-rose-600" />
                <span>Ticker Broadcasts</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('feedback')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <MessageSquarePlus className="h-3.5 w-3.5 text-[#0A2566]" />
                <span>Feedback Inbox</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
