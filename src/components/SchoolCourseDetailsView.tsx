import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  EyeOff,
  GraduationCap,
  Mail,
  MapPin,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react';
import { ArtSchoolCourse, CreatorProfile } from '../types';
import { formatCourseAgeRange } from '../utils/schoolCourses';

const SERIF_FONT = "'Playfair Display', Georgia, 'Times New Roman', serif";

interface SchoolCourseDetailsViewProps {
  course: ArtSchoolCourse;
  school: CreatorProfile;
  variant: 'public' | 'dashboard';
  accentColor?: string;
  themeBtnWhiteText?: boolean;
  onBack: () => void;
  onInquire?: (course: ArtSchoolCourse) => void;
  onEdit?: (course: ArtSchoolCourse) => void;
  onTogglePublish?: (course: ArtSchoolCourse) => void;
  onDelete?: (course: ArtSchoolCourse) => void;
}

export const SchoolCourseDetailsView: React.FC<SchoolCourseDetailsViewProps> = ({
  course,
  school,
  variant,
  accentColor = '#0B556A',
  themeBtnWhiteText = true,
  onBack,
  onInquire,
  onEdit,
  onTogglePublish,
  onDelete,
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  const schoolName =
    school.schoolDetails?.institutionName || school.artistName || school.name;
  const schoolLocation = [
    school.locality || school.cityVillage || school.district,
    school.state || school.region,
  ]
    .filter(Boolean)
    .join(', ');
  const ageRangeLabel = formatCourseAgeRange(course.minAge, course.maxAge);

  const formattedUpdatedDate = (() => {
    try {
      return new Date(course.updatedAt || course.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  })();

  const isPublic = variant === 'public';

  // Split content into structured blocks (headings ending with ':', bullet lists, or paragraphs)
  const contentBlocks = course.content
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div
      className={
        isPublic
          ? 'w-full bg-white border-b border-[#E5DAC0] px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-12 animate-in fade-in duration-200'
          : 'space-y-6 animate-in fade-in duration-200'
      }
    >
      <div className={isPublic ? 'max-w-6xl mx-auto space-y-8' : 'ao-main-card overflow-hidden'}>
        {!isPublic && <div className="ao-card-ribbon" />}

        <div className={isPublic ? 'space-y-8' : 'p-5 sm:p-8 space-y-7'}>
          {/* Top Breadcrumb / Back Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200/80">
            <button
              type="button"
              onClick={onBack}
              className={`inline-flex items-center gap-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                isPublic
                  ? 'text-[#192868] hover:text-[#9E7422] ao-theme-link'
                  : 'text-[#0B1E38] hover:text-[#0B556A]'
              }`}
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span>{isPublic ? `Back to ${schoolName}` : 'Back to Our Courses'}</span>
            </button>

            {!isPublic && (
              <div className="flex flex-wrap items-center gap-2">
                {onTogglePublish && (
                  <button
                    type="button"
                    onClick={() => onTogglePublish(course)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white hover:bg-[#FAF8F4] px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {course.isPublished ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5 text-amber-700" />
                        <span>Unpublish</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                        <span>Publish Course</span>
                      </>
                    )}
                  </button>
                )}
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(course)}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white onboarding-white-text transition-opacity hover:opacity-95 cursor-pointer whitespace-nowrap"
                    style={{ backgroundColor: accentColor }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit Course</span>
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(course)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white hover:bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Course Header & Metadata */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-slate-500">
              <span className={isPublic ? 'text-[#9E7422]' : 'text-[#A14B0C]'}>
                {schoolName}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-slate-700">
                Eligible Age: {ageRangeLabel}
              </span>
              {!isPublic && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      course.isPublished ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {course.isPublished ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                    <span>{course.isPublished ? 'Published' : 'Draft (Hidden from Public)'}</span>
                  </span>
                </>
              )}
              {formattedUpdatedDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Updated {formattedUpdatedDate}</span>
                </>
              )}
            </div>

            <h1
              style={{
                fontFamily: isPublic ? SERIF_FONT : undefined,
                textWrap: 'balance',
              }}
              className={`text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight ${
                isPublic
                  ? 'text-[#192868] ao-theme-heading'
                  : 'font-display text-[#0B1E38]'
              }`}
            >
              {course.title}
            </h1>
          </div>

          {/* Course Cover Visual */}
          <div className="relative aspect-[16/9] max-h-[460px] w-full overflow-hidden rounded-2xl border border-[#E5DAC0] bg-[#172566]">
            {course.imageUrl && !imageFailed ? (
              <img
                src={course.imageUrl}
                alt={course.title}
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1D2D78] to-[#121D52] text-[#F5CE67] p-8 text-center">
                <BookOpen className="h-10 w-10 opacity-85" />
                <span className="mt-3 text-sm font-semibold text-white/90 max-w-md">
                  {course.title}
                </span>
              </div>
            )}
          </div>

          {/* Asymmetric 2-Column Reading Layout: Complete Course Content + Enrollment Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start pt-2">
            {/* Left / Primary: Complete Course Content & Syllabus */}
            <div className="lg:col-span-8 space-y-6 max-w-3xl">
              <div className="pb-3 border-b border-stone-200/80">
                <h2
                  style={{ fontFamily: isPublic ? SERIF_FONT : undefined }}
                  className={`text-xl sm:text-2xl font-bold ${
                    isPublic
                      ? 'text-[#192868] ao-theme-heading'
                      : 'font-display text-[#0B1E38]'
                  }`}
                >
                  Course Overview &amp; Curriculum
                </h2>
              </div>

              <div className="space-y-5 text-[15px] sm:text-base text-slate-700 leading-[1.75]">
                {contentBlocks.map((block, blockIdx) => {
                  const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
                  const hasListLines = lines.some((l) => /^([-*•]|\d+\.)\s+/.test(l));

                  if (hasListLines) {
                    const headingLine = !/^([-*•]|\d+\.)\s+/.test(lines[0]) ? lines[0] : null;
                    const listLines = headingLine ? lines.slice(1) : lines;
                    return (
                      <div key={blockIdx} className="space-y-2.5">
                        {headingLine && (
                          <h3
                            className={`text-sm sm:text-base font-bold ${
                              isPublic ? 'text-[#192868] ao-theme-heading' : 'text-[#0B1E38]'
                            }`}
                          >
                            {headingLine}
                          </h3>
                        )}
                        <ul className="space-y-2 pl-5 list-disc marker:text-[#9E7422]">
                          {listLines.map((line, lineIdx) => (
                            <li key={lineIdx} className="text-slate-700 leading-relaxed">
                              {line.replace(/^([-*•]|\d+\.)\s+/, '')}
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  }

                  if (lines.length === 1 && lines[0].endsWith(':') && lines[0].length < 80) {
                    return (
                      <h3
                        key={blockIdx}
                        className={`text-sm sm:text-base font-bold pt-1 ${
                          isPublic ? 'text-[#192868] ao-theme-heading' : 'text-[#0B1E38]'
                        }`}
                      >
                        {lines[0]}
                      </h3>
                    );
                  }

                  return (
                    <p key={blockIdx} className="whitespace-pre-line">
                      {block}
                    </p>
                  );
                })}
              </div>
            </div>

            {/* Right / Sidebar: Course Eligibility & Institution Fact Sheet */}
            <aside className="lg:col-span-4 rounded-2xl border border-[#E5DAC0] bg-[#FAF8F4] p-6 space-y-5">
              <div className="space-y-1 pb-3 border-b border-[#E7DEC8]">
                <div className="text-xs font-semibold text-[#9E7422]">
                  Program Details
                </div>
                <h3
                  style={{ fontFamily: isPublic ? SERIF_FONT : undefined }}
                  className={`text-lg font-bold ${
                    isPublic
                      ? 'text-[#192868] ao-theme-heading'
                      : 'font-display text-[#0B1E38]'
                  }`}
                >
                  Eligibility &amp; School Info
                </h3>
              </div>

              <dl className="divide-y divide-[#EAE0C8] text-sm">
                <div className="py-3 first:pt-0 flex items-start justify-between gap-3">
                  <dt className="text-slate-500 inline-flex items-center gap-1.5 shrink-0">
                    <Users className="h-4 w-4 text-[#9E7422]" />
                    <span>Eligible Age</span>
                  </dt>
                  <dd className="font-bold text-[#0B1E38] tabular-nums text-right">
                    {ageRangeLabel}
                  </dd>
                </div>

                <div className="py-3 flex items-start justify-between gap-3">
                  <dt className="text-slate-500 shrink-0">Minimum Age</dt>
                  <dd className="font-semibold text-slate-800 tabular-nums text-right">
                    {course.minAge} years
                  </dd>
                </div>

                <div className="py-3 flex items-start justify-between gap-3">
                  <dt className="text-slate-500 shrink-0">Maximum Age</dt>
                  <dd className="font-semibold text-slate-800 tabular-nums text-right">
                    {course.maxAge} years
                  </dd>
                </div>

                <div className="py-3 flex items-start justify-between gap-3">
                  <dt className="text-slate-500 inline-flex items-center gap-1.5 shrink-0">
                    <GraduationCap className="h-4 w-4 text-[#9E7422]" />
                    <span>Institution</span>
                  </dt>
                  <dd className="font-semibold text-slate-800 text-right">
                    {schoolName}
                  </dd>
                </div>

                {schoolLocation && (
                  <div className="py-3 flex items-start justify-between gap-3">
                    <dt className="text-slate-500 inline-flex items-center gap-1.5 shrink-0">
                      <MapPin className="h-4 w-4 text-[#9E7422]" />
                      <span>Location</span>
                    </dt>
                    <dd className="font-medium text-slate-700 text-right">
                      {schoolLocation}
                    </dd>
                  </div>
                )}

                {formattedUpdatedDate && (
                  <div className="py-3 last:pb-0 flex items-start justify-between gap-3">
                    <dt className="text-slate-500 inline-flex items-center gap-1.5 shrink-0">
                      <Calendar className="h-4 w-4 text-[#9E7422]" />
                      <span>Last Updated</span>
                    </dt>
                    <dd className="font-medium text-slate-700 tabular-nums text-right">
                      {formattedUpdatedDate}
                    </dd>
                  </div>
                )}
              </dl>

              {isPublic && onInquire && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onInquire(course)}
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#192868] hover:bg-[#121D52] text-white ao-theme-btn ${
                      themeBtnWhiteText ? 'onboarding-white-text' : ''
                    } px-4 py-3 text-xs sm:text-sm font-semibold transition-colors cursor-pointer`}
                  >
                    <Mail className="h-4 w-4 shrink-0" />
                    <span>Inquire About This Course</span>
                  </button>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
};
