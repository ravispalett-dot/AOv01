import {
  ArtEvent,
  ArtEventMode,
  ArtEventStatus,
  ArtEventVisibility,
  ArtSchoolEventCategory,
} from '../types';

import schoolHeroStudioImg from '../assets/images/art_school_hero_studio_1795929900171.jpg';
import schoolCompetitionImg from '../assets/images/art_school_competition_canvas_1795929900877.jpg';
import schoolMusicDanceImg from '../assets/images/art_school_music_dance_circle_1795929901201.jpg';
import exhibition2024Img from '../assets/images/awards_exhibition_2024_1795088061750.jpg';
import ceremony2025Img from '../assets/images/awards_ceremony_2025_1795088061469.jpg';
import martPaintingsImg from '../assets/images/ao_mart_collection_paintings_1795077922753.jpg';

export const ART_SCHOOL_EVENT_CATEGORIES: ArtSchoolEventCategory[] = [
  'Workshop',
  'Exhibition',
  'Competition',
  'Seminar',
  'Cultural Event',
  'Training',
  'Performance',
  'Open Studio',
  'Other',
];

export const ART_EVENT_MODES: ArtEventMode[] = ['Offline', 'Online', 'Hybrid'];
export const ART_EVENT_VISIBILITIES: ArtEventVisibility[] = ['Public', 'Private'];
export const ART_EVENT_STATUSES: ArtEventStatus[] = ['Published', 'Draft', 'Completed', 'Cancelled'];

export const EVENT_COVER_PRESETS: Array<{ label: string; url: string }> = [
  { label: 'Studio Workshop', url: schoolHeroStudioImg },
  { label: 'Gallery Exhibition', url: exhibition2024Img },
  { label: 'Art Competition', url: schoolCompetitionImg },
  { label: 'Music & Cultural Stage', url: schoolMusicDanceImg },
  { label: 'Annual Ceremony', url: ceremony2025Img },
  { label: 'Atelier Showcase', url: martPaintingsImg },
];

export const DEFAULT_SCHOOL_EVENT_COVER = schoolHeroStudioImg;

export interface EventCategoryTheme {
  accentBar: string;
  surfaceBg: string;
  border: string;
  text: string;
  dot: string;
}

export const EVENT_CATEGORY_THEMES: Record<ArtSchoolEventCategory, EventCategoryTheme> = {
  Workshop: {
    accentBar: 'bg-[#0E7490]',
    surfaceBg: 'bg-[#F0F9FB]',
    border: 'border-[#BAE6FD]',
    text: 'text-[#0C5E75]',
    dot: 'bg-[#0E7490]',
  },
  Exhibition: {
    accentBar: 'bg-[#B45309]',
    surfaceBg: 'bg-[#FFFBF2]',
    border: 'border-[#F3D9A4]',
    text: 'text-[#8F4208]',
    dot: 'bg-[#C78C20]',
  },
  Competition: {
    accentBar: 'bg-[#BE123C]',
    surfaceBg: 'bg-[#FFF5F7]',
    border: 'border-[#FECDD3]',
    text: 'text-[#9F1239]',
    dot: 'bg-[#E11D48]',
  },
  Seminar: {
    accentBar: 'bg-[#4338CA]',
    surfaceBg: 'bg-[#F4F5FF]',
    border: 'border-[#C7D2FE]',
    text: 'text-[#3730A3]',
    dot: 'bg-[#4F46E5]',
  },
  'Cultural Event': {
    accentBar: 'bg-[#9333EA]',
    surfaceBg: 'bg-[#FAF5FF]',
    border: 'border-[#E9D5FF]',
    text: 'text-[#7E22CE]',
    dot: 'bg-[#9333EA]',
  },
  Training: {
    accentBar: 'bg-[#047857]',
    surfaceBg: 'bg-[#F0FDF7]',
    border: 'border-[#A7F3D0]',
    text: 'text-[#065F46]',
    dot: 'bg-[#059669]',
  },
  Performance: {
    accentBar: 'bg-[#C2410C]',
    surfaceBg: 'bg-[#FFF7ED]',
    border: 'border-[#FED7AA]',
    text: 'text-[#9A3412]',
    dot: 'bg-[#EA580C]',
  },
  'Open Studio': {
    accentBar: 'bg-[#1D4ED8]',
    surfaceBg: 'bg-[#EFF6FF]',
    border: 'border-[#BFDBFE]',
    text: 'text-[#1E40AF]',
    dot: 'bg-[#2563EB]',
  },
  Other: {
    accentBar: 'bg-[#475569]',
    surfaceBg: 'bg-[#F8FAFC]',
    border: 'border-[#CBD5E1]',
    text: 'text-[#334155]',
    dot: 'bg-[#64748B]',
  },
};

