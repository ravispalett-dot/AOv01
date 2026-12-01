import { ArtSchoolCourse, CreatorProfile } from '../types';

export const MIN_ALLOWED_COURSE_AGE = 3;
export const MAX_ALLOWED_COURSE_AGE = 99;

/**
 * Reads all courses for an Art School profile from either creator.schoolDetails.courses
 * or creator.courses (mirroring the resilient pattern used by heroBanner).
 */
export function getSchoolCourses(creator?: CreatorProfile | null): ArtSchoolCourse[] {
  if (!creator) return [];
  const fromDetails = creator.schoolDetails?.courses;
  if (Array.isArray(fromDetails)) {
    return fromDetails;
  }
  const fromRoot = creator.courses;
  if (Array.isArray(fromRoot)) {
    return fromRoot;
  }
  return [];
}

/**
 * Returns only published courses for display on public-facing Art School profiles.
 */
export function getPublishedSchoolCourses(creator?: CreatorProfile | null): ArtSchoolCourse[] {
  return getSchoolCourses(creator).filter((course) => Boolean(course.isPublished));
}

/**
 * Formats an eligible age range cleanly (e.g., "8–15 years" or "18 years").
 */
export function formatCourseAgeRange(minAge: number, maxAge: number): string {
  const safeMin = Number.isFinite(minAge) ? Math.max(1, Math.round(minAge)) : MIN_ALLOWED_COURSE_AGE;
  const safeMax = Number.isFinite(maxAge) ? Math.max(safeMin, Math.round(maxAge)) : safeMin;
  if (safeMin === safeMax) {
    return `${safeMin} years`;
  }
  return `${safeMin}–${safeMax} years`;
}

/**
 * Produces a concise plain-text short description from detailed course content for card views.
 */
export function getCourseShortDescription(content: string, maxLength = 150): string {
  const normalized = (content || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/^[-*•]\s+/, '').trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (normalized.length <= maxLength) {
    return normalized;
  }
  const clipped = normalized.slice(0, maxLength).replace(/\s+\S*$/, '').trim();
  return `${clipped || normalized.slice(0, maxLength).trim()}…`;
}

export interface CourseValidationErrors {
  title?: string;
  content?: string;
  imageUrl?: string;
  minAge?: string;
  maxAge?: string;
}

export interface CourseFormValues {
  title: string;
  content: string;
  imageUrl: string;
  minAge: string;
  maxAge: string;
  isPublished: boolean;
}

export function validateCourseForm(values: CourseFormValues): CourseValidationErrors {
  const errors: CourseValidationErrors = {};
  const title = values.title.trim();
  const content = values.content.trim();
  const imageUrl = values.imageUrl.trim();

  if (!title) {
    errors.title = 'Course title is required.';
  } else if (title.length < 3) {
    errors.title = 'Course title must be at least 3 characters.';
  } else if (title.length > 120) {
    errors.title = 'Course title must be 120 characters or fewer.';
  }

  if (!content) {
    errors.content = 'Course content is required (include description, syllabus, or topics covered).';
  } else if (content.length < 20) {
    errors.content = 'Please provide at least 20 characters describing the course and syllabus.';
  }

  if (!imageUrl) {
    errors.imageUrl = 'Please upload a course cover image.';
  }

  const parsedMin = values.minAge.trim() === '' ? NaN : Number(values.minAge);
  const parsedMax = values.maxAge.trim() === '' ? NaN : Number(values.maxAge);

  if (values.minAge.trim() === '' || Number.isNaN(parsedMin) || !Number.isInteger(parsedMin)) {
    errors.minAge = 'Enter a valid whole number for minimum age.';
  } else if (parsedMin < MIN_ALLOWED_COURSE_AGE || parsedMin > MAX_ALLOWED_COURSE_AGE) {
    errors.minAge = `Minimum age must be between ${MIN_ALLOWED_COURSE_AGE} and ${MAX_ALLOWED_COURSE_AGE}.`;
  }

  if (values.maxAge.trim() === '' || Number.isNaN(parsedMax) || !Number.isInteger(parsedMax)) {
    errors.maxAge = 'Enter a valid whole number for maximum age.';
  } else if (parsedMax < MIN_ALLOWED_COURSE_AGE || parsedMax > MAX_ALLOWED_COURSE_AGE) {
    errors.maxAge = `Maximum age must be between ${MIN_ALLOWED_COURSE_AGE} and ${MAX_ALLOWED_COURSE_AGE}.`;
  } else if (!errors.minAge && parsedMax < parsedMin) {
    errors.maxAge = 'Maximum age must be greater than or equal to minimum age.';
  }

  return errors;
}
