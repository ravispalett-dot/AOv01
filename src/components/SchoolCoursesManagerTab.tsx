import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Image as ImageIcon,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ArtSchoolCourse, CreatorProfile } from '../types';
import { useApp } from '../context/AppContext';
import { compressImageFile } from '../utils/imageUtils';
import {
  CourseFormValues,
  CourseValidationErrors,
  formatCourseAgeRange,
  getCourseShortDescription,
  getSchoolCourses,
  MAX_ALLOWED_COURSE_AGE,
  MIN_ALLOWED_COURSE_AGE,
  validateCourseForm,
} from '../utils/schoolCourses';
import { SchoolCourseDetailsView } from './SchoolCourseDetailsView';

interface SchoolCoursesManagerTabProps {
  creator: CreatorProfile;
  accentColor?: string;
  onOpenPublicProfile?: () => void;
}

const EMPTY_FORM: CourseFormValues = {
  title: '',
  content: '',
  imageUrl: '',
  minAge: '8',
  maxAge: '18',
  isPublished: true,
};

export const SchoolCoursesManagerTab: React.FC<SchoolCoursesManagerTabProps> = ({
  creator,
  accentColor = '#0B556A',
  onOpenPublicProfile,
}) => {
  const { updateCreatorProfile, showToast } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const schoolName =
    creator.schoolDetails?.institutionName || creator.artistName || creator.name;

  const courses = useMemo(() => getSchoolCourses(creator), [creator]);
  const publishedCount = useMemo(
    () => courses.filter((c) => c.isPublished).length,
    [courses]
  );
  const draftCount = courses.length - publishedCount;

  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<CourseFormValues>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<CourseValidationErrors>({});
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<ArtSchoolCourse | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredCourses = useMemo(() => {
    if (statusFilter === 'published') return courses.filter((c) => c.isPublished);
    if (statusFilter === 'draft') return courses.filter((c) => !c.isPublished);
    return courses;
  }, [courses, statusFilter]);

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) || null,
    [courses, selectedCourseId]
  );

  const persistCourses = (nextCourses: ArtSchoolCourse[]) => {
    updateCreatorProfile(creator.id, {
      courses: nextCourses,
      ...(creator.schoolDetails
        ? {
            schoolDetails: {
              ...creator.schoolDetails,
              courses: nextCourses,
              coursesOffered: nextCourses
                .filter((c) => c.isPublished)
                .map((c) => c.title),
            },
          }
        : {}),
    });
  };

  const openAddCourseForm = () => {
    setEditingCourseId(null);
    setFormValues(EMPTY_FORM);
    setFormErrors({});
    setIsFormOpen(true);
  };

  const openEditCourseForm = (course: ArtSchoolCourse) => {
    setEditingCourseId(course.id);
    setFormValues({
      title: course.title,
      content: course.content,
      imageUrl: course.imageUrl,
      minAge: String(course.minAge),
      maxAge: String(course.maxAge),
      isPublished: Boolean(course.isPublished),
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingCourseId(null);
    setFormErrors({});
  };

  const handleUploadCourseImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormErrors((prev) => ({
        ...prev,
        imageUrl: 'Please select a valid image file (JPG, PNG, or WebP).',
      }));
      e.target.value = '';
      return;
    }
    setIsUploadingImage(true);
    try {
      const compressed = await compressImageFile(file, 1400, 900, 0.85);
      if (compressed) {
        setFormValues((prev) => ({ ...prev, imageUrl: compressed }));
        setFormErrors((prev) => ({ ...prev, imageUrl: undefined }));
        showToast('Course cover image uploaded');
      }
    } catch {
      setFormErrors((prev) => ({
        ...prev,
        imageUrl: 'Unable to process this image. Please try another photo.',
      }));
    } finally {
      setIsUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmitCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateCourseForm(formValues);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      showToast('Please fix the highlighted course fields before saving');
      return;
    }

    const nowIso = new Date().toISOString();
    const minAge = Number(formValues.minAge);
    const maxAge = Number(formValues.maxAge);

    if (editingCourseId) {
      const updatedCourses = courses.map((course) =>
        course.id === editingCourseId
          ? {
              ...course,
              title: formValues.title.trim(),
              content: formValues.content.trim(),
              imageUrl: formValues.imageUrl.trim(),
              minAge,
              maxAge,
              isPublished: formValues.isPublished,
              updatedAt: nowIso,
            }
          : course
      );
      persistCourses(updatedCourses);
      showToast(`Updated "${formValues.title.trim()}"`);
    } else {
      const newCourse: ArtSchoolCourse = {
        id: `course-${creator.id}-${Date.now()}`,
        title: formValues.title.trim(),
        content: formValues.content.trim(),
        imageUrl: formValues.imageUrl.trim(),
        minAge,
        maxAge,
        isPublished: formValues.isPublished,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      persistCourses([newCourse, ...courses]);
      showToast(
        newCourse.isPublished
          ? `"${newCourse.title}" published to your Art School profile`
          : `"${newCourse.title}" saved as draft`
      );
    }

    closeForm();
  };

  const handleTogglePublish = (course: ArtSchoolCourse) => {
    const nextPublished = !course.isPublished;
    const updatedCourses = courses.map((item) =>
      item.id === course.id
        ? { ...item, isPublished: nextPublished, updatedAt: new Date().toISOString() }
        : item
    );
    persistCourses(updatedCourses);
    showToast(
      nextPublished
        ? `"${course.title}" is now published on your public Art School profile`
        : `"${course.title}" unpublished and hidden from public visitors`
    );
  };

  const handleConfirmDelete = () => {
    if (!courseToDelete) return;
    const deletedTitle = courseToDelete.title;
    const nextCourses = courses.filter((item) => item.id !== courseToDelete.id);
    persistCourses(nextCourses);
    if (selectedCourseId === courseToDelete.id) {
      setSelectedCourseId(null);
    }
    setCourseToDelete(null);
    showToast(`Deleted course "${deletedTitle}"`);
  };

  // Render Dedicated Course Details view when inspecting a course
  if (selectedCourse) {
    return (
      <>
        <SchoolCourseDetailsView
          course={selectedCourse}
          school={creator}
          variant="dashboard"
          accentColor={accentColor}
          onBack={() => setSelectedCourseId(null)}
          onEdit={(course) => openEditCourseForm(course)}
          onTogglePublish={handleTogglePublish}
          onDelete={(course) => setCourseToDelete(course)}
        />

        {isFormOpen && renderCourseFormModal()}
        {courseToDelete && renderDeleteConfirmationModal()}
      </>
    );
  }

  function renderCourseFormModal() {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="school-course-form-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeForm();
        }}
      >
        <div className="relative w-full max-w-2xl rounded-2xl border border-stone-200 bg-white shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
          <div className="ao-card-ribbon" />
          <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-stone-200/80 shrink-0">
            <div>
              <h3
                id="school-course-form-title"
                className="font-display text-lg sm:text-xl font-bold text-[#0B1E38]"
              >
                {editingCourseId ? 'Edit Course' : 'Add New Course'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {schoolName} · Published courses appear immediately on your public Art School profile.
              </p>
            </div>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close course form"
              className="h-9 w-9 rounded-xl border border-stone-200 bg-[#FAF8F4] hover:bg-stone-100 text-slate-600 flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form
            onSubmit={handleSubmitCourse}
            noValidate
            className="p-5 sm:p-7 space-y-5 overflow-y-auto flex-1"
          >
            {/* Course Title */}
            <div className="space-y-1.5">
              <label
                htmlFor="course-title-input"
                className="block text-xs font-bold text-[#0B1E38]"
              >
                Course Title <span className="text-red-600">*</span>
              </label>
              <input
                id="course-title-input"
                type="text"
                value={formValues.title}
                onChange={(e) => {
                  setFormValues((prev) => ({ ...prev, title: e.target.value }));
                  if (formErrors.title) {
                    setFormErrors((prev) => ({ ...prev, title: undefined }));
                  }
                }}
                maxLength={120}
                placeholder="e.g., Foundations of Classical Watercolour & Botanical Sketching"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#0B1E38] placeholder:text-slate-400 focus:outline-none transition-colors ${
                  formErrors.title
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                    : 'border-stone-200 bg-[#FAF8F4] focus:border-[#0B556A] focus:bg-white'
                }`}
              />
              {formErrors.title && (
                <p className="text-xs font-medium text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{formErrors.title}</span>
                </p>
              )}
            </div>

            {/* Course Image Upload */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold text-[#0B1E38]">
                  Course Image <span className="text-red-600">*</span>
                </label>
                <span className="text-[11px] text-slate-500">
                  Recommended landscape 16:10 (JPG, PNG, WebP)
                </span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadCourseImage}
                className="hidden"
              />

              {formValues.imageUrl ? (
                <div className="relative rounded-xl overflow-hidden border border-stone-200 bg-stone-50">
                  <img
                    src={resolveSafeImageUrl(formValues.imageUrl)}
                    alt="Course cover preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-48 sm:h-56 object-cover"
                  />
                  <div className="absolute bottom-3 right-3 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isUploadingImage}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 hover:bg-white border border-stone-200 px-3 py-1.5 text-xs font-semibold text-[#0B1E38] shadow-xs cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5 text-[#0B556A]" />
                      <span>{isUploadingImage ? 'Uploading...' : 'Replace Image'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormValues((prev) => ({ ...prev, imageUrl: '' }))}
                      aria-label="Remove course image"
                      className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-slate-900/80 hover:bg-slate-900 text-white cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isUploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-full rounded-xl border-2 border-dashed px-5 py-8 text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-2 ${
                    formErrors.imageUrl
                      ? 'border-red-300 bg-red-50/40 hover:bg-red-50/70'
                      : 'border-stone-300 bg-[#FAF8F4] hover:border-[#0B556A] hover:bg-white'
                  }`}
                >
                  <span className="h-10 w-10 rounded-xl bg-white border border-stone-200 flex items-center justify-center text-[#0B556A]">
                    <ImageIcon className="h-5 w-5" />
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-[#0B1E38]">
                    {isUploadingImage ? 'Processing image...' : 'Upload Course Cover Image'}
                  </span>
                  <span className="text-xs text-slate-500">
                    Click to select a photo representing this course
                  </span>
                </button>
              )}

              {formErrors.imageUrl && (
                <p className="text-xs font-medium text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{formErrors.imageUrl}</span>
                </p>
              )}
            </div>

            {/* Minimum & Maximum Age Eligibility */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="course-min-age"
                  className="block text-xs font-bold text-[#0B1E38]"
                >
                  Minimum Age (Years) <span className="text-red-600">*</span>
                </label>
                <input
                  id="course-min-age"
                  type="number"
                  min={MIN_ALLOWED_COURSE_AGE}
                  max={MAX_ALLOWED_COURSE_AGE}
                  step={1}
                  value={formValues.minAge}
                  onChange={(e) => {
                    setFormValues((prev) => ({ ...prev, minAge: e.target.value }));
                    if (formErrors.minAge || formErrors.maxAge) {
                      setFormErrors((prev) => ({ ...prev, minAge: undefined, maxAge: undefined }));
                    }
                  }}
                  placeholder="e.g., 8"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0B1E38] focus:outline-none transition-colors ${
                    formErrors.minAge
                      ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                      : 'border-stone-200 bg-[#FAF8F4] focus:border-[#0B556A] focus:bg-white'
                  }`}
                />
                {formErrors.minAge && (
                  <p className="text-xs font-medium text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{formErrors.minAge}</span>
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="course-max-age"
                  className="block text-xs font-bold text-[#0B1E38]"
                >
                  Maximum Age (Years) <span className="text-red-600">*</span>
                </label>
                <input
                  id="course-max-age"
                  type="number"
                  min={MIN_ALLOWED_COURSE_AGE}
                  max={MAX_ALLOWED_COURSE_AGE}
                  step={1}
                  value={formValues.maxAge}
                  onChange={(e) => {
                    setFormValues((prev) => ({ ...prev, maxAge: e.target.value }));
                    if (formErrors.maxAge) {
                      setFormErrors((prev) => ({ ...prev, maxAge: undefined }));
                    }
                  }}
                  placeholder="e.g., 15"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0B1E38] focus:outline-none transition-colors ${
                    formErrors.maxAge
                      ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                      : 'border-stone-200 bg-[#FAF8F4] focus:border-[#0B556A] focus:bg-white'
                  }`}
                />
                {formErrors.maxAge && (
                  <p className="text-xs font-medium text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{formErrors.maxAge}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Detailed Course Content */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="course-content-input"
                  className="block text-xs font-bold text-[#0B1E38]"
                >
                  Course Content <span className="text-red-600">*</span>
                </label>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {formValues.content.trim().length} characters
                </span>
              </div>
              <textarea
                id="course-content-input"
                rows={7}
                value={formValues.content}
                onChange={(e) => {
                  setFormValues((prev) => ({ ...prev, content: e.target.value }));
                  if (formErrors.content) {
                    setFormErrors((prev) => ({ ...prev, content: undefined }));
                  }
                }}
                placeholder={
                  'Describe the course overview, learning objectives, syllabus modules, and topics covered...\n\nLearning Objectives:\n- ...\n\nTopics Covered:\n- ...'
                }
                className={`w-full rounded-xl border px-3.5 py-3 text-sm text-[#0B1E38] placeholder:text-slate-400 leading-relaxed focus:outline-none transition-colors resize-y ${
                  formErrors.content
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                    : 'border-stone-200 bg-[#FAF8F4] focus:border-[#0B556A] focus:bg-white'
                }`}
              />
              {formErrors.content && (
                <p className="text-xs font-medium text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{formErrors.content}</span>
                </p>
              )}
            </div>

            {/* Publish Visibility Toggle */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-stone-200 bg-[#FAF8F4] px-4 py-3">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-[#0B1E38]">
                  Publish on Public Art School Profile
                </div>
                <p className="text-xs text-slate-500">
                  When enabled, visitors and students can browse this course without logging in.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={formValues.isPublished}
                onClick={() =>
                  setFormValues((prev) => ({ ...prev, isPublished: !prev.isPublished }))
                }
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  formValues.isPublished ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                    formValues.isPublished ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Form Footer Buttons */}
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-stone-200/80">
              <button
                type="button"
                onClick={closeForm}
                className="px-4 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-[#FAF8F4] text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUploadingImage}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white onboarding-white-text transition-opacity hover:opacity-95 cursor-pointer whitespace-nowrap disabled:opacity-60"
                style={{ backgroundColor: accentColor }}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {editingCourseId
                    ? 'Save Course Changes'
                    : formValues.isPublished
                    ? 'Create & Publish Course'
                    : 'Save as Draft'}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  function renderDeleteConfirmationModal() {
    if (!courseToDelete) return null;
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-course-dialog-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) setCourseToDelete(null);
        }}
      >
        <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl space-y-4">
          <div className="space-y-1.5">
            <h3
              id="delete-course-dialog-title"
              className="font-display text-lg font-bold text-[#0B1E38]"
            >
              Delete Course?
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Are you sure you want to permanently remove{' '}
              <strong className="text-[#0B1E38]">{courseToDelete.title}</strong>? It will also be removed from your public Art School profile.
            </p>
          </div>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setCourseToDelete(null)}
              className="px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-[#FAF8F4] text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white onboarding-white-text text-xs font-semibold cursor-pointer"
            >
              Delete Course
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* ================================================================= */}
      {/* 1. OUR COURSES HEADER & ACTIONS                                   */}
      {/* ================================================================= */}
      <div className="ao-main-card overflow-hidden">
        <div className="ao-card-ribbon" />
        <div className="p-5 sm:p-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-stone-200/80">
            <div className="flex items-start gap-4 min-w-0">
              <div
                className="h-12 w-12 rounded-2xl flex items-center justify-center text-white onboarding-white-text shrink-0 shadow-xs"
                style={{ backgroundColor: accentColor }}
              >
                <BookOpen className="h-6 w-6" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="text-xs font-semibold text-[#A14B0C] tracking-wide">
                  Art School Curriculum Studio
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1E38] leading-snug">
                  Our Courses
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="tabular-nums font-semibold text-[#0B1E38]">
                    {courses.length} {courses.length === 1 ? 'Course' : 'Courses'}
                  </span>
                  <span className="text-stone-300" aria-hidden="true">·</span>
                  <span className="tabular-nums font-semibold text-emerald-700">
                    {publishedCount} Published
                  </span>
                  <span className="text-stone-300" aria-hidden="true">·</span>
                  <span className="tabular-nums text-slate-500">
                    {draftCount} {draftCount === 1 ? 'Draft' : 'Drafts'}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {onOpenPublicProfile && (
                <button
                  type="button"
                  onClick={onOpenPublicProfile}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-[#FAF8F4] text-xs font-semibold text-[#0B1E38] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Globe className="h-3.5 w-3.5 text-[#0B556A]" />
                  <span>View Public Profile</span>
                </button>
              )}
              <button
                type="button"
                onClick={openAddCourseForm}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white onboarding-white-text transition-opacity hover:opacity-95 active:scale-[0.99] cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: accentColor }}
              >
                <Plus className="h-4 w-4" />
                <span>Add New Course</span>
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          {courses.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-600">
                Only <strong className="text-[#0B1E38]">Published</strong> courses are shown to students and visitors on your public Art School profile.
              </p>

              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#FAF8F4] border border-stone-200/80 self-start sm:self-auto shrink-0">
                {(
                  [
                    { id: 'all', label: `All (${courses.length})` },
                    { id: 'published', label: `Published (${publishedCount})` },
                    { id: 'draft', label: `Drafts (${draftCount})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      statusFilter === tab.id
                        ? 'bg-white text-[#0B1E38] shadow-xs border border-stone-200/80'
                        : 'text-slate-600 hover:text-[#0B1E38]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================================================================= */}
      {/* 2. COURSE LISTING GRID / EMPTY STATE                              */}
      {/* ================================================================= */}
      {courses.length === 0 ? (
        <div className="ao-main-card p-8 sm:p-12 text-center space-y-4">
          <div className="h-14 w-14 mx-auto rounded-2xl border border-stone-200 bg-[#FAF8F4] flex items-center justify-center text-[#0B556A]">
            <BookOpen className="h-7 w-7" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B1E38]">
              No Courses Added Yet
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Create your first course with syllabus details, cover imagery, and age eligibility so students and visitors can explore your programs on your public Art School profile.
            </p>
          </div>
          <div className="pt-1">
            <button
              type="button"
              onClick={openAddCourseForm}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white onboarding-white-text transition-opacity hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              <Plus className="h-4 w-4" />
              <span>Add New Course</span>
            </button>
          </div>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="ao-main-card p-8 text-center space-y-3">
          <p className="text-sm text-slate-600">
            No {statusFilter === 'published' ? 'published' : 'draft'} courses match this filter.
          </p>
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className="text-xs font-semibold text-[#0B556A] hover:underline cursor-pointer"
          >
            Show all courses
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCourses.map((course) => {
            const mediaFailed = Boolean(failedImages[course.id]);
            const ageRange = formatCourseAgeRange(course.minAge, course.maxAge);
            const shortDesc = getCourseShortDescription(course.content, 145);

            return (
              <article
                key={course.id}
                className="group bg-white rounded-2xl border border-stone-200/90 hover:border-[#C78C20] overflow-hidden shadow-[0_10px_28px_-22px_rgba(11,30,56,0.22)] hover:shadow-[0_16px_34px_-20px_rgba(11,30,56,0.28)] flex flex-col justify-between transition-all duration-200"
              >
                <div>
                  {/* Cover Image */}
                  <button
                    type="button"
                    onClick={() => setSelectedCourseId(course.id)}
                    className="relative block aspect-[16/10] w-full overflow-hidden bg-[#172566] text-left cursor-pointer"
                    aria-label={`View course details for ${course.title}`}
                  >
                    {course.imageUrl && !mediaFailed ? (
                      <img
                        src={resolveSafeImageUrl(course.imageUrl)}
                        alt={course.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [course.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1D2D78] to-[#121D52] text-[#F5CE67] p-6 text-center">
                        <BookOpen className="h-7 w-7 opacity-80" />
                        <span className="mt-2 text-xs text-white/85 font-medium line-clamp-2">
                          {course.title}
                        </span>
                      </div>
                    )}
                  </button>

                  {/* Card Body */}
                  <div className="p-5 space-y-2.5">
                    {/* Unboxed Metadata Line */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      <span className="font-semibold text-[#9E7422] tabular-nums">
                        Ages {ageRange}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          course.isPublished ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {course.isPublished ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" />
                        )}
                        <span>{course.isPublished ? 'Published' : 'Draft'}</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedCourseId(course.id)}
                      className="block w-full text-left cursor-pointer"
                    >
                      <h3 className="font-display text-base sm:text-lg font-bold text-[#0B1E38] group-hover:text-[#0B556A] transition-colors leading-snug line-clamp-2">
                        {course.title}
                      </h3>
                    </button>

                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-3">
                      {shortDesc}
                    </p>
                  </div>
                </div>

                {/* Card Footer: View Details + Management Actions */}
                <div className="px-5 py-3.5 border-t border-stone-100 bg-[#FCFBF8] space-y-3">
                  <button
                    type="button"
                    onClick={() => setSelectedCourseId(course.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B556A] hover:text-[#0B1E38] transition-colors cursor-pointer"
                  >
                    <span>View Course Details</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>

                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-stone-200/70">
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(course)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white hover:bg-[#FAF8F4] px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {course.isPublished ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5 text-amber-700" />
                          <span>Unpublish</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5 text-emerald-700" />
                          <span>Publish</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditCourseForm(course)}
                        aria-label={`Edit ${course.title}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white hover:bg-[#FAF8F4] px-2.5 py-1.5 text-[11px] font-semibold text-[#0B1E38] transition-colors cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5 text-[#0B556A]" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCourseToDelete(course)}
                        aria-label={`Delete ${course.title}`}
                        className="inline-flex items-center justify-center h-7 w-7 rounded-lg border border-red-200/80 bg-white hover:bg-red-50 text-red-600 transition-colors cursor-pointer"
                        title="Delete course"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {isFormOpen && renderCourseFormModal()}
      {courseToDelete && renderDeleteConfirmationModal()}
    </div>
  );
};
