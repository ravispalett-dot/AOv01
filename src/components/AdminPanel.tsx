import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { getArtistOceanId } from '../utils/artistOceanId';
import { AdminSectionId } from './admin/adminTypes';
import { AdminOverviewSection } from './admin/AdminOverviewSection';
import { AdminCreatorsSection } from './admin/AdminCreatorsSection';
import { AdminCommerceSection } from './admin/AdminCommerceSection';
import { AdminPublishingSection } from './admin/AdminPublishingSection';
import { AdminCommunitySection } from './admin/AdminCommunitySection';
import { AdminAwardsEventsSection } from './admin/AdminAwardsEventsSection';
import { AdminCouponsSection } from './admin/AdminCouponsSection';
import { AdminGalleryCategoriesSection } from './admin/AdminGalleryCategoriesSection';

const ArtopediaCmsShell = lazy(() =>
  import('./admin/artopedia/ArtopediaCmsShell').then((m) => ({ default: m.ArtopediaCmsShell }))
);
const AoAnalyticsDashboard = lazy(() =>
  import('./admin/analytics/AoAnalyticsDashboard').then((m) => ({
    default: m.AoAnalyticsDashboard,
  }))
);
const AoQaDashboard = lazy(() =>
  import('./admin/qa/AoQaDashboard').then((m) => ({ default: m.AoQaDashboard }))
);
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  Database,
  Images,
  LayoutDashboard,
  Layers,
  Mail,
  Menu,
  MessageSquarePlus,
  Newspaper,
  Radio,
  Search,
  ShieldCheck,
  ShoppingBag,
  Ticket,
  Users,
  X,
} from 'lucide-react';

interface SidebarNavItem {
  id: AdminSectionId;
  label: string;
  icon: React.FC<{ className?: string }>;
  count?: number;
  highlight?: boolean;
}

