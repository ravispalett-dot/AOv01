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
} from 'lucide-react';
import { getVerificationSealSrc, isIndividualProfileForSeal } from './seals/MembershipSeal';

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
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'verifications' | 'creators' | 'posts' | 'circles' | 'deleted'>('verifications');
  const [searchQuery, setSearchQuery] = useState('');
  const [deletedSearchQuery, setDeletedSearchQuery] = useState('');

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
              {pendingVerifications.length + 10}
            </div>
          </div>

          <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4">
            <span className="text-[11px] text-neutral-400">Reports</span>
            <div className="font-display text-2xl font-bold text-neutral-400 font-mono tabular-nums mt-1">
              {reportsCount}
            </div>
          </div>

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
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'creators'
                ? 'bg-neutral-800 text-white'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Manage Creators &amp; Users ({creators.length})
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
      </div>
    </div>
  );
};
