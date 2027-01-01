import { resolveSafeImageUrl } from "../../utils/resolveSafeImageUrl";
import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { aoAuthApi } from '../../services/aoAuthApi';
import { getArtistOceanId } from '../../utils/artistOceanId';
import {
  KeyRound,
  Search,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  Mail,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';

export const AdminPasswordResetSection: React.FC = () => {
  const { creators, showToast } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCreatorId, setSelectedCreatorId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filteredCreators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return creators;
    return creators.filter((c) => {
      const aoId = getArtistOceanId(c).toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.artistName.toLowerCase().includes(q) ||
        (c.email && c.email.toLowerCase().includes(q)) ||
        (c.mobileNumber && c.mobileNumber.toLowerCase().includes(q)) ||
        aoId.includes(q) ||
        c.primaryCategory.toLowerCase().includes(q)
      );
    });
  }, [creators, searchQuery]);

  const targetCreator = useMemo(() => {
    if (!selectedCreatorId) return null;
    return creators.find((c) => c.id === selectedCreatorId) || null;
  }, [creators, selectedCreatorId]);

  const handleOpenResetModal = (creatorId: string) => {
    setSelectedCreatorId(creatorId);
    setNewPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setErrorMsg(null);
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCreator) return;
    setErrorMsg(null);

    if (newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    const userId = targetCreator.userId || targetCreator.id;
    setIsSubmitting(true);
    try {
      const res = await aoAuthApi.adminResetUserPassword(userId, newPassword);
      showToast(res.message || `Password successfully reset for ${targetCreator.artistName || targetCreator.name}`);
      setSelectedCreatorId(null);
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not reset password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Password Reset &amp; Credentials Governance</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Search registered creator and member accounts and securely reset account passwords on behalf of members.
          </p>
        </div>
        <div className="text-xs font-mono font-semibold px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-2xs text-slate-700">
          {creators.length} Total Profiles
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, email, mobile, or AO ID..."
          className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566] shadow-2xs"
        />
      </div>

      {/* Creators Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Member / Artist</th>
                <th className="px-5 py-3.5">Discipline &amp; Role</th>
                <th className="px-5 py-3.5">Contact Details</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCreators.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-slate-500">
                    No matching creator or member profiles found.
                  </td>
                </tr>
              ) : (
                filteredCreators.map((creator) => {
                  const aoId = getArtistOceanId(creator);
                  return (
                    <tr key={creator.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveSafeImageUrl(creator.avatar)}
                            alt={creator.name}
                            className="h-9 w-9 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">
                              {creator.artistName || creator.name}
                            </div>
                            <div className="font-mono text-[11px] text-[#0A2566] font-medium truncate">
                              {aoId}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-800">{creator.primaryCategory}</div>
                        <div className="text-[11px] text-slate-500">{creator.userType || 'Professional Artist'}</div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 space-y-0.5">
                        <div className="flex items-center gap-1.5 font-mono text-[11px]">
                          <Phone className="h-3 w-3 text-slate-400 shrink-0" />
                          <span>{creator.mobileNumber || 'No mobile set'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-500">
                          <Mail className="h-3 w-3 text-slate-400 shrink-0" />
                          <span className="truncate max-w-[200px]">{creator.email || 'No email set'}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenResetModal(creator.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A2566] hover:bg-[#071A48] px-3.5 py-2 text-xs font-bold text-white transition-colors cursor-pointer shadow-2xs"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          <span>Reset Password</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Password Reset Modal */}
      {targetCreator && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedCreatorId(null);
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden text-slate-900">
            <div className="bg-[#0A2566] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center">
                  <KeyRound className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold leading-tight">Reset Member Password</h3>
                  <p className="text-[11px] text-slate-200 truncate max-w-[260px]">
                    {targetCreator.artistName || targetCreator.name} ({getArtistOceanId(targetCreator)})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCreatorId(null)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleResetSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  New Password (min. 8 characters)
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new secure password"
                    required
                    minLength={8}
                    className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-10 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    required
                    minLength={8}
                    className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedCreatorId(null)}
                  className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || newPassword.length < 8 || newPassword !== confirmPassword}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A2566] hover:bg-[#071A48] disabled:opacity-50 px-5 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>{isSubmitting ? 'Updating...' : 'Update Password'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
