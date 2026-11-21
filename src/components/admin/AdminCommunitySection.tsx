import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  AwardNominationStatus,
  FeedbackStatus,
  UserAlertCategory,
  UserAlertPriority,
} from '../../types';
import { getArtistOceanId } from '../../utils/artistOceanId';
import { getVerificationSealSrc } from '../seals/MembershipSeal';
import {
  downloadCsv,
  downloadJson,
  formatAdminDate,
  formatAdminDateTime,
} from './adminTypes';
import {
  AlertTriangle,
  Award,
  Bell,
  Check,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Image as ImageIcon,
  MessageSquarePlus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';

interface AdminCommunitySectionProps {
  section: 'verifications' | 'nominations' | 'feedback' | 'alerts' | 'moderation' | 'system';
  initialAlertRecipientId?: string;
  onSendAlertToUser: (creatorId: string) => void;
}

export const AdminCommunitySection: React.FC<AdminCommunitySectionProps> = ({
  section,
  initialAlertRecipientId,
  onSendAlertToUser,
}) => {
  const {
    creators,
    creations,
    deleteCreation,
    verifications,
    reviewVerification,
    posts,
    deletePost,
    circles,
    deleteCircle,
    userAlerts,
    publishUserAlert,
    platformFeedback,
    updatePlatformFeedbackStatus,
    deletePlatformFeedback,
    awardNominations,
    updateAwardNominationStatus,
    deleteAwardNomination,
    deletedProfiles,
    clearDeletedProfilesLog,
    newsArticles,
    martItems,
    martOrders,
    navigateToProfile,
    resetToDefaults,
    deleteAllUserData,
    showToast,
  } = useApp();

  // Verifications filter
  const [verifFilter, setVerifFilter] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all');

  // Nominations filter & notes
  const [nomSearch, setNomSearch] = useState('');
  const [nomStatus, setNomStatus] = useState<'all' | AwardNominationStatus>('all');
  const [nomField, setNomField] = useState('all');
  const [draftNomNotes, setDraftNomNotes] = useState<Record<string, string>>({});

  // Feedback filter & notes
  const [fbSearch, setFbSearch] = useState('');
  const [fbStatus, setFbStatus] = useState<'all' | FeedbackStatus>('all');
  const [fbType, setFbType] = useState('all');
  const [draftFbNotes, setDraftFbNotes] = useState<Record<string, string>>({});

  // Alerts state (supports Single User OR Group Broadcast!)
  const [alertTargetMode, setAlertTargetMode] = useState<'single' | 'broadcast'>('single');
  const [alertRecipientId, setAlertRecipientId] = useState<string>(initialAlertRecipientId || '');
  const [alertBroadcastGroup, setAlertBroadcastGroup] = useState<
    'all' | 'verified' | 'prime' | 'unverified'
  >('all');
  const [alertRecipientSearch, setAlertRecipientSearch] = useState('');
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertCategory, setAlertCategory] = useState<UserAlertCategory>('account');
  const [alertPriority, setAlertPriority] = useState<UserAlertPriority>('normal');
  const [alertHistoryFilter, setAlertHistoryFilter] = useState('');

  // Sync recipient when jumped from another section
  React.useEffect(() => {
    if (initialAlertRecipientId) {
      setAlertTargetMode('single');
      setAlertRecipientId(initialAlertRecipientId);
    }
  }, [initialAlertRecipientId]);

  // Content Moderation sub-tab & search
  const [modSubTab, setModSubTab] = useState<'posts' | 'creations' | 'circles'>('posts');
  const [modSearch, setModSearch] = useState('');

  // System & Audit state
  const [deletedSearch, setDeletedSearch] = useState('');
  const [confirmSystemAction, setConfirmSystemAction] = useState<'reset' | 'wipe' | null>(null);

  // =========================================================================
  // 1. VERIFICATIONS
  // =========================================================================
  if (section === 'verifications') {
    const filteredVerifs = verifications.filter((v) =>
      verifFilter === 'all' ? true : v.status === verifFilter
    );
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Artist Verification Applications</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Review submitted credentials and grant or decline the official Artist Ocean Verified Seal.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 self-start">
            {(['all', 'pending', 'verified', 'rejected'] as const).map((st) => {
              const count =
                st === 'all'
                  ? verifications.length
                  : verifications.filter((v) => v.status === st).length;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setVerifFilter(st)}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                    verifFilter === st
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st} <span className="font-mono tabular-nums opacity-70">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredVerifs.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
            <ShieldCheck className="h-8 w-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-800">No verification applications in this queue</p>
            <p className="text-xs text-slate-500">
              When artists apply for official verification, their portfolio evidence and credentials appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredVerifs.map((v) => (
              <article
                key={v.id}
                className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{v.artistName}</h3>
                      <span className="text-xs text-slate-500">({v.applicantName})</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-xs font-semibold text-[#0A2566]">{v.primaryCategory}</span>
                    </div>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      Submitted {formatAdminDate(v.submittedAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <img
                      src={getVerificationSealSrc(v.status)}
                      alt={v.status}
                      className="h-9 w-9 rounded-full object-contain border border-slate-200 p-0.5 bg-white"
                    />
                    <span
                      className={`text-xs font-bold ${
                        v.status === 'verified'
                          ? 'text-emerald-700'
                          : v.status === 'rejected'
                          ? 'text-rose-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {v.status === 'verified'
                        ? 'Verified'
                        : v.status === 'pending'
                        ? 'Pending Review'
                        : 'Rejected'}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-500">Eligibility Grounds</div>
                  <div className="text-xs text-slate-800 leading-relaxed">
                    {v.reasons.join(' · ')}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-500">Portfolio &amp; Evidence Statement</div>
                  <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 rounded-lg p-3.5 border border-slate-100">
                    {v.evidenceNotes}
                  </p>
                </div>

                {v.evidenceUrl && (
                  <div className="text-xs text-slate-600 flex items-center gap-1.5">
                    <span>Reference URL:</span>
                    <a
                      href={v.evidenceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#0A2566] font-semibold hover:underline inline-flex items-center gap-1"
                    >
                      <span>{v.evidenceUrl}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}

                {v.status === 'pending' && (
                  <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => reviewVerification(v.id, 'rejected')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-rose-50 hover:border-rose-300 px-4 py-2 text-xs font-bold text-slate-700 hover:text-rose-700 cursor-pointer"
                    >
                      <XCircle className="h-4 w-4" />
                      <span>Decline</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => reviewVerification(v.id, 'verified')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A2566] hover:bg-[#071A48] px-4 py-2 text-xs font-bold text-[#ffffff] cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Approve &amp; Grant Verified Seal</span>
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 2. AWARDS NOMINATIONS
  // =========================================================================
  if (section === 'nominations') {
    const filteredNominations = awardNominations.filter((nom) => {
      if (nomStatus !== 'all' && nom.status !== nomStatus) return false;
      if (nomField !== 'all' && nom.discipline !== nomField) return false;
      const q = nomSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        nom.nomineeName.toLowerCase().includes(q) ||
        nom.nomineeAoId.toLowerCase().includes(q) ||
        nom.discipline.toLowerCase().includes(q) ||
        nom.location.toLowerCase().includes(q) ||
        nom.rationale.toLowerCase().includes(q) ||
        (nom.submittedByName || '').toLowerCase().includes(q)
      );
    });

    const uniqueFields = Array.from(new Set(awardNominations.map((n) => n.discipline))).sort();

    const exportNominations = () => {
      downloadCsv(
        `amar-ramesh-awards-nominations-${new Date().toISOString().slice(0, 10)}.csv`,
        ['ID', 'Nominee AO ID', 'Nominee Name', 'Discipline', 'Location', 'Status', 'Citation', 'Submitted By', 'Submitted At', 'Jury Note'],
        filteredNominations.map((n) => [
          n.id,
          n.nomineeAoId,
          n.nomineeName,
          n.discipline,
          n.location,
          n.status,
          n.rationale,
          n.submittedByName || 'Community Nominator',
          n.submittedAt,
          n.adminNote || '',
        ])
      );
      showToast(`Exported ${filteredNominations.length} nomination dossier(s) to CSV.`);
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Amar Ramesh Awards Nominations</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified AO ID nominations submitted from the AO Awards portal for jury evaluation and shortlisting.
            </p>
          </div>
          <button
            type="button"
            onClick={exportNominations}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <Download className="h-3.5 w-3.5 text-[#0A2566]" />
            <span>Export CSV ({filteredNominations.length})</span>
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 overflow-x-auto">
            {(['all', 'submitted', 'shortlisted', 'awarded', 'declined'] as const).map((st) => {
              const count =
                st === 'all'
                  ? awardNominations.length
                  : awardNominations.filter((n) => n.status === st).length;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setNomStatus(st)}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                    nomStatus === st
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st} <span className="font-mono tabular-nums opacity-70">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={nomSearch}
                onChange={(e) => setNomSearch(e.target.value)}
                placeholder="Search nominee, AO ID, citation..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50/60 focus:bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
              />
            </div>

            <select
              value={nomField}
              onChange={(e) => setNomField(e.target.value)}
              className="text-xs"
            >
              <option value="all">All Disciplines</option>
              {uniqueFields.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredNominations.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
            <Award className="h-8 w-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-800">No award nominations found</p>
            <p className="text-xs text-slate-500">
              Nominations submitted via the Amar Ramesh Awards page appear here immediately.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredNominations.map((nom) => {
              const noteVal =
                draftNomNotes[nom.id] !== undefined ? draftNomNotes[nom.id] : nom.adminNote || '';
              return (
                <article
                  key={nom.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="flex items-start gap-3">
                      {nom.nomineeAvatar ? (
                        <img
                          src={nom.nomineeAvatar}
                          alt={nom.nomineeName}
                          className="h-11 w-11 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="h-11 w-11 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold text-xs shrink-0">
                          {nom.nomineeName.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                          <span className="font-mono font-bold text-[#0A2566] tabular-nums">
                            {nom.nomineeAoId}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-slate-800">{nom.discipline}</span>
                          <span aria-hidden="true">·</span>
                          <span>{nom.location}</span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 mt-0.5">
                          {nom.nomineeName}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={nom.status}
                        onChange={(e) =>
                          updateAwardNominationStatus(
                            nom.id,
                            e.target.value as AwardNominationStatus,
                            noteVal.trim() || undefined
                          )
                        }
                        className="text-xs"
                      >
                        <option value="submitted">Submitted</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="awarded">Awarded</option>
                        <option value="declined">Declined</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => deleteAwardNomination(nom.id)}
                        className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-400 hover:text-rose-600 cursor-pointer"
                        title="Delete nomination"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-slate-500">Citation &amp; Body of Work</div>
                    <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                      {nom.rationale}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3 border-t border-slate-100 items-center">
                    <div className="lg:col-span-6 space-y-1.5 text-xs text-slate-500">
                      <div>
                        Nominated by{' '}
                        <strong className="text-slate-800">
                          {nom.submittedByName || 'Community Nominator'}
                        </strong>{' '}
                        · <span className="font-mono tabular-nums">{nom.submittedAt}</span>
                      </div>
                      {nom.nomineeProfileId && (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => navigateToProfile(nom.nomineeProfileId!)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 cursor-pointer"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>View Profile</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onSendAlertToUser(nom.nomineeProfileId!)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-[#0A2566] cursor-pointer"
                          >
                            <Bell className="h-3 w-3" />
                            <span>Notify Nominee</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-6 flex gap-2">
                      <input
                        type="text"
                        value={noteVal}
                        onChange={(e) =>
                          setDraftNomNotes((prev) => ({ ...prev, [nom.id]: e.target.value }))
                        }
                        placeholder="Internal jury note..."
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateAwardNominationStatus(nom.id, nom.status, noteVal.trim())
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0A2566] hover:bg-[#071A48] px-3 py-1.5 text-xs font-bold text-[#ffffff] cursor-pointer whitespace-nowrap"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Save Note</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 3. SUGGESTIONS & FEEDBACK
  // =========================================================================
  if (section === 'feedback') {
    const filteredFeedback = platformFeedback.filter((item) => {
      if (fbStatus !== 'all' && item.status !== fbStatus) return false;
      if (fbType !== 'all' && item.type !== fbType) return false;
      const q = fbSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        item.area.toLowerCase().includes(q)
      );
    });

    const exportFeedback = () => {
      downloadCsv(
        `artistocean-feedback-${new Date().toISOString().slice(0, 10)}.csv`,
        ['ID', 'Type', 'Area', 'Rating', 'Subject', 'Message', 'Sender', 'Email', 'Role', 'Status', 'Admin Note', 'Date'],
        filteredFeedback.map((f) => [
          f.id,
          f.type,
          f.area,
          f.rating ?? '',
          f.subject,
          f.message,
          f.name,
          f.email,
          f.role,
          f.status,
          f.adminNote || '',
          formatAdminDateTime(f.createdAt),
        ])
      );
      showToast(`Exported ${filteredFeedback.length} feedback item(s) to CSV.`);
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Community Suggestions &amp; Feedback</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Submissions received from the &ldquo;Why Artist Ocean?&rdquo; feedback form for product triage.
            </p>
          </div>
          <button
            type="button"
            onClick={exportFeedback}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <Download className="h-3.5 w-3.5 text-[#0A2566]" />
            <span>Export CSV ({filteredFeedback.length})</span>
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 overflow-x-auto">
            {(['all', 'new', 'reviewed', 'planned', 'resolved'] as const).map((st) => {
              const count =
                st === 'all'
                  ? platformFeedback.length
                  : platformFeedback.filter((f) => f.status === st).length;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFbStatus(st)}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                    fbStatus === st
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st} <span className="font-mono tabular-nums opacity-70">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={fbSearch}
                onChange={(e) => setFbSearch(e.target.value)}
                placeholder="Search sender, subject, message..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50/60 focus:bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
              />
            </div>

            <select
              value={fbType}
              onChange={(e) => setFbType(e.target.value)}
              className="text-xs"
            >
              <option value="all">All Types</option>
              <option value="Suggestion">Suggestion</option>
              <option value="Feedback">Feedback</option>
              <option value="Feature Request">Feature Request</option>
              <option value="Improvement">Improvement</option>
              <option value="Bug / Issue">Bug / Issue</option>
            </select>
          </div>
        </div>

        {filteredFeedback.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
            <MessageSquarePlus className="h-8 w-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-800">No feedback items found</p>
            <p className="text-xs text-slate-500">
              Suggestions submitted by artists and visitors appear here immediately.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredFeedback.map((item) => {
              const noteVal =
                draftFbNotes[item.id] !== undefined ? draftFbNotes[item.id] : item.adminNote || '';
              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                        <span className="font-mono font-bold text-[#0A2566] tabular-nums">
                          {item.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-800">{item.type}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.area}</span>
                        {typeof item.rating === 'number' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono font-semibold text-amber-700 tabular-nums">
                              Rating {item.rating}/5
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1">{item.subject}</h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          updatePlatformFeedbackStatus(
                            item.id,
                            e.target.value as FeedbackStatus,
                            noteVal.trim() || undefined
                          )
                        }
                        className="text-xs"
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="planned">Planned</option>
                        <option value="resolved">Resolved</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => deletePlatformFeedback(item.id)}
                        className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-400 hover:text-rose-600 cursor-pointer"
                        title="Delete entry"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {item.message}
                  </p>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3 border-t border-slate-100 items-center">
                    <div className="lg:col-span-6 text-xs text-slate-500 space-y-0.5">
                      <div>
                        From <strong className="text-slate-800">{item.name}</strong> ({item.role}) ·{' '}
                        <span className="font-mono">{item.email}</span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-400 tabular-nums">
                        {formatAdminDateTime(item.createdAt)}
                      </div>
                    </div>

                    <div className="lg:col-span-6 flex gap-2">
                      <input
                        type="text"
                        value={noteVal}
                        onChange={(e) =>
                          setDraftFbNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        placeholder="Add internal triage note..."
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updatePlatformFeedbackStatus(item.id, item.status, noteVal.trim())
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0A2566] hover:bg-[#071A48] px-3 py-1.5 text-xs font-bold text-[#ffffff] cursor-pointer whitespace-nowrap"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 4. USER ALERTS (SINGLE + GROUP BROADCAST)
  // =========================================================================
  if (section === 'alerts') {
    const filteredRecipients = creators.filter((c) => {
      const q = alertRecipientSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.artistName.toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        getArtistOceanId(c).toLowerCase().includes(q)
      );
    });

    const broadcastTargets = creators.filter((c) => {
      if (alertBroadcastGroup === 'verified') return c.verificationStatus === 'verified';
      if (alertBroadcastGroup === 'prime') return c.tier === 'prime';
      if (alertBroadcastGroup === 'unverified') return c.verificationStatus !== 'verified';
      return true;
    });

    const selectedRecipient = creators.find((c) => c.id === alertRecipientId) || null;

    const handleSendAlert = (e: React.FormEvent) => {
      e.preventDefault();
      if (!alertTitle.trim() || !alertMessage.trim()) {
        showToast('Please enter both an Alert Subject and Message.');
        return;
      }

      if (alertTargetMode === 'single') {
        if (!alertRecipientId) {
          showToast('Please select a recipient member first.');
          return;
        }
        publishUserAlert({
          recipientProfileId: alertRecipientId,
          title: alertTitle.trim(),
          message: alertMessage.trim(),
          category: alertCategory,
          priority: alertPriority,
        });
      } else {
        if (broadcastTargets.length === 0) {
          showToast('No members match the chosen broadcast segment.');
          return;
        }
        broadcastTargets.forEach((member) => {
          publishUserAlert({
            recipientProfileId: member.id,
            title: alertTitle.trim(),
            message: alertMessage.trim(),
            category: alertCategory,
            priority: alertPriority,
          });
        });
        showToast(`Broadcast alert delivered to ${broadcastTargets.length} member(s).`);
      }

      setAlertTitle('');
      setAlertMessage('');
    };

    const filteredHistory = userAlerts.filter((a) => {
      const q = alertHistoryFilter.trim().toLowerCase();
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.message.toLowerCase().includes(q) ||
        (a.recipientName || '').toLowerCase().includes(q)
      );
    });

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Account Alerts &amp; Targeted Broadcasts</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Send direct account notifications to an individual user or broadcast to an entire member segment.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 5 Cols: Target Selector */}
          <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="inline-flex w-full items-center gap-1 p-1 rounded-lg bg-slate-100">
              <button
                type="button"
                onClick={() => setAlertTargetMode('single')}
                className={`flex-1 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                  alertTargetMode === 'single'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Single Member
              </button>
              <button
                type="button"
                onClick={() => setAlertTargetMode('broadcast')}
                className={`flex-1 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                  alertTargetMode === 'broadcast'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Group Broadcast
              </button>
            </div>

            {alertTargetMode === 'single' ? (
              <>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={alertRecipientSearch}
                    onChange={(e) => setAlertRecipientSearch(e.target.value)}
                    placeholder="Find member by name, AO ID, email..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/60 focus:bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
                  />
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 border border-slate-100 rounded-lg">
                  {filteredRecipients.map((u) => {
                    const isSelected = alertRecipientId === u.id;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => setAlertRecipientId(u.id)}
                        className={`w-full flex items-center justify-between gap-2.5 p-2.5 text-left transition-colors cursor-pointer ${
                          isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={u.avatar}
                            alt={u.artistName || u.name}
                            className="h-8 w-8 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 truncate">
                              {u.artistName || u.name}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 truncate tabular-nums">
                              {getArtistOceanId(u)}
                            </div>
                          </div>
                        </div>
                        {isSelected && <CheckCircle2 className="h-4 w-4 text-[#0A2566] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-600">
                  Choose which segment of registered Artist Ocean members should receive this account alert:
                </p>
                {(
                  [
                    { id: 'all', label: 'All Registered Members', count: creators.length },
                    {
                      id: 'verified',
                      label: 'Verified Seal Artists Only',
                      count: creators.filter((c) => c.verificationStatus === 'verified').length,
                    },
                    {
                      id: 'prime',
                      label: 'Prime Members Only',
                      count: creators.filter((c) => c.tier === 'prime').length,
                    },
                    {
                      id: 'unverified',
                      label: 'Pending / Unverified Members',
                      count: creators.filter((c) => c.verificationStatus !== 'verified').length,
                    },
                  ] as const
                ).map((seg) => (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => setAlertBroadcastGroup(seg.id)}
                    className={`w-full flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                      alertBroadcastGroup === seg.id
                        ? 'border-[#0A2566] bg-[#EFF6FF] text-[#0A2566] font-bold'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold'
                    }`}
                  >
                    <span>{seg.label}</span>
                    <span className="font-mono tabular-nums">{seg.count} users</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right 7 Cols: Alert Composer */}
          <form
            onSubmit={handleSendAlert}
            className="xl:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Compose Account Alert</h3>
              <span className="text-xs font-semibold text-[#0A2566]">
                {alertTargetMode === 'single'
                  ? selectedRecipient
                    ? `To: ${selectedRecipient.artistName || selectedRecipient.name}`
                    : 'Select a member on the left'
                  : `Broadcast to ${broadcastTargets.length} member(s)`}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                {
                  label: 'Verification Approved',
                  cat: 'verification' as UserAlertCategory,
                  prio: 'high' as UserAlertPriority,
                  title: 'Your Artist Ocean Verification Status Updated',
                  message:
                    'Your Artist Ocean verification review has been updated by our staff team. Visit your profile to inspect your official Verification Seal.',
                },
                {
                  label: 'Awards Call Open',
                  cat: 'announcement' as UserAlertCategory,
                  prio: 'high' as UserAlertPriority,
                  title: 'Amar Ramesh Awards 2026 Nominations Open',
                  message:
                    'Submissions are now open for registered AO Professional Artists. Visit the AO Awards page to nominate deserving creators.',
                },
                {
                  label: 'Security Check',
                  cat: 'security' as UserAlertCategory,
                  prio: 'urgent' as UserAlertPriority,
                  title: 'Action Required: Verify Your Account Credentials',
                  message:
                    'Please review your registered email, phone number, and linked social accounts in My Credentials to keep your profile secure.',
                },
              ].map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => {
                    setAlertCategory(tpl.cat);
                    setAlertPriority(tpl.prio);
                    setAlertTitle(tpl.title);
                    setAlertMessage(tpl.message);
                  }}
                  className="rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 cursor-pointer"
                >
                  + {tpl.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 block">Category</label>
                <select
                  value={alertCategory}
                  onChange={(e) => setAlertCategory(e.target.value as UserAlertCategory)}
                  className="w-full text-xs"
                >
                  <option value="account">Account Info</option>
                  <option value="verification">Verification</option>
                  <option value="prime">Prime Membership</option>
                  <option value="action_required">Action Required</option>
                  <option value="security">Security</option>
                  <option value="announcement">Admin Notice</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 block">Priority</label>
                <select
                  value={alertPriority}
                  onChange={(e) => setAlertPriority(e.target.value as UserAlertPriority)}
                  className="w-full text-xs"
                >
                  <option value="normal">Standard</option>
                  <option value="high">High Priority</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 block">Subject *</label>
              <input
                type="text"
                required
                value={alertTitle}
                onChange={(e) => setAlertTitle(e.target.value)}
                placeholder="Clear, concise alert subject..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 block">Message *</label>
              <textarea
                rows={4}
                required
                value={alertMessage}
                onChange={(e) => setAlertMessage(e.target.value)}
                placeholder="Write the exact details to deliver to the recipient's Alerts inbox..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566] leading-relaxed"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0A2566] hover:bg-[#071A48] px-5 py-2.5 text-xs font-bold text-[#ffffff] cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>
                  {alertTargetMode === 'single'
                    ? 'Send Account Alert'
                    : `Broadcast to ${broadcastTargets.length} Member(s)`}
                </span>
              </button>
            </div>
          </form>
        </div>

        {/* Delivery Audit Log */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50">
            <h3 className="text-sm font-bold text-slate-900">
              Published Alerts Log ({userAlerts.length})
            </h3>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={alertHistoryFilter}
                onChange={(e) => setAlertHistoryFilter(e.target.value)}
                placeholder="Filter delivery history..."
                className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-200 text-[11px] font-bold text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Recipient</th>
                  <th className="px-3 py-2.5">Subject &amp; Message</th>
                  <th className="px-3 py-2.5">Priority</th>
                  <th className="px-3 py-2.5">State</th>
                  <th className="px-4 py-2.5 text-right">Sent At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                      No published alerts match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredHistory.slice(0, 30).map((alert) => {
                    const recipient = creators.find((c) => c.id === alert.recipientProfileId);
                    return (
                      <tr key={alert.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                          {recipient?.artistName || alert.recipientName || 'Member'}
                        </td>
                        <td className="px-3 py-3 max-w-md">
                          <div className="font-semibold text-slate-900">{alert.title}</div>
                          <div className="text-[11px] text-slate-500 line-clamp-1">
                            {alert.message}
                          </div>
                        </td>
                        <td className="px-3 py-3 capitalize font-semibold">
                          <span
                            className={
                              alert.priority === 'urgent'
                                ? 'text-rose-700'
                                : alert.priority === 'high'
                                ? 'text-amber-700'
                                : 'text-slate-600'
                            }
                          >
                            {alert.priority}
                          </span>
                        </td>
                        <td className="px-3 py-3 font-semibold">
                          {alert.isDeleted ? (
                            <span className="text-slate-400">Dismissed</span>
                          ) : alert.isRead ? (
                            <span className="text-emerald-700">Read</span>
                          ) : (
                            <span className="text-rose-700">Unread</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-[11px] text-slate-500 tabular-nums whitespace-nowrap">
                          {formatAdminDateTime(alert.createdAt)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 5. CONTENT, CREATIONS & CIRCLES MODERATION
  // =========================================================================
  if (section === 'moderation') {
    const q = modSearch.trim().toLowerCase();
    const filteredPosts = posts.filter((p) => {
      if (!q) return true;
      const author = creators.find((c) => c.id === p.creatorId);
      return (
        p.text.toLowerCase().includes(q) ||
        (author?.artistName || '').toLowerCase().includes(q)
      );
    });
    const filteredCreations = creations.filter((cr) => {
      if (!q) return true;
      const owner = creators.find((c) => c.id === cr.creatorId);
      return (
        cr.title.toLowerCase().includes(q) ||
        cr.category.toLowerCase().includes(q) ||
        (owner?.artistName || '').toLowerCase().includes(q)
      );
    });
    const filteredCircles = circles.filter((cl) => {
      if (!q) return true;
      return (
        cl.name.toLowerCase().includes(q) ||
        cl.description.toLowerCase().includes(q) ||
        cl.creatorName.toLowerCase().includes(q)
      );
    });

    return (
      <div className="space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Content, Portfolio &amp; Circles Moderation</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Inspect and moderate AO Wall posts, uploaded creator artworks, and community creative circles.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 self-start">
            <button
              type="button"
              onClick={() => setModSubTab('posts')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
                modSubTab === 'posts'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Wall Posts ({posts.length})
            </button>
            <button
              type="button"
              onClick={() => setModSubTab('creations')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
                modSubTab === 'creations'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Creations Gallery ({creations.length})
            </button>
            <button
              type="button"
              onClick={() => setModSubTab('circles')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
                modSubTab === 'circles'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Circles ({circles.length})
            </button>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={modSearch}
              onChange={(e) => setModSearch(e.target.value)}
              placeholder={`Search ${modSubTab}...`}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/60 focus:bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
            />
          </div>
        </div>

        {modSubTab === 'posts' && (
          <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
            {filteredPosts.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500">No feed posts match your query.</div>
            ) : (
              filteredPosts.map((post) => {
                const author = creators.find((c) => c.id === post.creatorId);
                return (
                  <div
                    key={post.id}
                    className="px-5 py-4 flex items-start justify-between gap-4 hover:bg-slate-50/60"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-slate-900">
                          {author?.artistName || 'Unknown Creator'}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {formatAdminDate(post.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed line-clamp-2">
                        {post.text}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => deletePost(post.id)}
                      className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                      title="Delete post"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}

        {modSubTab === 'creations' && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredCreations.length === 0 ? (
              <div className="md:col-span-2 xl:col-span-3 rounded-xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
                No creations match your query.
              </div>
            ) : (
              filteredCreations.map((cr) => {
                const owner = creators.find((c) => c.id === cr.creatorId);
                return (
                  <div
                    key={cr.id}
                    className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col"
                  >
                    <div className="h-40 w-full bg-slate-100 overflow-hidden">
                      {cr.mediaUrl ? (
                        <img
                          src={cr.mediaUrl}
                          alt={cr.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-slate-300">
                          <ImageIcon className="h-8 w-8" />
                        </div>
                      )}
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <div className="text-[11px] text-slate-500">
                          {cr.category} · {cr.year}
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 mt-0.5 truncate">
                          {cr.title}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          By {owner?.artistName || 'Creator'}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                        <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                          {cr.likesCount} likes
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteCreation(cr.id)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {modSubTab === 'circles' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCircles.length === 0 ? (
              <div className="md:col-span-2 rounded-xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
                No circles match your query.
              </div>
            ) : (
              filteredCircles.map((cl) => (
                <div
                  key={cl.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="text-[11px] font-semibold text-[#0A2566]">{cl.category}</div>
                    <h4 className="text-sm font-bold text-slate-900">{cl.name}</h4>
                    <p className="text-xs text-slate-600 line-clamp-2">{cl.description}</p>
                    <div className="text-[11px] text-slate-500 pt-1 tabular-nums">
                      {cl.memberCount.toLocaleString()} members · Created by {cl.creatorName}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCircle(cl.id)}
                    className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                    title="Delete circle"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 6. AUDIT LOG & SYSTEM DATA GOVERNANCE
  // =========================================================================
  const filteredDeleted = deletedProfiles.filter((d) => {
    const q = deletedSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.artistName.toLowerCase().includes(q) ||
      d.aoId.toLowerCase().includes(q) ||
      (d.email || '').toLowerCase().includes(q)
    );
  });

  const handleExportFullJson = () => {
    downloadJson(`artistocean-admin-snapshot-${new Date().toISOString().slice(0, 10)}.json`, {
      exportedAt: new Date().toISOString(),
      counts: {
        creators: creators.length,
        verifications: verifications.length,
        newsArticles: newsArticles.length,
        awardNominations: awardNominations.length,
        platformFeedback: platformFeedback.length,
        martItems: martItems.length,
        martOrders: martOrders.length,
        posts: posts.length,
        circles: circles.length,
        deletedProfiles: deletedProfiles.length,
      },
      creators,
      verifications,
      newsArticles,
      awardNominations,
      platformFeedback,
      martItems,
      martOrders,
      deletedProfiles,
    });
    showToast('Downloaded full Artist Ocean platform JSON snapshot.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Audit Log &amp; Platform Data Governance</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Inspect permanently erased profiles, export full platform JSON backups, or restore baseline sample data.
        </p>
      </div>

      {/* Platform Data Tools */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Database className="h-4 w-4 text-[#0A2566]" />
              <span>Export Platform Backup</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Download a structured JSON backup of all creators, awards nominations, AO News Room posts, feedback, and AO Mart records.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportFullJson}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0A2566] hover:bg-[#071A48] px-4 py-2 text-xs font-bold text-[#ffffff] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download JSON Snapshot</span>
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <RefreshCw className="h-4 w-4 text-amber-600" />
              <span>Reset Demo Dataset</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Restores all initial curated sample creators, circles, news articles, and AO Mart items to default state.
            </p>
          </div>
          {confirmSystemAction === 'reset' ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetToDefaults();
                  setConfirmSystemAction(null);
                }}
                className="flex-1 rounded-lg bg-amber-600 hover:bg-amber-700 px-3 py-2 text-xs font-bold text-[#ffffff] cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmSystemAction(null)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmSystemAction('reset')}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 px-4 py-2 text-xs font-bold text-amber-900 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Reset Demo Data</span>
            </button>
          )}
        </div>

        <div className="rounded-xl border border-rose-200 bg-white p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-rose-800">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              <span>Purge All User Data</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Clears all client-stored user accounts, creations, posts, and custom records to a clean empty baseline.
            </p>
          </div>
          {confirmSystemAction === 'wipe' ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  deleteAllUserData();
                  showToast('All user data cleared to clean baseline.');
                  setConfirmSystemAction(null);
                }}
                className="flex-1 rounded-lg bg-rose-600 hover:bg-rose-700 px-3 py-2 text-xs font-bold text-[#ffffff] cursor-pointer"
              >
                Confirm Purge
              </button>
              <button
                type="button"
                onClick={() => setConfirmSystemAction(null)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmSystemAction('wipe')}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 px-4 py-2 text-xs font-bold text-rose-800 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete All User Data</span>
            </button>
          )}
        </div>
      </div>

      {/* Deleted Profiles Audit Log */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Deleted Profiles Audit Log ({deletedProfiles.length})
            </h3>
            <p className="text-[11px] text-slate-500">
              Permanent audit record of removed profiles and purged artifact counts
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={deletedSearch}
                onChange={(e) => setDeletedSearch(e.target.value)}
                placeholder="Search deleted profiles..."
                className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
              />
            </div>
            {deletedProfiles.length > 0 && (
              <button
                type="button"
                onClick={clearDeletedProfilesLog}
                className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer whitespace-nowrap"
              >
                Clear Log
              </button>
            )}
          </div>
        </div>

        {filteredDeleted.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Users className="h-7 w-7 text-slate-300 mx-auto" />
            <p className="text-xs font-semibold text-slate-700">
              {deletedProfiles.length === 0
                ? 'No deleted profiles recorded yet.'
                : 'No deleted profiles match your search.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-200 text-[11px] font-bold text-slate-500">
                <tr>
                  <th className="px-4 py-3">Profile &amp; AO ID</th>
                  <th className="px-3 py-3">Role &amp; Email</th>
                  <th className="px-3 py-3">Purged Counts</th>
                  <th className="px-3 py-3">Reason</th>
                  <th className="px-4 py-3 text-right">Deleted At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDeleted.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{d.artistName || d.name}</div>
                      <div className="text-[11px] font-mono text-rose-700 tabular-nums">
                        {d.aoId}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="text-slate-800 font-medium">
                        {d.userType} · {d.primaryCategory}
                      </div>
                      {d.email && (
                        <div className="text-[11px] font-mono text-slate-500">{d.email}</div>
                      )}
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-slate-600 tabular-nums">
                      {d.removedCounts.creations} works · {d.removedCounts.posts} posts ·{' '}
                      {d.removedCounts.socialLinks} links
                    </td>
                    <td className="px-3 py-3 text-slate-600 max-w-xs truncate">
                      {d.reason || 'Account deletion'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[11px] text-slate-500 tabular-nums whitespace-nowrap">
                      {formatAdminDateTime(d.deletedAt)} · {d.deletedBy === 'admin' ? 'Admin' : 'Self'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
