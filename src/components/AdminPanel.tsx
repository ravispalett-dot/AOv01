import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Search,
  Trash2,
  ExternalLink,
  Ban,
  Star,
  RefreshCw,
  Bell,
  Send,
  UserCheck,
  Clock,
} from 'lucide-react';
import { getVerificationSealSrc, isIndividualProfileForSeal } from './seals/MembershipSeal';
import { UserAlertCategory, UserAlertPriority } from '../types';
import { getArtistOceanId } from '../utils/artistOceanId';

export const AdminPanel: React.FC = () => {
  const {
    creators,
    verifications,
    reviewVerification,
    updateCreatorProfile,
    toggleFeatureCreator,
    toggleSuspendCreator,
    deletePost,
    posts,
    circles,
    deleteCircle,
    navigateToProfile,
    resetToDefaults,
    deleteAllUserData,
    deletedProfiles,
    clearDeletedProfilesLog,
    userAlerts,
    publishUserAlert,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'verifications' | 'creators' | 'alerts' | 'posts' | 'circles' | 'deleted'>('verifications');
  const [searchQuery, setSearchQuery] = useState('');
  const [deletedSearchQuery, setDeletedSearchQuery] = useState('');

  // Push User Alert Composer State
  const [alertRecipientId, setAlertRecipientId] = useState<string>('');
  const [alertTitle, setAlertTitle] = useState<string>('');
  const [alertMessage, setAlertMessage] = useState<string>('');
  const [alertCategory, setAlertCategory] = useState<UserAlertCategory>('account');
  const [alertPriority, setAlertPriority] = useState<UserAlertPriority>('normal');
  const [alertHistoryFilter, setAlertHistoryFilter] = useState<string>('');
  const [alertRecipientSearch, setAlertRecipientSearch] = useState<string>('');

  const handleOpenAlertForUser = (creatorId: string) => {
    setAlertRecipientId(creatorId);
    setActiveTab('alerts');
  };

  const handlePublishUserAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertRecipientId) {
      showToast('Please select a user to send this alert to.');
      return;
    }
    if (!alertTitle.trim() || !alertMessage.trim()) {
      showToast('Please enter both an alert title and message.');
      return;
    }
    const published = publishUserAlert({
      recipientProfileId: alertRecipientId,
      title: alertTitle,
      message: alertMessage,
      category: alertCategory,
      priority: alertPriority,
    });
    if (published) {
      setAlertTitle('');
      setAlertMessage('');
      setAlertCategory('account');
      setAlertPriority('normal');
    }
  };

  const selectedAlertRecipient = creators.find((c) => c.id === alertRecipientId) || null;
  const filteredAlertRecipients = creators.filter((c) => {
    const q = alertRecipientSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.artistName.toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      getArtistOceanId(c).toLowerCase().includes(q)
    );
  });

  const filteredPublishedAlerts = userAlerts.filter((a) => {
    const q = alertHistoryFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      a.title.toLowerCase().includes(q) ||
      a.message.toLowerCase().includes(q) ||
      (a.recipientName || '').toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q)
    );
  });

  // Dashboard Stats matching active application data
  const totalUsers = creators.length;
  const totalCreators = creators.length;
  const verifiedCount = creators.filter((c) => c.verificationStatus === 'verified').length;
  const primeCount = creators.filter((c) => c.tier === 'prime').length;
  const pendingVerifications = verifications.filter((v) => v.status === 'pending');
  const reportsCount = 0;

  const filteredCreators = creators.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.artistName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.locality.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredDeletedProfiles = deletedProfiles.filter((d) => {
    const q = deletedSearchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.artistName.toLowerCase().includes(q) ||
      d.aoId.toLowerCase().includes(q) ||
      (d.email || '').toLowerCase().includes(q) ||
      d.userType.toLowerCase().includes(q) ||
      d.primaryCategory.toLowerCase().includes(q) ||
      (d.reason || '').toLowerCase().includes(q)
    );
  });

  return (
    <div
      className="min-h-screen text-neutral-100 py-10 transition-colors duration-300"
      style={{ backgroundColor: 'var(--canvas-bg, #002063)' }}
    >
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <h1
                className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl text-white tracking-wide"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Platform Admin Console
              </h1>
              <p className="text-xs text-neutral-400">
                Artistocean staff control center for identity verification, moderation, and creator health
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                deleteAllUserData();
                showToast('All user data deleted. Clean baseline ready.');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-900/60 bg-rose-950/40 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:text-white hover:bg-rose-900/60 transition-colors cursor-pointer"
              title="Delete all user data and clear all storage"
            >
              <Trash2 className="h-3.5 w-3.5 text-rose-400" />
              <span>Delete All User Data</span>
            </button>
            <button
              onClick={resetToDefaults}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-neutral-300 hover:text-white hover:border-neutral-700 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5 text-neutral-400" />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </div>

        {/* Metric Cards (Screen 15 Specifications) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4">
            <span className="text-[11px] text-neutral-400">Total Users</span>
            <div className="font-display text-2xl font-bold text-white font-mono tabular-nums mt-1">
              {totalUsers.toLocaleString()}
            </div>
          </div>

          <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4">
            <span className="text-[11px] text-neutral-400">Creators</span>
            <div className="font-display text-2xl font-bold text-white font-mono tabular-nums mt-1">
              {totalCreators.toLocaleString()}
            </div>
          </div>

          <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4">
            <span className="text-[11px] text-neutral-400">Verified</span>
            <div className="font-display text-2xl font-bold text-cyan-400 font-mono tabular-nums mt-1">
              {verifiedCount}
            </div>
          </div>

          <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4">
            <span className="text-[11px] text-neutral-400">Prime Members</span>
            <div className="font-display text-2xl font-bold text-amber-400 font-mono tabular-nums mt-1">
              {primeCount}
            </div>
          </div>

          <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4">
            <span className="text-[11px] text-neutral-400">Pending Review</span>
            <div className="font-display text-2xl font-bold text-rose-400 font-mono tabular-nums mt-1">
              {pendingVerifications.length}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('alerts')}
            className="rounded-xl border border-cyan-800/60 bg-cyan-950/30 hover:bg-cyan-950/50 p-4 text-left transition-colors cursor-pointer"
          >
            <span className="text-[11px] text-cyan-300">Published Alerts</span>
            <div className="font-display text-2xl font-bold text-cyan-400 font-mono tabular-nums mt-1">
              {userAlerts.length}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('deleted')}
            className="rounded-xl border border-rose-900/60 bg-rose-950/30 hover:bg-rose-950/50 p-4 text-left transition-colors cursor-pointer"
          >
            <span className="text-[11px] text-rose-300">Deleted Profiles</span>
            <div className="font-display text-2xl font-bold text-rose-400 font-mono tabular-nums mt-1">
              {deletedProfiles.length}
            </div>
          </button>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap items-center gap-2 border-b border-neutral-800 pb-3">
          <button
            onClick={() => setActiveTab('verifications')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === 'verifications'
                ? 'bg-neutral-800 text-white'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <span>Pending Verifications</span>
            <span className="font-mono text-cyan-400">({verifications.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('creators')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'creators'
                ? 'bg-neutral-800 text-white'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Manage Creators &amp; Users ({creators.length})
          </button>

          <button
            onClick={() => setActiveTab('alerts')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'alerts'
                ? 'bg-cyan-600 text-white'
                : 'text-cyan-300 hover:text-white hover:bg-cyan-950/60'
            }`}
          >
            <Bell className="h-3.5 w-3.5" />
            <span>Push User Alerts</span>
            <span className="font-mono">({userAlerts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('posts')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'posts'
                ? 'bg-neutral-800 text-white'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Content Moderation ({posts.length} Posts)
          </button>

          <button
            onClick={() => setActiveTab('circles')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'circles'
                ? 'bg-neutral-800 text-white'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Manage Circles ({circles.length})
          </button>

          <button
            onClick={() => setActiveTab('deleted')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'deleted'
                ? 'bg-rose-600 text-white'
                : 'text-rose-300 hover:text-white hover:bg-rose-950/60'
            }`}
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Deleted Profiles</span>
            <span className="font-mono">({deletedProfiles.length})</span>
          </button>
        </div>

        {/* TAB 1: PENDING VERIFICATIONS */}
        {activeTab === 'verifications' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">
                Pending Artist Verification Applications
              </h2>
              <span className="text-xs text-neutral-400">
                Grant or decline the official 🔵 Verified badge
              </span>
            </div>

            {verifications.length === 0 ? (
              <div className="rounded-2xl border border-neutral-850 bg-neutral-900/40 p-8 text-center text-sm text-neutral-400">
                No pending applications currently in queue.
              </div>
            ) : (
              <div className="space-y-4">
                {verifications.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-850 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-display font-bold text-white text-base">
                            {v.artistName}
                          </h4>
                          <span className="text-xs text-neutral-400">({v.applicantName})</span>
                          <span className="text-xs font-mono text-cyan-400">· {v.primaryCategory}</span>
                        </div>
                        <p className="text-[11px] text-neutral-500 mt-0.5">
                          Submitted on {new Date(v.submittedAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <img
                          src={getVerificationSealSrc(v.status)}
                          alt={v.status === 'verified' ? 'Verified Seal' : 'Verification in Progress'}
                          className="h-9 w-9 rounded-full object-contain bg-white p-0.5 shadow-sm"
                        />
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                            v.status === 'verified'
                              ? 'bg-cyan-500/20 text-cyan-300'
                              : v.status === 'rejected'
                              ? 'bg-rose-500/20 text-rose-400'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {v.status === 'verified' ? 'Verified' : v.status === 'pending' ? 'Verification in Progress' : v.status}
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider block mb-1">
                        Eligibility Grounds:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {v.reasons.map((r, i) => (
                          <span
                            key={i}
                            className="rounded-lg bg-neutral-950 px-2.5 py-1 text-xs text-neutral-300 border border-neutral-800"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider block mb-1">
                        Evidence / Portfolio Statement:
                      </span>
                      <p className="text-xs text-neutral-300 leading-relaxed bg-neutral-950 p-3 rounded-xl border border-neutral-850">
                        {v.evidenceNotes}
                      </p>
                    </div>

                    {v.evidenceUrl && (
                      <div className="text-xs text-neutral-400 flex items-center gap-1.5">
                        <span>External documentation:</span>
                        <a
                          href={v.evidenceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-cyan-400 hover:underline flex items-center gap-1"
                        >
                          <span>{v.evidenceUrl}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}

                    {v.status === 'pending' && (
                      <div className="flex items-center gap-3 pt-3 border-t border-neutral-850 justify-end">
                        <button
                          onClick={() => reviewVerification(v.id, 'rejected')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2 text-xs font-semibold text-neutral-300 hover:text-rose-400 hover:border-rose-900"
                        >
                          <XCircle className="h-4 w-4" />
                          <span>Reject Application</span>
                        </button>

                        <button
                          onClick={() => reviewVerification(v.id, 'verified')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-black hover:bg-cyan-400 transition-colors"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Approve & Grant 🔵 Verified Badge</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MANAGE CREATORS */}
        {activeTab === 'creators' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-white">
                Creator Directory & Suspension Controls
              </h2>

              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search creator..."
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-900 pl-9 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-neutral-800">
              <table className="w-full text-left text-xs text-neutral-300">
                <thead className="bg-neutral-900 text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800">
                  <tr>
                    <th className="px-4 py-3">Creator</th>
                    <th className="px-4 py-3">Discipline</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Tier</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-850">
                  {filteredCreators.map((c) => (
                    <tr key={c.id} className="hover:bg-neutral-900/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="relative shrink-0">
                            <img
                              src={c.avatar}
                              alt={c.name}
                              className="h-8 w-8 rounded-lg object-cover"
                            />
                            {isIndividualProfileForSeal(c.profileType, c.userType) && (
                              <img
                                src={getVerificationSealSrc(c.verificationStatus)}
                                alt=""
                                className="absolute -bottom-1.5 -right-1.5 h-4.5 w-4.5 rounded-full bg-white p-0.5 object-contain shadow-xs"
                                title={
                                  c.verificationStatus === 'verified'
                                    ? 'Verified Seal'
                                    : 'Verification in Progress Seal'
                                }
                              />
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-white flex items-center gap-1">
                              {c.artistName}
                              {c.verificationStatus === 'verified' && (
                                <span className="text-cyan-400">🔵</span>
                              )}
                            </div>
                            <div className="text-[11px] text-neutral-500">
                              {c.name} · {c.userType || 'Creator'} ({c.profileType || 'Individual'})
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">{c.primaryCategory}</td>
                      <td className="px-4 py-3">{c.locality}, {c.country}</td>

                      <td className="px-4 py-3">
                        <span
                          className={`font-semibold ${
                            c.tier === 'prime' ? 'text-cyan-400' : 'text-neutral-400'
                          }`}
                        >
                          {c.tier.toUpperCase()}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        {c.isSuspended ? (
                          <span className="text-rose-400 font-semibold">Suspended</span>
                        ) : c.verificationStatus === 'verified' ? (
                          <span className="text-emerald-400 font-semibold">Verified Seal</span>
                        ) : (
                          <span className="text-amber-300 font-semibold">Verification in Progress</span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right space-x-2">
                        {isIndividualProfileForSeal(c.profileType, c.userType) && (
                          <button
                            onClick={() =>
                              updateCreatorProfile(c.id, {
                                verificationStatus:
                                  c.verificationStatus === 'verified' ? 'pending' : 'verified',
                              })
                            }
                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors ${
                              c.verificationStatus === 'verified'
                                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                                : 'border-amber-500/50 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                            }`}
                            title={
                              c.verificationStatus === 'verified'
                                ? 'Revert to Verification in Progress Seal'
                                : 'Approve & Replace with Verified Seal'
                            }
                          >
                            {c.verificationStatus === 'verified' ? '✓ Verified' : 'Verify Now'}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleOpenAlertForUser(c.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 text-[11px] font-bold transition-colors cursor-pointer"
                          title={`Push an account alert to ${c.artistName || c.name}`}
                        >
                          <Bell className="h-3 w-3" />
                          <span>Send Alert</span>
                        </button>

                        <button
                          onClick={() => toggleFeatureCreator(c.id)}
                          className={`p-1.5 rounded-lg border text-xs transition-colors ${
                            c.isFeatured
                              ? 'border-amber-500/50 bg-amber-500/10 text-amber-300'
                              : 'border-neutral-800 text-neutral-400 hover:text-white'
                          }`}
                          title="Toggle Featured Creator"
                        >
                          <Star className="h-3.5 w-3.5" />
                        </button>

                        <button
                          onClick={() => toggleSuspendCreator(c.id)}
                          className={`p-1.5 rounded-lg border text-xs transition-colors ${
                            c.isSuspended
                              ? 'border-emerald-500/50 text-emerald-400'
                              : 'border-neutral-800 text-rose-400 hover:bg-rose-500/10'
                          }`}
                          title={c.isSuspended ? 'Reactivate Account' : 'Suspend Account'}
                        >
                          <Ban className="h-3.5 w-3.5" />
                        </button>

                        <button
                          onClick={() => navigateToProfile(c.id)}
                          className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white font-medium text-[11px]"
                        >
                          Profile
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: CONTENT MODERATION */}
        {activeTab === 'posts' && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              Recent Feed Posts Moderation
            </h2>

            <div className="space-y-3">
              {posts.map((post) => {
                const author = creators.find((c) => c.id === post.creatorId);
                return (
                  <div
                    key={post.id}
                    className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-white text-xs">
                          {author?.artistName || 'Unknown Creator'}
                        </span>
                        <span className="text-[10px] text-neutral-500">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-300 line-clamp-2">{post.text}</p>
                    </div>

                    <button
                      onClick={() => deletePost(post.id)}
                      className="p-2 rounded-lg text-neutral-400 hover:text-rose-400 hover:bg-neutral-800 transition-colors"
                      title="Remove post"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: CIRCLES MANAGEMENT */}
        {activeTab === 'circles' && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              Platform Circles Governance
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {circles.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4 flex items-start justify-between gap-3"
                >
                  <div>
                    <h4 className="font-bold text-white text-sm">{c.name}</h4>
                    <p className="text-xs text-neutral-400 mt-1 line-clamp-2">{c.description}</p>
                    <div className="text-[11px] text-neutral-500 mt-2">
                      {c.memberCount.toLocaleString()} members · By {c.creatorName}
                    </div>
                  </div>

                  <button
                    onClick={() => deleteCircle(c.id)}
                    className="p-2 rounded-lg text-neutral-400 hover:text-rose-400 hover:bg-neutral-800 transition-colors"
                    title="Remove circle"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: DELETED PROFILES TRACKING */}
        {activeTab === 'deleted' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <Trash2 className="h-4 w-4 text-rose-400" />
                  <span>Deleted Profiles Audit Log</span>
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Tracks permanently deleted user profiles whose account data was erased from the database
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
                  <input
                    type="text"
                    value={deletedSearchQuery}
                    onChange={(e) => setDeletedSearchQuery(e.target.value)}
                    placeholder="Search name, AO ID, email..."
                    className="w-full rounded-xl border border-neutral-800 bg-neutral-900 pl-9 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none"
                  />
                </div>
                {deletedProfiles.length > 0 && (
                  <button
                    type="button"
                    onClick={clearDeletedProfilesLog}
                    className="px-3 py-1.5 rounded-xl border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 text-xs font-semibold text-neutral-300 hover:text-white transition-colors shrink-0 cursor-pointer"
                  >
                    Clear Log
                  </button>
                )}
              </div>
            </div>

            {filteredDeletedProfiles.length === 0 ? (
              <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-10 text-center space-y-2">
                <Trash2 className="h-8 w-8 text-neutral-600 mx-auto" />
                <div className="text-sm font-semibold text-neutral-300">
                  {deletedProfiles.length === 0
                    ? 'No deleted profiles recorded yet.'
                    : 'No deleted profiles match your search query.'}
                </div>
                <p className="text-xs text-neutral-500 max-w-md mx-auto">
                  Whenever a user deletes their profile from the My Profile side panel, their profile identity, erased data counts, reason, and deletion timestamp are tracked here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-neutral-800">
                <table className="w-full text-left text-xs text-neutral-300">
                  <thead className="bg-neutral-900 text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800">
                    <tr>
                      <th className="px-4 py-3">Deleted Profile</th>
                      <th className="px-4 py-3">Contact &amp; Role</th>
                      <th className="px-4 py-3">Location &amp; Plan</th>
                      <th className="px-4 py-3">User Data Purged</th>
                      <th className="px-4 py-3">Reason</th>
                      <th className="px-4 py-3">Deleted At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-850">
                    {filteredDeletedProfiles.map((d) => (
                      <tr key={d.id} className="hover:bg-neutral-900/50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            {d.avatar ? (
                              <img
                                src={d.avatar}
                                alt={d.artistName}
                                className="h-9 w-9 rounded-lg object-cover opacity-75 grayscale"
                              />
                            ) : (
                              <div className="h-9 w-9 rounded-lg bg-rose-950/60 border border-rose-800/50 flex items-center justify-center text-rose-300 font-bold text-xs">
                                {(d.artistName || d.name || 'U').slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <div className="font-bold text-white">{d.artistName || d.name}</div>
                              <div className="text-[11px] text-neutral-400">{d.name}</div>
                              <div className="text-[10px] font-mono text-rose-400 mt-0.5">
                                AO ID: {d.aoId}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3 space-y-0.5">
                          <div className="font-semibold text-neutral-200">
                            {d.userType} · <span className="text-cyan-400">{d.primaryCategory}</span>
                          </div>
                          {d.email && (
                            <div className="text-[11px] text-neutral-400 font-mono">{d.email}</div>
                          )}
                          {d.mobileNumber && (
                            <div className="text-[11px] text-neutral-500 font-mono">{d.mobileNumber}</div>
                          )}
                        </td>

                        <td className="px-4 py-3 space-y-1">
                          <div className="text-neutral-300">{d.location}</div>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                                d.tier === 'prime'
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-neutral-800 text-neutral-400'
                              }`}
                            >
                              {d.tier}
                            </span>
                            <span className="px-2 py-0.5 rounded-md text-[10px] bg-neutral-800 text-neutral-400 uppercase">
                              {d.verificationStatus}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1 text-[10px] font-mono">
                            <span className="px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-300">
                              {d.removedCounts.creations} creations
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-300">
                              {d.removedCounts.posts} posts
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-300">
                              {d.removedCounts.socialLinks} socials
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-300">
                              {d.removedCounts.collections} collections
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-3 max-w-[200px]">
                          <p className="text-[11px] text-neutral-300 line-clamp-2">
                            {d.reason || 'User requested deletion'}
                          </p>
                        </td>

                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-xs font-mono text-neutral-200">
                            {new Date(d.deletedAt).toLocaleDateString()}
                          </div>
                          <div className="text-[10px] font-mono text-neutral-500">
                            {new Date(d.deletedAt).toLocaleTimeString()}
                          </div>
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-rose-500/20 text-rose-300">
                            By {d.deletedBy === 'admin' ? 'Admin' : 'Self'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        {/* TAB: PUSH USER ALERTS */}
        {activeTab === 'alerts' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <Bell className="h-5 w-5 text-cyan-400" />
                  <span>Push Account Alerts to Users</span>
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Select a specific registered user and publish account-related alerts. Publishing immediately increments the unread counter on that user&apos;s Header Alerts bell icon.
                </p>
              </div>
            </div>

            {creators.length === 0 ? (
              <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-10 text-center space-y-2">
                <Bell className="h-8 w-8 text-neutral-600 mx-auto" />
                <div className="text-sm font-semibold text-neutral-300">
                  No registered users available yet
                </div>
                <p className="text-xs text-neutral-500 max-w-md mx-auto">
                  Once users onboard and register their accounts, you can select any individual user here to publish targeted account alerts.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Select Target User */}
                <div className="lg:col-span-5 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
                      <UserCheck className="h-3.5 w-3.5 text-cyan-400" />
                      <span>1. Select Recipient User ({creators.length})</span>
                    </span>
                    {selectedAlertRecipient && (
                      <span className="text-[10px] font-mono text-emerald-400 font-bold">
                        Selected
                      </span>
                    )}
                  </div>

                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
                    <input
                      type="text"
                      value={alertRecipientSearch}
                      onChange={(e) => setAlertRecipientSearch(e.target.value)}
                      placeholder="Filter by name, AO ID, or email..."
                      className="w-full rounded-xl border border-neutral-800 bg-neutral-950 pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div className="max-h-80 overflow-y-auto space-y-1.5 pr-1">
                    {filteredAlertRecipients.map((u) => {
                      const isSelected = alertRecipientId === u.id;
                      const userUnreadCount = userAlerts.filter(
                        (a) => a.recipientProfileId === u.id && !a.isRead && !a.isDeleted
                      ).length;
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => setAlertRecipientId(u.id)}
                          className={`w-full flex items-center justify-between gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'border-cyan-400 bg-cyan-500/15 ring-1 ring-cyan-400/40'
                              : 'border-neutral-800 bg-neutral-950/60 hover:bg-neutral-800/70'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={u.avatar}
                              alt={u.artistName || u.name}
                              className="h-9 w-9 rounded-lg object-cover shrink-0 border border-neutral-700"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate">
                                {u.artistName || u.name}
                              </div>
                              <div className="text-[10px] text-neutral-400 truncate">
                                {u.name} · {u.userType || u.profileType || 'Member'}
                              </div>
                              <div className="text-[10px] font-mono text-cyan-400/90 truncate">
                                {getArtistOceanId(u)}{u.email ? ` · ${u.email}` : ''}
                              </div>
                            </div>
                          </div>

                          <div className="shrink-0 flex flex-col items-end gap-1">
                            {isSelected && (
                              <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                            )}
                            {userUnreadCount > 0 && (
                              <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                {userUnreadCount} unread
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                    {filteredAlertRecipients.length === 0 && (
                      <div className="py-6 text-center text-xs text-neutral-500">
                        No users match &ldquo;{alertRecipientSearch}&rdquo;
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Compose & Publish Alert */}
                <form
                  onSubmit={handlePublishUserAlert}
                  className="lg:col-span-7 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
                      <Send className="h-3.5 w-3.5 text-cyan-400" />
                      <span>2. Compose Account Alert</span>
                    </span>
                    {selectedAlertRecipient ? (
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                        To: {selectedAlertRecipient.artistName || selectedAlertRecipient.name}
                      </span>
                    ) : (
                      <span className="text-[11px] text-amber-400">
                        Select a user on the left first
                      </span>
                    )}
                  </div>

                  {/* Quick Templates */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                      Quick Account Templates
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        {
                          label: 'Verification Update',
                          cat: 'verification' as UserAlertCategory,
                          prio: 'high' as UserAlertPriority,
                          title: 'Account Verification Status Updated',
                          message:
                            'Your Artist Ocean verification review has been updated by our Admin team. Please check your profile credentials and verification seal status.',
                        },
                        {
                          label: 'Profile Info Required',
                          cat: 'action_required' as UserAlertCategory,
                          prio: 'urgent' as UserAlertPriority,
                          title: 'Action Required: Complete Account Details',
                          message:
                            'Please review and update your profile details and contact credentials to keep your Artist Ocean account active and eligible for verification.',
                        },
                        {
                          label: 'Prime Account Notice',
                          cat: 'prime' as UserAlertCategory,
                          prio: 'normal' as UserAlertPriority,
                          title: 'Prime Membership Account Information',
                          message:
                            'Your Prime membership details and tier privileges have been reviewed by Artistocean Admin. Visit My Prime to inspect your official Prime Seal.',
                        },
                        {
                          label: 'Security Notice',
                          cat: 'security' as UserAlertCategory,
                          prio: 'urgent' as UserAlertPriority,
                          title: 'Important Account Security Advisory',
                          message:
                            'We recommend reviewing your registered email, phone number, and linked social profiles in My Credentials to ensure your account remains secure.',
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
                          className="px-2.5 py-1 rounded-lg border border-neutral-700 bg-neutral-950 hover:border-cyan-500/60 hover:text-cyan-300 text-[11px] font-semibold text-neutral-300 transition-colors cursor-pointer"
                        >
                          + {tpl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Category & Priority */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-neutral-300 block mb-1">
                        Alert Category
                      </label>
                      <select
                        value={alertCategory}
                        onChange={(e) => setAlertCategory(e.target.value as UserAlertCategory)}
                        className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                      >
                        <option value="account">Account Info</option>
                        <option value="verification">Verification</option>
                        <option value="prime">Prime Membership</option>
                        <option value="action_required">Action Required</option>
                        <option value="security">Security</option>
                        <option value="announcement">Admin Notice</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-neutral-300 block mb-1">
                        Priority Level
                      </label>
                      <select
                        value={alertPriority}
                        onChange={(e) => setAlertPriority(e.target.value as UserAlertPriority)}
                        className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                      >
                        <option value="normal">Standard</option>
                        <option value="high">High Priority</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>

                  {/* Alert Title */}
                  <div>
                    <label className="text-[11px] font-semibold text-neutral-300 block mb-1">
                      Alert Subject / Title *
                    </label>
                    <input
                      type="text"
                      value={alertTitle}
                      onChange={(e) => setAlertTitle(e.target.value)}
                      placeholder="e.g., Your Verification Seal Has Been Approved"
                      maxLength={120}
                      className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  {/* Alert Message */}
                  <div>
                    <label className="text-[11px] font-semibold text-neutral-300 block mb-1">
                      Account Information Message *
                    </label>
                    <textarea
                      value={alertMessage}
                      onChange={(e) => setAlertMessage(e.target.value)}
                      rows={4}
                      placeholder="Write the exact account-related details to publish to this user..."
                      className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500 resize-none leading-relaxed"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2">
                    <button
                      type="submit"
                      disabled={!alertRecipientId || !alertTitle.trim() || !alertMessage.trim()}
                      className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-black px-5 py-2.5 text-xs font-extrabold transition-colors cursor-pointer shadow-sm"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {selectedAlertRecipient
                          ? `Publish Alert to ${selectedAlertRecipient.artistName || selectedAlertRecipient.name}`
                          : 'Publish Alert to Selected User'}
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Published Alerts Delivery Log */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                  <Clock className="h-4 w-4 text-cyan-400" />
                  <span>Published Alerts History ({userAlerts.length})</span>
                </h3>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
                  <input
                    type="text"
                    value={alertHistoryFilter}
                    onChange={(e) => setAlertHistoryFilter(e.target.value)}
                    placeholder="Search sent alerts or user..."
                    className="w-full rounded-xl border border-neutral-800 bg-neutral-900 pl-9 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none"
                  />
                </div>
              </div>

              {filteredPublishedAlerts.length === 0 ? (
                <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-8 text-center text-xs text-neutral-400">
                  {userAlerts.length === 0
                    ? 'No user alerts have been published yet.'
                    : 'No published alerts match your filter.'}
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-neutral-800">
                  <table className="w-full text-left text-xs text-neutral-300">
                    <thead className="bg-neutral-900 text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800">
                      <tr>
                        <th className="px-4 py-3">Recipient User</th>
                        <th className="px-4 py-3">Alert Subject &amp; Message</th>
                        <th className="px-4 py-3">Category &amp; Priority</th>
                        <th className="px-4 py-3">User Status</th>
                        <th className="px-4 py-3 text-right">Published At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-850">
                      {filteredPublishedAlerts.map((alert) => {
                        const recipient = creators.find((c) => c.id === alert.recipientProfileId);
                        return (
                          <tr key={alert.id} className="hover:bg-neutral-900/50 transition-colors">
                            <td className="px-4 py-3">
                              <div className="font-bold text-white">
                                {recipient?.artistName || alert.recipientName || 'User'}
                              </div>
                              {recipient && (
                                <div className="text-[10px] font-mono text-cyan-400">
                                  {getArtistOceanId(recipient)}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3 max-w-md">
                              <div className="font-semibold text-white">{alert.title}</div>
                              <p className="text-[11px] text-neutral-400 line-clamp-2 mt-0.5">
                                {alert.message}
                              </p>
                            </td>
                            <td className="px-4 py-3 space-y-1">
                              <span className="inline-block px-2 py-0.5 rounded-md bg-neutral-800 text-neutral-200 text-[10px] font-semibold uppercase">
                                {alert.category.replace('_', ' ')}
                              </span>
                              <div>
                                <span
                                  className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                                    alert.priority === 'urgent'
                                      ? 'bg-rose-500/20 text-rose-300'
                                      : alert.priority === 'high'
                                      ? 'bg-amber-500/20 text-amber-300'
                                      : 'bg-neutral-800 text-neutral-400'
                                  }`}
                                >
                                  {alert.priority}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              {alert.isDeleted ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-800 text-neutral-400">
                                  Deleted by User
                                </span>
                              ) : alert.isRead ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                                  ✓ Read
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300">
                                  ● Unread (Bell Active)
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap font-mono text-[11px] text-neutral-400">
                              <div>{new Date(alert.createdAt).toLocaleDateString()}</div>
                              <div className="text-[10px] text-neutral-500">
                                {new Date(alert.createdAt).toLocaleTimeString()}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
