import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Link2,
  MapPin,
  Phone,
  Plus,
  Search,
  Share2,
  Trash2,
  Upload,
  Users,
  Video,
  X,
} from 'lucide-react';
import {
  ArtEvent,
  ArtEventMode,
  ArtEventStatus,
  ArtEventVisibility,
  ArtSchoolEventCategory,
  CreatorProfile,
} from '../types';
import { useApp } from '../context/AppContext';
import { compressImageFile } from '../utils/imageUtils';
import {
  ART_EVENT_MODES,
  ART_EVENT_STATUSES,
  ART_EVENT_VISIBILITIES,
  ART_SCHOOL_EVENT_CATEGORIES,
  DEFAULT_SCHOOL_EVENT_COVER,
  EVENT_CATEGORY_THEMES,
  EVENT_COVER_PRESETS,
  EVENT_STATUS_META,
  MONTH_NAMES,
  WEEKDAY_SHORT,
  addDaysYmd,
  buildReadableTimeRange,
  diffDaysYmd,
  doesEventOccurOnDate,
  downloadSchoolEventIcs,
  findEventConflicts,
  formatDateFull,
  formatDateRangeLabel,
  formatDateShort,
  formatTime12h,
  getMonthGridDates,
  getSchoolEventGoogleCalUrl,
  getTodayYmd,
  getWeekDates,
  isEventVisibleToPublic,
  minutesToTime,
  normalizeArtEvent,
  parseYmd,
  sanitizeExternalUrl,
  timeToMinutes,
  toYmd,
} from '../utils/schoolEventCalendar';

export type CalendarViewMode = 'month' | 'week' | 'day' | 'agenda';

interface ArtSchoolEventCalendarProps {
  school: CreatorProfile;
  mode: 'manage' | 'public';
  canManage?: boolean;
  onManageEvents?: () => void;
  showToast: (msg: string) => void;
  compact?: boolean;
  entityType?: 'school' | 'artist';
  fallbackEvents?: ArtEvent[];
}

interface EventFormState {
  title: string;
  coverImage: string;
  description: string;
  eventCategory: ArtSchoolEventCategory;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  eventMode: ArtEventMode;
  venue: string;
  meetingLink: string;
  registrationLink: string;
  contactDetails: string;
  visibility: ArtEventVisibility;
  status: ArtEventStatus;
}

interface ConflictBannerState {
  eventId: string;
  eventTitle: string;
  conflicts: ArtEvent[];
  previousSnapshot?: {
    date: string;
    endDate?: string;
    startTime?: string;
    endTime?: string;
    time: string;
  };
}

const TIMELINE_START_HOUR = 7;
const TIMELINE_END_HOUR = 21;
const TIMELINE_HOURS = Array.from(
  { length: TIMELINE_END_HOUR - TIMELINE_START_HOUR + 1 },
  (_, idx) => TIMELINE_START_HOUR + idx
);
const HOUR_HEIGHT_PX = 56;

const buildDefaultForm = (
  school: CreatorProfile,
  initialDate?: string,
  initialStartTime?: string,
  initialEndTime?: string
): EventFormState => {
  const dateStr = initialDate || getTodayYmd();
  const startT = initialStartTime || '10:00';
  const endT =
    initialEndTime ||
    minutesToTime(Math.min(21 * 60, timeToMinutes(startT) + 120));
  const defaultVenue = [school.cityVillage || school.district, school.state]
    .filter(Boolean)
    .join(', ');
  const defaultContact = [school.artistName || school.name, school.mobileNumber || school.email]
    .filter(Boolean)
    .join(' · ');

  return {
    title: '',
    coverImage: DEFAULT_SCHOOL_EVENT_COVER,
    description: '',
    eventCategory: 'Workshop',
    startDate: dateStr,
    endDate: dateStr,
    startTime: startT,
    endTime: endT,
    eventMode: 'Offline',
    venue: defaultVenue ? `${school.artistName || school.name} Studio, ${defaultVenue}` : '',
    meetingLink: '',
    registrationLink: '',
    contactDetails: defaultContact,
    visibility: 'Public',
    status: 'Published',
  };
};

const eventToFormState = (ev: ArtEvent): EventFormState => {
  const norm = normalizeArtEvent(ev);
  return {
    title: ev.title || '',
    coverImage: ev.coverImage || DEFAULT_SCHOOL_EVENT_COVER,
    description: ev.description || '',
    eventCategory: norm.eventCategory,
    startDate: norm.startDate,
    endDate: norm.endDate,
    startTime: norm.startTime,
    endTime: norm.endTime,
    eventMode: norm.eventMode,
    venue: ev.venue || ev.location || '',
    meetingLink: ev.meetingLink || '',
    registrationLink: ev.registrationLink || '',
    contactDetails: ev.contactDetails || '',
    visibility: norm.visibility,
    status: norm.status,
  };
};

/**
 * Computes side-by-side column slots for overlapping events within a single day's timeline.
 */
const layoutDayTimelineEvents = (dayEvents: ArtEvent[]) => {
  const sorted = [...dayEvents]
    .map((ev) => normalizeArtEvent(ev))
    .sort((a, b) => a.startMinutes - b.startMinutes || a.endMinutes - b.endMinutes);

  const placed: Array<{
    norm: ReturnType<typeof normalizeArtEvent>;
    col: number;
    totalCols: number;
  }> = [];

  // Group into overlap clusters
  let cluster: Array<ReturnType<typeof normalizeArtEvent>> = [];
  let clusterEnd = -1;

  const flushCluster = () => {
    if (cluster.length === 0) return;
    const colEndTimes: number[] = [];
    const assigned: Array<{ norm: ReturnType<typeof normalizeArtEvent>; col: number }> = [];
    for (const item of cluster) {
      let colIdx = colEndTimes.findIndex((endMin) => endMin <= item.startMinutes);
      if (colIdx === -1) {
        colIdx = colEndTimes.length;
        colEndTimes.push(item.endMinutes);
      } else {
        colEndTimes[colIdx] = item.endMinutes;
      }
      assigned.push({ norm: item, col: colIdx });
    }
    const totalCols = Math.max(1, colEndTimes.length);
    for (const entry of assigned) {
      placed.push({ ...entry, totalCols });
    }
    cluster = [];
    clusterEnd = -1;
  };

  for (const item of sorted) {
    if (cluster.length === 0 || item.startMinutes < clusterEnd) {
      cluster.push(item);
      clusterEnd = Math.max(clusterEnd, item.endMinutes);
    } else {
      flushCluster();
      cluster.push(item);
      clusterEnd = item.endMinutes;
    }
  }
  flushCluster();

  return placed;
};

