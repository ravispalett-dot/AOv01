import { resolveSafeImageUrl } from "../../utils/resolveSafeImageUrl";
import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CreatorProfile, CreativeCategory, CreatorTier, VerificationStatus } from '../../types';
import { getArtistOceanId } from '../../utils/artistOceanId';
import { getVerificationSealSrc, isIndividualProfileForSeal } from '../seals/MembershipSeal';
import { downloadCsv } from './adminTypes';
import { formatCategoryDisplayLabel } from '../../utils/categoryLabel';
import {
  Ban,
  Bell,
  CheckCircle2,
  Crown,
  Download,
  Edit3,
  ExternalLink,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';

interface AdminCreatorsSectionProps {
  onSendAlertToUser: (creatorId: string) => void;
}

const CREATIVE_CATEGORIES: CreativeCategory[] = [
  'Visual Art',
  'Music',
  'Photography',
  'Writing',
  'Dance',
  'Film',
  'Theatre',
  'Craft',
  'Design',
  'Digital/IT',
  'Content Creator',
  'Makup Artist',
  'Cheff',
  'Other',
];

export const AdminCreatorsSection: React.FC<AdminCreatorsSectionProps> = ({
  onSendAlertToUser,
}) => {
  const {
    creators,
    updateCreatorProfile,
    toggleFeatureCreator,
    toggleSuspendCreator,
    deleteUserProfile,
    navigateToProfile,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | CreatorTier>('all');
  const [verifFilter, setVerifFilter] = useState<'all' | VerificationStatus>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended' | 'featured'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Inline Edit Drawer / Modal State
  const [editingCreator, setEditingCreator] = useState<CreatorProfile | null>(null);
  const [editArtistName, setEditArtistName] = useState('');
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editLocality, setEditLocality] = useState('');
  const [editCategory, setEditCategory] = useState<CreativeCategory>('Visual Art');
  const [editTier, setEditTier] = useState<CreatorTier>('basic');
  const [editVerification, setEditVerification] = useState<VerificationStatus>('pending');
  const [editFeatured, setEditFeatured] = useState(false);
  const [editBio, setEditBio] = useState('');

  // Two-step inline delete confirmation (no window.confirm)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredCreators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return creators.filter((c) => {
      if (tierFilter !== 'all' && c.tier !== tierFilter) return false;
      if (verifFilter !== 'all' && c.verificationStatus !== verifFilter) return false;
      if (statusFilter === 'active' && c.isSuspended) return false;
      if (statusFilter === 'suspended' && !c.isSuspended) return false;
      if (statusFilter === 'featured' && !c.isFeatured) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.artistName.toLowerCase().includes(q) ||
        c.locality.toLowerCase().includes(q) ||
        c.primaryCategory.toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        getArtistOceanId(c).toLowerCase().includes(q)
      );
    });
  }, [creators, searchQuery, tierFilter, verifFilter, statusFilter]);

  const allVisibleSelected =
    filteredCreators.length > 0 &&
    filteredCreators.every((c) => selectedIds.includes(c.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredCreators.map((c) => c.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Bulk Actions
  const runBulkAction = (action: 'verify' | 'prime' | 'basic' | 'feature' | 'suspend' | 'reactivate') => {
    if (selectedIds.length === 0) return;
    selectedIds.forEach((id) => {
      if (action === 'verify') {
        updateCreatorProfile(id, { verificationStatus: 'verified' });
      } else if (action === 'prime') {
        updateCreatorProfile(id, { tier: 'prime' });
      } else if (action === 'basic') {
        updateCreatorProfile(id, { tier: 'basic' });
      } else if (action === 'feature') {
        updateCreatorProfile(id, { isFeatured: true });
      } else if (action === 'suspend') {
        updateCreatorProfile(id, { isSuspended: true });
      } else if (action === 'reactivate') {
        updateCreatorProfile(id, { isSuspended: false });
      }
    });
    const labels: Record<typeof action, string> = {
      verify: 'Verified',
      prime: 'Upgraded to Prime',
      basic: 'Set to Basic',
      feature: 'Marked Featured',
      suspend: 'Suspended',
      reactivate: 'Reactivated',
    };
    showToast(`${labels[action]} ${selectedIds.length} member profile(s).`);
    setSelectedIds([]);
  };

  const openEditor = (c: CreatorProfile) => {
    setEditingCreator(c);
    setEditArtistName(c.artistName || c.name);
    setEditName(c.name || '');
    setEditEmail(c.email || '');
    setEditLocality(c.locality || '');
    setEditCategory(c.primaryCategory);
    setEditTier(c.tier);
    setEditVerification(c.verificationStatus);
    setEditFeatured(Boolean(c.isFeatured));
    setEditBio(c.bio || '');
  };

  const saveCreatorEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCreator) return;
    updateCreatorProfile(editingCreator.id, {
      artistName: editArtistName.trim() || editingCreator.artistName,
      name: editName.trim() || editingCreator.name,
      email: editEmail.trim() || undefined,
      locality: editLocality.trim() || editingCreator.locality,
      primaryCategory: editCategory,
      tier: editTier,
      verificationStatus: editVerification,
      isFeatured: editFeatured,
      bio: editBio.trim(),
    });
    showToast(`Updated profile for ${editArtistName.trim() || editingCreator.name}.`);
    setEditingCreator(null);
  };

  const handleExportCreatorsCsv = () => {
    downloadCsv(
      `artistocean-creators-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'AO ID',
        'Artist Name',
        'Full Name',
        'Role',
        'Discipline',
        'Location',
        'Email',
        'Tier',
        'Verification',
        'Featured',
        'Suspended',
      ],
      filteredCreators.map((c) => [
        getArtistOceanId(c),
        c.artistName,
        c.name,
        c.userType || c.profileType || 'Creator',
        c.primaryCategory,
        `${c.locality}, ${c.country}`,
        c.email || '',
        c.tier,
        c.verificationStatus,
        c.isFeatured ? 'Yes' : 'No',
        c.isSuspended ? 'Yes' : 'No',
      ])
    );
    showToast(`Exported ${filteredCreators.length} creator records to CSV.`);
  };

  return (
    <div className="space-y-5">
      {/* Header & Primary Export Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Creators &amp; Members Directory</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Direct profile editing, verification seal control, Prime tier upgrades, bulk governance, and CSV export.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCreatorsCsv}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Download className="h-3.5 w-3.5 text-[#0A2566]" />
          <span>Export CSV ({filteredCreators.length})</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by artist name, AO ID, email, city, or discipline..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/60 focus:bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value as 'all' | CreatorTier)}
            className="text-xs"
            aria-label="Filter by membership tier"
          >
            <option value="all">All Tiers</option>
            <option value="prime">Prime Members</option>
            <option value="basic">Basic Members</option>
          </select>

          <select
            value={verifFilter}
            onChange={(e) => setVerifFilter(e.target.value as 'all' | VerificationStatus)}
            className="text-xs"
            aria-label="Filter by verification status"
          >
            <option value="all">All Verification</option>
            <option value="verified">Verified Seal</option>
            <option value="pending">Pending / In Progress</option>
            <option value="none">Unverified</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'active' | 'suspended' | 'featured')
            }
            className="text-xs"
            aria-label="Filter by account status"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="featured">Featured Only</option>
            <option value="suspended">Suspended Only</option>
          </select>
        </div>
      </div>

      {/* Bulk Governance Action Bar (Appears when rows selected) */}
      {selectedIds.length > 0 && (
        <div className="rounded-xl border border-[#0A2566]/30 bg-[#EFF6FF] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0A2566]">
            <span className="font-mono tabular-nums">{selectedIds.length}</span>
            <span>member(s) selected</span>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="ml-2 text-slate-600 hover:text-slate-900 underline font-semibold cursor-pointer"
            >
              Clear
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => runBulkAction('verify')}
              className="rounded-lg bg-[#0A2566] hover:bg-[#071A48] px-3 py-1.5 text-xs font-bold text-[#ffffff] cursor-pointer whitespace-nowrap"
            >
              Approve Verification
            </button>
            <button
              type="button"
              onClick={() => runBulkAction('prime')}
              className="rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900 cursor-pointer whitespace-nowrap"
            >
              Grant Prime
            </button>
            <button
              type="button"
              onClick={() => runBulkAction('feature')}
              className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 cursor-pointer whitespace-nowrap"
            >
              Mark Featured
            </button>
            <button
              type="button"
              onClick={() => runBulkAction('suspend')}
              className="rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-bold text-rose-800 cursor-pointer whitespace-nowrap"
            >
              Suspend
            </button>
            <button
              type="button"
              onClick={() => runBulkAction('reactivate')}
              className="rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 cursor-pointer whitespace-nowrap"
            >
              Reactivate
            </button>
          </div>
        </div>
      )}

      {/* High-Density Data Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500">
              <tr>
                <th className="pl-4 pr-2 py-3 w-8">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAll}
                    aria-label="Select all visible members"
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-[#0A2566] cursor-pointer"
                  />
                </th>
                <th className="px-3 py-3">Member &amp; AO ID</th>
                <th className="px-3 py-3">Discipline &amp; Location</th>
                <th className="px-3 py-3">Tier</th>
                <th className="px-3 py-3">Verification &amp; State</th>
                <th className="px-4 py-3 text-right">Controls</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredCreators.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                    No members match your active search or filter criteria.
                  </td>
                </tr>
              ) : (
                filteredCreators.map((c) => {
                  const isSelected = selectedIds.includes(c.id);
                  const aoId = getArtistOceanId(c);
                  const isConfirmingDelete = confirmDeleteId === c.id;

                  return (
                    <tr
                      key={c.id}
                      className={`transition-colors ${
                        isSelected ? 'bg-[#EFF6FF]/60' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="pl-4 pr-2 py-3 align-middle">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(c.id)}
                          aria-label={`Select ${c.artistName || c.name}`}
                          className="h-3.5 w-3.5 rounded border-slate-300 accent-[#0A2566] cursor-pointer"
                        />
                      </td>

                      <td className="px-3 py-3 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="relative shrink-0">
                            <img
                              src={resolveSafeImageUrl(c.avatar)}
                              alt={c.artistName || c.name}
                              className="h-9 w-9 rounded-lg object-cover border border-slate-200"
                            />
                            {isIndividualProfileForSeal(c.profileType, c.userType) && (
                              <img
                                src={resolveSafeImageUrl(getVerificationSealSrc(c.verificationStatus))}
                                alt=""
                                className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-white p-0.5 object-contain shadow-xs border border-slate-100"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span className="truncate max-w-[180px]">{c.artistName}</span>
                              {c.isFeatured && (
                                <Star className="h-3 w-3 text-amber-500 fill-amber-400 shrink-0" />
                              )}
                            </div>
                            <div className="text-xs text-slate-500 truncate max-w-[220px]">
                              {c.name} · <span className="font-mono text-[#0A2566] tabular-nums">{aoId}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3 align-middle">
                        <div className="font-medium text-slate-800">{c.primaryCategory}</div>
                        <div className="text-xs text-slate-500">
                          {c.locality}, {c.country}
                        </div>
                      </td>

                      <td className="px-3 py-3 align-middle">
                        <button
                          type="button"
                          onClick={() => {
                            const nextTier: CreatorTier = c.tier === 'prime' ? 'basic' : 'prime';
                            updateCreatorProfile(c.id, { tier: nextTier });
                            showToast(
                              `${c.artistName} switched to ${nextTier === 'prime' ? 'Prime' : 'Basic'} tier.`
                            );
                          }}
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                            c.tier === 'prime'
                              ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                              : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                          }`}
                          title="Click to toggle Prime / Basic membership"
                        >
                          <Crown className="h-3 w-3" />
                          <span>{c.tier === 'prime' ? 'Prime' : 'Basic'}</span>
                        </button>
                      </td>

                      <td className="px-3 py-3 align-middle">
                        <div className="flex flex-col gap-0.5">
                          {c.isSuspended ? (
                            <span className="font-bold text-rose-700">Suspended</span>
                          ) : c.verificationStatus === 'verified' ? (
                            <span className="font-semibold text-emerald-700">Verified Seal</span>
                          ) : c.verificationStatus === 'rejected' ? (
                            <span className="font-semibold text-rose-600">Rejected</span>
                          ) : (
                            <span className="font-semibold text-amber-700">In Progress</span>
                          )}
                          <span className="text-xs text-slate-400">
                            {c.userType || c.profileType || 'Member'}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3 align-middle text-right">
                        {isConfirmingDelete ? (
                          <div className="inline-flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-rose-700">
                              Erase profile?
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                deleteUserProfile(c.id, 'Removed via Admin Console');
                                setConfirmDeleteId(null);
                              }}
                              className="rounded-md bg-rose-600 hover:bg-rose-700 px-2.5 py-1 text-xs font-bold text-[#ffffff] cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center justify-end gap-1.5 flex-wrap">
                            <button
                              type="button"
                              onClick={() =>
                                updateCreatorProfile(c.id, {
                                  verificationStatus:
                                    c.verificationStatus === 'verified' ? 'pending' : 'verified',
                                })
                              }
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                                c.verificationStatus === 'verified'
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                  : 'border-[#0A2566]/25 bg-[#EFF6FF] text-[#0A2566] hover:bg-blue-100'
                              }`}
                              title={
                                c.verificationStatus === 'verified'
                                  ? 'Revert verification to In Progress'
                                  : 'Approve & Grant Verified Seal'
                              }
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              <span>{c.verificationStatus === 'verified' ? 'Verified' : 'Verify'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditor(c)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white hover:bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 cursor-pointer"
                              title="Edit profile details"
                            >
                              <Edit3 className="h-3 w-3" />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onSendAlertToUser(c.id)}
                              className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 hover:text-[#0A2566] cursor-pointer"
                              title="Send account alert"
                              aria-label={`Send account alert to ${c.artistName}`}
                            >
                              <Bell className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleFeatureCreator(c.id)}
                              className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                                c.isFeatured
                                  ? 'border-amber-300 bg-amber-50 text-amber-600'
                                  : 'border-slate-200 bg-white text-slate-500 hover:text-amber-600 hover:bg-slate-50'
                              }`}
                              title={c.isFeatured ? 'Remove from Featured' : 'Mark as Featured'}
                              aria-label="Toggle featured creator"
                            >
                              <Star className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleSuspendCreator(c.id)}
                              className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                                c.isSuspended
                                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                                  : 'border-slate-200 bg-white text-slate-500 hover:text-rose-600 hover:bg-rose-50'
                              }`}
                              title={c.isSuspended ? 'Reactivate account' : 'Suspend account'}
                              aria-label="Toggle suspension"
                            >
                              <Ban className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => navigateToProfile(c.id)}
                              className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 hover:text-[#0A2566] cursor-pointer"
                              title="Open public profile"
                              aria-label="Open public profile"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(c.id)}
                              className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-400 hover:text-rose-600 cursor-pointer"
                              title="Delete user profile"
                              aria-label="Delete user profile"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inline Creator Editor Modal */}
      {editingCreator && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4"
          onClick={() => setEditingCreator(null)}
        >
          <form
            onSubmit={saveCreatorEdits}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Edit Member Profile
                </h3>
                <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                  AO ID: {getArtistOceanId(editingCreator)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingCreator(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Artist / Ensemble Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editArtistName}
                    onChange={(e) => setEditArtistName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0A2566]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Legal / Contact Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0A2566]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Email</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0A2566]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">City / Locality</label>
                  <input
                    type="text"
                    value={editLocality}
                    onChange={(e) => setEditLocality(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0A2566]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Primary Discipline</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as CreativeCategory)}
                    className="w-full text-xs"
                  >
                    {CREATIVE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {formatCategoryDisplayLabel(cat)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Membership Tier</label>
                  <select
                    value={editTier}
                    onChange={(e) => setEditTier(e.target.value as CreatorTier)}
                    className="w-full text-xs"
                  >
                    <option value="basic">Basic (Standard)</option>
                    <option value="prime">Prime Member</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Verification Seal</label>
                  <select
                    value={editVerification}
                    onChange={(e) => setEditVerification(e.target.value as VerificationStatus)}
                    className="w-full text-xs"
                  >
                    <option value="verified">Verified</option>
                    <option value="pending">In Progress (Pending)</option>
                    <option value="none">Unverified</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Artist Bio</label>
                <textarea
                  rows={3}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0A2566] leading-relaxed"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editFeatured}
                  onChange={(e) => setEditFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#0A2566]"
                />
                <span>Feature this creator on Artist Ocean Discovery &amp; Home spotlights</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-slate-200 bg-slate-50">
              <button
                type="button"
                onClick={() => setEditingCreator(null)}
                className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#0A2566] hover:bg-[#071A48] px-4 py-2 text-xs font-bold text-[#ffffff] cursor-pointer"
              >
                Save Profile Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
