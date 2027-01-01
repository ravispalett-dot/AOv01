import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React from 'react';
import {
  X,
  Sparkles,
  GraduationCap,
  Palette,
  CheckCircle2,
  ArrowRight,
  Globe,
} from 'lucide-react';
import { CreativeCategory } from '../types';
import { ART_DISCIPLINES } from '../data/artDisciplines';

interface ProfileRoleSwitchModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRole: 'Art Explorer' | 'Art Student';
  targetRole: 'Art Student' | 'Professional Artist';
  onTargetRoleChange: (role: 'Art Student' | 'Professional Artist') => void;
  selectedDiscipline: CreativeCategory;
  onDisciplineChange: (discipline: CreativeCategory) => void;
  isPrime: boolean;
  primeValidThrough?: string | null;
  currentSealUrl: string;
  targetSealUrl: string;
  artistOceanId: string;
  onConfirm: (openPublicPageAfter: boolean) => void;
}

export const ProfileRoleSwitchModal: React.FC<ProfileRoleSwitchModalProps> = ({
  isOpen,
  onClose,
  currentRole,
  targetRole,
  onTargetRoleChange,
  selectedDiscipline,
  onDisciplineChange,
  isPrime,
  primeValidThrough,
  currentSealUrl,
  targetSealUrl,
  artistOceanId,
  onConfirm,
}) => {
  if (!isOpen) return null;

  const isFromExplorer = currentRole === 'Art Explorer';
  const sealTierLabel = isPrime ? 'Prime Seal' : 'Basic Seal';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Switch from ${currentRole} to ${targetRole}`}
      className="fixed inset-0 z-[105] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg my-auto overflow-hidden rounded-3xl border border-stone-200 bg-gradient-to-br from-white via-[#FDFCFA] to-[#F7F4EE] shadow-2xl text-slate-900 animate-in zoom-in-95 duration-150">
        <div
          className="h-1 w-full bg-gradient-to-r from-[#0B1E38] via-[#0E7490] to-[#B45309]"
          aria-hidden="true"
        />
        <div className="p-6 sm:p-7 space-y-5 max-h-[88vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-stone-200/80 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0B556A] text-white shadow-md">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-base sm:text-lg text-[#0B1E38] leading-tight">
                  Switch Profile Role
                </h3>
                <p className="text-xs font-semibold text-[#A14B0C] mt-0.5">
                  {currentRole} → {targetRole} ({sealTierLabel} Preserved · No Seal Upgrade Needed)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-stone-100 transition-colors cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Step 1: Choose / Confirm Target Role */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              {isFromExplorer ? '1. Choose Your New Profile Role' : '1. New Profile Role'}
            </div>
            <div
              className={`grid grid-cols-1 ${
                isFromExplorer ? 'sm:grid-cols-2' : ''
              } gap-2.5`}
            >
              {isFromExplorer && (
                <button
                  type="button"
                  onClick={() => onTargetRoleChange('Art Student')}
                  className={`rounded-2xl border-2 p-3.5 text-left transition-all cursor-pointer ${
                    targetRole === 'Art Student'
                      ? 'border-[#0B556A] bg-[#EDF5F7]/75 shadow-sm ring-2 ring-[#0B556A]/20'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                          targetRole === 'Art Student'
                            ? 'bg-[#0B556A] text-white'
                            : 'bg-stone-100 text-slate-600'
                        }`}
                      >
                        <GraduationCap className="h-4 w-4" />
                      </span>
                      <span className="font-display font-bold text-sm text-[#0B1E38]">
                        Art Student
                      </span>
                    </div>
                    {targetRole === 'Art Student' && (
                      <CheckCircle2 className="h-4 w-4 text-[#0B556A] shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 mt-2 leading-snug">
                    For learners, fine arts scholars &amp; apprentices building their portfolio and connecting with Art Schools.
                  </p>
                </button>
              )}

              <button
                type="button"
                onClick={() => onTargetRoleChange('Professional Artist')}
                className={`rounded-2xl border-2 p-3.5 text-left transition-all cursor-pointer ${
                  targetRole === 'Professional Artist'
                    ? 'border-[#0B556A] bg-[#EDF5F7]/75 shadow-sm ring-2 ring-[#0B556A]/20'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                        targetRole === 'Professional Artist'
                          ? 'bg-[#0B556A] text-white'
                          : 'bg-stone-100 text-slate-600'
                      }`}
                    >
                      <Palette className="h-4 w-4" />
                    </span>
                    <span className="font-display font-bold text-sm text-[#0B1E38]">
                      Professional Artist
                    </span>
                  </div>
                  {targetRole === 'Professional Artist' && (
                    <CheckCircle2 className="h-4 w-4 text-[#0B556A] shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-slate-600 mt-2 leading-snug">
                  For practicing artists &amp; performers with full Public Page, Showcase, AO Mart storefront &amp; commissions.
                </p>
              </button>
            </div>
          </div>

          {/* Step 2: Confirm Primary Creative Discipline */}
          <div className="space-y-1.5">
            <label
              htmlFor="role-switch-discipline"
              className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block"
            >
              2. Primary Creative Discipline
            </label>
            <select
              id="role-switch-discipline"
              value={selectedDiscipline}
              onChange={(e) => onDisciplineChange(e.target.value as CreativeCategory)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm font-semibold text-[#0B1E38] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/30 focus:border-[#0B556A]"
            >
              {ART_DISCIPLINES.map((discipline) => (
                <option key={discipline.category} value={discipline.category}>
                  {discipline.name}
                </option>
              ))}
            </select>
          </div>

          {/* Visual Seal Carry-Over Banner (Preserves Current Tier with Zero Seal Upgradation) */}
          <div className="rounded-2xl border border-emerald-200/90 bg-gradient-to-r from-emerald-50/70 via-white to-cyan-50/60 p-4 flex items-center justify-around gap-3">
            <div className="flex flex-col items-center text-center gap-1">
              <img
                src={resolveSafeImageUrl(currentSealUrl)}
                alt={`${currentRole} ${sealTierLabel}`}
                className="h-14 w-14 sm:h-16 sm:w-16 object-contain drop-shadow-sm"
              />
              <span className="text-xs font-bold text-slate-800">{currentRole}</span>
              <span className="text-[11px] font-semibold text-slate-600">{sealTierLabel}</span>
            </div>

            <div className="flex flex-col items-center text-[#0B556A]">
              <ArrowRight className="h-5 w-5" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider mt-0.5">
                {isPrime ? 'Keep Prime' : 'Instant Switch'}
              </span>
            </div>

            <div className="flex flex-col items-center text-center gap-1">
              <img
                src={targetSealUrl}
                alt={`${targetRole} ${sealTierLabel}`}
                className="h-14 w-14 sm:h-16 sm:w-16 object-contain drop-shadow-md"
              />
              <span className="text-xs font-bold text-[#0B1E38]">{targetRole}</span>
              <span className="text-[11px] font-bold text-[#A14B0C]">
                {isPrime ? 'Prime Seal Active' : 'Basic Seal Active'}
              </span>
            </div>
          </div>

          {/* Unlocked Infrastructure Checklist */}
          <div className="rounded-2xl border border-stone-200/90 bg-white p-4 space-y-2 text-xs text-slate-700">
            <div className="font-bold text-[#0B1E38] uppercase tracking-wider text-[11px]">
              {targetRole} Infrastructure Unlocked:
            </div>
            {targetRole === 'Professional Artist' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Professional Artist {sealTierLabel}</strong>{' '}
                    {isPrime && primeValidThrough
                      ? `active through ${primeValidThrough}`
                      : 'activated immediately (no upgrade required)'}
                  </span>
                </div>
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Complete Public Page</strong> with Showcase, Storefront, Calendar &amp; Direct Inquiry
                  </span>
                </div>
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Official Permanent AO ID</strong> ({artistOceanId}) &amp; Verified Registry Record
                  </span>
                </div>
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>AO Mart Storefront</strong> (0% commission direct sales &amp; deliveries)
                  </span>
                </div>
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Auto Biography Studio</strong> (4-tab editorial builder &amp; public reader)
                  </span>
                </div>
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>AO Awards, Visiting Card</strong> &amp; Regional Artist Circles
                  </span>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Art Student {sealTierLabel}</strong>{' '}
                    {isPrime && primeValidThrough
                      ? `active through ${primeValidThrough}`
                      : 'activated immediately'}
                  </span>
                </div>
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>My Showcase</strong> for publishing student artworks, studies &amp; recordings
                  </span>
                </div>
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>School Wall</strong> &amp; Art School Circle connections
                  </span>
                </div>
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>My Awards</strong> &amp; student portfolio showcase
                  </span>
                </div>
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Official Permanent AO ID</strong> ({artistOceanId}) &amp; Public Student Page
                  </span>
                </div>
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Regional Student Circles</strong> for {selectedDiscipline}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5 border-t border-stone-200/80">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0B556A]/30 bg-[#0B556A]/10 hover:bg-[#0B556A]/15 text-[#0B556A] font-bold text-xs transition-colors cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Switch &amp; View Public Page</span>
            </button>
            <button
              type="button"
              onClick={() => onConfirm(false)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0B556A] hover:bg-[#084252] text-white onboarding-white-text font-bold text-xs shadow-md transition-all cursor-pointer active:scale-[0.98]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Confirm Switch to {targetRole}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