export const AdminPanel: React.FC = () => {
  const {
    creators,
    verifications,
    awardNominations,
    awardPastEvents,
    awardKidsEvents,
    awardPanelContacts,
    platformFeedback,
    newsArticles,
    pushNotifications,
    martItems,
    martOrders,
    userAlerts,
    posts,
    creations,
    circles,
    deletedProfiles,
    primeCoupons,
    schoolGalleryCategories,
    navigateToProfile,
    openNewsRoom,
    setCurrentView,
  } = useApp();

  const [activeSection, setActiveSection] = useState<AdminSectionId>(() => {
    if (typeof window !== 'undefined') {
      const p = window.location.pathname.toLowerCase();
      if (p.startsWith('/admin/analytics')) return 'analytics';
      if (p.startsWith('/admin/artopedia')) return 'artopedia-cms';
      if (p.startsWith('/admin/qa')) return 'qa';
    }
    return 'overview';
  });

  useEffect(() => {
    const syncFromPath = () => {
      const p = window.location.pathname.toLowerCase();
      if (p.startsWith('/admin/analytics')) {
        setActiveSection('analytics');
      } else if (p.startsWith('/admin/artopedia')) {
        setActiveSection('artopedia-cms');
      } else if (p.startsWith('/admin/qa')) {
        setActiveSection('qa');
      }
    };
    window.addEventListener('popstate', syncFromPath);
    return () => window.removeEventListener('popstate', syncFromPath);
  }, []);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [alertTargetCreatorId, setAlertTargetCreatorId] = useState<string | undefined>(undefined);
  const [globalSearch, setGlobalSearch] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const pendingVerifCount = verifications.filter((v) => v.status === 'pending').length;
  const newNominationCount = awardNominations.filter((n) => n.status === 'submitted').length;
  const newPanelContactsCount = awardPanelContacts.filter((c) => c.status === 'new').length;
  const newFeedbackCount = platformFeedback.filter((f) => f.status === 'new').length;
  const pendingOrdersCount = martOrders.reduce(
    (sum, o) => sum + o.items.filter((i) => i.status === 'received' || i.status === 'packed').length,
    0
  );

  const navGroups: Array<{ title: string; items: SidebarNavItem[] }> = [
    {
      title: 'Workspace',
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'analytics', label: 'AO Analytics & BI', icon: BarChart3 },
        { id: 'qa', label: 'QA Audit & Register', icon: ClipboardCheck },
      ],
    },
    {
      title: 'People & Governance',
      items: [
        {
          id: 'verifications',
          label: 'Verifications',
          icon: ShieldCheck,
          count: pendingVerifCount,
          highlight: pendingVerifCount > 0,
        },
        {
          id: 'creators',
          label: 'Creators & Members',
          icon: Users,
          count: creators.length,
        },
        {
          id: 'nominations',
          label: 'Awards Nominations',
          icon: Award,
          count: newNominationCount > 0 ? newNominationCount : awardNominations.length,
          highlight: newNominationCount > 0,
        },
        {
          id: 'awards-events',
          label: 'Awards & Kids Events',
          icon: CalendarDays,
          count: awardPastEvents.length + awardKidsEvents.length,
        },
        {
          id: 'awards-contacts',
          label: 'Contact Panel Inbox',
          icon: Mail,
          count:
            newPanelContactsCount > 0 ? newPanelContactsCount : awardPanelContacts.length,
          highlight: newPanelContactsCount > 0,
        },
      ],
    },
    {
      title: 'Publishing & Commerce',
      items: [
        {
          id: 'newsroom',
          label: 'AO News Rooms',
          icon: Newspaper,
          count: newsArticles.length,
        },
        {
          id: 'ticker',
          label: 'Breaking Ticker',
          icon: Radio,
          count: pushNotifications.length,
        },
        {
          id: 'commerce',
          label: 'AO Mart & Orders',
          icon: ShoppingBag,
          count: pendingOrdersCount > 0 ? pendingOrdersCount : martItems.length,
          highlight: pendingOrdersCount > 0,
        },
        {
          id: 'coupons',
          label: 'Prime Coupons',
          icon: Ticket,
          count: primeCoupons.filter((c) => c.isActive).length,
        },
        {
          id: 'gallery-categories',
          label: 'Gallery Categories',
          icon: Images,
          count: schoolGalleryCategories.filter((c) => c.isActive).length,
        },
        {
          id: 'artopedia-cms',
          label: 'Artopedia Art Forms',
          icon: BookOpen,
        },
      ],
    },
    {
      title: 'Community & Safety',
      items: [
        {
          id: 'alerts',
          label: 'Account Alerts',
          icon: Bell,
          count: userAlerts.length,
        },
        {
          id: 'feedback',
          label: 'Suggestions & Feedback',
          icon: MessageSquarePlus,
          count: newFeedbackCount > 0 ? newFeedbackCount : platformFeedback.length,
          highlight: newFeedbackCount > 0,
        },
        {
          id: 'moderation',
          label: 'Content & Circles',
          icon: Layers,
          count: posts.length + creations.length + circles.length,
        },
        {
          id: 'system',
          label: 'Audit & System',
          icon: Database,
          count: deletedProfiles.length > 0 ? deletedProfiles.length : undefined,
        },
      ],
    },
  ];

  const sectionLabels: Record<AdminSectionId, string> = {
    overview: 'Overview',
    verifications: 'Verifications',
    creators: 'Creators & Members',
    nominations: 'Awards Nominations',
    'awards-events': 'Awards & Kids Events',
    'awards-contacts': 'Contact Panel Inbox',
    newsroom: 'AO News Rooms',
    ticker: 'Breaking Ticker',
    commerce: 'AO Mart & Orders',
    coupons: 'Prime Coupons',
    'gallery-categories': 'Gallery Categories',
    alerts: 'Account Alerts',
    feedback: 'Suggestions & Feedback',
    moderation: 'Content & Circles',
    system: 'Audit & System',
    'artopedia-cms': 'Artopedia Art Forms',
    analytics: 'AO Analytics & BI',
    qa: 'QA Audit & Register',
  };

  // Global Quick-Jump Search across Creators, News Rooms, Awards Nominations, and AO Mart
  const quickSearchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{
      id: string;
      kind: string;
      title: string;
      subtitle: string;
      onSelect: () => void;
    }> = [];

    creators
      .filter(
        (c) =>
          c.artistName.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q) ||
          getArtistOceanId(c).toLowerCase().includes(q)
      )
      .slice(0, 4)
      .forEach((c) => {
        results.push({
          id: `creator-${c.id}`,
          kind: 'Creator',
          title: c.artistName || c.name,
          subtitle: `${getArtistOceanId(c)} · ${c.primaryCategory}`,
          onSelect: () => navigateToProfile(c.id),
        });
      });

    newsArticles
      .filter((a) => a.headline.toLowerCase().includes(q) || a.category.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((a) => {
        results.push({
          id: `news-${a.id}`,
          kind: 'News Room',
          title: a.headline,
          subtitle: a.category,
          onSelect: () => openNewsRoom(a.id),
        });
      });

    awardNominations
      .filter(
        (n) =>
          n.nomineeName.toLowerCase().includes(q) || n.nomineeAoId.toLowerCase().includes(q)
      )
      .slice(0, 2)
      .forEach((n) => {
        results.push({
          id: `nom-${n.id}`,
          kind: 'Nomination',
          title: n.nomineeName,
          subtitle: `${n.nomineeAoId} · ${n.discipline}`,
          onSelect: () => setActiveSection('nominations'),
        });
      });

    martItems
      .filter((m) => m.title.toLowerCase().includes(q) || m.sellerName.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((m) => {
        results.push({
          id: `mart-${m.id}`,
          kind: 'AO Mart',
          title: m.title,
          subtitle: `By ${m.sellerName} · ${m.category}`,
          onSelect: () => setActiveSection('commerce'),
        });
      });

    awardPanelContacts
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.subject.toLowerCase().includes(q) ||
          c.mobileNumber.toLowerCase().includes(q)
      )
      .slice(0, 2)
      .forEach((c) => {
        results.push({
          id: `panel-contact-${c.id}`,
          kind: 'Panel Enquiry',
          title: c.subject,
          subtitle: `${c.name} · ${c.mobileNumber}`,
          onSelect: () => setActiveSection('awards-contacts'),
        });
      });

    awardPastEvents
      .filter((e) => e.title.toLowerCase().includes(q) || e.year.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((e) => {
        results.push({
          id: `past-ev-${e.id}`,
          kind: 'Awards Edition',
          title: e.title,
          subtitle: `${e.year} · ${e.venue}`,
          onSelect: () => setActiveSection('awards-events'),
        });
      });

    awardKidsEvents
      .filter((k) => k.title.toLowerCase().includes(q) || k.discipline.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((k) => {
        results.push({
          id: `kids-ev-${k.id}`,
          kind: 'Kids Event',
          title: k.title,
          subtitle: `${k.ageGroup} · ${k.date}`,
          onSelect: () => setActiveSection('awards-events'),
        });
      });

    return results.slice(0, 8);
  }, [
    globalSearch,
    creators,
    newsArticles,
    awardNominations,
    awardPastEvents,
    awardKidsEvents,
    martItems,
    navigateToProfile,
    openNewsRoom,
  ]);

  const handleSelectSection = (id: AdminSectionId) => {
    setActiveSection(id);
    setMobileSidebarOpen(false);
    if (typeof window !== 'undefined') {
      const targetUrl =
        id === 'artopedia-cms'
          ? '/admin/artopedia'
          : id === 'analytics'
          ? '/admin/analytics'
          : id === 'qa'
          ? '/admin/qa'
          : '/admin';
      if (window.location.pathname !== targetUrl) {
        window.history.pushState({ view: 'admin', section: id }, '', targetUrl);
        window.dispatchEvent(new Event('ao-route-change'));
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSendAlertToUser = (creatorId: string) => {
    setAlertTargetCreatorId(creatorId);
    setActiveSection('alerts');
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Sidebar Brand Header */}
      <div className="px-5 py-5 border-b border-slate-200 flex items-center justify-between">
        <div>
          <div className="text-xs font-extrabold tracking-tight text-[#0A2566]">
            Artist Ocean
          </div>
          <div className="text-sm font-bold text-slate-900 mt-0.5">Admin Console</div>
        </div>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          aria-label="Close navigation drawer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            <div className="px-2.5 pb-1 text-xs font-bold text-slate-400">
              {group.title}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  className={`w-full flex items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#0A2566] text-[#ffffff]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#ffffff]' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>

                  {typeof item.count === 'number' && (
                    <span
                      className={`font-mono text-xs tabular-nums shrink-0 ${
                        isActive
                          ? 'text-[#D8E7FF] font-bold'
                          : item.highlight
                          ? 'text-rose-600 font-bold'
                          : 'text-slate-400'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Sidebar Footer Summary */}
      <div className="px-5 py-4 border-t border-slate-200 bg-slate-50/70 text-xs text-slate-500 space-y-1">
        <div className="flex items-center justify-between">
          <span>Active Members</span>
          <span className="font-mono font-bold text-slate-700 tabular-nums">
            {creators.length}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>Published Dispatches</span>
          <span className="font-mono font-bold text-slate-700 tabular-nums">
            {newsArticles.length}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] text-slate-900 flex">
      {/* Desktop Fixed-Width Sidebar (256px) */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 bg-white sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-900/40 backdrop-blur-xs flex"
          onClick={() => setMobileSidebarOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] bg-white h-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Workspace Top Header */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-4">
            {/* Left: Mobile Menu + Breadcrumb */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer shrink-0"
                aria-label="Open admin navigation"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-1.5 text-xs min-w-0">
                <button
                  type="button"
                  onClick={() => handleSelectSection('overview')}
                  className="text-slate-500 hover:text-slate-900 font-medium cursor-pointer whitespace-nowrap"
                >
                  Admin Console
                </button>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="font-bold text-slate-900 truncate">
                  {sectionLabels[activeSection]}
                </span>
              </div>
            </div>

            {/* Right: Global Quick-Jump Search + Contextual Action */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="relative hidden sm:block w-64 md:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={globalSearch}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setTimeout(() => setIsSearchFocused(false), 180)}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Jump to creator, AO ID, news, mart..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 focus:bg-white pl-9 pr-8 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
                />
                {globalSearch && (
                  <button
                    type="button"
                    onClick={() => setGlobalSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}

                {isSearchFocused && globalSearch.trim().length > 0 && (
                  <div className="absolute right-0 mt-1.5 w-full rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden z-40">
                    {quickSearchResults.length === 0 ? (
                      <div className="px-4 py-3 text-xs text-slate-500">
                        No matches for &ldquo;{globalSearch}&rdquo;
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                        {quickSearchResults.map((res) => (
                          <button
                            key={res.id}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              res.onSelect();
                              setGlobalSearch('');
                              setIsSearchFocused(false);
                            }}
                            className="w-full px-3.5 py-2.5 text-left hover:bg-slate-50 transition-colors cursor-pointer block"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900 truncate">
                                {res.title}
                              </span>
                              <span className="text-xs font-bold text-[#0A2566] shrink-0">
                                {res.kind}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 truncate mt-0.5">
                              {res.subtitle}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {activeSection !== 'newsroom' ? (
                <button
                  type="button"
                  onClick={() => handleSelectSection('newsroom')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A2566] hover:bg-[#071A48] px-3.5 py-2 text-xs font-bold text-[#ffffff] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Newspaper className="h-3.5 w-3.5" />
                  <span>Publish News</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openNewsRoom()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>View News Rooms</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Active Section Body */}
        <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="max-w-[1360px] mx-auto">
            {activeSection === 'overview' && (
              <AdminOverviewSection onNavigate={handleSelectSection} />
            )}

            {activeSection === 'creators' && (
              <AdminCreatorsSection onSendAlertToUser={handleSendAlertToUser} />
            )}

            {activeSection === 'commerce' && <AdminCommerceSection />}

            {activeSection === 'coupons' && <AdminCouponsSection />}

            {activeSection === 'gallery-categories' && <AdminGalleryCategoriesSection />}

            {activeSection === 'awards-events' && (
              <AdminAwardsEventsSection initialSubTab="past-events" />
            )}

            {activeSection === 'awards-contacts' && (
              <AdminAwardsEventsSection initialSubTab="panel-contacts" />
            )}

            {(activeSection === 'newsroom' || activeSection === 'ticker') && (
              <AdminPublishingSection mode={activeSection} />
            )}

            {activeSection === 'artopedia-cms' && (
              <Suspense
                fallback={
                  <div className="rounded-lg border border-slate-200 bg-white p-8 text-xs text-slate-500">
                    Loading Artopedia CMS...
                  </div>
                }
              >
                <ArtopediaCmsShell
                  onOpenPublicEncyclopedia={() => setCurrentView('art-encyclopedia')}
                />
              </Suspense>
            )}

            {activeSection === 'analytics' && (
              <Suspense
                fallback={
                  <div className="rounded-lg border border-slate-200 bg-white p-8 text-xs text-slate-500">
                    Loading AO Analytics &amp; BI...
                  </div>
                }
              >
                <AoAnalyticsDashboard />
              </Suspense>
            )}

            {activeSection === 'qa' && (
              <Suspense
                fallback={
                  <div className="rounded-lg border border-slate-200 bg-white p-8 text-xs text-slate-500">
                    Loading QA Audit &amp; Register...
                  </div>
                }
              >
                <AoQaDashboard />
              </Suspense>
            )}

            {(activeSection === 'verifications' ||
              activeSection === 'nominations' ||
              activeSection === 'feedback' ||
              activeSection === 'alerts' ||
              activeSection === 'moderation' ||
              activeSection === 'system') && (
              <AdminCommunitySection
                section={activeSection}
                initialAlertRecipientId={alertTargetCreatorId}
                onSendAlertToUser={handleSendAlertToUser}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
