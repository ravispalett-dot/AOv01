import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Hash,
  Headphones,
  Loader2,
  MessageSquareText,
  Phone,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { downloadCsv, formatAdminDateTime } from './adminTypes';
import {
  deleteCustomerSupportTicket,
  fetchCustomerSupportTickets,
  subscribeCustomerSupportTickets,
  updateCustomerSupportTicket,
  type CustomerSupportStatus,
  type CustomerSupportTicket,
} from '../../services/customerSupportService';

type StatusFilter = 'all' | CustomerSupportStatus;

const STATUS_META: Record<
  CustomerSupportStatus,
  { label: string; badgeClass: string; activeBtnClass: string }
> = {
  open: {
    label: 'Open',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-200',
    activeBtnClass: 'bg-amber-600 text-white border-amber-600',
  },
  in_progress: {
    label: 'In Progress',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-200',
    activeBtnClass: 'bg-[#0E7490] text-white border-[#0E7490]',
  },
  resolved: {
    label: 'Resolved',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    activeBtnClass: 'bg-emerald-700 text-white border-emerald-700',
  },
};

export const AdminCustomerSupportSection: React.FC = () => {
  const { isAdmin, isFirebaseAdmin, signInAdminWithGoogle, showToast } = useApp();

  const [tickets, setTickets] = useState<CustomerSupportTicket[]>([]);
  const [loading, setLoading] = useState<boolean>(isFirebaseAdmin);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [connectingAdmin, setConnectingAdmin] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin || !isFirebaseAdmin) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    const unsubscribe = subscribeCustomerSupportTickets(
      (list) => {
        setTickets(list);
        setLoading(false);
        setErrorMessage(null);
      },
      (msg) => {
        setErrorMessage(msg);
        setLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [isAdmin, isFirebaseAdmin]);

  const handleRefresh = async () => {
    if (!isFirebaseAdmin) return;
    setRefreshing(true);
    setErrorMessage(null);
    try {
      const list = await fetchCustomerSupportTickets();
      setTickets(list);
      showToast('AO Customer Support list refreshed.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to refresh customer support submissions.'
      );
    } finally {
      setRefreshing(false);
    }
  };

  const handleConnectAdmin = async () => {
    setConnectingAdmin(true);
    setErrorMessage(null);
    try {
      const res = await signInAdminWithGoogle();
      if (!res.ok && res.error) {
        setErrorMessage(res.error);
      }
    } finally {
      setConnectingAdmin(false);
    }
  };

  const handleStatusChange = async (
    ticket: CustomerSupportTicket,
    nextStatus: CustomerSupportStatus
  ) => {
    if (ticket.status === nextStatus) return;
    setSavingId(ticket.id);
    try {
      await updateCustomerSupportTicket(ticket.id, { status: nextStatus });
      showToast(`Ticket ${ticket.id} marked as ${STATUS_META[nextStatus].label}.`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to update ticket status.'
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveNote = async (ticket: CustomerSupportTicket) => {
    const draft = noteDrafts[ticket.id] ?? ticket.adminNote ?? '';
    setSavingId(ticket.id);
    try {
      await updateCustomerSupportTicket(ticket.id, { adminNote: draft });
      showToast(`Admin note saved for ${ticket.id}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save admin note.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteTicket = async (ticket: CustomerSupportTicket) => {
    setDeletingId(ticket.id);
    try {
      await deleteCustomerSupportTicket(ticket.id);
      setConfirmDeleteId(null);
      showToast(`Support submission ${ticket.id} deleted.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete support submission.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopy = (key: string, value: string, label: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(value).then(() => {
        setCopiedKey(key);
        showToast(`${label} copied to clipboard.`);
        window.setTimeout(() => {
          setCopiedKey((prev) => (prev === key ? null : prev));
        }, 1600);
      });
    }
  };

  const counts = useMemo(() => {
    let open = 0;
    let inProgress = 0;
    let resolved = 0;
    for (const t of tickets) {
      if (t.status === 'open') open++;
      else if (t.status === 'in_progress') inProgress++;
      else if (t.status === 'resolved') resolved++;
    }
    return { total: tickets.length, open, inProgress, resolved };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((ticket) => {
      if (statusFilter !== 'all' && ticket.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        ticket.id.toLowerCase().includes(q) ||
        ticket.name.toLowerCase().includes(q) ||
        ticket.mobileNumber.toLowerCase().includes(q) ||
        ticket.aoId.toLowerCase().includes(q) ||
        ticket.comment.toLowerCase().includes(q) ||
        (ticket.adminNote || '').toLowerCase().includes(q)
      );
    });
  }, [tickets, searchQuery, statusFilter]);

  const handleExportCsv = () => {
    if (filteredTickets.length === 0) {
      showToast('No support submissions to export.');
      return;
    }
    downloadCsv(
      `ao-customer-support-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Ticket ID',
        'Status',
        'Name',
        'Mobile Number',
        'AO ID',
        'Comment',
        'Source',
        'Submitted At',
        'Resolved At',
        'Admin Note',
      ],
      filteredTickets.map((t) => [
        t.id,
        STATUS_META[t.status].label,
        t.name,
        t.mobileNumber,
        t.aoId,
        t.comment,
        t.source || 'app',
        t.submittedAtIso,
        t.resolvedAtIso || '',
        t.adminNote || '',
      ])
    );
    showToast(`Exported ${filteredTickets.length} support submission(s) to CSV.`);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-stone-200/90 bg-white p-5 shadow-2xs">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1E38] text-[#7DD3FC] shrink-0">
            <Headphones className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#0B1E38] leading-tight">
              AO Customer Support
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              View, track, update status, and resolve customer support submissions received from the mobile menu and desktop/tablet footer.
            </p>
          </div>
        </div>

        {isFirebaseAdmin && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1E38] hover:bg-[#132E54] px-3.5 py-2 text-xs font-bold text-white onboarding-white-text transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        )}
      </div>

      {/* Cloud Admin Gate when not signed into Firebase Admin */}
      {!isFirebaseAdmin ? (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-sm font-bold text-amber-950">
              Connect Authorized Cloud Admin Account
            </h3>
            <p className="text-xs text-amber-900 leading-relaxed">
              Customer support submissions contain private contact details and are strictly protected in Firestore. Connect your authorized Google Admin account to view and manage tickets.
            </p>
          </div>
          {errorMessage && (
            <p className="text-xs font-semibold text-rose-700">{errorMessage}</p>
          )}
          <div>
            <button
              type="button"
              onClick={handleConnectAdmin}
              disabled={connectingAdmin}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B1E38] hover:bg-[#132E54] disabled:opacity-60 px-4 py-2.5 text-xs font-bold text-white onboarding-white-text cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{connectingAdmin ? 'Connecting...' : 'Connect Cloud Admin (Google)'}</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Total Submissions
              </p>
              <p className="mt-1 text-2xl font-black text-[#0B1E38] tabular-nums">
                {counts.total}
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                Open
              </p>
              <p className="mt-1 text-2xl font-black text-amber-900 tabular-nums">
                {counts.open}
              </p>
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-sky-800">
                In Progress
              </p>
              <p className="mt-1 text-2xl font-black text-sky-900 tabular-nums">
                {counts.inProgress}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                Resolved
              </p>
              <p className="mt-1 text-2xl font-black text-emerald-900 tabular-nums">
                {counts.resolved}
              </p>
            </div>
          </div>

          {/* Search & Status Filter Toolbar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl border border-stone-200/90 bg-white p-3.5">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Name, Mobile Number, AO ID, Ticket ID, or Comment..."
                className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0E7490] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${counts.total})` },
                  { id: 'open', label: `Open (${counts.open})` },
                  { id: 'in_progress', label: `In Progress (${counts.inProgress})` },
                  { id: 'resolved', label: `Resolved (${counts.resolved})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-[#0B1E38] text-white onboarding-white-text'
                      : 'bg-stone-100 text-slate-700 hover:bg-stone-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
              <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <p className="font-medium break-words">{errorMessage}</p>
            </div>
          )}

          {/* Tickets List */}
          {loading ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin text-[#0E7490]" />
              <span>Loading AO Customer Support submissions...</span>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center space-y-2">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-stone-100 text-slate-500">
                <Headphones className="h-5 w-5" />
              </div>
              <p className="text-sm font-bold text-[#0B1E38]">
                {tickets.length === 0
                  ? 'No customer support submissions yet'
                  : 'No submissions match your search or filter'}
              </p>
              <p className="text-xs text-slate-500">
                {tickets.length === 0
                  ? 'Forms submitted via the mobile menu or footer AO Customer Support button will appear here.'
                  : 'Try clearing the search query or switching the status filter.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredTickets.map((ticket) => {
                const statusInfo = STATUS_META[ticket.status];
                const noteValue =
                  noteDrafts[ticket.id] !== undefined
                    ? noteDrafts[ticket.id]
                    : ticket.adminNote || '';
                const noteDirty = noteValue.trim() !== (ticket.adminNote || '').trim();
                const isBusy = savingId === ticket.id || deletingId === ticket.id;

                return (
                  <article
                    key={ticket.id}
                    className="rounded-2xl border border-stone-200/95 bg-white p-4 sm:p-5 shadow-2xs space-y-4"
                  >
                    {/* Top Row: ID + Status + Timestamp */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#0B1E38] bg-stone-100 px-2.5 py-1 rounded-md">
                          {ticket.id}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${statusInfo.badgeClass}`}
                        >
                          {ticket.status === 'resolved' ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                          <span>{statusInfo.label}</span>
                        </span>
                        {ticket.source && (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            {ticket.source === 'mobile-menu'
                              ? 'Mobile Menu'
                              : ticket.source === 'desktop-footer'
                              ? 'Desktop / Tablet Footer'
                              : 'App'}
                          </span>
                        )}
                      </div>

                      <div className="text-[11px] text-slate-500 font-medium">
                        Submitted: {formatAdminDateTime(ticket.submittedAtIso)}
                      </div>
                    </div>

                    {/* Submitter Details Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="rounded-xl border border-stone-100 bg-[#FAF8F4] px-3 py-2.5">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          <User className="h-3 w-3 text-[#0E7490]" />
                          <span>Name</span>
                        </div>
                        <p className="mt-1 font-bold text-slate-900 break-words">
                          {ticket.name}
                        </p>
                      </div>

                      <div className="rounded-xl border border-stone-100 bg-[#FAF8F4] px-3 py-2.5">
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            <Phone className="h-3 w-3 text-[#0E7490]" />
                            <span>Mobile Number</span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(`phone-${ticket.id}`, ticket.mobileNumber, 'Mobile number')
                            }
                            className="text-slate-400 hover:text-[#0B1E38] cursor-pointer"
                            title="Copy mobile number"
                          >
                            {copiedKey === `phone-${ticket.id}` ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                        <a
                          href={`tel:${ticket.mobileNumber}`}
                          className="mt-1 inline-block font-bold text-[#0E7490] hover:underline break-all"
                        >
                          {ticket.mobileNumber}
                        </a>
                      </div>

                      <div className="rounded-xl border border-stone-100 bg-[#FAF8F4] px-3 py-2.5">
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            <Hash className="h-3 w-3 text-[#0E7490]" />
                            <span>AO ID</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopy(`aoid-${ticket.id}`, ticket.aoId, 'AO ID')}
                            className="text-slate-400 hover:text-[#0B1E38] cursor-pointer"
                            title="Copy AO ID"
                          >
                            {copiedKey === `aoid-${ticket.id}` ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                        <p className="mt-1 font-mono font-bold text-slate-900 break-all">
                          {ticket.aoId}
                        </p>
                      </div>
                    </div>

                    {/* Comment Box */}
                    <div className="rounded-xl border border-stone-200/80 bg-[#F8F6F1] px-3.5 py-3">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        <MessageSquareText className="h-3.5 w-3.5 text-[#0E7490]" />
                        <span>Customer Comment</span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-wrap break-words leading-relaxed">
                        {ticket.comment}
                      </p>
                    </div>

                    {/* Management Controls: Status + Admin Note + Delete */}
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pt-2 border-t border-stone-100">
                      {/* Admin Note */}
                      <div className="flex-1 space-y-1.5">
                        <label
                          htmlFor={`note-${ticket.id}`}
                          className="block text-[11px] font-bold text-slate-600"
                        >
                          Internal Admin Note
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            id={`note-${ticket.id}`}
                            type="text"
                            maxLength={1000}
                            value={noteValue}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({
                                ...prev,
                                [ticket.id]: e.target.value,
                              }))
                            }
                            placeholder="Add resolution notes or follow-up details..."
                            className="flex-1 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#0E7490] focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={!noteDirty || isBusy}
                            onClick={() => handleSaveNote(ticket)}
                            className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 disabled:opacity-45 px-3 py-1.5 text-xs font-bold text-[#0B1E38] cursor-pointer"
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>Save</span>
                          </button>
                        </div>
                      </div>

                      {/* Status Switcher & Delete */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <div className="inline-flex items-center rounded-lg border border-stone-200 bg-stone-50 p-0.5">
                          {(['open', 'in_progress', 'resolved'] as CustomerSupportStatus[]).map(
                            (st) => {
                              const active = ticket.status === st;
                              return (
                                <button
                                  key={st}
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleStatusChange(ticket, st)}
                                  className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-60 ${
                                    active
                                      ? STATUS_META[st].activeBtnClass
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  {STATUS_META[st].label}
                                </button>
                              );
                            }
                          )}
                        </div>

                        {confirmDeleteId === ticket.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeleteTicket(ticket)}
                              className="rounded-lg bg-rose-600 hover:bg-rose-700 px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer disabled:opacity-60"
                            >
                              {deletingId === ticket.id ? 'Deleting...' : 'Confirm Delete'}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(ticket.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 cursor-pointer disabled:opacity-60"
                            title="Delete submission"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