export const ArtSchoolEventCalendar: React.FC<ArtSchoolEventCalendarProps> = ({
  school,
  mode,
  canManage = false,
  onManageEvents,
  showToast,
  compact = false,
  entityType = 'school',
  fallbackEvents,
}) => {
  const {
    events,
    addEvent,
    updateEvent,
    deleteEvent,
    duplicateEvent,
    toggleAttendEvent,
    isAttendingEvent,
    currentUser,
    activeProfile,
    setActiveModal,
  } = useApp();

  const isManageMode = mode === 'manage' && canManage;
  const isLoggedOut = !currentUser && !activeProfile;
  const todayYmd = getTodayYmd();

  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [anchorDateYmd, setAnchorDateYmd] = useState<string>(todayYmd);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ArtSchoolEventCategory | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<ArtEventStatus | 'All'>('All');

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [formState, setFormState] = useState<EventFormState>(() => buildDefaultForm(school));
  const [formError, setFormError] = useState<string | null>(null);
  const [isUploadingCover, setIsUploadingCover] = useState(false);

  const [detailEventId, setDetailEventId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [conflictBanner, setConflictBanner] = useState<ConflictBannerState | null>(null);

  // Drag-and-drop & Resize states
  const [draggingEventId, setDraggingEventId] = useState<string | null>(null);
  const [dragActionType, setDragActionType] = useState<'move' | 'resize-end' | null>(null);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);

  // Live pointer resize state for Week / Day vertical duration handle
  const [resizingTimeline, setResizingTimeline] = useState<{
    eventId: string;
    previewEndMinutes: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Filter events belonging to this Art School or Professional Artist (with optional fallbackEvents)
  const schoolEvents = useMemo(() => {
    const schoolNameLower = (school.artistName || school.name || '').trim().toLowerCase();
    const direct = events.filter((ev) => {
      const belongs =
        ev.organizerId === school.id ||
        (schoolNameLower &&
          (ev.organizerName || '').trim().toLowerCase() === schoolNameLower);
      if (!belongs) return false;
      if (mode === 'public') {
        return isEventVisibleToPublic(ev);
      }
      return true;
    });
    if (direct.length > 0 || !fallbackEvents || fallbackEvents.length === 0) {
      return direct;
    }
    const seen = new Set<string>();
    return fallbackEvents.filter((ev) => {
      if (seen.has(ev.id)) return false;
      seen.add(ev.id);
      return mode === 'public' ? isEventVisibleToPublic(ev) : true;
    });
  }, [events, school.id, school.artistName, school.name, mode, fallbackEvents]);

  // Apply search, category, and status filters
  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return schoolEvents
      .filter((ev) => {
        const norm = normalizeArtEvent(ev);
        if (categoryFilter !== 'All' && norm.eventCategory !== categoryFilter) {
          return false;
        }
        if (mode === 'manage' && statusFilter !== 'All' && norm.status !== statusFilter) {
          return false;
        }
        if (q) {
          const matches =
            ev.title.toLowerCase().includes(q) ||
            (ev.description || '').toLowerCase().includes(q) ||
            (ev.venue || '').toLowerCase().includes(q) ||
            (ev.location || '').toLowerCase().includes(q) ||
            norm.eventCategory.toLowerCase().includes(q) ||
            norm.eventMode.toLowerCase().includes(q);
          if (!matches) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const na = normalizeArtEvent(a);
        const nb = normalizeArtEvent(b);
        return na.startDate.localeCompare(nb.startDate) || na.startMinutes - nb.startMinutes;
      });
  }, [schoolEvents, categoryFilter, statusFilter, searchQuery, mode]);

  // Summary metrics for Art School management mode
  const metrics = useMemo(() => {
    let published = 0;
    let drafts = 0;
    let upcoming = 0;
    for (const ev of schoolEvents) {
      const norm = normalizeArtEvent(ev);
      if (norm.status === 'Published') published += 1;
      if (norm.status === 'Draft') drafts += 1;
      if (norm.endDate >= todayYmd && norm.status !== 'Cancelled') upcoming += 1;
    }
    return { total: schoolEvents.length, published, drafts, upcoming };
  }, [schoolEvents, todayYmd]);

  const anchorDate = useMemo(() => parseYmd(anchorDateYmd), [anchorDateYmd]);
  const anchorYear = anchorDate.getFullYear();
  const anchorMonth = anchorDate.getMonth();

  const yearOptions = useMemo(() => {
    const curYear = new Date().getFullYear();
    const minY = Math.min(curYear - 2, anchorYear - 1);
    const maxY = Math.max(curYear + 4, anchorYear + 2);
    const arr: number[] = [];
    for (let y = minY; y <= maxY; y++) arr.push(y);
    return arr;
  }, [anchorYear]);

  const activeDetailEvent = useMemo(
    () => (detailEventId ? schoolEvents.find((e) => e.id === detailEventId) || null : null),
    [detailEventId, schoolEvents]
  );

  // Live conflicts for Add/Edit modal
  const formConflicts = useMemo(() => {
    if (!isFormOpen || !formState.startDate) return [];
    return findEventConflicts(
      {
        startDate: formState.startDate,
        endDate: formState.endDate || formState.startDate,
        startTime: formState.startTime,
        endTime: formState.endTime,
        status: formState.status,
      },
      schoolEvents,
      editingEventId || undefined
    );
  }, [
    isFormOpen,
    formState.startDate,
    formState.endDate,
    formState.startTime,
    formState.endTime,
    formState.status,
    schoolEvents,
    editingEventId,
  ]);

  // Navigation handlers
  const handlePrev = () => {
    if (viewMode === 'month') {
      const next = new Date(anchorYear, anchorMonth - 1, 1);
      setAnchorDateYmd(toYmd(next));
    } else if (viewMode === 'week') {
      setAnchorDateYmd(addDaysYmd(anchorDateYmd, -7));
    } else if (viewMode === 'day') {
      setAnchorDateYmd(addDaysYmd(anchorDateYmd, -1));
    } else {
      const next = new Date(anchorYear, anchorMonth - 1, 1);
      setAnchorDateYmd(toYmd(next));
    }
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      const next = new Date(anchorYear, anchorMonth + 1, 1);
      setAnchorDateYmd(toYmd(next));
    } else if (viewMode === 'week') {
      setAnchorDateYmd(addDaysYmd(anchorDateYmd, 7));
    } else if (viewMode === 'day') {
      setAnchorDateYmd(addDaysYmd(anchorDateYmd, 1));
    } else {
      const next = new Date(anchorYear, anchorMonth + 1, 1);
      setAnchorDateYmd(toYmd(next));
    }
  };

  const handleToday = () => {
    setAnchorDateYmd(todayYmd);
  };

  const handleSelectMonth = (monthIdx: number) => {
    setAnchorDateYmd(toYmd(new Date(anchorYear, monthIdx, 1)));
  };

  const handleSelectYear = (yr: number) => {
    setAnchorDateYmd(toYmd(new Date(yr, anchorMonth, 1)));
  };

  // Open Add Event modal
  const openCreateModal = (dateYmd?: string, startTime?: string, endTime?: string) => {
    if (!isManageMode) return;
    setEditingEventId(null);
    setFormState(buildDefaultForm(school, dateYmd || anchorDateYmd, startTime, endTime));
    setFormError(null);
    setIsFormOpen(true);
  };

  // Open Edit Event modal
  const openEditModal = (ev: ArtEvent) => {
    if (!isManageMode) return;
    setEditingEventId(ev.id);
    setFormState(eventToFormState(ev));
    setFormError(null);
    setDetailEventId(null);
    setIsFormOpen(true);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingCover(true);
    try {
      const compressed = await compressImageFile(file, 1200, 750, 0.8);
      if (compressed) {
        setFormState((prev) => ({ ...prev, coverImage: compressed }));
      }
    } finally {
      setIsUploadingCover(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isManageMode) return;

    const trimmedTitle = formState.title.trim();
    if (!trimmedTitle) {
      setFormError('Please enter an event title.');
      return;
    }
    if (!formState.startDate) {
      setFormError('Please select a start date.');
      return;
    }
    const effectiveEndDate = formState.endDate || formState.startDate;
    if (effectiveEndDate < formState.startDate) {
      setFormError('End date cannot be earlier than the start date.');
      return;
    }
    const startMin = timeToMinutes(formState.startTime);
    const endMin = timeToMinutes(formState.endTime);
    if (effectiveEndDate === formState.startDate && endMin <= startMin) {
      setFormError('End time must be later than start time for single-day events.');
      return;
    }
    if (
      (formState.eventMode === 'Online' || formState.eventMode === 'Hybrid') &&
      formState.meetingLink.trim() &&
      !sanitizeExternalUrl(formState.meetingLink)
    ) {
      setFormError('Please enter a valid online meeting URL.');
      return;
    }
    if (formState.registrationLink.trim() && !sanitizeExternalUrl(formState.registrationLink)) {
      setFormError('Please enter a valid registration URL.');
      return;
    }

    const readableTime = buildReadableTimeRange(formState.startTime, formState.endTime);
    const cityLabel =
      formState.eventMode === 'Online'
        ? 'Online'
        : school.cityVillage || school.district || 'Campus';
    const locationLabel =
      formState.eventMode === 'Online'
        ? 'Online Session'
        : [school.cityVillage || school.district, school.state].filter(Boolean).join(', ') ||
          formState.venue ||
          'Art School Campus';

    const payload: Omit<ArtEvent, 'id' | 'attendeesCount' | 'createdAt' | 'updatedAt'> = {
      title: trimmedTitle,
      category: school.primaryCategory || 'Visual Art',
      eventCategory: formState.eventCategory,
      organizerName: school.artistName || school.name,
      organizerId: school.id,
      organizerAvatar: school.avatar,
      date: formState.startDate,
      endDate: effectiveEndDate,
      time: readableTime,
      startTime: formState.startTime,
      endTime: formState.endTime,
      eventMode: formState.eventMode,
      venue:
        formState.venue.trim() ||
        (formState.eventMode === 'Online' ? 'Virtual Studio Room' : `${school.artistName || school.name} Campus`),
      location: locationLabel,
      city: cityLabel,
      state: school.state || '',
      coverImage: formState.coverImage || DEFAULT_SCHOOL_EVENT_COVER,
      description:
        formState.description.trim() ||
        `${formState.eventCategory} hosted by ${school.artistName || school.name}.`,
      isVirtual: formState.eventMode === 'Online',
      meetingLink: sanitizeExternalUrl(formState.meetingLink) || undefined,
      registrationLink: sanitizeExternalUrl(formState.registrationLink) || undefined,
      contactDetails: formState.contactDetails.trim() || undefined,
      visibility: formState.visibility,
      status: formState.status,
      tags: [formState.eventCategory, formState.eventMode],
    };

    if (editingEventId) {
      updateEvent(editingEventId, payload);
      if (formConflicts.length > 0) {
        setConflictBanner({
          eventId: editingEventId,
          eventTitle: trimmedTitle,
          conflicts: formConflicts,
        });
      }
    } else {
      const created = addEvent(payload);
      if (formConflicts.length > 0) {
        setConflictBanner({
          eventId: created.id,
          eventTitle: created.title,
          conflicts: formConflicts,
        });
      }
    }

    setIsFormOpen(false);
    setEditingEventId(null);
    setAnchorDateYmd(formState.startDate);
  };

  // Reschedule via Drag-and-Drop (Month / Week / Day)
  const commitReschedule = (
    eventId: string,
    nextStartDate: string,
    nextEndDate: string,
    nextStartTime: string,
    nextEndTime: string,
    actionLabel: string
  ) => {
    if (!isManageMode) return;
    const ev = schoolEvents.find((item) => item.id === eventId);
    if (!ev) return;

    const norm = normalizeArtEvent(ev);
    const previousSnapshot = {
      date: norm.startDate,
      endDate: norm.endDate,
      startTime: norm.startTime,
      endTime: norm.endTime,
      time: ev.time,
    };

    const conflicts = findEventConflicts(
      {
        startDate: nextStartDate,
        endDate: nextEndDate,
        startTime: nextStartTime,
        endTime: nextEndTime,
        status: norm.status,
      },
      schoolEvents,
      eventId
    );

    updateEvent(
      eventId,
      {
        date: nextStartDate,
        endDate: nextEndDate,
        startTime: nextStartTime,
        endTime: nextEndTime,
        time: buildReadableTimeRange(nextStartTime, nextEndTime),
      },
      { silent: true }
    );

    if (conflicts.length > 0) {
      setConflictBanner({
        eventId,
        eventTitle: ev.title,
        conflicts,
        previousSnapshot,
      });
      showToast(
        `${actionLabel} — scheduling conflict detected with ${conflicts[0].title}`
      );
    } else {
      setConflictBanner(null);
      showToast(actionLabel);
    }
  };

  const handleDragStartEvent = (
    e: React.DragEvent,
    eventId: string,
    action: 'move' | 'resize-end'
  ) => {
    if (!isManageMode) return;
    e.stopPropagation();
    setDraggingEventId(eventId);
    setDragActionType(action);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `${action}:${eventId}`);
  };

  const handleDragEndEvent = () => {
    setDraggingEventId(null);
    setDragActionType(null);
    setDragOverKey(null);
  };

  const handleDropOnMonthDate = (e: React.DragEvent, targetYmd: string) => {
    e.preventDefault();
    setDragOverKey(null);
    if (!isManageMode) return;

    const raw = e.dataTransfer.getData('text/plain');
    const [rawAction, rawId] = raw.includes(':') ? raw.split(':') : [dragActionType || 'move', draggingEventId || ''];
    const eventId = rawId || draggingEventId;
    const action = (rawAction as 'move' | 'resize-end') || dragActionType || 'move';
    if (!eventId) return;

    const ev = schoolEvents.find((item) => item.id === eventId);
    if (!ev) return;
    const norm = normalizeArtEvent(ev);

    if (action === 'resize-end') {
      const nextEnd = targetYmd < norm.startDate ? norm.startDate : targetYmd;
      if (nextEnd === norm.endDate) return;
      commitReschedule(
        eventId,
        norm.startDate,
        nextEnd,
        norm.startTime,
        norm.endTime,
        `Resized "${ev.title}" to ${formatDateRangeLabel(norm.startDate, nextEnd)}`
      );
    } else {
      const spanDays = diffDaysYmd(norm.startDate, norm.endDate);
      const nextEnd = addDaysYmd(targetYmd, spanDays);
      if (targetYmd === norm.startDate && nextEnd === norm.endDate) return;
      commitReschedule(
        eventId,
        targetYmd,
        nextEnd,
        norm.startTime,
        norm.endTime,
        `Rescheduled "${ev.title}" to ${formatDateRangeLabel(targetYmd, nextEnd)}`
      );
    }
    handleDragEndEvent();
  };

  const handleDropOnTimelineSlot = (e: React.DragEvent, targetYmd: string, targetHour: number) => {
    e.preventDefault();
    setDragOverKey(null);
    if (!isManageMode) return;

    const raw = e.dataTransfer.getData('text/plain');
    const [, rawId] = raw.includes(':') ? raw.split(':') : ['move', draggingEventId || ''];
    const eventId = rawId || draggingEventId;
    if (!eventId) return;

    const ev = schoolEvents.find((item) => item.id === eventId);
    if (!ev) return;
    const norm = normalizeArtEvent(ev);

    const spanDays = diffDaysYmd(norm.startDate, norm.endDate);
    const durationMin = Math.max(30, norm.endMinutes - norm.startMinutes);
    const nextStartMin = Math.max(TIMELINE_START_HOUR * 60, Math.min(22 * 60, targetHour * 60));
    const nextEndMin = Math.min(23 * 60 + 30, nextStartMin + durationMin);
    const nextStartTime = minutesToTime(nextStartMin);
    const nextEndTime = minutesToTime(nextEndMin);
    const nextEndDate = addDaysYmd(targetYmd, spanDays);

    commitReschedule(
      eventId,
      targetYmd,
      nextEndDate,
      nextStartTime,
      nextEndTime,
      `Moved "${ev.title}" to ${formatDateShort(targetYmd)}, ${formatTime12h(nextStartTime)}`
    );
    handleDragEndEvent();
  };

  // Vertical pointer resize in Week / Day timeline (30-min increments)
  const startTimelineResize = (
    e: React.PointerEvent,
    ev: ArtEvent
  ) => {
    if (!isManageMode) return;
    e.stopPropagation();
    e.preventDefault();
    const norm = normalizeArtEvent(ev);
    const startY = e.clientY;
    const initialEndMin = norm.endMinutes;
    let latestEndMin = initialEndMin;

    setResizingTimeline({ eventId: ev.id, previewEndMinutes: initialEndMin });

    const onPointerMove = (moveEv: PointerEvent) => {
      const deltaPx = moveEv.clientY - startY;
      const deltaHalfHours = Math.round(deltaPx / (HOUR_HEIGHT_PX / 2));
      const candidate = Math.max(
        norm.startMinutes + 30,
        Math.min((TIMELINE_END_HOUR + 1) * 60, initialEndMin + deltaHalfHours * 30)
      );
      latestEndMin = candidate;
      setResizingTimeline({ eventId: ev.id, previewEndMinutes: candidate });
    };

    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      setResizingTimeline(null);
      if (latestEndMin !== initialEndMin) {
        const nextEndTime = minutesToTime(latestEndMin);
        commitReschedule(
          ev.id,
          norm.startDate,
          norm.endDate,
          norm.startTime,
          nextEndTime,
          `Updated duration of "${ev.title}" to ${buildReadableTimeRange(norm.startTime, nextEndTime)}`
        );
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  const handleQuickStatusChange = (ev: ArtEvent, nextStatus: ArtEventStatus) => {
    if (!isManageMode) return;
    updateEvent(ev.id, { status: nextStatus }, { silent: true });
    showToast(`Marked "${ev.title}" as ${nextStatus}`);
  };

  const handleDuplicate = (ev: ArtEvent) => {
    if (!isManageMode) return;
    const copy = duplicateEvent(ev.id);
    if (copy) {
      setDetailEventId(copy.id);
    }
  };

  const handleDeleteConfirmed = (eventId: string) => {
    if (!isManageMode) return;
    deleteEvent(eventId);
    setConfirmDeleteId(null);
    if (detailEventId === eventId) setDetailEventId(null);
    if (conflictBanner?.eventId === eventId) setConflictBanner(null);
  };

  const handleUndoConflictMove = () => {
    if (!conflictBanner?.previousSnapshot || !isManageMode) return;
    updateEvent(conflictBanner.eventId, conflictBanner.previousSnapshot, { silent: true });
    showToast(`Restored previous schedule for "${conflictBanner.eventTitle}"`);
    setConflictBanner(null);
  };

  const handleRsvp = (ev: ArtEvent) => {
    if (isLoggedOut) {
      showToast('Please log in to RSVP for this event.');
      setActiveModal('login');
      return;
    }
    toggleAttendEvent(ev.id);
  };

  const handleShareEvent = (ev: ArtEvent) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/#event-${ev.id}`).catch(() => {});
    }
    showToast(`Copied event link for "${ev.title}"`);
  };

  // Precomputed views
  const monthGrid = useMemo(
    () => getMonthGridDates(anchorYear, anchorMonth),
    [anchorYear, anchorMonth]
  );

  const weekDates = useMemo(() => getWeekDates(anchorDateYmd), [anchorDateYmd]);

  const currentRangeHeading = useMemo(() => {
    if (viewMode === 'month') {
      return `${MONTH_NAMES[anchorMonth]} ${anchorYear}`;
    }
    if (viewMode === 'week') {
      return formatDateRangeLabel(weekDates[0].ymd, weekDates[6].ymd);
    }
    if (viewMode === 'day') {
      return formatDateFull(anchorDateYmd);
    }
    return `Event Schedule · ${anchorYear}`;
  }, [viewMode, anchorMonth, anchorYear, weekDates, anchorDateYmd]);

  const agendaSplit = useMemo(() => {
    const upcoming: ArtEvent[] = [];
    const past: ArtEvent[] = [];
    for (const ev of filteredEvents) {
      const norm = normalizeArtEvent(ev);
      if (norm.endDate >= todayYmd && norm.status !== 'Completed') {
        upcoming.push(ev);
      } else {
        past.push(ev);
      }
    }
    past.sort((a, b) => normalizeArtEvent(b).startDate.localeCompare(normalizeArtEvent(a).startDate));
    return { upcoming, past };
  }, [filteredEvents, todayYmd]);

  const dayViewEvents = useMemo(
    () => filteredEvents.filter((ev) => doesEventOccurOnDate(ev, anchorDateYmd)),
    [filteredEvents, anchorDateYmd]
  );

  const dayViewConflictPairs = useMemo(() => {
    const active = dayViewEvents.filter((ev) => normalizeArtEvent(ev).status !== 'Cancelled');
    const conflictingIds = new Set<string>();
    for (let i = 0; i < active.length; i++) {
      const a = normalizeArtEvent(active[i]);
      for (let j = i + 1; j < active.length; j++) {
        const b = normalizeArtEvent(active[j]);
        if (a.startMinutes < b.endMinutes && a.endMinutes > b.startMinutes) {
          conflictingIds.add(a.event.id);
          conflictingIds.add(b.event.id);
        }
      }
    }
    return conflictingIds;
  }, [dayViewEvents]);

  const renderModeIcon = (eventMode: ArtEventMode) => {
    if (eventMode === 'Online') return <Video className="h-3.5 w-3.5 shrink-0" />;
    if (eventMode === 'Hybrid') return <Globe className="h-3.5 w-3.5 shrink-0" />;
    return <MapPin className="h-3.5 w-3.5 shrink-0" />;
  };

  if (compact) {
    return (
      <div className="space-y-4">
        {/* Compact Header: Month/Year + Prev/Next */}
        <div className="flex items-center justify-between pb-2 border-b border-[#EFE8D8]">
          <h4 className="text-xs font-bold text-[#192868] ao-theme-heading">
            {MONTH_NAMES[anchorMonth]} {anchorYear}
          </h4>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrev}
              className="p-1 rounded-md text-slate-600 hover:bg-[#FAF6EA] transition-colors cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleToday}
              className="px-2 py-0.5 rounded-md text-[11px] font-semibold text-[#192868] hover:bg-[#FAF6EA] transition-colors cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="p-1 rounded-md text-slate-600 hover:bg-[#FAF6EA] transition-colors cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Compact Mini Grid */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEKDAY_SHORT.map((d) => (
            <div key={d} className="text-[10px] font-bold text-slate-400 py-0.5">{d[0]}</div>
          ))}
          {monthGrid.map((cell) => {
            const isToday = cell.ymd === todayYmd;
            const cellEvents = filteredEvents.filter((ev) => doesEventOccurOnDate(ev, cell.ymd));
            const hasEvents = cellEvents.length > 0;
            return (
              <div
                key={cell.ymd}
                onClick={() => {
                  if (hasEvents) {
                    setDetailEventId(cellEvents[0].id);
                  }
                }}
                className={`h-7 rounded-lg flex flex-col items-center justify-center text-xs font-medium transition-all ${
                  isToday ? 'bg-[#192868] text-white font-bold' : cell.inCurrentMonth ? 'text-slate-700 hover:bg-[#FAF3E0]' : 'text-slate-300'
                } ${hasEvents ? 'cursor-pointer ring-1 ring-[#DFC686] bg-[#FAF6EA]/80 font-bold text-[#192868]' : ''}`}
                title={hasEvents ? `${cellEvents.length} event(s) on ${formatDateShort(cell.ymd)}: ${cellEvents.map(e => e.title).join(', ')}` : undefined}
              >
                <span>{cell.date.getDate()}</span>
                {hasEvents && (
                  <span className="h-1 w-1 rounded-full bg-[#9E7422]" />
                )}
              </div>
            );
          })}
        </div>

        {/* Compact Upcoming Events List */}
        <div className="space-y-2 pt-2 border-t border-[#EFE8D8]">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Upcoming ({filteredEvents.length})</div>
          {filteredEvents.length > 0 ? (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {filteredEvents.slice(0, 3).map((ev) => {
                const norm = normalizeArtEvent(ev);
                return (
                  <div
                    key={ev.id}
                    onClick={() => setDetailEventId(ev.id)}
                    className="flex items-center justify-between p-2 rounded-xl border border-[#EFE8D8] bg-[#FCFBF7] hover:bg-[#FAF3E0] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <h5 className="text-xs font-bold text-[#192868] ao-theme-heading truncate">{ev.title}</h5>
                      <p className="text-[10px] text-slate-500">{formatDateRangeLabel(norm.startDate, norm.endDate)} · {formatTime12h(norm.startTime)}</p>
                    </div>
                    <span className="text-[10px] font-semibold text-[#9E7422] bg-[#FAF6EA] border border-[#DFC686]/60 px-2 py-0.5 rounded-full shrink-0">
                      {norm.eventCategory}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-500 py-2 text-center">No events scheduled.</p>
          )}
        </div>

        {/* Detail Modal Overlay for Compact Mode */}
        {activeDetailEvent && (() => {
          const norm = normalizeArtEvent(activeDetailEvent);
          const theme = EVENT_CATEGORY_THEMES[norm.eventCategory];
          const meetingUrl = sanitizeExternalUrl(activeDetailEvent.meetingLink);
          const registrationUrl = sanitizeExternalUrl(activeDetailEvent.registrationLink);
          const attending = isAttendingEvent(activeDetailEvent.id);

          return (
            <div
              className="fixed inset-0 z-[80] bg-[#0B1E38]/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
              onClick={() => {
                setDetailEventId(null);
                setConfirmDeleteId(null);
              }}
            >
              <div
                className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-[#DFC686] overflow-hidden my-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative h-44 sm:h-52 w-full bg-[#192868]">
                  <img
                    src={resolveSafeImageUrl(activeDetailEvent.coverImage)}
                    alt={activeDetailEvent.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E38]/90 via-[#0B1E38]/30 to-transparent" />
                  <button
                    type="button"
                    onClick={() => setDetailEventId(null)}
                    className="absolute top-3 right-3 h-8 w-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Close modal"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <div className="absolute bottom-3 left-4 right-4 space-y-1">
                    <span className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[11px] font-semibold border ${theme.surfaceBg} ${theme.border} ${theme.text}`}>
                      {norm.eventCategory}
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                      {activeDetailEvent.title}
                    </h3>
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-4 max-h-[65vh] overflow-y-auto">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 bg-[#FAF6EA]/60 p-3.5 rounded-xl border border-[#EFE8D8]">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#9E7422] shrink-0" />
                      <div>
                        <div className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Date &amp; Time</div>
                        <div className="font-semibold text-slate-800">{formatDateRangeLabel(norm.startDate, norm.endDate)}</div>
                        <div className="text-[11px] text-slate-500 tabular-nums">{activeDetailEvent.time}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-[#9E7422] shrink-0" />
                      <div>
                        <div className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Location</div>
                        <div className="font-semibold text-slate-800 truncate">{activeDetailEvent.venue}</div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">About This Event</div>
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{activeDetailEvent.description}</p>
                  </div>

                  {(registrationUrl || meetingUrl || activeDetailEvent.contactDetails) && (
                    <div className="space-y-2.5 pt-2 border-t border-[#EFE8D8]">
                      <div className="flex flex-wrap gap-2">
                        {registrationUrl && (
                          <a href={registrationUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-[#192868] hover:bg-[#101C4D] text-white px-4 py-2 text-xs font-semibold">
                            <ExternalLink className="h-3.5 w-3.5 text-[#F5CE67]" />
                            <span>Register for Event</span>
                          </a>
                        )}
                        {meetingUrl && (
                          <a href={meetingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E7490] bg-[#F0F9FB] text-[#0C5E75] px-4 py-2 text-xs font-semibold">
                            <Link2 className="h-3.5 w-3.5" />
                            <span>Join Online Session</span>
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-3 border-t border-[#EFE8D8]">
                    <button
                      type="button"
                      onClick={() => handleRsvp(activeDetailEvent)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                        attending ? 'bg-[#192868] text-white' : 'border border-[#DFD4BC] bg-[#FAF6EA] text-[#192868]'
                      }`}
                    >
                      {attending && <Check className="h-3.5 w-3.5 text-[#F5CE67]" />}
                      <span>{attending ? 'Attending' : 'RSVP to Event'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDetailEventId(null)}
                      className="ml-auto rounded-xl border border-stone-200 hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {!compact && mode === 'manage' ? (
        <div className="rounded-2xl border border-stone-200/90 bg-white shadow-[0_8px_28px_-18px_rgba(11,30,56,0.18)] overflow-hidden">
          <div className="h-[3px] w-full bg-gradient-to-r from-[#0B1E38] via-[#C78C20] to-[#0E7490]" />
          <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9E7422]">
                Art School Event Calendar &amp; Scheduler
              </div>
              <h2
                className="fredericka-the-great-regular font-fredericka font-normal text-2xl sm:text-3xl text-[#192868] tracking-wide"
              >
                My Events &amp; Campus Schedule
              </h2>
              <p className="text-sm text-slate-600 max-w-2xl">
                Click any date or time slot to schedule workshops, exhibitions, competitions, and cultural programs.
                {isManageMode ? ' Drag events to reschedule or resize their duration directly on the calendar.' : ''}
              </p>
            </div>

            {isManageMode && (
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openCreateModal(anchorDateYmd)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#192868] hover:bg-[#101C4D] text-white px-4 py-2.5 text-sm font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4 text-[#F5CE67]" />
                  <span>Schedule Event</span>
                </button>
              </div>
            )}
          </div>

          {/* Crisp Hairline Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-stone-200/80 divide-y sm:divide-y-0 divide-x divide-stone-200/80 bg-[#FCFBF8]">
            <div className="px-5 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Scheduled
              </div>
              <div className="text-xl font-bold text-[#192868] tabular-nums mt-0.5">
                {metrics.total}
              </div>
            </div>
            <div className="px-5 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Published Publicly
              </div>
              <div className="text-xl font-bold text-emerald-700 tabular-nums mt-0.5">
                {metrics.published}
              </div>
            </div>
            <div className="px-5 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Drafts
              </div>
              <div className="text-xl font-bold text-amber-700 tabular-nums mt-0.5">
                {metrics.drafts}
              </div>
            </div>
            <div className="px-5 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Upcoming Active
              </div>
              <div className="text-xl font-bold text-[#0E7490] tabular-nums mt-0.5">
                {metrics.upcoming}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#E5DAC0]">
          <div className="space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#9E7422]">
              Upcoming Programs &amp; Campus Schedule
            </div>
            <h2
              className="fredericka-the-great-regular font-fredericka font-normal text-2xl sm:text-3xl text-[#192868] ao-theme-heading"
            >
              Event Calendar
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl">
              Explore published workshops, exhibitions, competitions, seminars, and cultural events hosted by{' '}
              <span className="font-semibold text-[#192868]">{school.artistName || school.name}</span>.
            </p>
          </div>
          {onManageEvents && (
            <button
              type="button"
              onClick={onManageEvents}
              className="inline-flex items-center gap-2 rounded-xl border border-[#DFD4BC] bg-[#FAF6EA] hover:bg-[#F3E9CE] text-[#192868] px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              <CalendarDays className="h-4 w-4 text-[#9E7422]" />
              <span>Manage in My Events</span>
            </button>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* CONFLICT WARNING BANNER (after drag/resize/save with overlap)         */}
      {/* ===================================================================== */}
      {conflictBanner && isManageMode && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-sm text-amber-950">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Scheduling Conflict Detected: </span>
              <span>
                "{conflictBanner.eventTitle}" overlaps with{' '}
                {conflictBanner.conflicts.map((c) => `"${c.title}" (${formatDateRangeLabel(c.date, c.endDate)}, ${c.time})`).join(', ')}.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {conflictBanner.previousSnapshot && (
              <button
                type="button"
                onClick={handleUndoConflictMove}
                className="rounded-lg border border-amber-400 bg-white hover:bg-amber-100 text-amber-900 px-3 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Undo Move
              </button>
            )}
            <button
              type="button"
              onClick={() => setConflictBanner(null)}
              className="rounded-lg p-1 text-amber-700 hover:bg-amber-100 cursor-pointer"
              aria-label="Dismiss conflict warning"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* CALENDAR TOOLBAR: NAVIGATION, MONTH/YEAR, VIEW SWITCHER, FILTERS      */}
      {/* ===================================================================== */}
      <div className="rounded-2xl border border-[#E5DAC0] bg-white shadow-[0_8px_24px_-18px_rgba(11,30,56,0.16)] overflow-hidden">
        <div className="p-3.5 sm:p-4 border-b border-[#EFE8D8] space-y-3">
          {/* Row 1: Prev / Today / Next + Range Title + Month/Year + View Switcher */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center rounded-xl border border-stone-200 bg-[#FAF8F4] p-0.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="p-1.5 rounded-lg text-slate-600 hover:bg-white hover:text-[#192868] transition-colors cursor-pointer"
                  aria-label="Previous period"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleToday}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#192868] hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="p-1.5 rounded-lg text-slate-600 hover:bg-white hover:text-[#192868] transition-colors cursor-pointer"
                  aria-label="Next period"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-[#192868] px-1 tabular-nums">
                {currentRangeHeading}
              </h3>

              {/* Month & Year Selectors */}
              <div className="flex items-center gap-1.5 ml-auto sm:ml-1">
                <select
                  aria-label="Select Month"
                  value={anchorMonth}
                  onChange={(e) => handleSelectMonth(Number(e.target.value))}
                  className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#192868] cursor-pointer"
                >
                  {MONTH_NAMES.map((m, idx) => (
                    <option key={m} value={idx}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Select Year"
                  value={anchorYear}
                  onChange={(e) => handleSelectYear(Number(e.target.value))}
                  className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 tabular-nums focus:outline-none focus:border-[#192868] cursor-pointer"
                >
                  {yearOptions.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* View Switcher: Month / Week / Day / Agenda */}
            <div className="inline-flex items-center rounded-xl border border-stone-200 bg-[#FAF8F4] p-1 self-start xl:self-auto">
              {(
                [
                  { id: 'month', label: 'Month' },
                  { id: 'week', label: 'Week' },
                  { id: 'day', label: 'Day' },
                  { id: 'agenda', label: 'Agenda' },
                ] as Array<{ id: CalendarViewMode; label: string }>
              ).map((tab) => {
                const active = viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setViewMode(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#192868] text-white shadow-sm'
                        : 'text-slate-600 hover:text-[#192868] hover:bg-white/70'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: Search + Category Filter + Status Filter (Manage) + Legend hint */}
          <div className="flex flex-col md:flex-row md:items-center gap-2.5 pt-1">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events by title, venue, mode, or category..."
                className="w-full rounded-xl border border-stone-200 bg-[#FCFBF8] pl-9 pr-8 py-1.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#192868]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by event category"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as ArtSchoolEventCategory | 'All')
                }
                className="rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#192868] cursor-pointer"
              >
                <option value="All">All Categories</option>
                {ART_SCHOOL_EVENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              {mode === 'manage' && (
                <select
                  aria-label="Filter by event status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as ArtEventStatus | 'All')}
                  className="rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#192868] cursor-pointer"
                >
                  <option value="All">All Statuses</option>
                  {ART_EVENT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              )}

              {(categoryFilter !== 'All' || statusFilter !== 'All' || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setCategoryFilter('All');
                    setStatusFilter('All');
                    setSearchQuery('');
                  }}
                  className="text-xs font-semibold text-[#9E7422] hover:text-[#192868] px-2 py-1 cursor-pointer whitespace-nowrap"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* VIEW 1: MONTH VIEW                                                  */}
        {/* =================================================================== */}
        {viewMode === 'month' && (
          <div className="overflow-x-auto">
            <div className="min-w-[700px]">
              {/* Weekday Header */}
              <div className="grid grid-cols-7 border-b border-[#EFE8D8] bg-[#FAF6EA]/60">
                {WEEKDAY_SHORT.map((dayName) => (
                  <div
                    key={dayName}
                    className="py-2 px-2.5 text-[11px] font-bold uppercase tracking-[0.1em] text-slate-500 text-center border-r last:border-r-0 border-[#EFE8D8]"
                  >
                    {dayName}
                  </div>
                ))}
              </div>

              {/* 42-Day Month Grid */}
              <div className="grid grid-cols-7 divide-x divide-[#EFE8D8]">
                {monthGrid.map((cell) => {
                  const isToday = cell.ymd === todayYmd;
                  const isDropTarget = dragOverKey === `month-${cell.ymd}`;
                  const cellEvents = filteredEvents.filter((ev) =>
                    doesEventOccurOnDate(ev, cell.ymd)
                  );
                  const visibleEvents = cellEvents.slice(0, 3);
                  const extraCount = cellEvents.length - visibleEvents.length;

                  return (
                    <div
                      key={cell.ymd}
                      onClick={() => {
                        if (isManageMode) {
                          openCreateModal(cell.ymd);
                        } else if (cellEvents.length > 0) {
                          setAnchorDateYmd(cell.ymd);
                          setViewMode('day');
                        }
                      }}
                      onDragOver={(e) => {
                        if (!isManageMode) return;
                        e.preventDefault();
                        if (dragOverKey !== `month-${cell.ymd}`) {
                          setDragOverKey(`month-${cell.ymd}`);
                        }
                      }}
                      onDragLeave={() => {
                        if (dragOverKey === `month-${cell.ymd}`) setDragOverKey(null);
                      }}
                      onDrop={(e) => handleDropOnMonthDate(e, cell.ymd)}
                      className={`group relative min-h-[118px] p-1.5 border-b border-[#EFE8D8] transition-colors ${
                        !cell.inCurrentMonth ? 'bg-stone-50/70' : 'bg-white'
                      } ${isManageMode ? 'cursor-pointer hover:bg-[#FCF9F1]' : cellEvents.length > 0 ? 'cursor-pointer hover:bg-[#FCF9F1]' : ''} ${
                        isDropTarget ? 'bg-[#EEF6FA] ring-2 ring-inset ring-[#0E7490]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between px-1 mb-1">
                        <span
                          className={`inline-flex items-center justify-center text-xs font-semibold tabular-nums h-6 w-6 rounded-full ${
                            isToday
                              ? 'bg-[#192868] text-white'
                              : cell.inCurrentMonth
                              ? 'text-slate-700'
                              : 'text-slate-400'
                          }`}
                        >
                          {cell.date.getDate()}
                        </span>

                        {isManageMode && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openCreateModal(cell.ymd);
                            }}
                            title={`Schedule event on ${formatDateShort(cell.ymd)}`}
                            className="opacity-0 group-hover:opacity-100 focus:opacity-100 h-5 w-5 rounded-md bg-[#FAF6EA] hover:bg-[#192868] text-[#192868] hover:text-white flex items-center justify-center transition-all cursor-pointer"
                            aria-label={`Add event on ${formatDateShort(cell.ymd)}`}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        )}
                      </div>

                      <div className="space-y-1">
                        {visibleEvents.map((ev) => {
                          const norm = normalizeArtEvent(ev);
                          const theme = EVENT_CATEGORY_THEMES[norm.eventCategory];
                          const statusMeta = EVENT_STATUS_META[norm.status];
                          const isStart = cell.ymd === norm.startDate;
                          const isEnd = cell.ymd === norm.endDate;
                          const isCancelled = norm.status === 'Cancelled';

                          return (
                            <div
                              key={`${cell.ymd}-${ev.id}`}
                              draggable={isManageMode}
                              onDragStart={(e) => handleDragStartEvent(e, ev.id, 'move')}
                              onDragEnd={handleDragEndEvent}
                              onClick={(e) => {
                                e.stopPropagation();
                                setDetailEventId(ev.id);
                              }}
                              title={`${ev.title} (${formatDateRangeLabel(norm.startDate, norm.endDate)} · ${formatTime12h(norm.startTime)}–${formatTime12h(norm.endTime)})`}
                              className={`relative flex items-center gap-1.5 rounded-md border px-1.5 py-1 text-[11px] leading-tight transition-all cursor-pointer select-none ${
                                theme.surfaceBg
                              } ${theme.border} ${theme.text} hover:shadow-sm ${
                                isCancelled ? 'opacity-60 line-through' : ''
                              } ${draggingEventId === ev.id ? 'opacity-40' : ''}`}
                            >
                              <span
                                aria-hidden="true"
                                className={`w-1 self-stretch rounded-full shrink-0 ${theme.accentBar}`}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="font-semibold truncate">
                                  {norm.isMultiDay && !isStart ? `↳ ${ev.title}` : ev.title}
                                </div>
                                <div className="flex items-center gap-1 text-[10px] opacity-80 tabular-nums">
                                  <span>{formatTime12h(norm.startTime)}</span>
                                  {mode === 'manage' && norm.status !== 'Published' && (
                                    <span className={`inline-flex items-center gap-0.5 font-semibold ${statusMeta.text}`}>
                                      · {norm.status}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Right-edge Drag Resize Handle on end date for multi-day duration adjustment */}
                              {isManageMode && isEnd && (
                                <div
                                  draggable
                                  onDragStart={(e) => handleDragStartEvent(e, ev.id, 'resize-end')}
                                  onDragEnd={handleDragEndEvent}
                                  onClick={(e) => e.stopPropagation()}
                                  title="Drag onto another date to extend or shorten event duration"
                                  className="w-1.5 self-stretch rounded-r cursor-ew-resize bg-black/10 hover:bg-[#192868]/60 shrink-0 transition-colors"
                                />
                              )}
                            </div>
                          );
                        })}

                        {extraCount > 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setAnchorDateYmd(cell.ymd);
                              setViewMode('day');
                            }}
                            className="w-full text-left px-1.5 py-0.5 text-[11px] font-semibold text-[#192868] hover:underline cursor-pointer"
                          >
                            +{extraCount} more
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* VIEW 2: WEEK VIEW (7-Day Hourly Schedule with Drag & Resize)        */}
        {/* =================================================================== */}
        {viewMode === 'week' && (
          <div className="overflow-x-auto">
            <div className="min-w-[820px]">
              {/* Day Column Headers */}
              <div className="grid grid-cols-[68px_repeat(7,minmax(0,1fr))] border-b border-[#EFE8D8] bg-[#FAF6EA]/60">
                <div className="p-2 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400 flex items-end justify-center border-r border-[#EFE8D8]">
                  Time
                </div>
                {weekDates.map((wd) => {
                  const isToday = wd.ymd === todayYmd;
                  return (
                    <button
                      key={wd.ymd}
                      type="button"
                      onClick={() => {
                        setAnchorDateYmd(wd.ymd);
                        setViewMode('day');
                      }}
                      className={`py-2.5 px-2 text-center border-r last:border-r-0 border-[#EFE8D8] hover:bg-white transition-colors cursor-pointer ${
                        isToday ? 'bg-[#192868]/5' : ''
                      }`}
                    >
                      <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">
                        {WEEKDAY_SHORT[wd.date.getDay()]}
                      </div>
                      <div
                        className={`mt-1 inline-flex items-center justify-center h-7 w-7 rounded-full text-sm font-bold tabular-nums ${
                          isToday ? 'bg-[#192868] text-white' : 'text-[#192868]'
                        }`}
                      >
                        {wd.date.getDate()}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Multi-Day Events Strip */}
              {filteredEvents.some((ev) => {
                const n = normalizeArtEvent(ev);
                return (
                  n.isMultiDay &&
                  n.startDate <= weekDates[6].ymd &&
                  n.endDate >= weekDates[0].ymd
                );
              }) && (
                <div className="grid grid-cols-[68px_repeat(7,minmax(0,1fr))] border-b border-[#EFE8D8] bg-[#FCFBF8]">
                  <div className="p-2 text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500 flex items-center justify-center border-r border-[#EFE8D8]">
                    Multi-Day
                  </div>
                  {weekDates.map((wd) => {
                    const multiEvents = filteredEvents.filter((ev) => {
                      const n = normalizeArtEvent(ev);
                      return n.isMultiDay && doesEventOccurOnDate(ev, wd.ymd);
                    });
                    return (
                      <div
                        key={`multi-${wd.ymd}`}
                        className="p-1 space-y-1 border-r last:border-r-0 border-[#EFE8D8]"
                      >
                        {multiEvents.map((ev) => {
                          const norm = normalizeArtEvent(ev);
                          const theme = EVENT_CATEGORY_THEMES[norm.eventCategory];
                          return (
                            <button
                              key={`wmulti-${wd.ymd}-${ev.id}`}
                              type="button"
                              onClick={() => setDetailEventId(ev.id)}
                              className={`w-full text-left truncate rounded border px-1.5 py-0.5 text-[10px] font-semibold cursor-pointer ${theme.surfaceBg} ${theme.border} ${theme.text}`}
                            >
                              {ev.title}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Hourly Grid */}
              <div className="grid grid-cols-[68px_repeat(7,minmax(0,1fr))] relative">
                {/* Time Ruler Column */}
                <div className="border-r border-[#EFE8D8] bg-[#FCFBF8]">
                  {TIMELINE_HOURS.map((hour) => (
                    <div
                      key={hour}
                      style={{ height: `${HOUR_HEIGHT_PX}px` }}
                      className="pr-2 pt-1 text-right text-[11px] font-medium text-slate-400 tabular-nums border-b border-[#F3ECDC]"
                    >
                      {formatTime12h(`${String(hour).padStart(2, '0')}:00`)}
                    </div>
                  ))}
                </div>

                {/* 7 Day Columns */}
                {weekDates.map((wd) => {
                  const dayEvs = filteredEvents.filter((ev) =>
                    doesEventOccurOnDate(ev, wd.ymd)
                  );
                  const positioned = layoutDayTimelineEvents(dayEvs);

                  return (
                    <div
                      key={`col-${wd.ymd}`}
                      className="relative border-r last:border-r-0 border-[#EFE8D8]"
                    >
                      {/* Clickable & Droppable Hour Cells */}
                      {TIMELINE_HOURS.map((hour) => {
                        const slotKey = `week-${wd.ymd}-${hour}`;
                        const isOver = dragOverKey === slotKey;
                        const startStr = `${String(hour).padStart(2, '0')}:00`;
                        const endStr = `${String(Math.min(22, hour + 1)).padStart(2, '0')}:00`;
                        return (
                          <div
                            key={slotKey}
                            style={{ height: `${HOUR_HEIGHT_PX}px` }}
                            onClick={() => {
                              if (isManageMode) openCreateModal(wd.ymd, startStr, endStr);
                            }}
                            onDragOver={(e) => {
                              if (!isManageMode) return;
                              e.preventDefault();
                              if (dragOverKey !== slotKey) setDragOverKey(slotKey);
                            }}
                            onDragLeave={() => {
                              if (dragOverKey === slotKey) setDragOverKey(null);
                            }}
                            onDrop={(e) => handleDropOnTimelineSlot(e, wd.ymd, hour)}
                            className={`border-b border-[#F3ECDC] transition-colors ${
                              isManageMode ? 'cursor-pointer hover:bg-[#FAF6EA]/60' : ''
                            } ${isOver ? 'bg-[#E0F2FE]/80' : ''}`}
                          />
                        );
                      })}

                      {/* Positioned Event Blocks */}
                      {positioned.map(({ norm, col, totalCols }) => {
                        const ev = norm.event;
                        const theme = EVENT_CATEGORY_THEMES[norm.eventCategory];
                        const effectiveEndMin =
                          resizingTimeline?.eventId === ev.id
                            ? resizingTimeline.previewEndMinutes
                            : norm.endMinutes;
                        const clampedStart = Math.max(
                          TIMELINE_START_HOUR * 60,
                          Math.min((TIMELINE_END_HOUR + 1) * 60 - 30, norm.startMinutes)
                        );
                        const clampedEnd = Math.max(
                          clampedStart + 30,
                          Math.min((TIMELINE_END_HOUR + 1) * 60, effectiveEndMin)
                        );
                        const topPx = ((clampedStart - TIMELINE_START_HOUR * 60) / 60) * HOUR_HEIGHT_PX;
                        const heightPx = Math.max(
                          28,
                          ((clampedEnd - clampedStart) / 60) * HOUR_HEIGHT_PX - 2
                        );
                        const widthPct = 100 / totalCols;
                        const leftPct = col * widthPct;

                        return (
                          <div
                            key={`wblk-${wd.ymd}-${ev.id}`}
                            draggable={isManageMode}
                            onDragStart={(e) => handleDragStartEvent(e, ev.id, 'move')}
                            onDragEnd={handleDragEndEvent}
                            onClick={(e) => {
                              e.stopPropagation();
                              setDetailEventId(ev.id);
                            }}
                            style={{
                              top: `${topPx}px`,
                              height: `${heightPx}px`,
                              left: `calc(${leftPct}% + 2px)`,
                              width: `calc(${widthPct}% - 4px)`,
                            }}
                            className={`absolute z-10 rounded-lg border shadow-xs overflow-hidden flex flex-col cursor-pointer select-none ${
                              theme.surfaceBg
                            } ${theme.border} ${theme.text} ${
                              norm.status === 'Cancelled' ? 'opacity-60 line-through' : ''
                            } ${totalCols > 1 ? 'ring-1 ring-amber-400/80' : ''}`}
                          >
                            <div className={`h-1 w-full shrink-0 ${theme.accentBar}`} />
                            <div className="p-1.5 flex-1 min-h-0 overflow-hidden">
                              <div className="text-[11px] font-bold leading-tight truncate">
                                {ev.title}
                              </div>
                              <div className="text-[10px] opacity-80 tabular-nums truncate mt-0.5">
                                {formatTime12h(norm.startTime)} – {formatTime12h(minutesToTime(effectiveEndMin))}
                              </div>
                            </div>

                            {/* Bottom Resize Handle */}
                            {isManageMode && (
                              <div
                                onPointerDown={(e) => startTimelineResize(e, ev)}
                                onClick={(e) => e.stopPropagation()}
                                title="Drag to resize event duration"
                                className="h-2 w-full cursor-ns-resize bg-black/5 hover:bg-[#192868]/30 shrink-0 transition-colors"
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* VIEW 3: DAY VIEW (Hourly Timeline + Detailed Daily Agenda Panel)    */}
        {/* =================================================================== */}
        {viewMode === 'day' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#EFE8D8]">
            {/* Left: Hourly Timeline */}
            <div className="lg:col-span-7 overflow-x-auto">
              <div className="grid grid-cols-[72px_1fr] relative min-w-[320px]">
                <div className="border-r border-[#EFE8D8] bg-[#FCFBF8]">
                  {TIMELINE_HOURS.map((hour) => (
                    <div
                      key={hour}
                      style={{ height: `${HOUR_HEIGHT_PX}px` }}
                      className="pr-2.5 pt-1 text-right text-[11px] font-medium text-slate-400 tabular-nums border-b border-[#F3ECDC]"
                    >
                      {formatTime12h(`${String(hour).padStart(2, '0')}:00`)}
                    </div>
                  ))}
                </div>

                <div className="relative">
                  {TIMELINE_HOURS.map((hour) => {
                    const slotKey = `day-${anchorDateYmd}-${hour}`;
                    const isOver = dragOverKey === slotKey;
                    const startStr = `${String(hour).padStart(2, '0')}:00`;
                    const endStr = `${String(Math.min(22, hour + 1)).padStart(2, '0')}:00`;
                    return (
                      <div
                        key={slotKey}
                        style={{ height: `${HOUR_HEIGHT_PX}px` }}
                        onClick={() => {
                          if (isManageMode) openCreateModal(anchorDateYmd, startStr, endStr);
                        }}
                        onDragOver={(e) => {
                          if (!isManageMode) return;
                          e.preventDefault();
                          if (dragOverKey !== slotKey) setDragOverKey(slotKey);
                        }}
                        onDragLeave={() => {
                          if (dragOverKey === slotKey) setDragOverKey(null);
                        }}
                        onDrop={(e) => handleDropOnTimelineSlot(e, anchorDateYmd, hour)}
                        className={`border-b border-[#F3ECDC] px-2 flex items-start justify-end pt-1 transition-colors ${
                          isManageMode ? 'cursor-pointer hover:bg-[#FAF6EA]/60 group' : ''
                        } ${isOver ? 'bg-[#E0F2FE]/80' : ''}`}
                      >
                        {isManageMode && (
                          <span className="opacity-0 group-hover:opacity-100 text-[10px] font-semibold text-[#9E7422] transition-opacity">
                            + Add at {formatTime12h(startStr)}
                          </span>
                        )}
                      </div>
                    );
                  })}

                  {layoutDayTimelineEvents(dayViewEvents).map(({ norm, col, totalCols }) => {
                    const ev = norm.event;
                    const theme = EVENT_CATEGORY_THEMES[norm.eventCategory];
                    const effectiveEndMin =
                      resizingTimeline?.eventId === ev.id
                        ? resizingTimeline.previewEndMinutes
                        : norm.endMinutes;
                    const clampedStart = Math.max(
                      TIMELINE_START_HOUR * 60,
                      Math.min((TIMELINE_END_HOUR + 1) * 60 - 30, norm.startMinutes)
                    );
                    const clampedEnd = Math.max(
                      clampedStart + 30,
                      Math.min((TIMELINE_END_HOUR + 1) * 60, effectiveEndMin)
                    );
                    const topPx = ((clampedStart - TIMELINE_START_HOUR * 60) / 60) * HOUR_HEIGHT_PX;
                    const heightPx = Math.max(
                      36,
                      ((clampedEnd - clampedStart) / 60) * HOUR_HEIGHT_PX - 2
                    );
                    const widthPct = 100 / totalCols;
                    const leftPct = col * widthPct;

                    return (
                      <div
                        key={`dblk-${ev.id}`}
                        draggable={isManageMode}
                        onDragStart={(e) => handleDragStartEvent(e, ev.id, 'move')}
                        onDragEnd={handleDragEndEvent}
                        onClick={(e) => {
                          e.stopPropagation();
                          setDetailEventId(ev.id);
                        }}
                        style={{
                          top: `${topPx}px`,
                          height: `${heightPx}px`,
                          left: `calc(${leftPct}% + 6px)`,
                          width: `calc(${widthPct}% - 12px)`,
                        }}
                        className={`absolute z-10 rounded-xl border shadow-xs overflow-hidden flex flex-col cursor-pointer select-none ${
                          theme.surfaceBg
                        } ${theme.border} ${theme.text} ${
                          norm.status === 'Cancelled' ? 'opacity-60 line-through' : ''
                        }`}
                      >
                        <div className={`h-1 w-full shrink-0 ${theme.accentBar}`} />
                        <div className="p-2 flex-1 min-h-0 overflow-hidden">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold truncate">{ev.title}</span>
                            <span className="text-[10px] font-semibold uppercase tracking-wide shrink-0 opacity-85">
                              {norm.eventCategory}
                            </span>
                          </div>
                          <div className="text-[11px] opacity-80 tabular-nums mt-0.5">
                            {formatTime12h(norm.startTime)} – {formatTime12h(minutesToTime(effectiveEndMin))} · {norm.eventMode}
                          </div>
                        </div>

                        {isManageMode && (
                          <div
                            onPointerDown={(e) => startTimelineResize(e, ev)}
                            onClick={(e) => e.stopPropagation()}
                            title="Drag bottom edge to resize event duration"
                            className="h-2.5 w-full cursor-ns-resize bg-black/5 hover:bg-[#192868]/30 shrink-0 transition-colors"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Detailed Daily Agenda */}
            <div className="lg:col-span-5 p-4 sm:p-5 bg-[#FCFBF8] space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFE8D8]">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#9E7422]">
                    Daily Agenda
                  </div>
                  <h4 className="text-base font-bold text-[#192868]">
                    {formatDateFull(anchorDateYmd)}
                  </h4>
                </div>
                {isManageMode && (
                  <button
                    type="button"
                    onClick={() => openCreateModal(anchorDateYmd)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#192868] hover:bg-[#101C4D] text-white px-2.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#F5CE67]" />
                    <span>Add Event</span>
                  </button>
                )}
              </div>

              {dayViewConflictPairs.size > 0 && isManageMode && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    {dayViewConflictPairs.size} events have overlapping time slots on this date. Drag blocks on the timeline to adjust.
                  </span>
                </div>
              )}

              {dayViewEvents.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#DFD4BC] bg-white p-6 text-center space-y-2.5">
                  <Calendar className="h-8 w-8 text-[#C78C20] mx-auto opacity-80" />
                  <div className="text-sm font-semibold text-[#192868]">
                    No events scheduled for this day
                  </div>
                  <p className="text-xs text-slate-500">
                    {isManageMode
                      ? 'Click any hour slot on the timeline or use the button below to schedule a workshop, exhibition, or seminar.'
                      : entityType === 'artist'
                      ? 'Check other dates in Month or Agenda view for upcoming artist events.'
                      : 'Check other dates in Month or Agenda view for upcoming school activities.'}
                  </p>
                  {isManageMode && (
                    <button
                      type="button"
                      onClick={() => openCreateModal(anchorDateYmd)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#192868] text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Schedule on {formatDateShort(anchorDateYmd)}</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {dayViewEvents.map((ev) => {
                    const norm = normalizeArtEvent(ev);
                    const theme = EVENT_CATEGORY_THEMES[norm.eventCategory];
                    const statusMeta = EVENT_STATUS_META[norm.status];
                    const hasConflict = dayViewConflictPairs.has(ev.id);
                    return (
                      <div
                        key={`daycard-${ev.id}`}
                        onClick={() => setDetailEventId(ev.id)}
                        className="rounded-xl border border-[#E5DAC0] bg-white hover:border-[#C78C20] p-3.5 space-y-2 transition-colors cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${theme.dot}`} />
                            <span className={`text-[11px] font-bold uppercase tracking-wide ${theme.text}`}>
                              {norm.eventCategory}
                            </span>
                            {hasConflict && isManageMode && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700">
                                · <AlertTriangle className="h-3 w-3" /> Conflict
                              </span>
                            )}
                          </div>
                          <span className={`inline-flex items-center gap-1 text-[11px] font-semibold ${statusMeta.text}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
                            {norm.status}
                          </span>
                        </div>
                        <h5 className="text-sm font-bold text-[#192868] leading-snug">
                          {ev.title}
                        </h5>
                        <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#9E7422]" />
                            {formatTime12h(norm.startTime)} – {formatTime12h(norm.endTime)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            {renderModeIcon(norm.eventMode)}
                            {norm.eventMode}
                          </span>
                        </div>
                        {ev.venue && (
                          <div className="text-xs text-slate-500 truncate">{ev.venue}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* VIEW 4: AGENDA VIEW (Chronological Upcoming & Past List)            */}
        {/* =================================================================== */}
        {viewMode === 'agenda' && (
          <div className="p-4 sm:p-6 space-y-7 bg-[#FCFBF8]">
            {filteredEvents.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DFD4BC] bg-white p-10 text-center space-y-3">
                <CalendarDays className="h-10 w-10 text-[#C78C20] mx-auto opacity-80" />
                <div className="text-base font-bold text-[#192868]">
                  No matching events found
                </div>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  {isManageMode
                    ? entityType === 'artist'
                      ? 'Schedule your first exhibition, live performance, workshop, or talk to populate your artist calendar.'
                      : 'Schedule your first workshop, exhibition, competition, or campus seminar to populate your school calendar.'
                    : 'No published events match the selected filter right now. Check back soon for upcoming programs.'}
                </p>
                {isManageMode && (
                  <button
                    type="button"
                    onClick={() => openCreateModal(todayYmd)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#192868] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="h-4 w-4 text-[#F5CE67]" />
                    <span>Schedule First Event</span>
                  </button>
                )}
              </div>
            ) : (
              <>
                {(
                  [
                    { title: 'Upcoming Events', items: agendaSplit.upcoming },
                    { title: 'Past & Completed Events', items: agendaSplit.past },
                  ] as Array<{ title: string; items: ArtEvent[] }>
                )
                  .filter((group) => group.items.length > 0)
                  .map((group) => (
                    <div key={group.title} className="space-y-3">
                      <div className="flex items-center justify-between border-b border-[#EFE8D8] pb-2">
                        <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-[#9E7422]">
                          {group.title}
                        </h4>
                        <span className="text-xs font-semibold text-slate-500 tabular-nums">
                          {group.items.length} {group.items.length === 1 ? 'event' : 'events'}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {group.items.map((ev) => {
                          const norm = normalizeArtEvent(ev);
                          const theme = EVENT_CATEGORY_THEMES[norm.eventCategory];
                          const statusMeta = EVENT_STATUS_META[norm.status];
                          const attending = isAttendingEvent(ev.id);

                          return (
                            <article
                              key={`agenda-${ev.id}`}
                              onClick={() => setDetailEventId(ev.id)}
                              className="group rounded-2xl border border-[#E5DAC0] bg-white hover:border-[#C78C20] overflow-hidden shadow-[0_4px_16px_-12px_rgba(11,30,56,0.14)] transition-all cursor-pointer flex flex-col sm:flex-row"
                            >
                              {/* Category Color Rail + Cover Image */}
                              <div className="relative sm:w-52 md:w-56 shrink-0 aspect-[16/10] sm:aspect-auto bg-stone-100 overflow-hidden">
                                <img
                                  src={ev.coverImage || DEFAULT_SCHOOL_EVENT_COVER}
                                  alt={ev.title}
                                  className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                                />
                                <div
                                  className={`absolute top-0 left-0 bottom-0 w-1.5 ${theme.accentBar}`}
                                />
                              </div>

                              {/* Event Details Body */}
                              <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-0">
                                <div className="space-y-1.5">
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                      <span className={`font-bold uppercase tracking-wide ${theme.text}`}>
                                        {norm.eventCategory}
                                      </span>
                                      <span className="text-slate-300">·</span>
                                      <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                                        {renderModeIcon(norm.eventMode)}
                                        {norm.eventMode}
                                      </span>
                                      {mode === 'manage' && (
                                        <>
                                          <span className="text-slate-300">·</span>
                                          <span className="inline-flex items-center gap-1 text-slate-500">
                                            {norm.visibility === 'Public' ? (
                                              <Eye className="h-3.5 w-3.5 text-emerald-600" />
                                            ) : (
                                              <EyeOff className="h-3.5 w-3.5 text-slate-500" />
                                            )}
                                            {norm.visibility}
                                          </span>
                                        </>
                                      )}
                                    </div>

                                    <span className={`inline-flex items-center gap-1.5 font-semibold ${statusMeta.text}`}>
                                      <span className={`h-2 w-2 rounded-full ${statusMeta.dot}`} />
                                      {norm.status}
                                    </span>
                                  </div>

                                  <h5 className="text-base sm:text-lg font-bold text-[#192868] leading-snug">
                                    {ev.title}
                                  </h5>

                                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">
                                    {ev.description}
                                  </p>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#F3ECDC]">
                                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 tabular-nums">
                                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#192868]">
                                      <Calendar className="h-3.5 w-3.5 text-[#9E7422]" />
                                      {formatDateRangeLabel(norm.startDate, norm.endDate)}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                      <Clock className="h-3.5 w-3.5 text-[#9E7422]" />
                                      {formatTime12h(norm.startTime)} – {formatTime12h(norm.endTime)}
                                    </span>
                                    {ev.venue && (
                                      <span className="inline-flex items-center gap-1.5 text-slate-500 truncate max-w-[260px]">
                                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                        <span className="truncate">{ev.venue}</span>
                                      </span>
                                    )}
                                  </div>

                                  <div
                                    className="flex items-center gap-2 shrink-0"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    {isManageMode ? (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => openEditModal(ev)}
                                          className="inline-flex items-center gap-1 rounded-lg border border-stone-200 hover:border-[#192868] bg-white px-2.5 py-1 text-xs font-semibold text-[#192868] cursor-pointer whitespace-nowrap"
                                        >
                                          <Edit3 className="h-3.5 w-3.5" />
                                          <span>Edit</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDuplicate(ev)}
                                          className="inline-flex items-center gap-1 rounded-lg border border-stone-200 hover:border-[#192868] bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
                                        >
                                          <Copy className="h-3.5 w-3.5" />
                                          <span>Duplicate</span>
                                        </button>
                                      </>
                                    ) : (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => handleRsvp(ev)}
                                          className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                            attending
                                              ? 'bg-[#192868] text-white'
                                              : 'border border-[#DFD4BC] bg-[#FAF6EA] hover:bg-[#F3E9CE] text-[#192868]'
                                          }`}
                                        >
                                          {attending && <Check className="h-3.5 w-3.5 text-[#F5CE67]" />}
                                          <span>{attending ? 'Attending' : 'RSVP'}</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (downloadSchoolEventIcs(ev)) {
                                              showToast(`Downloaded calendar invite for "${ev.title}"`);
                                            }
                                          }}
                                          className="inline-flex items-center gap-1 rounded-lg border border-[#E5DAC0] bg-white hover:bg-[#FAF6EA] px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
                                        >
                                          <CalendarPlus className="h-3.5 w-3.5 text-[#9E7422]" />
                                          <span>.ics</span>
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  ))}
              </>
            )}
          </div>
        )}

        {/* Category Color Legend Footer */}
        <div className="px-4 py-2.5 border-t border-[#EFE8D8] bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
            {ART_SCHOOL_EVENT_CATEGORIES.slice(0, 6).map((cat) => (
              <span key={cat} className="inline-flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${EVENT_CATEGORY_THEMES[cat].dot}`} />
                <span>{cat}</span>
              </span>
            ))}
          </div>
          {isManageMode && (
            <span className="text-[11px] text-slate-500">
              Tip: Click a date/slot to schedule · Drag events to reschedule · Drag edge to resize
            </span>
          )}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MODAL 1: ADD / EDIT EVENT FORM                                        */}
      {/* ===================================================================== */}
      {isFormOpen && isManageMode && (
        <div
          className="fixed inset-0 z-[80] bg-[#0B1E38]/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          onClick={() => setIsFormOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[#DFD4BC] bg-white shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-[#EFE8D8] bg-white">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9E7422]">
                  {editingEventId
                    ? 'Edit Scheduled Event'
                    : entityType === 'artist'
                    ? 'Schedule New Artist Event'
                    : 'Schedule New Art School Event'}
                </div>
                <h3 className="font-display text-xl font-bold text-[#192868]">
                  {editingEventId ? formState.title || 'Update Event' : 'Create Calendar Event'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="h-9 w-9 rounded-xl border border-stone-200 hover:bg-stone-100 flex items-center justify-center text-slate-600 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="p-5 sm:p-6 space-y-5">
              {formError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Live Scheduling Conflict Warning */}
              {formConflicts.length > 0 && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 space-y-1">
                  <div className="font-bold flex items-center gap-1.5 text-amber-900">
                    <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                    <span>Scheduling Conflict Warning ({formConflicts.length})</span>
                  </div>
                  <p>
                    This time slot overlaps with existing school event(s):
                  </p>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {formConflicts.map((c) => (
                      <li key={c.id}>
                        <span className="font-semibold">{c.title}</span> —{' '}
                        {formatDateRangeLabel(c.date, c.endDate)}, {c.time}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Title + Category */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-8 space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Event Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.title}
                    onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g., Monsoon Watercolor & Natural Pigments Intensive"
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#192868]"
                  />
                </div>
                <div className="sm:col-span-4 space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Event Category *
                  </label>
                  <select
                    value={formState.eventCategory}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        eventCategory: e.target.value as ArtSchoolEventCategory,
                      }))
                    }
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#192868]"
                  >
                    {ART_SCHOOL_EVENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Cover / Banner Image */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Event Cover / Banner Image
                </label>
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <div className="w-full sm:w-48 aspect-[16/10] rounded-xl overflow-hidden border border-stone-200 bg-stone-100 shrink-0">
                    <img
                      src={formState.coverImage || DEFAULT_SCHOOL_EVENT_COVER}
                      alt="Event cover preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2.5 w-full">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleCoverUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploadingCover}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#192868] bg-[#FAF6EA] hover:bg-[#192868] text-[#192868] hover:text-white px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>{isUploadingCover ? 'Processing...' : 'Upload Banner Image'}</span>
                      </button>
                    </div>
                    <div className="space-y-1">
                      <div className="text-[11px] font-medium text-slate-500">
                        Or choose a studio preset banner:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {EVENT_COVER_PRESETS.map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() =>
                              setFormState((p) => ({ ...p, coverImage: preset.url }))
                            }
                            className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                              formState.coverImage === preset.url
                                ? 'border-[#192868] bg-[#192868] text-white'
                                : 'border-stone-200 bg-stone-50 hover:bg-stone-100 text-slate-700'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Event Description *
                </label>
                <textarea
                  rows={3}
                  value={formState.description}
                  onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Describe the agenda, instructors, eligibility, materials provided, and highlights..."
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#192868]"
                />
              </div>

              {/* Dates & Times (Single-day or Multi-day) */}
              <div className="rounded-xl border border-[#EFE8D8] bg-[#FCFBF8] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#9E7422]">
                    Schedule (Single-Day or Multi-Day)
                  </span>
                  {formState.startDate && formState.endDate && formState.endDate >= formState.startDate && (
                    <span className="text-xs font-semibold text-[#192868] tabular-nums">
                      {diffDaysYmd(formState.startDate, formState.endDate) === 0
                        ? 'Single-day event'
                        : `${diffDaysYmd(formState.startDate, formState.endDate) + 1}-day event`}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Start Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={formState.startDate}
                      onChange={(e) => {
                        const nextStart = e.target.value;
                        setFormState((p) => ({
                          ...p,
                          startDate: nextStart,
                          endDate: p.endDate < nextStart ? nextStart : p.endDate,
                        }));
                      }}
                      className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#192868]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      End Date *
                    </label>
                    <input
                      type="date"
                      required
                      min={formState.startDate}
                      value={formState.endDate}
                      onChange={(e) => setFormState((p) => ({ ...p, endDate: e.target.value }))}
                      className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#192868]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Start Time *
                    </label>
                    <input
                      type="time"
                      required
                      value={formState.startTime}
                      onChange={(e) => setFormState((p) => ({ ...p, startTime: e.target.value }))}
                      className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#192868]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      End Time *
                    </label>
                    <input
                      type="time"
                      required
                      value={formState.endTime}
                      onChange={(e) => setFormState((p) => ({ ...p, endTime: e.target.value }))}
                      className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#192868]"
                    />
                  </div>
                </div>
              </div>

              {/* Event Mode, Venue & Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Event Mode *
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {ART_EVENT_MODES.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setFormState((p) => ({ ...p, eventMode: m }))}
                        className={`rounded-xl border py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          formState.eventMode === m
                            ? 'border-[#192868] bg-[#192868] text-white'
                            : 'border-stone-200 bg-white text-slate-700 hover:bg-stone-50'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Venue {formState.eventMode === 'Online' ? '(Optional)' : '*'}
                  </label>
                  <input
                    type="text"
                    value={formState.venue}
                    onChange={(e) => setFormState((p) => ({ ...p, venue: e.target.value }))}
                    placeholder="e.g., Main Gallery Hall, Studio Wing A"
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#192868]"
                  />
                </div>

                {(formState.eventMode === 'Online' || formState.eventMode === 'Hybrid') && (
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Online Meeting Link
                    </label>
                    <input
                      type="url"
                      value={formState.meetingLink}
                      onChange={(e) => setFormState((p) => ({ ...p, meetingLink: e.target.value }))}
                      placeholder="https://meet.google.com/..."
                      className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#192868]"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Registration Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={formState.registrationLink}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, registrationLink: e.target.value }))
                    }
                    placeholder="https://..."
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#192868]"
                  />
                </div>
              </div>

              {/* Contact, Visibility, Status */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-6 space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Contact Details (Event Coordinator)
                  </label>
                  <input
                    type="text"
                    value={formState.contactDetails}
                    onChange={(e) => setFormState((p) => ({ ...p, contactDetails: e.target.value }))}
                    placeholder="Coordinator name, phone, or email"
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#192868]"
                  />
                </div>

                <div className="sm:col-span-3 space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Visibility
                  </label>
                  <select
                    value={formState.visibility}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        visibility: e.target.value as ArtEventVisibility,
                      }))
                    }
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#192868]"
                  >
                    {ART_EVENT_VISIBILITIES.map((vis) => (
                      <option key={vis} value={vis}>
                        {vis}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3 space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Status
                  </label>
                  <select
                    value={formState.status}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        status: e.target.value as ArtEventStatus,
                      }))
                    }
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#192868]"
                  >
                    {ART_EVENT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="text-[11px] text-slate-500">
                Only events set to <span className="font-semibold text-slate-700">Public</span> and{' '}
                <span className="font-semibold text-slate-700">Published</span> (or Completed) appear on your public {entityType === 'artist' ? 'Artist' : 'Art School'} profile calendar. Draft and Private events remain internal.
              </p>

              {/* Form Footer Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EFE8D8]">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-xl border border-stone-200 hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#192868] hover:bg-[#101C4D] text-white px-5 py-2 text-xs font-semibold shadow-sm cursor-pointer"
                >
                  <Check className="h-4 w-4 text-[#F5CE67]" />
                  <span>{editingEventId ? 'Save Changes' : 'Schedule Event'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: EVENT DETAILS MODAL (Public Visitors & Art School Owners)    */}
      {/* ===================================================================== */}
      {activeDetailEvent && (() => {
        const norm = normalizeArtEvent(activeDetailEvent);
        const theme = EVENT_CATEGORY_THEMES[norm.eventCategory];
        const statusMeta = EVENT_STATUS_META[norm.status];
        const meetingUrl = sanitizeExternalUrl(activeDetailEvent.meetingLink);
        const registrationUrl = sanitizeExternalUrl(activeDetailEvent.registrationLink);
        const attending = isAttendingEvent(activeDetailEvent.id);

        return (
          <div
            className="fixed inset-0 z-[80] bg-[#0B1E38]/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
            onClick={() => {
              setDetailEventId(null);
              setConfirmDeleteId(null);
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[#DFD4BC] bg-white shadow-2xl"
            >
              {/* Cover Banner */}
              <div className="relative h-52 sm:h-60 w-full bg-stone-900 overflow-hidden">
                <img
                  src={activeDetailEvent.coverImage || DEFAULT_SCHOOL_EVENT_COVER}
                  alt={activeDetailEvent.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E38]/85 via-[#0B1E38]/25 to-transparent" />
                <button
                  type="button"
                  onClick={() => {
                    setDetailEventId(null);
                    setConfirmDeleteId(null);
                  }}
                  className="absolute top-3.5 right-3.5 h-9 w-9 rounded-xl bg-black/50 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
                  aria-label="Close event details"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute bottom-4 left-5 right-5 space-y-1.5 text-white">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 bg-white/95 ${theme.text}`}>
                      <span className={`h-2 w-2 rounded-full ${theme.dot}`} />
                      {norm.eventCategory}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 bg-black/45 text-white">
                      {renderModeIcon(norm.eventMode)}
                      {norm.eventMode}
                    </span>
                    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 bg-white/95 ${statusMeta.text}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
                      {norm.status}
                    </span>
                    {mode === 'manage' && (
                      <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 bg-black/45 text-white">
                        {norm.visibility === 'Public' ? (
                          <Eye className="h-3 w-3" />
                        ) : (
                          <EyeOff className="h-3 w-3" />
                        )}
                        {norm.visibility}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug">
                    {activeDetailEvent.title}
                  </h3>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                {/* Key Metadata Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-[#EFE8D8] bg-[#FCFBF8] p-4 text-xs">
                  <div className="flex items-start gap-2.5">
                    <Calendar className="h-4 w-4 text-[#9E7422] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold uppercase tracking-wide text-[10px] text-slate-400">
                        Date
                      </div>
                      <div className="font-semibold text-[#192868] tabular-nums mt-0.5">
                        {formatDateRangeLabel(norm.startDate, norm.endDate)}
                      </div>
                      {norm.isMultiDay && (
                        <div className="text-[11px] text-slate-500">
                          {norm.durationDays}-day program
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Clock className="h-4 w-4 text-[#9E7422] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold uppercase tracking-wide text-[10px] text-slate-400">
                        Time
                      </div>
                      <div className="font-semibold text-[#192868] tabular-nums mt-0.5">
                        {formatTime12h(norm.startTime)} – {formatTime12h(norm.endTime)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 text-[#9E7422] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="font-bold uppercase tracking-wide text-[10px] text-slate-400">
                        Venue &amp; Mode
                      </div>
                      <div className="font-semibold text-slate-800 mt-0.5">
                        {activeDetailEvent.venue || activeDetailEvent.location}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {norm.eventMode}
                        {activeDetailEvent.location &&
                        activeDetailEvent.location !== activeDetailEvent.venue
                          ? ` · ${activeDetailEvent.location}`
                          : ''}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Users className="h-4 w-4 text-[#9E7422] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold uppercase tracking-wide text-[10px] text-slate-400">
                        Hosted By
                      </div>
                      <div className="font-semibold text-slate-800 mt-0.5">
                        {activeDetailEvent.organizerName}
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {activeDetailEvent.attendeesCount} attending
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    About This Event
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {activeDetailEvent.description}
                  </p>
                </div>

                {/* Links & Coordinator Contact */}
                {(meetingUrl || registrationUrl || activeDetailEvent.contactDetails) && (
                  <div className="space-y-2.5 pt-2 border-t border-[#EFE8D8]">
                    <div className="flex flex-wrap gap-2">
                      {registrationUrl && (
                        <a
                          href={registrationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#192868] hover:bg-[#101C4D] text-white px-4 py-2 text-xs font-semibold transition-colors"
                        >
                          <ExternalLink className="h-3.5 w-3.5 text-[#F5CE67]" />
                          <span>Register for Event</span>
                        </a>
                      )}
                      {meetingUrl && (
                        <a
                          href={meetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E7490] bg-[#F0F9FB] hover:bg-[#E0F2FE] text-[#0C5E75] px-4 py-2 text-xs font-semibold transition-colors"
                        >
                          <Link2 className="h-3.5 w-3.5" />
                          <span>Join Online Session</span>
                        </a>
                      )}
                    </div>

                    {activeDetailEvent.contactDetails && (
                      <div className="flex items-start gap-2 text-xs text-slate-600 pt-1">
                        <Phone className="h-3.5 w-3.5 text-[#9E7422] shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-slate-800">Coordinator Contact: </span>
                          <span>{activeDetailEvent.contactDetails}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Visitor / Shared Utility Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#EFE8D8]">
                  <button
                    type="button"
                    onClick={() => handleRsvp(activeDetailEvent)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      attending
                        ? 'bg-[#192868] text-white'
                        : 'border border-[#DFD4BC] bg-[#FAF6EA] hover:bg-[#F3E9CE] text-[#192868]'
                    }`}
                  >
                    {attending && <Check className="h-3.5 w-3.5 text-[#F5CE67]" />}
                    <span>{attending ? 'Attending' : 'RSVP to Event'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (downloadSchoolEventIcs(activeDetailEvent)) {
                        showToast(`Downloaded calendar file for "${activeDetailEvent.title}"`);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 hover:bg-stone-50 px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <CalendarPlus className="h-3.5 w-3.5 text-[#9E7422]" />
                    <span>Download .ics</span>
                  </button>

                  <a
                    href={getSchoolEventGoogleCalUrl(activeDetailEvent)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 hover:bg-stone-50 px-3.5 py-2 text-xs font-semibold text-slate-700"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[#9E7422]" />
                    <span>Google Calendar</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleShareEvent(activeDetailEvent)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 hover:bg-stone-50 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    <span>Share</span>
                  </button>
                </div>

                {/* Owner Management Bar */}
                {isManageMode && (
                  <div className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Event Management
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-slate-500 mr-1">
                          Status:
                        </span>
                        {ART_EVENT_STATUSES.map((st) => {
                          const active = norm.status === st;
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleQuickStatusChange(activeDetailEvent, st)}
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#192868] border-[#192868] text-white'
                                  : 'bg-white border-stone-200 text-slate-600 hover:border-[#192868]'
                              }`}
                            >
                              {st}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-200/80">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(activeDetailEvent)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#192868] hover:bg-[#101C4D] text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit Event</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(activeDetailEvent)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-slate-700 px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>Duplicate</span>
                        </button>
                      </div>

                      {confirmDeleteId === activeDetailEvent.id ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-rose-700">Delete event?</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteConfirmed(activeDetailEvent.id)}
                            className="rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(activeDetailEvent.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
