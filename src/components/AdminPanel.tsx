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
import { AdminPasswordResetSection } from './admin/AdminPasswordResetSection';
import { AdminApkManagementSection } from './admin/AdminApkManagementSection';
import { AdminCustomerSupportSection } from './admin/AdminCustomerSupportSection';
import { subscribeCustomerSupportTickets } from '../services/customerSupportService';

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
import { aoAuthApi, PlatformAdminAuthStatus } from '../services/aoAuthApi';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  Database,
  Eye,
  EyeOff,
  Headphones,
  Images,
  KeyRound,
  LayoutDashboard,
  Layers,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageSquarePlus,
  Newspaper,
  Radio,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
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
    isAdmin,
    isFirebaseAdmin,
    currentUser,
    adminSessionUser,
    authenticateAdminSession,
    signInAdminWithGoogle,
    signOutAdminSession,
    switchUserPersona,
    showToast,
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

  // Admin auth gate state (only active when !isAdmin)
  const [adminStatus, setAdminStatus] = useState<PlatformAdminAuthStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState<boolean>(!isAdmin);
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      setStatusLoading(false);
      return;
    }
    let cancelled = false;
    setStatusLoading(true);
    aoAuthApi
      .getAdminStatus()
      .then((res) => {
        if (!cancelled) setAdminStatus(res);
      })
      .catch(() => {
        if (!cancelled)
          setAdminStatus({
            needsBootstrap: false,
            envConfigured: true,
            authenticated: false,
            admin: null,
          });
      })
      .finally(() => {
        if (!cancelled) setStatusLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  const handleAdminAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const trimmedEmail = authEmail.trim();
    if (!trimmedEmail || !authPassword) {
      setAuthError('Please enter your administrator email and password.');
      return;
    }

    if (adminStatus?.needsBootstrap) {
      if (authPassword.length < 8) {
        setAuthError('Administrator password must be at least 8 characters long.');
        return;
      }
      if (authPassword !== authConfirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const result = adminStatus?.needsBootstrap
        ? await aoAuthApi.bootstrapAdmin({
            name: authName.trim() || 'Platform Administrator',
            email: trimmedEmail,
            password: authPassword,
          })
        : await aoAuthApi.loginAdmin({
            email: trimmedEmail,
            password: authPassword,
          });
      authenticateAdminSession(result.admin);
      setAuthPassword('');
      setAuthConfirmPassword('');
      showToast(`Signed in to Admin Console as ${result.admin.name}`);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to verify administrator credentials.'
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleGoogleAdminSignIn = async () => {
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const res = await signInAdminWithGoogle();
      if (!res.ok && res.error) {
        setAuthError(res.error);
      }
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleReturnHome = () => {
    setCurrentView('home');
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
      window.history.pushState({ view: 'home' }, '', '/');
      window.dispatchEvent(new Event('ao-route-change'));
    }
  };

  const handleAdminSignOut = async () => {
    await signOutAdminSession();
    showToast('Signed out of Admin Console.');
    handleReturnHome();
  };

  const [activeSection, setActiveSection] = useState<AdminSectionId>(() => {
    if (typeof window !== 'undefined') {
      const p = window.location.pathname.toLowerCase();
      if (p.startsWith('/admin/analytics')) return 'analytics';
      if (p.startsWith('/admin/artopedia')) return 'artopedia-cms';
      if (p.startsWith('/admin/qa')) return 'qa';
      if (p.startsWith('/admin/android-app')) return 'android-apk';
      if (p.startsWith('/admin/customer-support')) return 'customer-support';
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
      } else if (p.startsWith('/admin/android-app')) {
        setActiveSection('android-apk');
      } else if (p.startsWith('/admin/customer-support')) {
        setActiveSection('customer-support');
      }
    };
    window.addEventListener('popstate', syncFromPath);
    return () => window.removeEventListener('popstate', syncFromPath);
  }, []);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [alertTargetCreatorId, setAlertTargetCreatorId] = useState<string | undefined>(undefined);
  const [globalSearch, setGlobalSearch] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [openCustomerSupportCount, setOpenCustomerSupportCount] = useState(0);

  useEffect(() => {
    if (!isAdmin || !isFirebaseAdmin) {
      setOpenCustomerSupportCount(0);
      return;
    }
    const unsub = subscribeCustomerSupportTickets(
      (tickets) => {
        setOpenCustomerSupportCount(tickets.filter((t) => t.status === 'open').length);
      },
      () => {
        // Ignore transient badge subscription error; full view displays details
      }
    );
    return () => unsub();
  }, [isAdmin, isFirebaseAdmin]);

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
        {
          id: 'password-reset',
          label: 'Password Reset',
          icon: KeyRound,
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
          id: 'android-apk',
          label: 'Android App Management',
          icon: Smartphone,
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
          id: 'customer-support',
          label: 'AO Customer Support',
          icon: Headphones,
          count: openCustomerSupportCount > 0 ? openCustomerSupportCount : undefined,
          highlight: openCustomerSupportCount > 0,
        },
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
    'password-reset': 'Password Reset',
    'android-apk': 'Android App Management',
    'customer-support': 'AO Customer Support',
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
          : id === 'android-apk'
          ? '/admin/android-app'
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
      <div className="px-5 py-4 border-t border-slate-200 bg-slate-50/70 text-xs text-slate-500 space-y-2.5">
        <div className="space-y-1">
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
        {adminSessionUser && (
          <div className="pt-2 border-t border-slate-200/80">
            <div className="text-xs font-semibold text-slate-800 truncate">
              {adminSessionUser.name}
            </div>
            <div className="text-[11px] text-slate-500 truncate">{adminSessionUser.email}</div>
            <button
              type="button"
              onClick={handleAdminSignOut}
              className="mt-2 w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out Admin</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  // Strict server-verified authorization gate:
  // 1) Authenticated non-admin users receive an explicit Access Denied screen (no admin data rendered).
  // 2) Unauthenticated visitors must authenticate with valid server-verified administrator credentials.
  if (!isAdmin) {
    if (currentUser && !currentUser.isAdmin) {
      return (
        <div className="min-h-screen w-full bg-[#F8FAFC] flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-lg p-7 text-center space-y-5">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
              <ShieldAlert className="h-7 w-7" />
            </div>
            <div className="space-y-2">
              <h1 className="text-lg font-bold text-slate-900">Access Denied</h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                This area is restricted to authorized ArtistOcean administrators. Your current
                account does not have administrator privileges.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleReturnHome}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A2566] hover:bg-[#071A48] px-4 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Return to ArtistOcean</span>
              </button>
              <button
                type="button"
                onClick={() => switchUserPersona('guest')}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out Current Account</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen w-full bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-lg overflow-hidden">
          <div className="bg-[#0A2566] px-6 py-5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
                <Lock className="h-4 w-4 text-white" />
              </div>
              <div>
                <h1 className="text-base font-bold leading-tight">
                  {adminStatus?.needsBootstrap
                    ? 'Initialize Administrator Account'
                    : 'Administrator Sign In'}
                </h1>
                <p className="text-xs text-slate-200 mt-0.5">
                  ArtistOcean Restricted Administration Portal
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {statusLoading ? (
              <div className="py-8 text-center text-xs text-slate-500">
                Verifying administrator access status...
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={authSubmitting}
                    onClick={handleGoogleAdminSignIn}
                    className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 hover:border-[#0A2566] disabled:opacity-60 px-4 py-2.5 text-xs font-bold text-slate-900 shadow-xs transition-colors cursor-pointer"
                  >
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                      <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z" />
                      <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z" />
                      <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
                    </svg>
                    <span>
                      {authSubmitting
                        ? 'Connecting Admin Account...'
                        : 'Sign in with Google (Live Cloud Admin)'}
                    </span>
                  </button>
                  <p className="text-[11px] text-center text-slate-500">
                    Recommended — enables live cross-device approvals, verifications, and moderation.
                  </p>
                </div>

                <div className="relative flex items-center py-0.5">
                  <div className="flex-grow border-t border-slate-200" />
                  <span className="shrink mx-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Or password sign-in
                  </span>
                  <div className="flex-grow border-t border-slate-200" />
                </div>

                <form onSubmit={handleAdminAuthSubmit} className="space-y-4">
                {adminStatus?.needsBootstrap && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
                    <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      No administrator account is configured yet. Create the initial Super Admin
                      credentials below to lock down this console.
                    </div>
                  </div>
                )}

                {authError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                    {authError}
                  </div>
                )}

                {adminStatus?.needsBootstrap && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Administrator Name
                    </label>
                    <input
                      type="text"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="Full name"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Administrator Email
                  </label>
                  <input
                    type="email"
                    autoComplete="username"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="admin@yourdomain.com"
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showAuthPassword ? 'text' : 'password'}
                      autoComplete={
                        adminStatus?.needsBootstrap ? 'new-password' : 'current-password'
                      }
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder={
                        adminStatus?.needsBootstrap
                          ? 'Minimum 8 characters'
                          : 'Enter administrator password'
                      }
                      required
                      minLength={adminStatus?.needsBootstrap ? 8 : 1}
                      className="w-full rounded-xl border border-slate-300 bg-white pl-3.5 pr-10 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAuthPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label={showAuthPassword ? 'Hide password' : 'Show password'}
                    >
                      {showAuthPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {adminStatus?.needsBootstrap && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Confirm Password
                    </label>
                    <input
                      type={showAuthPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={authConfirmPassword}
                      onChange={(e) => setAuthConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      required
                      minLength={8}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A2566] hover:bg-[#071A48] disabled:opacity-60 px-4 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {authSubmitting
                      ? 'Authenticating...'
                      : adminStatus?.needsBootstrap
                      ? 'Create Administrator Account'
                      : 'Sign In to Admin Console'}
                  </span>
                </button>
              </form>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={handleReturnHome}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Return to ArtistOcean Home</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
            {!isFirebaseAdmin && (
              <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 text-xs text-amber-950">
                  <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Connect Google Admin Account for Live Cloud Approvals</p>
                    <p className="text-amber-800 mt-0.5">
                      Sign in with your authorized Admin Google account so verification approvals, Prime upgrades, and creator edits reflect live for all users across devices.
                    </p>
                    {authError && (
                      <p className="text-rose-700 font-semibold mt-1">{authError}</p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={authSubmitting}
                  onClick={handleGoogleAdminSignIn}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0A2566] hover:bg-[#071A48] disabled:opacity-60 px-3.5 py-2 text-xs font-bold text-white shrink-0 cursor-pointer"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{authSubmitting ? 'Connecting...' : 'Connect Cloud Admin (Google)'}</span>
                </button>
              </div>
            )}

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

            {activeSection === 'password-reset' && <AdminPasswordResetSection />}

            {activeSection === 'android-apk' && <AdminApkManagementSection />}

            {activeSection === 'customer-support' && <AdminCustomerSupportSection />}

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
