import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CMS_ROLE_META,
  type CmsBootstrapPayload,
  type CmsModuleId,
} from '../../../types/artopediaCmsTypes';
import { artopediaCmsApi, type CmsAuthStatus } from '../../../services/artopediaCmsApi';
import { buildUnifiedDisciplines, buildUnifiedVolumes } from './cmsMergeHelpers';
import { CmsDashboardAndAnalytics } from './CmsDashboardAndAnalytics';
import { CmsVolumesAndTaxonomy } from './CmsVolumesAndTaxonomy';
import { CmsCountriesAndHeritage } from './CmsCountriesAndHeritage';
import { CmsArticleEditorModule } from './CmsArticleEditorModule';
import { CmsEditorialAndResearch } from './CmsEditorialAndResearch';
import { CmsKnowledgeSearchMedia } from './CmsKnowledgeSearchMedia';
import { CmsGovernanceAndSettings } from './CmsGovernanceAndSettings';
import { CmsResearchDashboard } from './CmsResearchDashboard';
import { CmsResearchInventoryDossier } from './CmsResearchInventoryDossier';
import { CmsResearchBatchStudio } from './CmsResearchBatchStudio';
import { CmsSeoDiscoverability } from './CmsSeoDiscoverability';
import { CmsContributorsCollaboration } from './CmsContributorsCollaboration';
import {
  Activity,
  BarChart3,
  BookMarked,
  BookOpen,
  Building2,
  ClipboardCheck,
  ClipboardList,
  Compass,
  FileText,
  FolderTree,
  Globe,
  Globe2,
  Images,
  Inbox,
  Layers,
  LayoutDashboard,
  Library,
  Lock,
  LogOut,
  Network,
  Search,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';

interface Props {
  onOpenPublicEncyclopedia?: () => void;
}

const CMS_MODULES: Array<{
  id: CmsModuleId;
  label: string;
  group:
    | 'Overview'
    | 'Research Programme'
    | 'Encyclopedia Structure'
    | 'Editorial & Scholarship'
    | 'Discovery & Media'
    | 'Governance';
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', group: 'Overview', icon: LayoutDashboard },
  { id: 'research-dashboard', label: 'Research Dashboard', group: 'Research Programme', icon: Activity },
  { id: 'research-inventory', label: 'Inventory & Dossiers', group: 'Research Programme', icon: BookOpen },
  { id: 'research-batches', label: 'Batch & Source Pipeline', group: 'Research Programme', icon: Layers },
  { id: 'volumes', label: 'Volume Management', group: 'Encyclopedia Structure', icon: Library },
  { id: 'disciplines', label: 'Discipline Management', group: 'Encyclopedia Structure', icon: FolderTree },
  { id: 'art-forms', label: 'Art Forms Management', group: 'Encyclopedia Structure', icon: Compass },
  { id: 'countries', label: 'Country & Heritage', group: 'Encyclopedia Structure', icon: Globe2 },
  { id: 'articles', label: 'Article Management', group: 'Editorial & Scholarship', icon: FileText },
  { id: 'references', label: 'Reference Library', group: 'Editorial & Scholarship', icon: BookMarked },
  { id: 'assignments', label: 'Research Assignments', group: 'Editorial & Scholarship', icon: ClipboardList },
  { id: 'submissions-queue', label: 'Submissions Queue', group: 'Editorial & Scholarship', icon: Inbox },
  { id: 'reviews', label: 'Editorial Reviews', group: 'Editorial & Scholarship', icon: ShieldCheck },
  { id: 'peer-reviews', label: '10-Criteria Peer Reviews', group: 'Editorial & Scholarship', icon: ClipboardCheck },
  { id: 'relationships', label: 'Knowledge Relationships', group: 'Discovery & Media', icon: Network },
  { id: 'search-index', label: 'Search Index Management', group: 'Discovery & Media', icon: Search },
  { id: 'seo-discoverability', label: 'SEO & Discoverability', group: 'Discovery & Media', icon: Globe },
  { id: 'media', label: 'Media Library', group: 'Discovery & Media', icon: Images },
  { id: 'contributors', label: 'Contributors & Permissions', group: 'Governance', icon: Users },
  { id: 'contributor-verifications', label: 'Contributor Verifications', group: 'Governance', icon: UserCheck },
  { id: 'institutions-community', label: 'Institutions & Community', group: 'Governance', icon: Building2 },
  { id: 'reports', label: 'Reports & Analytics', group: 'Governance', icon: BarChart3 },
  { id: 'settings', label: 'System Settings', group: 'Governance', icon: Settings },
];

function parseInitialModuleFromPath(): CmsModuleId {
  if (typeof window === 'undefined') return 'dashboard';
  const match = /^\/admin\/artopedia\/([a-z-]+)$/i.exec(window.location.pathname.toLowerCase());
  if (match && CMS_MODULES.some((m) => m.id === match[1])) {
    return match[1] as CmsModuleId;
  }
  return 'dashboard';
}

export const ArtopediaCmsShell: React.FC<Props> = ({ onOpenPublicEncyclopedia }) => {
  const [authStatus, setAuthStatus] = useState<CmsAuthStatus | null>(null);
  const [cmsState, setCmsState] = useState<CmsBootstrapPayload | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [activeModule, setActiveModule] = useState<CmsModuleId>(parseInitialModuleFromPath);
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  // Auth form states
  const [authBusy, setAuthBusy] = useState(false);
  const [bootstrapName, setBootstrapName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const showSuccess = useCallback((text: string) => {
    setNotice({ kind: 'success', text });
  }, []);

  const showError = useCallback((text: string) => {
    setNotice({ kind: 'error', text });
  }, []);

  const fetchFullState = useCallback(async () => {
    setRefreshing(true);
    try {
      const payload = await artopediaCmsApi.getState();
      setCmsState(payload);
    } catch (err: any) {
      showError(err?.message || 'Unable to load Artopedia CMS database state.');
      setCmsState(null);
      const st = await artopediaCmsApi.getAuthStatus().catch(() => null);
      if (st) setAuthStatus(st);
    } finally {
      setRefreshing(false);
    }
  }, [showError]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const status = await artopediaCmsApi.getAuthStatus();
        if (!active) return;
        setAuthStatus(status);
        if (status.authenticated) {
          const payload = await artopediaCmsApi.getState();
          if (active) setCmsState(payload);
        }
      } catch (err: any) {
        if (active) showError(err?.message || 'Unable to connect to Artopedia CMS server.');
      } finally {
        if (active) setLoadingAuth(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [showError]);

  const handleSelectModule = (mod: CmsModuleId) => {
    setActiveModule(mod);
    setNotice(null);
    if (typeof window !== 'undefined') {
      const targetPath = mod === 'dashboard' ? '/admin/artopedia' : `/admin/artopedia/${mod}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ view: 'admin', module: mod }, '', targetPath);
      }
    }
  };

  const handleBootstrapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      showError('Passwords do not match.');
      return;
    }
    try {
      setAuthBusy(true);
      setNotice(null);
      await artopediaCmsApi.bootstrapSuperAdmin({
        name: bootstrapName.trim(),
        email: email.trim(),
        password,
      });
      setPassword('');
      setConfirmPassword('');
      const st = await artopediaCmsApi.getAuthStatus();
      setAuthStatus(st);
      await fetchFullState();
      showSuccess('Super Administrator account claimed and authenticated.');
    } catch (err: any) {
      showError(err?.message || 'Failed to initialize Super Administrator.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setAuthBusy(true);
      setNotice(null);
      await artopediaCmsApi.login({ email: email.trim(), password });
      setPassword('');
      const st = await artopediaCmsApi.getAuthStatus();
      setAuthStatus(st);
      await fetchFullState();
    } catch (err: any) {
      showError(err?.message || 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await artopediaCmsApi.logout();
    setCmsState(null);
    const st = await artopediaCmsApi.getAuthStatus().catch(() => null);
    if (st) setAuthStatus(st);
    showSuccess('Signed out of Artopedia CMS.');
  };

  const handleMutated = useCallback(
    async (message: string) => {
      await fetchFullState();
      showSuccess(message);
    },
    [fetchFullState, showSuccess]
  );

  const volumes = useMemo(
    () => (cmsState ? buildUnifiedVolumes(cmsState) : []),
    [cmsState]
  );
  const disciplines = useMemo(
    () => (cmsState ? buildUnifiedDisciplines(cmsState) : []),
    [cmsState]
  );

  // =========================================================================
  // LOADING STATE
  // =========================================================================
  if (loadingAuth) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
        Verifying Artopedia CMS administrative session…
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATION / FIRST-RUN SUPER ADMIN CLAIM GATE
  // =========================================================================
  if (!cmsState || !authStatus?.authenticated) {
    const isFirstRun = Boolean(authStatus?.needsBootstrap);

    return (
      <div className="max-w-lg mx-auto my-6 rounded-xl border border-slate-200 bg-white p-7 space-y-5">
        <div className="flex items-start gap-3 border-b border-slate-200 pb-4">
          <div className="h-10 w-10 rounded-lg bg-[#0B1E38] text-white flex items-center justify-center shrink-0">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {isFirstRun
                ? 'Claim Initial Artopedia Super Administrator'
                : 'Artopedia CMS Editorial Sign-In'}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              {isFirstRun
                ? 'Set up the first Super Administrator credentials for ArtistOcean Artopedia CMS. Credentials are salted and hashed server-side; this one-time form locks permanently once claimed.'
                : 'Sign in with your authorised Artopedia editorial account (Super Administrator, Editor-in-Chief, Volume Editor, Researcher, Academic Reviewer, or Cultural Consultant).'}
            </p>
          </div>
        </div>

        {notice && (
          <div
            className={`rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
              notice.kind === 'error'
                ? 'border-red-200 bg-red-50 text-red-800'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
          >
            {notice.text}
          </div>
        )}

        {isFirstRun ? (
          <form onSubmit={handleBootstrapSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={bootstrapName}
                onChange={(e) => setBootstrapName(e.target.value)}
                placeholder="e.g. Chief Encyclopedia Administrator"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1E38]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Administrator Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@artistocean.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1E38]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password (min 8 chars) *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1E38]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Password *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1E38]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={authBusy}
              className="w-full rounded-lg bg-[#0B1E38] hover:bg-[#132F55] py-2.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              {authBusy ? 'Claiming Super Admin…' : 'Create Super Administrator & Enter CMS'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Editorial Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="editor@artistocean.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1E38]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1E38]"
              />
            </div>
            <button
              type="submit"
              disabled={authBusy}
              className="w-full rounded-lg bg-[#0B1E38] hover:bg-[#132F55] py-2.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              {authBusy ? 'Signing In…' : 'Sign In to Artopedia CMS'}
            </button>
          </form>
        )}
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATED 15-MODULE ARTOPEDIA CMS WORKSPACE
  // =========================================================================
  const actor = cmsState.currentUser;
  const groups = [
    'Overview',
    'Research Programme',
    'Encyclopedia Structure',
    'Editorial & Scholarship',
    'Discovery & Media',
    'Governance',
  ] as const;

  return (
    <div className="space-y-5">
      {/* Contextual CMS Top Bar */}
      <div className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <BookOpen className="h-3.5 w-3.5 text-[#0B1E38]" />
            <span className="font-semibold text-slate-900">Artopedia Editorial CMS</span>
            <span>·</span>
            <span>{actor.name}</span>
            <span>·</span>
            <span className="font-semibold text-[#0A2566]">{CMS_ROLE_META[actor.role].label}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onOpenPublicEncyclopedia && (
            <button
              type="button"
              onClick={onOpenPublicEncyclopedia}
              className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 whitespace-nowrap cursor-pointer"
            >
              View Public Artopedia
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 whitespace-nowrap cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-medium flex items-center justify-between gap-3 ${
            notice.kind === 'error'
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-emerald-200 bg-emerald-50 text-emerald-900'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="font-semibold underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Split: 15-Module Sidebar Rail + Active Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 xl:col-span-2 rounded-xl border border-slate-200 bg-white p-3 space-y-4">
          {groups.map((grp) => (
            <div key={grp} className="space-y-1">
              <div className="px-2.5 text-xs font-semibold text-slate-400">{grp}</div>
              {CMS_MODULES.filter((m) => m.group === grp).map((m) => {
                const Icon = m.icon;
                const isActive = activeModule === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectModule(m.id)}
                    className={`w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors text-left cursor-pointer ${
                      isActive
                        ? 'bg-[#0B1E38] text-white font-semibold'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{m.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </aside>

        <section className="lg:col-span-9 xl:col-span-10 min-w-0">
          {(activeModule === 'dashboard' || activeModule === 'reports') && (
            <CmsDashboardAndAnalytics
              mode={activeModule}
              cmsState={cmsState}
              volumes={volumes}
              disciplines={disciplines}
              onNavigateModule={handleSelectModule}
              onRefresh={fetchFullState}
              isRefreshing={refreshing}
            />
          )}

          {activeModule === 'research-dashboard' && (
            <CmsResearchDashboard
              cmsState={cmsState}
              volumes={volumes}
              disciplines={disciplines}
              onNavigateModule={handleSelectModule}
              onMutated={handleMutated}
              onError={showError}
              onRefresh={fetchFullState}
              isRefreshing={refreshing}
            />
          )}

          {activeModule === 'research-inventory' && (
            <CmsResearchInventoryDossier
              cmsState={cmsState}
              volumes={volumes}
              disciplines={disciplines}
              onMutated={handleMutated}
              onError={showError}
              onNavigateModule={handleSelectModule}
            />
          )}

          {activeModule === 'research-batches' && (
            <CmsResearchBatchStudio
              cmsState={cmsState}
              volumes={volumes}
              onMutated={handleMutated}
              onError={showError}
            />
          )}

          {(activeModule === 'volumes' ||
            activeModule === 'disciplines' ||
            activeModule === 'art-forms') && (
            <CmsVolumesAndTaxonomy
              mode={activeModule}
              cmsState={cmsState}
              volumes={volumes}
              disciplines={disciplines}
              onMutated={handleMutated}
              onError={showError}
            />
          )}

          {activeModule === 'countries' && (
            <CmsCountriesAndHeritage
              cmsState={cmsState}
              disciplines={disciplines}
              onMutated={handleMutated}
              onError={showError}
            />
          )}

          {activeModule === 'articles' && (
            <CmsArticleEditorModule
              cmsState={cmsState}
              volumes={volumes}
              disciplines={disciplines}
              onMutated={handleMutated}
              onError={showError}
            />
          )}

          {(activeModule === 'references' ||
            activeModule === 'assignments' ||
            activeModule === 'reviews') && (
            <CmsEditorialAndResearch
              mode={activeModule}
              cmsState={cmsState}
              volumes={volumes}
              disciplines={disciplines}
              onMutated={handleMutated}
              onError={showError}
            />
          )}

          {(activeModule === 'relationships' ||
            activeModule === 'search-index' ||
            activeModule === 'media') && (
            <CmsKnowledgeSearchMedia
              mode={activeModule}
              cmsState={cmsState}
              volumes={volumes}
              disciplines={disciplines}
              onMutated={handleMutated}
              onError={showError}
            />
          )}

          {activeModule === 'seo-discoverability' && (
            <CmsSeoDiscoverability
              cmsState={cmsState}
              volumes={volumes}
              disciplines={disciplines}
              onMutated={handleMutated}
              onError={showError}
            />
          )}

          {(activeModule === 'contributors' ||
            activeModule === 'contributor-verifications' ||
            activeModule === 'submissions-queue' ||
            activeModule === 'peer-reviews' ||
            activeModule === 'institutions-community') && (
            <CmsContributorsCollaboration
              mode={activeModule}
              cmsState={cmsState}
              volumes={volumes}
              onMutated={handleMutated}
              onError={showError}
            />
          )}

          {activeModule === 'settings' && (
            <CmsGovernanceAndSettings
              mode="settings"
              cmsState={cmsState}
              volumes={volumes}
              onMutated={handleMutated}
              onError={showError}
            />
          )}
        </section>
      </div>
    </div>
  );
};
