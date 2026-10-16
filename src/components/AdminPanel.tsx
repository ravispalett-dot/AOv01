import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { VerificationStatus } from '../types';
import {
  ShieldAlert,
  Users,
  CheckCircle2,
  XCircle,
  Sparkles,
  Search,
  AlertTriangle,
  Trash2,
  ExternalLink,
  Ban,
  Star,
  RefreshCw,
} from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const {
    creators,
    verifications,
    reviewVerification,
    toggleFeatureCreator,
    toggleSuspendCreator,
    deletePost,
    posts,
    circles,
    deleteCircle,
    navigateToProfile,
    resetToDefaults,
    deleteAllUserData,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'verifications' | 'creators' | 'posts' | 'circles'>('verifications');
  const [searchQuery, setSearchQuery] = useState('');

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
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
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
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-2 border-b border-neutral-800 pb-3">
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
            Manage Creators & Users ({creators.length})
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

                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                            v.status === 'verified'
                              ? 'bg-cyan-500/20 text-cyan-300'
                              : v.status === 'rejected'
                              ? 'bg-rose-500/20 text-rose-400'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          Status: {v.status}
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
                          <img
                            src={c.avatar}
                            alt={c.name}
                            className="h-8 w-8 rounded-lg object-cover"
                          />
                          <div>
                            <div className="font-bold text-white flex items-center gap-1">
                              {c.artistName}
                              {c.verificationStatus === 'verified' && (
                                <span className="text-cyan-400">🔵</span>
                              )}
                            </div>
                            <div className="text-[11px] text-neutral-500">{c.name}</div>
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
                        ) : (
                          <span className="text-emerald-400">Active</span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right space-x-2">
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
      </div>
    </div>
  );
};
