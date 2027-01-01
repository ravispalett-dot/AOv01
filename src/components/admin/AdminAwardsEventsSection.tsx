import { resolveSafeImageUrl } from "../../utils/resolveSafeImageUrl";
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  AwardKidsAgeBucket,
  AwardKidsAgeGroup,
  AwardKidsEvent,
  AwardPanelContactStatus,
  AwardPastEvent,
  AwardPastEventPhoto,
} from '../../types';
import { AWARDS_EVENT_IMAGE_PRESETS } from '../../data/initialAwardsEvents';
import { downloadCsv, formatAdminDateTime } from './adminTypes';
import {
  Award,
  CalendarDays,
  Check,
  Clock,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Mail,
  MapPin,
  Palette,
  Pencil,
  Phone,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

export type AwardsEventsSubTab = 'past-events' | 'kids-calendar' | 'panel-contacts';

const AGE_BUCKET_OPTIONS: Array<{ bucket: AwardKidsAgeBucket; label: AwardKidsAgeGroup; note: string }> = [
  { bucket: '5-8', label: 'Ages 5–8', note: 'Little Strokes' },
  { bucket: '9-12', label: 'Ages 9–12', note: 'Young Palette' },
  { bucket: '13-15', label: 'Ages 13–15', note: 'Junior Masters' },
  { bucket: 'all', label: 'All Ages (5–15)', note: 'Open to all junior groups' },
];

interface AdminAwardsEventsSectionProps {
  initialSubTab?: AwardsEventsSubTab;
}

export const AdminAwardsEventsSection: React.FC<AdminAwardsEventsSectionProps> = ({
  initialSubTab = 'past-events',
}) => {
  const {
    awardPastEvents,
    publishAwardPastEvent,
    updateAwardPastEvent,
    deleteAwardPastEvent,
    awardKidsEvents,
    publishAwardKidsEvent,
    updateAwardKidsEvent,
    deleteAwardKidsEvent,
    awardPanelContacts,
    updateAwardPanelContactStatus,
    deleteAwardPanelContact,
    setCurrentView,
    showToast,
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<AwardsEventsSubTab>(initialSubTab);

  useEffect(() => {
    setActiveSubTab(initialSubTab);
  }, [initialSubTab]);

  // Contact Panel Inbox filter & delete confirmation state
  const [contactStatusFilter, setContactStatusFilter] = useState<'all' | AwardPanelContactStatus>('all');
  const [contactSearch, setContactSearch] = useState('');
  const [confirmDeleteContactId, setConfirmDeleteContactId] = useState<string | null>(null);

  // =========================================================================
  // EARLIER EVENTS POST GALLERY FORM STATE (SIMPLE COMPOSER)
  // =========================================================================
  const [editingPastId, setEditingPastId] = useState<string | null>(null);
  const [postTitle, setPostTitle] = useState('');
  const [postDate, setPostDate] = useState('');
  const [postLocation, setPostLocation] = useState('');
  const [postCaption, setPostCaption] = useState('');
  const [pastGallery, setPastGallery] = useState<AwardPastEventPhoto[]>([]);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [confirmDeletePastId, setConfirmDeletePastId] = useState<string | null>(null);
  const pastFileInputRef = useRef<HTMLInputElement>(null);

  // =========================================================================
  // UPCOMING KIDS EVENTS CALENDAR FORM STATE
  // =========================================================================
  const [editingKidsId, setEditingKidsId] = useState<string | null>(null);
  const [kidsTitle, setKidsTitle] = useState('');
  const [kidsAgeBucket, setKidsAgeBucket] = useState<AwardKidsAgeBucket>('5-8');
  const [kidsDiscipline, setKidsDiscipline] = useState('');
  const [kidsDate, setKidsDate] = useState('');
  const [kidsTime, setKidsTime] = useState('');
  const [kidsVenue, setKidsVenue] = useState('');
  const [kidsMaterialsNote, setKidsMaterialsNote] = useState('');
  const [kidsSummary, setKidsSummary] = useState('');
  const [kidsFilterBucket, setKidsFilterBucket] = useState<'all-view' | AwardKidsAgeBucket>('all-view');
  const [confirmDeleteKidsId, setConfirmDeleteKidsId] = useState<string | null>(null);

  const resetPastForm = () => {
    setEditingPastId(null);
    setPostTitle('');
    setPostDate('');
    setPostLocation('');
    setPostCaption('');
    setPastGallery([]);
    setNewPhotoUrl('');
  };

  const handleEditPastEvent = (ev: AwardPastEvent) => {
    setEditingPastId(ev.id);
    setPostTitle(ev.title);
    setPostDate(ev.date || ev.year);
    setPostLocation([ev.venue, ev.city].filter(Boolean).join(', '));
    setPostCaption(ev.summary);
    setPastGallery(ev.gallery.map((g) => ({ ...g })));
    setConfirmDeletePastId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePastImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const validFiles = files.filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      showToast('Please select valid image files (JPG, PNG, WebP).');
      return;
    }

    validFiles.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        if (!dataUrl) return;
        const captionText = postCaption.trim() || postTitle.trim() || 'Amar Ramesh Awards Moment';
        setPastGallery((prev) => [
          ...prev,
          {
            id: `photo-${Date.now().toString(36)}-${index}-${Math.random().toString(36).slice(2, 4)}`,
            src: dataUrl,
            alt: postTitle.trim() || file.name,
            caption: captionText,
            momentTag: postDate.trim() || 'Awards Gallery',
          },
        ]);
      };
      reader.readAsDataURL(file);
    });

    if (pastFileInputRef.current) pastFileInputRef.current.value = '';
  };

  const handleAddPhotoFromUrlOrPreset = (src: string, label?: string) => {
    const trimmedSrc = src.trim();
    if (!trimmedSrc) return;
    const captionText = postCaption.trim() || label || postTitle.trim() || 'Amar Ramesh Awards Gallery';
    setPastGallery((prev) => [
      ...prev,
      {
        id: `photo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 4)}`,
        src: trimmedSrc,
        alt: label || postTitle.trim() || 'Awards Photo',
        caption: captionText,
        momentTag: label || postDate.trim() || 'Awards Gallery',
      },
    ]);
    setNewPhotoUrl('');
  };

  const handleSubmitPastEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim()) {
      showToast('Please enter a Post Title for the gallery.');
      return;
    }

    const extractedYear =
      postDate.match(/\b(19|20)\d{2}\b/)?.[0] || String(new Date().getFullYear());
    const locationParts = postLocation
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const venue = locationParts[0] || '';
    const city = locationParts.slice(1).join(', ');

    const galleryItems: AwardPastEventPhoto[] =
      pastGallery.length > 0
        ? pastGallery
        : [
            {
              id: `photo-fallback-${Date.now().toString(36)}`,
              alt: postTitle.trim(),
              caption: postCaption.trim() || postTitle.trim(),
              momentTag: postDate.trim() || extractedYear,
              fallbackTitle: postTitle.trim(),
              fallbackSubtitle: [postLocation.trim(), postDate.trim()].filter(Boolean).join(' · '),
            },
          ];

    const payload: Omit<AwardPastEvent, 'id' | 'createdAt'> = {
      year: extractedYear,
      editionLabel: `${extractedYear} Archive`,
      title: postTitle.trim(),
      date: postDate.trim() || extractedYear,
      venue,
      city,
      chiefGuest: '',
      honoureesCount: `${galleryItems.length} ${galleryItems.length === 1 ? 'Photo' : 'Photos'}`,
      summary: postCaption.trim(),
      highlights: [],
      schedule: [],
      notableLaureates: [],
      gallery: galleryItems,
    };

    if (editingPastId) {
      updateAwardPastEvent(editingPastId, payload);
    } else {
      publishAwardPastEvent(payload);
    }
    resetPastForm();
  };

  // Kids Calendar handlers
  const resetKidsForm = () => {
    setEditingKidsId(null);
    setKidsTitle('');
    setKidsAgeBucket('5-8');
    setKidsDiscipline('');
    setKidsDate('');
    setKidsTime('');
    setKidsVenue('');
    setKidsMaterialsNote('');
    setKidsSummary('');
  };

  const handleEditKidsEvent = (ev: AwardKidsEvent) => {
    setEditingKidsId(ev.id);
    setKidsTitle(ev.title);
    setKidsAgeBucket(ev.ageBucket);
    setKidsDiscipline(ev.discipline);
    setKidsDate(ev.date);
    setKidsTime(ev.time);
    setKidsVenue(ev.venue);
    setKidsMaterialsNote(ev.materialsNote);
    setKidsSummary(ev.summary);
    setConfirmDeleteKidsId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitKidsEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kidsTitle.trim() || !kidsDate.trim() || !kidsVenue.trim()) {
      showToast('Please enter Event Title, Date, and Venue for the Kids Calendar event.');
      return;
    }

    const matchedAgeOption =
      AGE_BUCKET_OPTIONS.find((o) => o.bucket === kidsAgeBucket) || AGE_BUCKET_OPTIONS[3];

    const payload: Omit<AwardKidsEvent, 'id' | 'createdAt'> = {
      title: kidsTitle.trim(),
      ageBucket: matchedAgeOption.bucket,
      ageGroup: matchedAgeOption.label,
      discipline: kidsDiscipline.trim() || 'Drawing, Painting & Performing Arts',
      date: kidsDate.trim(),
      time: kidsTime.trim() || '10:00 AM – 01:00 PM',
      venue: kidsVenue.trim(),
      materialsNote:
        kidsMaterialsNote.trim() || 'Art materials & signed Junior Certificate included',
      summary:
        kidsSummary.trim() ||
        'Mentored Amar Ramesh Junior creative session encouraging young artists to express freely and celebrate Fine Arts.',
    };

    if (editingKidsId) {
      updateAwardKidsEvent(editingKidsId, payload);
    } else {
      publishAwardKidsEvent(payload);
    }
    resetKidsForm();
  };

  const filteredKidsList = useMemo(() => {
    if (kidsFilterBucket === 'all-view') return awardKidsEvents;
    return awardKidsEvents.filter((ev) => ev.ageBucket === kidsFilterBucket);
  }, [awardKidsEvents, kidsFilterBucket]);

  const newContactsCount = useMemo(
    () => awardPanelContacts.filter((c) => c.status === 'new').length,
    [awardPanelContacts]
  );

  const filteredContacts = useMemo(() => {
    const q = contactSearch.trim().toLowerCase();
    return awardPanelContacts.filter((c) => {
      if (contactStatusFilter !== 'all' && c.status !== contactStatusFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.mobileNumber.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        c.content.toLowerCase().includes(q)
      );
    });
  }, [awardPanelContacts, contactSearch, contactStatusFilter]);

  const handleExportContactsCsv = () => {
    downloadCsv(
      'ao-awards-contact-panel-enquiries.csv',
      ['ID', 'Name', 'Mobile Number', 'Subject', 'Content', 'Status', 'Submitted At', 'AO ID'],
      filteredContacts.map((c) => [
        c.id,
        c.name,
        c.mobileNumber,
        c.subject,
        c.content,
        c.status,
        c.submittedAt,
        c.submittedByAoId || '',
      ])
    );
    showToast(`Exported ${filteredContacts.length} Contact Panel enquiries to CSV.`);
  };

  return (
    <div className="space-y-6">
      {/* Header + Sub-Tab Navigation */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-semibold text-[#7A1126] tracking-wide">
            Amar Ramesh Awards · Publishing &amp; Panel Operations
          </p>
          <h1 className="fredericka-the-great-regular text-3xl text-slate-900 mt-1">
            {activeSubTab === 'panel-contacts'
              ? 'Awards Contact Panel Inbox'
              : 'Awards Gallery & Kids Calendar'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
            {activeSubTab === 'panel-contacts'
              ? 'Review and respond to direct enquiries submitted through the Contact Panel form on the Amar Ramesh Awards page.'
              : 'Publish photo posts to the Earlier Events Post Gallery and manage the live Upcoming Kids Events Calendar.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveSubTab('past-events')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeSubTab === 'past-events'
                  ? 'bg-[#7A1126] text-[#ffffff] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              <span>Earlier Events ({awardPastEvents.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('kids-calendar')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeSubTab === 'kids-calendar'
                  ? 'bg-[#7A1126] text-[#ffffff] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              <span>Kids Calendar ({awardKidsEvents.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('panel-contacts')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeSubTab === 'panel-contacts'
                  ? 'bg-[#7A1126] text-[#ffffff] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Contact Panel ({awardPanelContacts.length})</span>
              {newContactsCount > 0 && (
                <span
                  className={`ml-0.5 px-1.5 py-0.5 rounded-md text-xs font-bold tabular-nums ${
                    activeSubTab === 'panel-contacts'
                      ? 'bg-[#FDE68A] text-[#3A0612]'
                      : 'bg-rose-600 text-white'
                  }`}
                >
                  {newContactsCount} new
                </span>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCurrentView('awards')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Open Awards Page</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* TAB 1: EARLIER EVENTS SIMPLE POST GALLERY COMPOSER & MANAGER        */}
      {/* =================================================================== */}
      {activeSubTab === 'past-events' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 6 Cols: Simple Gallery Post Composer */}
          <form
            onSubmit={handleSubmitPastEvent}
            className="xl:col-span-6 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {editingPastId ? 'Edit Gallery Post' : 'New Earlier Event Post'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Posts appear immediately in the Earlier Events Post Gallery on the Awards page.
                </p>
              </div>
              {editingPastId && (
                <button
                  type="button"
                  onClick={resetPastForm}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Cancel</span>
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Post Title <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                placeholder="e.g., Amar Ramesh Awards 2025 — Annual Fine Arts Ceremony"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#7A1126] focus:outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Event Date
                </label>
                <input
                  type="text"
                  value={postDate}
                  onChange={(e) => setPostDate(e.target.value)}
                  placeholder="e.g., 19 April 2025"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#7A1126] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Location / Venue
                </label>
                <input
                  type="text"
                  value={postLocation}
                  onChange={(e) => setPostLocation(e.target.value)}
                  placeholder="e.g., Ravindra Kalakshetra, Bengaluru"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#7A1126] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Caption / Short Description
              </label>
              <textarea
                rows={3}
                value={postCaption}
                onChange={(e) => setPostCaption(e.target.value)}
                placeholder="Write a short note about this event..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#7A1126] focus:outline-none"
              />
            </div>

            {/* Simple Multi-Photo Uploader */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  Post Photos ({pastGallery.length})
                </span>
                <input
                  ref={pastFileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePastImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => pastFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Photos</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={newPhotoUrl}
                  onChange={(e) => setNewPhotoUrl(e.target.value)}
                  placeholder="Or paste an image URL..."
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#7A1126] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleAddPhotoFromUrlOrPreset(newPhotoUrl)}
                  disabled={!newPhotoUrl.trim()}
                  className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 px-3 py-1.5 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  Add
                </button>
              </div>

              {/* Quick AO Presets */}
              <div className="flex flex-wrap gap-1.5">
                {AWARDS_EVENT_IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleAddPhotoFromUrlOrPreset(preset.src, preset.label)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 hover:border-[#7A1126]/50 hover:bg-rose-50/40 px-2.5 py-1 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <ImageIcon className="h-3 w-3 text-[#7A1126]" />
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>

              {pastGallery.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-1">
                  {pastGallery.map((photo, idx) => (
                    <div
                      key={photo.id}
                      className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-50 aspect-[4/3]"
                    >
                      {photo.src ? (
                        <img
                          src={resolveSafeImageUrl(photo.src)}
                          alt={photo.alt}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full bg-[#4A0817] flex items-center justify-center text-[#F7DCE2] text-xs font-bold">
                          Plate
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setPastGallery((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute top-1 right-1 h-5 w-5 rounded-full bg-slate-900/80 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                        aria-label="Remove photo"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
              {editingPastId && (
                <button
                  type="button"
                  onClick={resetPastForm}
                  className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#7A1126] hover:bg-[#5E0C1D] px-5 py-2.5 text-xs font-bold text-[#ffffff] transition-colors cursor-pointer"
              >
                {editingPastId ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                <span>{editingPastId ? 'Save Post Changes' : 'Publish Gallery Post'}</span>
              </button>
            </div>
          </form>

          {/* Right 6 Cols: Published Gallery Posts List */}
          <div className="xl:col-span-6 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900">
                Published Gallery Posts ({awardPastEvents.length})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Synced live with Earlier Events &amp; Visual Archive on the Awards Page
              </p>
            </div>

            {awardPastEvents.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No gallery posts published yet. Create your first post on the left.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {awardPastEvents.map((ev) => {
                  const cover = ev.gallery.find((p) => Boolean(p.src)) || ev.gallery[0];
                  const locationText = [ev.venue, ev.city].filter(Boolean).join(', ');

                  return (
                    <div
                      key={ev.id}
                      className={`p-4 flex items-start gap-3.5 transition-colors ${
                        editingPastId === ev.id ? 'bg-rose-50/50' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="h-16 w-24 rounded-lg overflow-hidden border border-slate-200 bg-[#4A0817] shrink-0">
                        {cover?.src ? (
                          <img
                            src={resolveSafeImageUrl(cover.src)}
                            alt={ev.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-xs font-bold text-[#F7DCE2]">
                            {ev.year}
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="font-mono font-bold text-[#7A1126] tabular-nums">
                            {ev.date || ev.year}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="text-slate-500">
                            {ev.gallery.length} {ev.gallery.length === 1 ? 'photo' : 'photos'}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-1">
                          {ev.title}
                        </h3>
                        {locationText && (
                          <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                            <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                            <span className="truncate">{locationText}</span>
                          </p>
                        )}
                        <div className="pt-1.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditPastEvent(ev)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white hover:border-[#0A2566] hover:text-[#0A2566] px-2.5 py-1 text-xs font-semibold text-slate-700 cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit</span>
                          </button>

                          {confirmDeletePastId === ev.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteAwardPastEvent(ev.id);
                                  if (editingPastId === ev.id) resetPastForm();
                                  setConfirmDeletePastId(null);
                                }}
                                className="rounded-md bg-rose-600 hover:bg-rose-700 px-2.5 py-1 text-xs font-bold text-[#ffffff] cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePastId(null)}
                                className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePastId(ev.id)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white hover:border-rose-300 hover:text-rose-700 px-2.5 py-1 text-xs font-semibold text-slate-600 cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: UPCOMING KIDS EVENTS CALENDAR POSTING & MANAGEMENT           */}
      {/* =================================================================== */}
      {activeSubTab === 'kids-calendar' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 6 Cols: Create / Edit Kids Calendar Event Form */}
          <form
            onSubmit={handleSubmitKidsEvent}
            className="xl:col-span-6 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {editingKidsId
                    ? 'Edit Kids Calendar Event'
                    : 'Post to Upcoming Kids Events Calendar'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Events posted here appear live inside the Kids Fine Arts &amp; Junior Events calendar on the Awards page.
                </p>
              </div>
              {editingKidsId && (
                <button
                  type="button"
                  onClick={resetKidsForm}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Cancel</span>
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kids Event Title <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={kidsTitle}
                onChange={(e) => setKidsTitle(e.target.value)}
                placeholder="e.g., Monsoon Watercolor & Storyboard Morning"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#7A1126] focus:outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Age Group Bracket <span className="text-rose-600">*</span>
                </label>
                <select
                  value={kidsAgeBucket}
                  onChange={(e) => setKidsAgeBucket(e.target.value as AwardKidsAgeBucket)}
                  className="w-full"
                >
                  {AGE_BUCKET_OPTIONS.map((opt) => (
                    <option key={opt.bucket} value={opt.bucket}>
                      {opt.label} ({opt.note})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Art Discipline
                </label>
                <input
                  type="text"
                  value={kidsDiscipline}
                  onChange={(e) => setKidsDiscipline(e.target.value)}
                  placeholder="e.g., Drawing & Watercolor"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#7A1126] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Event Date <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={kidsDate}
                  onChange={(e) => setKidsDate(e.target.value)}
                  placeholder="e.g., 28 March 2027"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#7A1126] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Event Time
                </label>
                <input
                  type="text"
                  value={kidsTime}
                  onChange={(e) => setKidsTime(e.target.value)}
                  placeholder="e.g., 09:30 AM – 12:30 PM"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#7A1126] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Venue &amp; City <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={kidsVenue}
                onChange={(e) => setKidsVenue(e.target.value)}
                placeholder="e.g., Heritage Art Courtyard Pavilion, Bengaluru"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#7A1126] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Materials &amp; Participation Note
              </label>
              <input
                type="text"
                value={kidsMaterialsNote}
                onChange={(e) => setKidsMaterialsNote(e.target.value)}
                placeholder="e.g., Eco-safe paints, sheets & Junior Certificate provided on site"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#7A1126] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Event Description
              </label>
              <textarea
                rows={3}
                value={kidsSummary}
                onChange={(e) => setKidsSummary(e.target.value)}
                placeholder="Describe what children will create, mentorship format, and showcase details..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#7A1126] focus:outline-none"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
              {editingKidsId && (
                <button
                  type="button"
                  onClick={resetKidsForm}
                  className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#7A1126] hover:bg-[#5E0C1D] px-5 py-2.5 text-xs font-bold text-[#ffffff] transition-colors cursor-pointer"
              >
                {editingKidsId ? <Check className="h-3.5 w-3.5" /> : <CalendarDays className="h-3.5 w-3.5" />}
                <span>{editingKidsId ? 'Save Kids Event' : 'Publish to Kids Calendar'}</span>
              </button>
            </div>
          </form>

          {/* Right 6 Cols: Live Kids Calendar Directory */}
          <div className="xl:col-span-6 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Upcoming Kids Events Calendar ({filteredKidsList.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Live schedule displayed in Amar Ramesh Junior
                </p>
              </div>

              <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 border border-slate-200 overflow-x-auto">
                {(
                  [
                    { id: 'all-view', label: 'All' },
                    { id: '5-8', label: '5–8' },
                    { id: '9-12', label: '9–12' },
                    { id: '13-15', label: '13–15' },
                    { id: 'all', label: '5–15' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setKidsFilterBucket(f.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      kidsFilterBucket === f.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredKidsList.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No kids events match this age bracket yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredKidsList.map((ev) => (
                  <div
                    key={ev.id}
                    className={`p-4 space-y-2 transition-colors ${
                      editingKidsId === ev.id ? 'bg-rose-50/50' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="font-bold text-[#7A1126] uppercase tracking-wider">
                            {ev.ageGroup}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="font-semibold text-slate-600">{ev.discipline}</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 mt-0.5 leading-snug">
                          {ev.title}
                        </h3>
                      </div>
                      <span className="text-xs font-mono font-semibold text-slate-500 shrink-0 tabular-nums">
                        {ev.date}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{ev.summary}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-slate-400" />
                        {ev.time}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-400" />
                        {ev.venue}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#7A1126]">
                        <Sparkles className="h-3 w-3" />
                        {ev.materialsNote}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditKidsEvent(ev)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white hover:border-[#0A2566] hover:text-[#0A2566] px-2.5 py-1 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Edit</span>
                      </button>

                      {confirmDeleteKidsId === ev.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              deleteAwardKidsEvent(ev.id);
                              if (editingKidsId === ev.id) resetKidsForm();
                              setConfirmDeleteKidsId(null);
                            }}
                            className="rounded-md bg-rose-600 hover:bg-rose-700 px-2.5 py-1 text-xs font-bold text-[#ffffff] cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKidsId(null)}
                            className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKidsId(ev.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white hover:border-rose-300 hover:text-rose-700 px-2.5 py-1 text-xs font-semibold text-slate-600 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: CONTACT AWARDS PANEL ENQUIRIES INBOX                         */}
      {/* =================================================================== */}
      {activeSubTab === 'panel-contacts' && (
        <div className="space-y-4">
          {/* Toolbar: Search, Status Filter & Export */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: 'All', count: awardPanelContacts.length },
                  {
                    id: 'new',
                    label: 'New',
                    count: awardPanelContacts.filter((c) => c.status === 'new').length,
                  },
                  {
                    id: 'reviewed',
                    label: 'Reviewed',
                    count: awardPanelContacts.filter((c) => c.status === 'reviewed').length,
                  },
                  {
                    id: 'resolved',
                    label: 'Resolved',
                    count: awardPanelContacts.filter((c) => c.status === 'resolved').length,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setContactStatusFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    contactStatusFilter === tab.id
                      ? 'bg-[#7A1126] text-[#ffffff]'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono text-xs opacity-80 tabular-nums">
                    ({tab.count})
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={contactSearch}
                  onChange={(e) => setContactSearch(e.target.value)}
                  placeholder="Search name, mobile, subject..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 focus:bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:border-[#7A1126] focus:outline-none"
                />
              </div>

              {filteredContacts.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportContactsCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </button>
              )}
            </div>
          </div>

          {/* Enquiries List */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Contact Panel Submissions ({filteredContacts.length})
              </h2>
              <span className="text-xs text-slate-500">
                Submitted from &ldquo;From Nomination to Ceremony&rdquo; on AO Awards
              </span>
            </div>

            {filteredContacts.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <Mail className="h-8 w-8 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">
                  {awardPanelContacts.length === 0
                    ? 'No Contact Panel submissions yet'
                    : 'No submissions match your filter'}
                </p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  When visitors submit the Contact Panel form on the Amar Ramesh Awards page, their Name, Mobile Number, Subject, and Content appear here immediately.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredContacts.map((item) => {
                  const statusTone =
                    item.status === 'new'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : item.status === 'reviewed'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200';

                  return (
                    <div
                      key={item.id}
                      className="p-5 hover:bg-slate-50/70 transition-colors space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-bold uppercase tracking-wider ${statusTone}`}
                            >
                              {item.status}
                            </span>
                            <span className="font-mono text-xs text-slate-400 tabular-nums">
                              {item.id.toUpperCase()}
                            </span>
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-xs text-slate-500 tabular-nums">
                              {formatAdminDateTime(item.submittedAt)}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-slate-900 leading-snug">
                            {item.subject}
                          </h3>
                        </div>

                        {/* Status Update & Delete Controls */}
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {(['new', 'reviewed', 'resolved'] as AwardPanelContactStatus[]).map(
                            (st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => updateAwardPanelContactStatus(item.id, st)}
                                className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize cursor-pointer border transition-colors ${
                                  item.status === st
                                    ? 'bg-[#7A1126] text-[#ffffff] border-[#7A1126]'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                                }`}
                              >
                                {st}
                              </button>
                            )
                          )}

                          {confirmDeleteContactId === item.id ? (
                            <div className="inline-flex items-center gap-1 ml-1">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteAwardPanelContact(item.id);
                                  setConfirmDeleteContactId(null);
                                }}
                                className="rounded-md bg-rose-600 hover:bg-rose-700 px-2.5 py-1 text-xs font-bold text-[#ffffff] cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteContactId(null)}
                                className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteContactId(item.id)}
                              className="ml-1 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white hover:border-rose-300 hover:text-rose-700 px-2 py-1 text-xs font-semibold text-slate-500 cursor-pointer"
                              aria-label="Delete enquiry"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Submitter Metadata Strip */}
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-700 bg-slate-50 border border-slate-200/70 rounded-lg px-3.5 py-2">
                        <div>
                          <span className="text-slate-500 mr-1.5">Name:</span>
                          <strong className="font-bold text-slate-900">{item.name}</strong>
                        </div>
                        <div className="inline-flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-[#7A1126]" />
                          <span className="text-slate-500">Mobile:</span>
                          <a
                            href={`tel:${item.mobileNumber}`}
                            className="font-mono font-bold text-[#7A1126] hover:underline tabular-nums"
                          >
                            {item.mobileNumber}
                          </a>
                        </div>
                        {item.submittedByAoId && (
                          <div>
                            <span className="text-slate-500 mr-1.5">AO ID:</span>
                            <span className="font-mono font-semibold text-[#0A2566]">
                              {item.submittedByAoId}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Full Message Content */}
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {item.content}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