export interface EventStatusMeta {
  label: ArtEventStatus;
  dot: string;
  text: string;
  bg: string;
  border: string;
}

export const EVENT_STATUS_META: Record<ArtEventStatus, EventStatusMeta> = {
  Published: {
    label: 'Published',
    dot: 'bg-emerald-600',
    text: 'text-emerald-800',
    bg: 'bg-emerald-50/80',
    border: 'border-emerald-200',
  },
  Draft: {
    label: 'Draft',
    dot: 'bg-amber-500',
    text: 'text-amber-800',
    bg: 'bg-amber-50/80',
    border: 'border-amber-200',
  },
  Completed: {
    label: 'Completed',
    dot: 'bg-slate-500',
    text: 'text-slate-700',
    bg: 'bg-slate-100/80',
    border: 'border-slate-200',
  },
  Cancelled: {
    label: 'Cancelled',
    dot: 'bg-rose-600',
    text: 'text-rose-800',
    bg: 'bg-rose-50/80',
    border: 'border-rose-200',
  },
};

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const toYmd = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getTodayYmd = (): string => toYmd(new Date());

export const parseYmd = (ymd: string): Date => {
  const parts = (ymd || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  return new Date(parts[0], parts[1] - 1, parts[2]);
};

export const addDaysYmd = (ymd: string, deltaDays: number): string => {
  const dt = parseYmd(ymd);
  dt.setDate(dt.getDate() + deltaDays);
  return toYmd(dt);
};

export const diffDaysYmd = (startYmd: string, endYmd: string): number => {
  const s = parseYmd(startYmd);
  const e = parseYmd(endYmd);
  return Math.round((e.getTime() - s.getTime()) / (24 * 60 * 60 * 1000));
};

export const formatDateShort = (ymd: string): string => {
  const dt = parseYmd(ymd);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const formatDateFull = (ymd: string): string => {
  const dt = parseYmd(ymd);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

export const formatDateRangeLabel = (startYmd: string, endYmd?: string): string => {
  const effectiveEnd = endYmd && endYmd >= startYmd ? endYmd : startYmd;
  if (effectiveEnd === startYmd) {
    return formatDateShort(startYmd);
  }
  const s = parseYmd(startYmd);
  const e = parseYmd(effectiveEnd);
  if (s.getFullYear() === e.getFullYear() && s.getMonth() === e.getMonth()) {
    const month = s.toLocaleDateString('en-US', { month: 'short' });
    return `${month} ${s.getDate()}–${e.getDate()}, ${s.getFullYear()}`;
  }
  if (s.getFullYear() === e.getFullYear()) {
    const sLabel = s.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const eLabel = e.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${sLabel} – ${eLabel}, ${s.getFullYear()}`;
  }
  return `${formatDateShort(startYmd)} – ${formatDateShort(effectiveEnd)}`;
};

export const timeToMinutes = (hhmm: string): number => {
  const match = /^(\d{1,2}):(\d{2})$/.exec((hhmm || '').trim());
  if (!match) return 10 * 60;
  const h = Math.min(23, Math.max(0, Number(match[1])));
  const m = Math.min(59, Math.max(0, Number(match[2])));
  return h * 60 + m;
};

export const minutesToTime = (totalMinutes: number): string => {
  const clamped = Math.max(0, Math.min(23 * 60 + 45, Math.round(totalMinutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export const formatTime12h = (hhmm: string): string => {
  const mins = timeToMinutes(hhmm);
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
};

export const buildReadableTimeRange = (startTime: string, endTime: string): string => {
  return `${formatTime12h(startTime)} – ${formatTime12h(endTime)}`;
};

const parseLegacyTimeRange = (rawTime?: string): { startTime: string; endTime: string } => {
  if (!rawTime) return { startTime: '10:00', endTime: '13:00' };
  const matches = Array.from(rawTime.matchAll(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/gi));
  const convert = (hStr: string, mStr: string | undefined, meridiem: string) => {
    let h = Number(hStr);
    const m = mStr ? Number(mStr) : 0;
    const isPm = meridiem.toUpperCase() === 'PM';
    if (isPm && h < 12) h += 12;
    if (!isPm && h === 12) h = 0;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };
  if (matches.length >= 2) {
    return {
      startTime: convert(matches[0][1], matches[0][2], matches[0][3]),
      endTime: convert(matches[1][1], matches[1][2], matches[1][3]),
    };
  }
  if (matches.length === 1) {
    const start = convert(matches[0][1], matches[0][2], matches[0][3]);
    const end = minutesToTime(Math.min(22 * 60, timeToMinutes(start) + 120));
    return { startTime: start, endTime: end };
  }
  return { startTime: '10:00', endTime: '13:00' };
};

export const inferSchoolEventCategory = (ev: ArtEvent): ArtSchoolEventCategory => {
  if (ev.eventCategory && ART_SCHOOL_EVENT_CATEGORIES.includes(ev.eventCategory)) {
    return ev.eventCategory;
  }
  const haystack = `${ev.title} ${ev.description} ${(ev.tags || []).join(' ')}`.toLowerCase();
  if (haystack.includes('competition') || haystack.includes('contest') || haystack.includes('olympiad')) {
    return 'Competition';
  }
  if (haystack.includes('exhibition') || haystack.includes('gallery') || haystack.includes('showcase')) {
    return 'Exhibition';
  }
  if (haystack.includes('seminar') || haystack.includes('lecture') || haystack.includes('symposium') || haystack.includes('talk')) {
    return 'Seminar';
  }
  if (haystack.includes('training') || haystack.includes('bootcamp') || haystack.includes('masterclass') || haystack.includes('intensive')) {
    return 'Training';
  }
  if (haystack.includes('cultural') || haystack.includes('utsav') || haystack.includes('festival') || haystack.includes('gala')) {
    return 'Cultural Event';
  }
  if (haystack.includes('recital') || haystack.includes('concert') || haystack.includes('performance') || haystack.includes('jugalbandi')) {
    return 'Performance';
  }
  if (haystack.includes('open studio') || haystack.includes('open house')) {
    return 'Open Studio';
  }
  if (haystack.includes('workshop') || haystack.includes('clinic')) {
    return 'Workshop';
  }
  return 'Workshop';
};

export interface NormalizedSchoolEvent {
  event: ArtEvent;
  startDate: string;
  endDate: string;
  durationDays: number;
  isMultiDay: boolean;
  startTime: string;
  endTime: string;
  startMinutes: number;
  endMinutes: number;
  eventCategory: ArtSchoolEventCategory;
  eventMode: ArtEventMode;
  visibility: ArtEventVisibility;
  status: ArtEventStatus;
}

export const normalizeArtEvent = (ev: ArtEvent): NormalizedSchoolEvent => {
  const startDate = ev.date || getTodayYmd();
  const endDate = ev.endDate && ev.endDate >= startDate ? ev.endDate : startDate;
  const legacyTimes = parseLegacyTimeRange(ev.time);
  const startTime = ev.startTime || legacyTimes.startTime;
  const endTime = ev.endTime || legacyTimes.endTime;
  const startMinutes = timeToMinutes(startTime);
  const endMinutes = Math.max(startMinutes + 30, timeToMinutes(endTime));
  const durationDays = Math.max(1, diffDaysYmd(startDate, endDate) + 1);
  const eventCategory = inferSchoolEventCategory(ev);
  const eventMode: ArtEventMode =
    ev.eventMode || (ev.isVirtual ? 'Online' : 'Offline');
  const visibility: ArtEventVisibility = ev.visibility || 'Public';
  const status: ArtEventStatus = ev.status || 'Published';

  return {
    event: ev,
    startDate,
    endDate,
    durationDays,
    isMultiDay: durationDays > 1,
    startTime,
    endTime,
    startMinutes,
    endMinutes,
    eventCategory,
    eventMode,
    visibility,
    status,
  };
};

export const doesEventOccurOnDate = (ev: ArtEvent, ymd: string): boolean => {
  const norm = normalizeArtEvent(ev);
  return ymd >= norm.startDate && ymd <= norm.endDate;
};

/**
 * Only Published (or Completed/Cancelled public) events with Public visibility
 * are shown on the Art School public profile. Draft & Private events are hidden.
 */
export const isEventVisibleToPublic = (ev: ArtEvent): boolean => {
  const norm = normalizeArtEvent(ev);
  if (norm.visibility === 'Private') return false;
  if (norm.status === 'Draft') return false;
  return true;
};

/**
 * Detect scheduling conflicts with other active (non-cancelled) events of the same Art School.
 * Two events conflict if their date ranges overlap AND their daily time windows overlap.
 */
export const findEventConflicts = (
  candidate: {
    startDate: string;
    endDate?: string;
    startTime: string;
    endTime: string;
    status?: ArtEventStatus;
  },
  existingSchoolEvents: ArtEvent[],
  excludeEventId?: string
): ArtEvent[] => {
  if (candidate.status === 'Cancelled') return [];
  const candStart = candidate.startDate;
  const candEnd = candidate.endDate && candidate.endDate >= candStart ? candidate.endDate : candStart;
  const candStartMin = timeToMinutes(candidate.startTime);
  const candEndMin = Math.max(candStartMin + 30, timeToMinutes(candidate.endTime));

  return existingSchoolEvents.filter((ev) => {
    if (excludeEventId && ev.id === excludeEventId) return false;
    const norm = normalizeArtEvent(ev);
    if (norm.status === 'Cancelled') return false;
    const datesOverlap = candStart <= norm.endDate && candEnd >= norm.startDate;
    if (!datesOverlap) return false;
    const timesOverlap = candStartMin < norm.endMinutes && candEndMin > norm.startMinutes;
    return timesOverlap;
  });
};

export const getMonthGridDates = (year: number, monthIndex: number): Array<{
  ymd: string;
  date: Date;
  inCurrentMonth: boolean;
}> => {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const startDow = firstOfMonth.getDay();
  const gridStart = new Date(year, monthIndex, 1 - startDow);
  const cells: Array<{ ymd: string; date: Date; inCurrentMonth: boolean }> = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    cells.push({
      ymd: toYmd(d),
      date: d,
      inCurrentMonth: d.getMonth() === monthIndex,
    });
  }
  return cells;
};

export const getWeekDates = (anchorYmd: string): Array<{ ymd: string; date: Date }> => {
  const anchor = parseYmd(anchorYmd);
  const startDow = anchor.getDay();
  const weekStart = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() - startDow);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + i);
    return { ymd: toYmd(d), date: d };
  });
};

export const sanitizeExternalUrl = (raw?: string): string | null => {
  if (!raw || !raw.trim()) return null;
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+/.test(trimmed)) return `https://${trimmed}`;
  return null;
};

export const downloadSchoolEventIcs = (ev: ArtEvent): boolean => {
  try {
    const norm = normalizeArtEvent(ev);
    const startCompact = norm.startDate.replace(/-/g, '');
    const endCompact = norm.endDate.replace(/-/g, '');
    const startTimeCompact = norm.startTime.replace(':', '') + '00';
    const endTimeCompact = norm.endTime.replace(':', '') + '00';
    const locationStr =
      norm.eventMode === 'Online'
        ? ev.meetingLink || 'Online Session'
        : [ev.venue, ev.location].filter(Boolean).join(', ');
    const safeDesc = (ev.description || '')
      .replace(/\\/g, '\\\\')
      .replace(/\n/g, '\\n')
      .replace(/,/g, '\\,')
      .replace(/;/g, '\\;');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//ArtistOcean//Art School Calendar//EN',
      'BEGIN:VEVENT',
      `UID:${ev.id}@artistocean.com`,
      `SUMMARY:${ev.title}`,
      `DESCRIPTION:${safeDesc}`,
      `LOCATION:${locationStr}`,
      `DTSTART:${startCompact}T${startTimeCompact}`,
      `DTEND:${endCompact}T${endTimeCompact}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', `${ev.title.replace(/[^a-zA-Z0-9]/g, '_')}.ics`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return true;
  } catch {
    return false;
  }
};

export const getSchoolEventGoogleCalUrl = (ev: ArtEvent): string => {
  const norm = normalizeArtEvent(ev);
  const startCompact = norm.startDate.replace(/-/g, '');
  const endCompact = norm.endDate.replace(/-/g, '');
  const startTimeCompact = norm.startTime.replace(':', '') + '00';
  const endTimeCompact = norm.endTime.replace(':', '') + '00';
  const locationStr =
    norm.eventMode === 'Online'
      ? ev.meetingLink || 'Online'
      : [ev.venue, ev.location].filter(Boolean).join(', ');
  const details = [
    ev.description,
    '',
    `Hosted by: ${ev.organizerName}`,
    `Mode: ${norm.eventMode}`,
    ev.meetingLink ? `Meeting Link: ${ev.meetingLink}` : '',
    ev.registrationLink ? `Registration: ${ev.registrationLink}` : '',
    ev.contactDetails ? `Contact: ${ev.contactDetails}` : '',
  ]
    .filter(Boolean)
    .join('\n');
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    ev.title
  )}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(
    locationStr
  )}&dates=${startCompact}T${startTimeCompact}/${endCompact}T${endTimeCompact}`;
};
