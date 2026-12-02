import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  Compass,
  Crown,
  Download,
  Globe,
  GraduationCap,
  Layers,
  Lock,
  LogOut,
  Megaphone,
  Palette,
  RefreshCw,
  Server,
  Shield,
  ShoppingBag,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import {
  ANALYTICS_ROLE_META,
  type AnalyticsAuthStatus,
  type AnalyticsDatePreset,
  type AnalyticsFilterQuery,
  type AnalyticsModuleId,
  type AoAnalyticsDashboardPayload,
} from '../../../types/aoAnalyticsTypes';
import { aoAnalyticsApi } from '../../../services/aoAnalyticsApi';
import { useApp } from '../../../context/AppContext';
import { syncPlatformSnapshotToAnalytics } from '../../../utils/aoAnalyticsTracker';
import { formatAdminDateTime } from '../adminTypes';
import {
  ArtistsModuleView,
  EngagementModuleView,
  FinanceModuleView,
  MartModuleView,
  OverviewModuleView,
  SchoolsModuleView,
  SubscriptionsModuleView,
  UsersModuleView,
} from './AnalyticsPrimaryModules';
import {
  ArtopediaIntegrationModuleView,
  ContentModuleView,
  FeaturesModuleView,
  GeographyModuleView,
  MarketingModuleView,
  OperationsModuleView,
  RetentionModuleView,
} from './AnalyticsIntelligenceModules';
import {
  AdminGovernanceView,
  ReportsExportCenterView,
} from './AnalyticsReportsAndGovernance';

const MODULE_META: Record<
  AnalyticsModuleId,
  { label: string; icon: React.FC<{ className?: string }> }
> = {
  overview: { label: '01. Platform Overview', icon: BarChart3 },
  users: { label: '02. User Growth', icon: Users },
  engagement: { label: '03. Engagement', icon: Activity },
  artists: { label: '04. Artist Ecosystem', icon: Palette },
  schools: { label: '05. Art Schools', icon: GraduationCap },
  mart: { label: '06. AO Mart', icon: ShoppingBag },
  subscriptions: { label: '07. Prime Memberships', icon: Crown },
  finance: { label: '08. Revenue & Finance', icon: Wallet },
  content: { label: '09. Content & Community', icon: Layers },
  marketing: { label: '10. Marketing & UTM', icon: Megaphone },
  features: { label: '11. Feature Usage', icon: Compass },
  geography: { label: '12. Geography & Map', icon: Globe },
  retention: { label: '13. Retention & Funnel', icon: TrendingUp },
  artopedia: { label: '14. Artopedia Insights', icon: BookOpen },
  operations: { label: '15. Operational Health', icon: Server },
  reports: { label: 'Reports & Exports', icon: Download },
  governance: { label: 'RBAC Admin Roles', icon: Shield },
};

const DATE_PRESET_OPTIONS: Array<{ value: AnalyticsDatePreset; label: string }> = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'last_7d', label: 'Last 7 Days' },
  { value: 'last_30d', label: 'Last 30 Days' },
  { value: 'last_90d', label: 'Last 90 Days' },
  { value: 'this_month', label: 'This Month' },
  { value: 'previous_month', label: 'Previous Month' },
  { value: 'this_year', label: 'This Year' },
  { value: 'custom', label: 'Custom Range' },
];

