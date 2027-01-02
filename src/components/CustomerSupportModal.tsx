import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Headphones,
  Loader2,
  Phone,
  Send,
  User,
  Hash,
  MessageSquareText,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getArtistOceanId } from '../utils/artistOceanId';
import {
  CUSTOMER_SUPPORT_COMMENT_MAX_LENGTH,
  submitCustomerSupportTicket,
  validateCustomerSupportInput,
  type CustomerSupportSource,
  type CustomerSupportTicket,
  type CustomerSupportValidationErrors,
} from '../services/customerSupportService';

export const CustomerSupportModal: React.FC = () => {
  const { setActiveModal, currentUser, activeProfile, firebaseUser, showToast } = useApp();

  const defaultName = (activeProfile?.name || currentUser?.name || '').trim();
  const defaultMobile = (
    activeProfile?.mobileNumber ||
    firebaseUser?.phoneNumber ||
    ''
  ).trim();
  const defaultAoId = activeProfile ? getArtistOceanId(activeProfile) : '';

  const [name, setName] = useState(defaultName);
  const [mobileNumber, setMobileNumber] = useState(defaultMobile);
  const [aoId, setAoId] = useState(defaultAoId);
  const [comment, setComment] = useState('');

  const [errors, setErrors] = useState<CustomerSupportValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<CustomerSupportTicket | null>(null);

  const handleClose = () => {
    if (isSubmitting) return;
    setActiveModal(null);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        setActiveModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSubmitting, setActiveModal]);

  const handleCommentChange = (value: string) => {
    const bounded = value.slice(0, CUSTOMER_SUPPORT_COMMENT_MAX_LENGTH);
    setComment(bounded);
    if (errors.comment) {
      setErrors((prev) => ({ ...prev, comment: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const source: CustomerSupportSource =
      typeof window !== 'undefined' && window.innerWidth < 768
        ? 'mobile-menu'
        : 'desktop-footer';

    const validationErrors = validateCustomerSupportInput({
      name,
      mobileNumber,
      aoId,
      comment,
      source,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const ticket = await submitCustomerSupportTicket({
        name,
        mobileNumber,
        aoId,
        comment,
        source,
      });
      setSubmittedTicket(ticket);
      showToast('Your AO Customer Support request has been submitted.');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your support request. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForAnother = () => {
    setSubmittedTicket(null);
    setComment('');
    setErrors({});
    setSubmitError(null);
  };

  const commentLength = comment.length;
  const remainingChars = CUSTOMER_SUPPORT_COMMENT_MAX_LENGTH - commentLength;
  const isNearLimit = remainingChars <= 30 && remainingChars > 0;
  const isAtLimit = remainingChars <= 0;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-[#0B1E38]/65 backdrop-blur-xs p-0 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ao-customer-support-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="relative w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl bg-white border border-stone-200/90 shadow-[0_24px_60px_-16px_rgba(11,30,56,0.45)] overflow-hidden max-h-[92vh] flex flex-col">
        {/* Top Brand Accent Bar */}
        <div
          className="h-[3px] w-full bg-gradient-to-r from-[#0E7490] via-[#38BDF8] to-[#F59E0B] shrink-0"
          aria-hidden="true"
        />

        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 bg-[#0B1E38] text-white onboarding-white-text shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/12 border border-white/15 shrink-0">
              <Headphones className="h-4.5 w-4.5 text-[#7DD3FC]" />
            </div>
            <div className="min-w-0">
              <h2
                id="ao-customer-support-title"
                className="text-base font-bold leading-tight text-white onboarding-white-text truncate"
              >
                AO Customer Support
              </h2>
              <p className="text-[11px] text-slate-300 leading-tight mt-0.5 truncate">
                We&apos;re here to help with your ArtistOcean account &amp; inquiries
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            aria-label="Close AO Customer Support"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto px-5 py-5 bg-[#FAF8F4]">
          {submittedTicket ? (
            <div className="py-4 text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 border border-emerald-200 text-emerald-700">
                <CheckCircle2 className="h-7 w-7" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-[#0B1E38]">
                  Support Request Submitted
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                  Thank you, <span className="font-semibold text-slate-900">{submittedTicket.name}</span>.
                  Our AO Customer Support team has received your message and will reach out soon.
                </p>
              </div>

              <div className="rounded-xl border border-stone-200 bg-white p-3.5 text-left space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-stone-100">
                  <span className="text-slate-500 font-medium">Reference ID</span>
                  <span className="font-mono font-bold text-[#0B1E38] tracking-tight">
                    {submittedTicket.id}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 font-medium">AO ID</span>
                  <span className="font-semibold text-slate-800">{submittedTicket.aoId}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 font-medium">Mobile Number</span>
                  <span className="font-semibold text-slate-800">
                    {submittedTicket.mobileNumber}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full sm:flex-1 min-h-[44px] rounded-xl bg-[#0B1E38] hover:bg-[#132E54] text-white onboarding-white-text text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  Done
                </button>
                <button
                  type="button"
                  onClick={handleResetForAnother}
                  className="w-full sm:w-auto min-h-[44px] px-4 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  Submit Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800"
                >
                  <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed font-medium">{submitError}</p>
                </div>
              )}

              {/* Name */}
              <div className="space-y-1.5">
                <label
                  htmlFor="ao-support-name"
                  className="flex items-center gap-1.5 text-xs font-bold text-[#0B1E38]"
                >
                  <User className="h-3.5 w-3.5 text-[#0E7490]" />
                  <span>Name</span>
                  <span className="text-rose-600" aria-hidden="true">*</span>
                </label>
                <input
                  id="ao-support-name"
                  type="text"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  className={`w-full min-h-[44px] rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                    errors.name
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-stone-300 focus:border-[#0E7490] focus:ring-[#0E7490]/20'
                  }`}
                />
                {errors.name && (
                  <p className="text-[11px] font-semibold text-rose-600">{errors.name}</p>
                )}
              </div>

              {/* Mobile Number */}
              <div className="space-y-1.5">
                <label
                  htmlFor="ao-support-mobile"
                  className="flex items-center gap-1.5 text-xs font-bold text-[#0B1E38]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#0E7490]" />
                  <span>Mobile Number</span>
                  <span className="text-rose-600" aria-hidden="true">*</span>
                </label>
                <input
                  id="ao-support-mobile"
                  type="tel"
                  inputMode="tel"
                  required
                  maxLength={24}
                  value={mobileNumber}
                  onChange={(e) => {
                    setMobileNumber(e.target.value);
                    if (errors.mobileNumber) {
                      setErrors((prev) => ({ ...prev, mobileNumber: undefined }));
                    }
                  }}
                  placeholder="e.g. +91 98765 43210"
                  autoComplete="tel"
                  className={`w-full min-h-[44px] rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                    errors.mobileNumber
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-stone-300 focus:border-[#0E7490] focus:ring-[#0E7490]/20'
                  }`}
                />
                {errors.mobileNumber && (
                  <p className="text-[11px] font-semibold text-rose-600">
                    {errors.mobileNumber}
                  </p>
                )}
              </div>

              {/* AO ID */}
              <div className="space-y-1.5">
                <label
                  htmlFor="ao-support-aoid"
                  className="flex items-center gap-1.5 text-xs font-bold text-[#0B1E38]"
                >
                  <Hash className="h-3.5 w-3.5 text-[#0E7490]" />
                  <span>AO ID</span>
                  <span className="text-rose-600" aria-hidden="true">*</span>
                </label>
                <input
                  id="ao-support-aoid"
                  type="text"
                  required
                  maxLength={64}
                  value={aoId}
                  onChange={(e) => {
                    setAoId(e.target.value);
                    if (errors.aoId) setErrors((prev) => ({ ...prev, aoId: undefined }));
                  }}
                  placeholder="e.g. AO-2026-0001"
                  className={`w-full min-h-[44px] rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                    errors.aoId
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-stone-300 focus:border-[#0E7490] focus:ring-[#0E7490]/20'
                  }`}
                />
                {errors.aoId && (
                  <p className="text-[11px] font-semibold text-rose-600">{errors.aoId}</p>
                )}
              </div>

              {/* Comment (max 300 characters with counter) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="ao-support-comment"
                    className="flex items-center gap-1.5 text-xs font-bold text-[#0B1E38]"
                  >
                    <MessageSquareText className="h-3.5 w-3.5 text-[#0E7490]" />
                    <span>Comment</span>
                    <span className="text-rose-600" aria-hidden="true">*</span>
                  </label>
                  <span
                    aria-live="polite"
                    className={`text-[11px] font-mono font-semibold tabular-nums ${
                      isAtLimit
                        ? 'text-rose-600'
                        : isNearLimit
                        ? 'text-amber-700'
                        : 'text-slate-500'
                    }`}
                  >
                    {commentLength} / {CUSTOMER_SUPPORT_COMMENT_MAX_LENGTH}
                  </span>
                </div>
                <textarea
                  id="ao-support-comment"
                  required
                  rows={4}
                  maxLength={CUSTOMER_SUPPORT_COMMENT_MAX_LENGTH}
                  value={comment}
                  onChange={(e) => handleCommentChange(e.target.value)}
                  placeholder="Describe your question or issue (up to 300 characters)..."
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 resize-none transition-colors ${
                    errors.comment
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-stone-300 focus:border-[#0E7490] focus:ring-[#0E7490]/20'
                  }`}
                />
                <div className="flex items-center justify-between gap-2">
                  {errors.comment ? (
                    <p className="text-[11px] font-semibold text-rose-600">{errors.comment}</p>
                  ) : (
                    <p className="text-[11px] text-slate-500">
                      {remainingChars} {remainingChars === 1 ? 'character' : 'characters'} remaining
                    </p>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-stone-200/80">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={isSubmitting}
                  className="min-h-[44px] px-4 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 min-h-[44px] px-6 rounded-xl bg-[#0B1E38] hover:bg-[#132E54] disabled:opacity-60 text-white onboarding-white-text text-xs sm:text-sm font-bold shadow-xs transition-all active:scale-[0.99] cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      <span>Submit</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
