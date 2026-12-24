import React, { useMemo, useState } from 'react';
import { useApp, PRIME_ANNUAL_PRICE, PRIME_DISPLAY_PRICE } from '../../context/AppContext';
import { PrimeCoupon, PrimeCouponDiscountType, PrimeCouponScope } from '../../types';
import { getArtistOceanId } from '../../utils/artistOceanId';
import { formatAdminDate } from './adminTypes';
import {
  Ticket,
  Plus,
  Users,
  UserCheck,
  Percent,
  IndianRupee,
  Copy,
  Check,
  Edit3,
  Trash2,
  Power,
  Sparkles,
  Search,
  Calendar,
  Bell,
  X,
  Wand2,
} from 'lucide-react';

type CouponFilterTab = 'all' | 'event' | 'individual' | 'active' | 'inactive';

export const AdminCouponsSection: React.FC = () => {
  const {
    creators,
    primeCoupons,
    createPrimeCoupon,
    updatePrimeCoupon,
    deletePrimeCoupon,
    publishUserAlert,
    basicUpgradePrice,
    basicUpgradeCouponCode,
    isBasicUpgradeOfferActive,
    updateBasicUpgradeSettings,
    showToast,
  } = useApp();

  // Basic Upgrade Admin Config Local State
  const [adminPriceInput, setAdminPriceInput] = useState(String(basicUpgradePrice));
  const [adminCouponInput, setAdminCouponInput] = useState(basicUpgradeCouponCode);
  const [adminActiveInput, setAdminActiveInput] = useState(isBasicUpgradeOfferActive);

  // Form state (supports both Create and Edit)
  const [editingCouponId, setEditingCouponId] = useState<string | null>(null);
  const [scope, setScope] = useState<PrimeCouponScope>('event');
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<PrimeCouponDiscountType>('flat');
  const [discountValue, setDiscountValue] = useState<number>(150);
  const [targetProfileId, setTargetProfileId] = useState<string>('');
  const [memberSearch, setMemberSearch] = useState<string>('');
  const [maxUses, setMaxUses] = useState<string>('');
  const [expiresAt, setExpiresAt] = useState<string>('');
  const [sendAlertToMember, setSendAlertToMember] = useState<boolean>(true);

  // Ledger filters
  const [filterTab, setFilterTab] = useState<CouponFilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedMember = useMemo(
    () => creators.find((c) => c.id === targetProfileId),
    [creators, targetProfileId]
  );

  const filteredMembersForPicker = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return creators;
    return creators.filter(
      (c) =>
        (c.artistName || '').toLowerCase().includes(q) ||
        (c.name || '').toLowerCase().includes(q) ||
        getArtistOceanId(c).toLowerCase().includes(q) ||
        (c.userType || '').toLowerCase().includes(q) ||
        (c.primaryCategory || '').toLowerCase().includes(q)
    );
  }, [creators, memberSearch]);

  // Live discount preview calculation
  const previewCalc = useMemo(() => {
    const safeVal = Number.isFinite(discountValue) ? Math.max(0, discountValue) : 0;
    const rawDiscount =
      discountType === 'percent'
        ? Math.round((PRIME_ANNUAL_PRICE * Math.min(100, safeVal)) / 100)
        : Math.round(safeVal);
    const discountAmount = Math.min(PRIME_ANNUAL_PRICE, Math.max(0, rawDiscount));
    const finalPrice = Math.max(0, PRIME_ANNUAL_PRICE - discountAmount);
    return { discountAmount, finalPrice };
  }, [discountType, discountValue]);

  const handleGenerateCode = () => {
    const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    if (scope === 'individual' && selectedMember) {
      const cleanName = (selectedMember.artistName || selectedMember.name || 'AO')
        .replace(/[^a-zA-Z0-9]/g, '')
        .slice(0, 6)
        .toUpperCase();
      setCode(`${cleanName || 'AO'}-${randomSuffix}`);
    } else {
      const tag = discountType === 'percent' ? `${discountValue}OFF` : `SAVE${discountValue}`;
      setCode(`AOEVT-${tag}-${randomSuffix.slice(0, 3)}`);
    }
  };

  const resetForm = () => {
    setEditingCouponId(null);
    setScope('event');
    setCode('');
    setTitle('');
    setDescription('');
    setDiscountType('flat');
    setDiscountValue(150);
    setTargetProfileId('');
    setMemberSearch('');
    setMaxUses('');
    setExpiresAt('');
    setSendAlertToMember(true);
  };

  const handleStartEdit = (coupon: PrimeCoupon) => {
    setEditingCouponId(coupon.id);
    setScope(coupon.scope);
    setCode(coupon.code);
    setTitle(coupon.title);
    setDescription(coupon.description || '');
    setDiscountType(coupon.discountType);
    setDiscountValue(coupon.discountValue);
    setTargetProfileId(coupon.targetProfileId || '');
    setMaxUses(coupon.maxUses ? String(coupon.maxUses) : '');
    setExpiresAt(coupon.expiresAt || '');
    setSendAlertToMember(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCode = code.trim().toUpperCase().replace(/\s+/g, '');
    if (cleanedCode.length < 3) {
      showToast('Please enter a coupon code (at least 3 characters).');
      return;
    }
    if (scope === 'individual' && !targetProfileId) {
      showToast('Please select a specific member for this individual coupon code.');
      return;
    }
    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      showToast('Please enter a valid discount value greater than 0.');
      return;
    }

    const memberObj = scope === 'individual' ? creators.find((c) => c.id === targetProfileId) : undefined;
    const memberAoId = memberObj ? getArtistOceanId(memberObj) : undefined;
    const memberDisplayName = memberObj ? memberObj.artistName || memberObj.name : undefined;
    const parsedMaxUses = maxUses.trim() ? parseInt(maxUses.trim(), 10) : undefined;

    if (editingCouponId) {
      updatePrimeCoupon(editingCouponId, {
        code: cleanedCode,
        scope,
        title: title.trim() || (scope === 'event' ? 'Event Prime Discount' : 'Personal Prime Offer'),
        description: description.trim() || undefined,
        discountType,
        discountValue,
        targetProfileId: scope === 'individual' ? targetProfileId : undefined,
        targetAoId: scope === 'individual' ? memberAoId : undefined,
        targetMemberName: scope === 'individual' ? memberDisplayName : undefined,
        maxUses: parsedMaxUses && parsedMaxUses > 0 ? parsedMaxUses : undefined,
        expiresAt: expiresAt.trim() || undefined,
      });
      resetForm();
      return;
    }

    const created = createPrimeCoupon({
      code: cleanedCode,
      scope,
      title: title.trim() || (scope === 'event' ? 'Event Prime Discount' : 'Personal Prime Offer'),
      description: description.trim() || undefined,
      discountType,
      discountValue,
      targetProfileId: scope === 'individual' ? targetProfileId : undefined,
      targetAoId: scope === 'individual' ? memberAoId : undefined,
      targetMemberName: scope === 'individual' ? memberDisplayName : undefined,
      maxUses: parsedMaxUses && parsedMaxUses > 0 ? parsedMaxUses : undefined,
      expiresAt: expiresAt.trim() || undefined,
      isActive: true,
    });

    if (created) {
      if (scope === 'individual' && sendAlertToMember && memberObj) {
        const discountSummary =
          created.discountType === 'percent'
            ? `${created.discountValue}% off`
            : `₹${created.discountValue} off`;
        publishUserAlert({
          recipientProfileId: memberObj.id,
          title: `Personal Prime Coupon Code: ${created.code}`,
          message: `Artist Ocean Admin has issued you an exclusive Prime upgrade coupon (${created.code}) for ${discountSummary} (Pay ₹${previewCalc.finalPrice} instead of ₹${PRIME_ANNUAL_PRICE}). Open My Profile → My Prime and enter ${created.code} at checkout to redeem.`,
          category: 'prime',
          priority: 'high',
        });
      }
      resetForm();
    }
  };

  const handleCopyCode = (coupon: PrimeCoupon) => {
    navigator.clipboard?.writeText(coupon.code);
    setCopiedId(coupon.id);
    showToast(`Copied coupon code "${coupon.code}"`);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const isExpired = (coupon: PrimeCoupon): boolean => {
    if (!coupon.expiresAt) return false;
    const expiryEnd = new Date(`${coupon.expiresAt}T23:59:59`);
    return !Number.isNaN(expiryEnd.getTime()) && expiryEnd.getTime() < Date.now();
  };

  const computeCouponPrices = (coupon: PrimeCoupon) => {
    const raw =
      coupon.discountType === 'percent'
        ? Math.round((PRIME_ANNUAL_PRICE * coupon.discountValue) / 100)
        : Math.round(coupon.discountValue);
    const discountAmount = Math.min(PRIME_ANNUAL_PRICE, Math.max(0, raw));
    const finalPrice = Math.max(0, PRIME_ANNUAL_PRICE - discountAmount);
    return { discountAmount, finalPrice };
  };

  const stats = useMemo(() => {
    const activeEvent = primeCoupons.filter(
      (c) => c.scope === 'event' && c.isActive && !isExpired(c)
    ).length;
    const activeIndividual = primeCoupons.filter(
      (c) => c.scope === 'individual' && c.isActive && !isExpired(c)
    ).length;
    const totalRedemptions = primeCoupons.reduce((sum, c) => sum + (c.usedCount || 0), 0);
    return {
      total: primeCoupons.length,
      activeEvent,
      activeIndividual,
      totalRedemptions,
    };
  }, [primeCoupons]);

  const filteredCoupons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return primeCoupons.filter((c) => {
      const expired = isExpired(c);
      if (filterTab === 'event' && c.scope !== 'event') return false;
      if (filterTab === 'individual' && c.scope !== 'individual') return false;
      if (filterTab === 'active' && (!c.isActive || expired)) return false;
      if (filterTab === 'inactive' && c.isActive && !expired) return false;
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        (c.targetMemberName || '').toLowerCase().includes(q) ||
        (c.targetAoId || '').toLowerCase().includes(q)
      );
    });
  }, [primeCoupons, filterTab, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Basic Member Upgrade Offer Config Card */}
      <div className="ao-main-card border border-amber-200 bg-amber-50/40">
        <div className="ao-card-ribbon" />
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-amber-900">
                New User &amp; Basic Member Upgrade Popup Offer (₹00 / Promo)
              </div>
              <h2 className="text-base sm:text-lg font-bold text-[#0B1E38] mt-0.5">
                Configure Basic Tier Upgrade Price &amp; Coupon
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                When basic users log in, this popup invites them to upgrade their profile for the promotional price set below.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const numeric = Number(adminPriceInput);
                if (Number.isNaN(numeric) || numeric < 0) {
                  showToast('Please enter a valid price');
                  return;
                }
                if (!adminCouponInput.trim()) {
                  showToast('Please enter a valid coupon code');
                  return;
                }
                updateBasicUpgradeSettings(numeric, adminCouponInput.trim().toUpperCase(), adminActiveInput);
              }}
              className="ao-btn-navy px-4 py-2 text-xs font-bold whitespace-nowrap cursor-pointer shrink-0"
            >
              Save Upgrade Settings
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Upgrade Offer Price (₹ INR) *
              </label>
              <input
                type="number"
                min="0"
                value={adminPriceInput}
                onChange={(e) => setAdminPriceInput(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-mono font-bold text-[#0B1E38]"
                placeholder="0"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Promo Coupon Code *
              </label>
              <input
                type="text"
                value={adminCouponInput}
                onChange={(e) => setAdminCouponInput(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-mono font-bold uppercase text-[#0B1E38]"
                placeholder="FREESIGNUP"
              />
            </div>

            <div className="flex items-center justify-between sm:justify-start gap-4 pt-5">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adminActiveInput}
                  onChange={(e) => setAdminActiveInput(e.target.checked)}
                  className="rounded border-stone-300 text-[#0B556A] focus:ring-[#0B556A]"
                />
                <span className="text-xs font-bold text-slate-800">Enable Upgrade Popup Offer</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Masthead & KPI Summary Card */}
      <div className="ao-main-card">
        <div className="ao-card-ribbon" />
        <div className="p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200/80 pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A14B0C]">
                Admin Commerce · Prime Membership Discounts
              </p>
              <h1
                className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B556A] mt-1"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Prime Upgrade Coupon Manager
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
                Create and control Common Event coupon codes for all members or Individual personal coupon codes assigned to specific users. Base Prime annual plan: ₹{PRIME_ANNUAL_PRICE}.
              </p>
            </div>
            <div className="ao-sub-panel px-4 py-2.5 text-right shrink-0">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Base Prime Fee
              </div>
              <div className="font-mono text-xl font-bold text-[#0B1E38] tabular-nums flex items-baseline justify-end gap-2">
                <span className="text-sm font-normal line-through text-slate-400">₹{PRIME_DISPLAY_PRICE}</span>
                <span>₹{PRIME_ANNUAL_PRICE} / yr</span>
              </div>
            </div>
          </div>

          {/* KPI Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="ao-sub-panel p-4">
              <div className="text-xs font-semibold text-slate-500">Total Coupons</div>
              <div className="font-mono text-2xl font-bold text-[#0B1E38] tabular-nums mt-1">
                {stats.total}
              </div>
            </div>
            <div className="ao-sub-panel p-4">
              <div className="text-xs font-semibold text-slate-500">Active Event Coupons</div>
              <div className="font-mono text-2xl font-bold text-[#0B556A] tabular-nums mt-1">
                {stats.activeEvent}
              </div>
            </div>
            <div className="ao-sub-panel p-4">
              <div className="text-xs font-semibold text-slate-500">Active Individual Codes</div>
              <div className="font-mono text-2xl font-bold text-[#A14B0C] tabular-nums mt-1">
                {stats.activeIndividual}
              </div>
            </div>
            <div className="ao-sub-panel p-4">
              <div className="text-xs font-semibold text-slate-500">Total Redemptions</div>
              <div className="font-mono text-2xl font-bold text-emerald-700 tabular-nums mt-1">
                {stats.totalRedemptions}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create / Edit Coupon Builder */}
      <form onSubmit={handleSubmitCoupon} className="ao-main-card">
        <div className="ao-card-ribbon" />
        <div className="p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/80 pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1E38] text-white onboarding-white-text">
                <Ticket className="h-4 w-4 text-amber-300" />
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#0B1E38]">
                  {editingCouponId ? 'Edit Prime Coupon Code' : 'Create New Prime Coupon Code'}
                </h2>
                <p className="text-xs text-slate-500">
                  Choose Event-wide or Individual member scope and configure the exact discount amount.
                </p>
              </div>
            </div>

            {editingCouponId && (
              <button
                type="button"
                onClick={resetForm}
                className="ao-btn-stone px-3 py-1.5 text-xs"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel Edit</span>
              </button>
            )}
          </div>

          {/* Scope Selector: Common Event vs Individual Particular User */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setScope('event');
                setTargetProfileId('');
              }}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                scope === 'event'
                  ? 'border-[#0B556A] bg-[#F0F9FF]/70 ring-1 ring-[#0B556A]/30'
                  : 'border-stone-200/90 bg-white hover:bg-[#FAF8F4]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    scope === 'event'
                      ? 'bg-[#0B556A] text-white onboarding-white-text'
                      : 'bg-stone-100 text-slate-600'
                  }`}
                >
                  <Users className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-sm font-bold text-[#0B1E38]">Common Event Coupon</div>
                  <div className="text-xs text-slate-500">
                    Usable by any user across Artist Ocean (festivals, drives, launches)
                  </div>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setScope('individual');
                if (!maxUses) setMaxUses('1');
              }}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                scope === 'individual'
                  ? 'border-[#A14B0C] bg-[#FFF8F1] ring-1 ring-[#A14B0C]/30'
                  : 'border-stone-200/90 bg-white hover:bg-[#FAF8F4]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    scope === 'individual'
                      ? 'bg-[#A14B0C] text-white onboarding-white-text'
                      : 'bg-stone-100 text-slate-600'
                  }`}
                >
                  <UserCheck className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-sm font-bold text-[#0B1E38]">Individual Particular Coupon</div>
                  <div className="text-xs text-slate-500">
                    Locked exclusively to one selected member&apos;s account &amp; AO ID
                  </div>
                </div>
              </div>
            </button>
          </div>

          {/* Individual Member Selector (only when scope === 'individual') */}
          {scope === 'individual' && (
            <div className="ao-sub-panel p-4 space-y-3 border-amber-200/80 bg-[#FFFBF5]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#A14B0C]">
                  Assign to Specific Member *
                </label>
                <span className="text-xs text-slate-500">
                  {creators.length} registered member{creators.length === 1 ? '' : 's'} available
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    placeholder="Filter member by name, AO ID, or role..."
                    className="w-full rounded-xl border border-stone-300 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0E7490]"
                  />
                </div>

                <select
                  value={targetProfileId}
                  onChange={(e) => setTargetProfileId(e.target.value)}
                  required={scope === 'individual'}
                  className="w-full"
                >
                  <option value="">-- Select Registered Member --</option>
                  {filteredMembersForPicker.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.artistName || member.name} · {getArtistOceanId(member)} ({member.userType || 'Member'} · {member.tier === 'prime' ? 'Prime' : 'Basic'})
                    </option>
                  ))}
                </select>
              </div>

              {!editingCouponId && (
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={sendAlertToMember}
                    onChange={(e) => setSendAlertToMember(e.target.checked)}
                    className="rounded border-stone-300 text-[#0B556A] focus:ring-[#0E7490]"
                  />
                  <Bell className="h-3.5 w-3.5 text-[#A14B0C]" />
                  <span>Automatically send this personal coupon code to the member&apos;s Account Alerts</span>
                </label>
              )}
            </div>
          )}

          {/* Coupon Code, Title, and Discount Controller */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Code */}
            <div className="md:col-span-4 space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Coupon Code *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase().replace(/\s+/g, ''))}
                  placeholder={scope === 'event' ? 'e.g. AOFEST2026' : 'e.g. SHARADA-VIP'}
                  className="flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-mono font-bold uppercase tracking-wider text-[#0B1E38] focus:outline-none focus:border-[#0E7490]"
                />
                <button
                  type="button"
                  onClick={handleGenerateCode}
                  className="ao-btn-stone px-3 py-2 text-xs shrink-0"
                  title="Auto-generate a clean coupon code"
                >
                  <Wand2 className="h-3.5 w-3.5 text-[#0B556A]" />
                  <span>Auto</span>
                </button>
              </div>
            </div>

            {/* Event / Offer Title */}
            <div className="md:col-span-4 space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Campaign / Offer Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  scope === 'event'
                    ? 'e.g. Monsoon Cultural Fest Offer'
                    : 'e.g. Special Artist Scholarship'
                }
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0E7490]"
              />
            </div>

            {/* Expiry Date */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Expiry Date (Optional)
              </label>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0E7490]"
              />
            </div>

            {/* Max Uses */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Max Uses
              </label>
              <input
                type="number"
                min={1}
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                placeholder={scope === 'individual' ? '1' : 'Unlimited'}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0E7490]"
              />
            </div>
          </div>

          {/* Discount Control Panel + Live Price Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-8 ao-sub-panel p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0B556A]">
                  Admin Discount Controller
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDiscountType('flat');
                      setDiscountValue(100);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 hover:border-[#0B556A] text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    ₹100 Off
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDiscountType('flat');
                      setDiscountValue(250);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 hover:border-[#0B556A] text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    ₹250 Off
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDiscountType('percent');
                      setDiscountValue(50);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 hover:border-[#0B556A] text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    50% Off
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDiscountType('percent');
                      setDiscountValue(100);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 hover:border-emerald-400 text-xs font-bold text-emerald-800 cursor-pointer"
                  >
                    100% Free
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">Discount Mode</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDiscountType('flat');
                        if (discountValue > PRIME_ANNUAL_PRICE) setDiscountValue(PRIME_ANNUAL_PRICE);
                      }}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        discountType === 'flat'
                          ? 'bg-[#0B1E38] text-white onboarding-white-text border-[#0B1E38]'
                          : 'bg-white text-slate-700 border-stone-200 hover:bg-stone-50'
                      }`}
                    >
                      <IndianRupee className="h-3.5 w-3.5" />
                      <span>Flat ₹ Off</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDiscountType('percent');
                        if (discountValue > 100) setDiscountValue(50);
                      }}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        discountType === 'percent'
                          ? 'bg-[#0B1E38] text-white onboarding-white-text border-[#0B1E38]'
                          : 'bg-white text-slate-700 border-stone-200 hover:bg-stone-50'
                      }`}
                    >
                      <Percent className="h-3.5 w-3.5" />
                      <span>Percent % Off</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">
                    {discountType === 'flat'
                      ? `Discount Amount in ₹ (Max ₹${PRIME_ANNUAL_PRICE})`
                      : 'Discount Percentage (1% – 100%)'}
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={discountType === 'percent' ? 100 : PRIME_ANNUAL_PRICE}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Number(e.target.value))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-mono font-bold text-[#0B1E38] focus:outline-none focus:border-[#0E7490]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 block">
                  Internal Note / Member Message (Optional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Valid for Cultural Symposium participants upgrading to Prime."
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0E7490]"
                />
              </div>
            </div>

            {/* Live Payable Preview Card */}
            <div className="lg:col-span-4 ao-folio-dark rounded-2xl p-5 flex flex-col justify-between text-white onboarding-white-text">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#7DD3FC] font-bold uppercase tracking-wider">
                  <span>Live User Checkout Preview</span>
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                </div>
                <div className="space-y-1.5 text-xs pt-1">
                  <div className="flex justify-between text-[#D6E4F7]">
                    <span>Standard Prime Annual Fee</span>
                    <span className="font-mono tabular-nums">₹{PRIME_ANNUAL_PRICE}.00</span>
                  </div>
                  <div className="flex justify-between text-emerald-300 font-semibold">
                    <span>
                      Coupon Savings ({discountType === 'percent' ? `${Math.min(100, discountValue)}%` : `₹${previewCalc.discountAmount}`})
                    </span>
                    <span className="font-mono tabular-nums">−₹{previewCalc.discountAmount}.00</span>
                  </div>
                  <div className="pt-2 border-t border-white/15 flex justify-between items-baseline">
                    <span className="text-xs font-semibold text-[#EAF2FC]">User Pays</span>
                    <span className="font-mono text-2xl font-bold text-[#FDE68A] tabular-nums">
                      {previewCalc.finalPrice === 0 ? 'FREE (₹0)' : `₹${previewCalc.finalPrice}.00`}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="mt-4 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:brightness-105 text-[#0B1E38] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
              >
                <Plus className="h-4 w-4" />
                <span>{editingCouponId ? 'Save Coupon Changes' : 'Publish Prime Coupon'}</span>
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Active & Archived Coupons Ledger */}
      <div className="ao-main-card">
        <div className="ao-card-ribbon" />
        <div className="p-5 sm:p-7 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${primeCoupons.length})` },
                  { id: 'event', label: 'Common Event' },
                  { id: 'individual', label: 'Individual Member' },
                  { id: 'active', label: 'Active' },
                  { id: 'inactive', label: 'Paused / Expired' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTab(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    filterTab === tab.id
                      ? 'bg-[#0B1E38] text-white onboarding-white-text'
                      : 'bg-[#F8F6F1] border border-stone-200/90 text-slate-700 hover:bg-stone-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search code, event, member, AO ID..."
                className="w-full rounded-xl border border-stone-300 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0E7490]"
              />
            </div>
          </div>

          {filteredCoupons.length === 0 ? (
            <div className="ao-sub-panel p-8 text-center space-y-1.5">
              <Ticket className="h-7 w-7 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-[#0B1E38]">No matching coupons found</p>
              <p className="text-xs text-slate-500">
                Create a new Common Event or Individual coupon above, or adjust your filter.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-stone-200/80 border border-stone-200/80 rounded-2xl overflow-hidden bg-white">
              {filteredCoupons.map((coupon) => {
                const expired = isExpired(coupon);
                const { discountAmount, finalPrice } = computeCouponPrices(coupon);
                const statusLabel = expired
                  ? 'Expired'
                  : coupon.isActive
                  ? 'Active'
                  : 'Paused';

                return (
                  <div
                    key={coupon.id}
                    className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FAF8F4]/70 transition-colors"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyCode(coupon)}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0B1E38] text-white onboarding-white-text font-mono text-xs font-bold tracking-wider cursor-pointer hover:bg-[#122D52]"
                          title="Click to copy coupon code"
                        >
                          <span>{coupon.code}</span>
                          {copiedId === coupon.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-300" />
                          ) : (
                            <Copy className="h-3 w-3 text-[#7DD3FC]" />
                          )}
                        </button>

                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold border ${
                            coupon.scope === 'event'
                              ? 'bg-sky-50 text-[#0B556A] border-sky-200'
                              : 'bg-amber-50 text-[#A14B0C] border-amber-200'
                          }`}
                        >
                          {coupon.scope === 'event' ? (
                            <>
                              <Users className="h-3 w-3" />
                              <span>Common Event</span>
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3 w-3" />
                              <span>
                                Individual · {coupon.targetMemberName || 'Assigned Member'}
                                {coupon.targetAoId ? ` (${coupon.targetAoId})` : ''}
                              </span>
                            </>
                          )}
                        </span>

                        <span
                          className={`px-2 py-0.5 rounded-lg text-xs font-bold border ${
                            statusLabel === 'Active'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : statusLabel === 'Expired'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-stone-100 text-slate-600 border-stone-200'
                          }`}
                        >
                          {statusLabel}
                        </span>
                      </div>

                      <div className="text-sm font-bold text-[#0B1E38]">{coupon.title}</div>
                      {coupon.description && (
                        <p className="text-xs text-slate-600 leading-relaxed">{coupon.description}</p>
                      )}

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span className="font-mono font-bold text-emerald-700">
                          {coupon.discountType === 'percent'
                            ? `${coupon.discountValue}% Off (−₹${discountAmount})`
                            : `₹${discountAmount} Flat Off`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-semibold text-[#0B1E38]">
                          Payable: {finalPrice === 0 ? 'FREE (₹0)' : `₹${finalPrice}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          Used: {coupon.usedCount}
                          {coupon.maxUses ? ` / ${coupon.maxUses}` : ' / Unlimited'}
                        </span>
                        {coupon.expiresAt && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Expires {formatAdminDate(coupon.expiresAt)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updatePrimeCoupon(coupon.id, { isActive: !coupon.isActive })}
                        className="ao-btn-stone px-3 py-1.5 text-xs"
                        title={coupon.isActive ? 'Pause coupon' : 'Activate coupon'}
                      >
                        <Power
                          className={`h-3.5 w-3.5 ${
                            coupon.isActive ? 'text-emerald-700' : 'text-slate-400'
                          }`}
                        />
                        <span>{coupon.isActive ? 'Pause' : 'Activate'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartEdit(coupon)}
                        className="ao-btn-stone px-3 py-1.5 text-xs"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-[#0B556A]" />
                        <span>Edit Discount</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => deletePrimeCoupon(coupon.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