export const AoAnalyticsDashboard: React.FC = () => {
  const {
    creators,
    creations,
    posts,
    circles,
    verifications,
    events,
    martItems,
    martOrders,
    primeCoupons,
    platformFeedback,
    awardNominations,
    deletedProfiles,
    userAlerts,
    pushNotifications,
    socialLinks,
  } = useApp();

  const [authStatus, setAuthStatus] = useState<AnalyticsAuthStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Bootstrap / Login form state
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Analytics filter & payload state
  const [filter, setFilter] = useState<AnalyticsFilterQuery>({
    preset: 'last_30d',
    country: 'all',
    userType: 'all',
  });
  const [activeModule, setActiveModule] = useState<AnalyticsModuleId>('overview');
  const [payload, setPayload] = useState<AoAnalyticsDashboardPayload | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  const checkAuthStatus = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const status = await aoAnalyticsApi.getAuthStatus();
      setAuthStatus(status);
      if (status.authenticated && status.allowedModules.length > 0) {
        setActiveModule((prev) =>
          status.allowedModules.includes(prev) ? prev : status.allowedModules[0]
        );
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to verify analytics session.'
      );
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkAuthStatus();
  }, [checkAuthStatus]);

  const fetchDashboard = useCallback(
    async (withSnapshotSync = false) => {
      if (!authStatus?.authenticated) return;
      if (
        filter.preset === 'custom' &&
        (!filter.startDate || !filter.endDate)
      ) {
        return;
      }
      setDashboardLoading(true);
      setDashboardError(null);
      try {
        if (withSnapshotSync) {
          await syncPlatformSnapshotToAnalytics({
            creators,
            creations,
            posts,
            circles,
            verifications,
            events,
            martItems,
            martOrders,
            primeCoupons,
            platformFeedback,
            awardNominations,
            deletedProfiles,
            userAlertsCount: userAlerts.length,
            pushNotificationsCount: pushNotifications.length,
            socialLinks,
          });
        }
        const data = await aoAnalyticsApi.getDashboard(filter);
        setPayload(data);
        if (
          data.allowedModules.length > 0 &&
          !data.allowedModules.includes(activeModule)
        ) {
          setActiveModule(data.allowedModules[0]);
        }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Failed to load analytics data.';
        setDashboardError(msg);
        if (msg.toLowerCase().includes('session') || msg.toLowerCase().includes('401')) {
          void checkAuthStatus();
        }
      } finally {
        setDashboardLoading(false);
      }
    },
    [
      authStatus?.authenticated,
      filter,
      activeModule,
      creators,
      creations,
      posts,
      circles,
      verifications,
      events,
      martItems,
      martOrders,
      primeCoupons,
      platformFeedback,
      awardNominations,
      deletedProfiles,
      userAlerts.length,
      pushNotifications.length,
      socialLinks,
      checkAuthStatus,
    ]
  );

  useEffect(() => {
    if (authStatus?.authenticated) {
      void fetchDashboard(false);
    }
  }, [authStatus?.authenticated, filter, fetchDashboard]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthError(null);
    try {
      const res = await aoAnalyticsApi.bootstrapSuperAdmin({
        name: nameInput.trim(),
        email: emailInput.trim(),
        password: passwordInput,
      });
      setAuthStatus(res.status);
      setPasswordInput('');
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Super Admin setup failed.'
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthError(null);
    try {
      const res = await aoAnalyticsApi.login({
        email: emailInput.trim(),
        password: passwordInput,
      });
      setAuthStatus(res.status);
      setPasswordInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await aoAnalyticsApi.logout();
    setPayload(null);
    void checkAuthStatus();
  };

  if (authLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-xs text-slate-500">
        Verifying AO Analytics & Business Intelligence session...
      </div>
    );
  }

  // First-Run Bootstrap or RBAC Login Gate
  if (!authStatus?.authenticated || !authStatus.currentAdmin) {
    const isBootstrap = authStatus?.needsBootstrap ?? false;
    return (
      <div className="max-w-lg mx-auto py-8">
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-lg bg-[#0A2566] text-white flex items-center justify-center shrink-0">
              {isBootstrap ? <Award className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
            </div>
            <div>
              <div className="text-xs font-bold text-[#0A2566]">
                AO Analytics & Business Intelligence
              </div>
              <h1 className="text-lg font-extrabold text-slate-900 mt-0.5">
                {isBootstrap
                  ? 'Initialize Primary Super Admin'
                  : 'Role-Based Analytics Sign In'}
              </h1>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {isBootstrap
                  ? 'No analytics administrator exists yet. Claim the primary Super Admin account to manage BI modules, financial ledgers, exports, and team RBAC roles.'
                  : 'Sign in with your ArtistOcean Analytics credentials. Dashboard modules, operational logs, and exports are enforced server-side by role.'}
              </p>
            </div>
          </div>

          {authError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
              {authError}
            </div>
          )}

          <form
            onSubmit={isBootstrap ? handleBootstrap : handleLogin}
            className="space-y-4 text-xs"
          >
            {isBootstrap && (
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Administrator Name
                </label>
                <input
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Founder / Chief Administrator"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 focus:bg-white px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-[#0A2566]"
                />
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Admin Email Address
              </label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="admin@artistocean.art"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 focus:bg-white px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-[#0A2566]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isBootstrap ? 'Create Strong Password (min 8 chars)' : 'Password'}
              </label>
              <input
                type="password"
                required
                minLength={isBootstrap ? 8 : 1}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 focus:bg-white px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-[#0A2566]"
              />
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full rounded-lg bg-[#0A2566] hover:bg-[#071A48] disabled:opacity-50 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              {authSubmitting
                ? 'Authenticating...'
                : isBootstrap
                ? 'Claim Super Admin & Open BI Suite'
                : 'Sign In to AO Analytics'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const currentAdmin = authStatus.currentAdmin;
  const allowedModules = payload?.allowedModules || authStatus.allowedModules;

  return (
    <div className="space-y-6">
      {/* Top BI Workspace Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                AO Analytics & Business Intelligence
              </h1>
              <span className="text-slate-300">·</span>
              <span className="text-xs font-bold text-[#0A2566]">
                {ANALYTICS_ROLE_META[currentAdmin.role]?.label || currentAdmin.role}
              </span>
            </div>
            <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>Signed in as {currentAdmin.name} ({currentAdmin.email})</span>
              {payload?.dataFreshness && (
                <>
                  <span className="text-slate-300">·</span>
                  <span className="font-mono tabular-nums">
                    Active 5m visitors: <strong className="text-emerald-700">{payload.dataFreshness.activeRealtimeVisitors5m}</strong>
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="font-mono tabular-nums">
                    Events stored: {payload.dataFreshness.totalEventsStored.toLocaleString('en-IN')}
                  </span>
                  {payload.dataFreshness.snapshotLastSyncedAt && (
                    <>
                      <span className="text-slate-300">·</span>
                      <span>
                        Snapshot synced {formatAdminDateTime(payload.dataFreshness.snapshotLastSyncedAt)}
                      </span>
                    </>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void fetchDashboard(true)}
              disabled={dashboardLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 px-3 py-2 text-xs font-bold text-slate-800 transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${dashboardLoading ? 'animate-spin' : ''}`}
              />
              <span>Sync & Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 px-3 py-2 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Global Filters Bar */}
        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3 text-xs">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">
              Date Window
            </label>
            <select
              value={filter.preset}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  preset: e.target.value as AnalyticsDatePreset,
                }))
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-semibold text-slate-800 focus:outline-none focus:border-[#0A2566]"
            >
              {DATE_PRESET_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {filter.preset === 'custom' && (
            <>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={filter.startDate || ''}
                  onChange={(e) =>
                    setFilter((prev) => ({ ...prev, startDate: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-slate-800 focus:outline-none focus:border-[#0A2566]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={filter.endDate || ''}
                  onChange={(e) =>
                    setFilter((prev) => ({ ...prev, endDate: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-slate-800 focus:outline-none focus:border-[#0A2566]"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">
              Country Scope
            </label>
            <select
              value={filter.country || 'all'}
              onChange={(e) =>
                setFilter((prev) => ({ ...prev, country: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-semibold text-slate-800 focus:outline-none focus:border-[#0A2566]"
            >
              <option value="all">All Countries</option>
              {(payload?.filter.availableCountries || []).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">
              User Type Scope
            </label>
            <select
              value={filter.userType || 'all'}
              onChange={(e) =>
                setFilter((prev) => ({ ...prev, userType: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-semibold text-slate-800 focus:outline-none focus:border-[#0A2566]"
            >
              <option value="all">All Member Types</option>
              {(payload?.filter.availableUserTypes || []).map((ut) => (
                <option key={ut} value={ut}>
                  {ut}
                </option>
              ))}
            </select>
          </div>

          {payload?.filter && (
            <div className="flex flex-col justify-end">
              <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-600 tabular-nums">
                {payload.filter.startDate.slice(0, 10)} → {payload.filter.endDate.slice(0, 10)}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Role-Filtered BI Module Switcher */}
      <div className="rounded-xl border border-slate-200 bg-white p-2 flex flex-wrap gap-1">
        {allowedModules.map((modId) => {
          const meta = MODULE_META[modId];
          const Icon = meta.icon;
          const active = activeModule === modId;
          return (
            <button
              key={modId}
              type="button"
              onClick={() => setActiveModule(modId)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#0A2566] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{meta.label}</span>
            </button>
          );
        })}
      </div>

      {dashboardError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
          {dashboardError}
        </div>
      )}

      {dashboardLoading && !payload ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-xs text-slate-500">
          Aggregating platform intelligence across ArtistOcean stores...
        </div>
      ) : (
        payload && (
          <div>
            {activeModule === 'overview' && payload.overview && (
              <OverviewModuleView data={payload.overview} />
            )}
            {activeModule === 'users' && payload.users && (
              <UsersModuleView data={payload.users} />
            )}
            {activeModule === 'engagement' && payload.engagement && (
              <EngagementModuleView data={payload.engagement} />
            )}
            {activeModule === 'artists' && payload.artists && (
              <ArtistsModuleView data={payload.artists} />
            )}
            {activeModule === 'schools' && payload.schools && (
              <SchoolsModuleView data={payload.schools} />
            )}
            {activeModule === 'mart' && payload.mart && (
              <MartModuleView data={payload.mart} />
            )}
            {activeModule === 'subscriptions' && payload.subscriptions && (
              <SubscriptionsModuleView data={payload.subscriptions} />
            )}
            {activeModule === 'finance' && payload.finance && (
              <FinanceModuleView data={payload.finance} />
            )}
            {activeModule === 'content' && payload.content && (
              <ContentModuleView data={payload.content} />
            )}
            {activeModule === 'marketing' && payload.marketing && (
              <MarketingModuleView data={payload.marketing} />
            )}
            {activeModule === 'features' && payload.features && (
              <FeaturesModuleView data={payload.features} />
            )}
            {activeModule === 'geography' && payload.geography && (
              <GeographyModuleView data={payload.geography} />
            )}
            {activeModule === 'retention' && payload.retention && (
              <RetentionModuleView data={payload.retention} />
            )}
            {activeModule === 'artopedia' && payload.artopedia && (
              <ArtopediaIntegrationModuleView data={payload.artopedia} />
            )}
            {activeModule === 'operations' && payload.operations && (
              <OperationsModuleView data={payload.operations} />
            )}
            {activeModule === 'reports' && (
              <ReportsExportCenterView payload={payload} filter={filter} />
            )}
            {activeModule === 'governance' && (
              <AdminGovernanceView currentAdminId={currentAdmin.id} />
            )}
          </div>
        )
      )}
    </div>
  );
};
