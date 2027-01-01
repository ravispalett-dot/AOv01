import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useMemo, useRef, useState } from 'react';
import {
  Users,
  Search,
  UserPlus,
  UserCheck,
  UserMinus,
  Send,
  Image as ImageIcon,
  Copy,
  Check,
  ExternalLink,
  GraduationCap,
  MapPin,
  X,
  Calendar,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import { CreatorProfile, Circle, Post } from '../types';
import { useApp } from '../context/AppContext';
import { getArtistOceanId } from '../utils/artistOceanId';
import { isArtSchoolProfile } from '../utils/schoolHeroGallery';
import { compressImageFile } from '../utils/imageUtils';

interface SchoolCircleManagerTabProps {
  creator: CreatorProfile;
  accentColor?: string;
  onOpenPublicProfile?: () => void;
}

export const SchoolCircleManagerTab: React.FC<SchoolCircleManagerTabProps> = ({
  creator,
  accentColor = '#0B556A',
  onOpenPublicProfile,
}) => {
  const {
    creators,
    posts,
    getSchoolCircleForSchool,
    addStudentToSchoolCircle,
    removeStudentFromSchoolCircle,
    addPost,
    navigateToProfile,
    navigateToCircle,
    setActiveModal,
    showToast,
  } = useApp();

  const schoolName =
    creator.schoolDetails?.institutionName || creator.artistName || creator.name;
  const schoolCity = [
    creator.cityVillage || creator.locality,
    creator.state || creator.region,
  ]
    .filter(Boolean)
    .join(', ');

  const schoolCircle: Circle | undefined = getSchoolCircleForSchool(creator.id);
  const enrolledIds = useMemo(
    () => (Array.isArray(schoolCircle?.studentProfileIds) ? schoolCircle.studentProfileIds : []),
    [schoolCircle]
  );

  // All registered Art Students across ArtistOcean
  const allArtStudents = useMemo(
    () =>
      creators.filter(
        (c) =>
          !c.isSuspended &&
          !isArtSchoolProfile(c) &&
          c.userType === 'Art Student' &&
          c.id !== creator.id
      ),
    [creators, creator.id]
  );

  const enrolledStudents = useMemo(
    () =>
      enrolledIds
        .map((sid) => creators.find((c) => c.id === sid))
        .filter((c): c is CreatorProfile => Boolean(c)),
    [enrolledIds, creators]
  );

  const [studentQuery, setStudentQuery] = useState('');
  const [copiedInvite, setCopiedInvite] = useState(false);

  // Publish-to-School-Circle composer state
  const [updateText, setUpdateText] = useState('');
  const [updateMediaUrl, setUpdateMediaUrl] = useState('');
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const mediaInputRef = useRef<HTMLInputElement>(null);

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    if (!q) return allArtStudents;
    return allArtStudents.filter((s) => {
      const name = (s.artistName || s.name || '').toLowerCase();
      const aoId = getArtistOceanId(s).toLowerCase();
      const loc = `${s.cityVillage || ''} ${s.locality || ''} ${s.state || ''}`.toLowerCase();
      const disc = `${s.primaryCategory || ''} ${(s.categories || []).join(' ')} ${s.artStyle || ''}`.toLowerCase();
      return name.includes(q) || aoId.includes(q) || loc.includes(q) || disc.includes(q);
    });
  }, [allArtStudents, studentQuery]);

  // Posts published from School Circle (displayed on students' School Wall and public Campus Notice Board)
  const schoolPosts: Post[] = useMemo(() => {
    const expectedSchoolCircleId = `school-circle-${creator.id}`;
    const activeCircleId = schoolCircle?.id;
    return posts.filter((p) => {
      if (p.creatorId !== creator.id) return false;
      if (
        p.circleId &&
        (p.circleId === expectedSchoolCircleId ||
          (activeCircleId && p.circleId === activeCircleId))
      ) {
        return true;
      }
      return p.id.startsWith('demo-post-school-');
    });
  }, [posts, creator.id, schoolCircle?.id]);

  const handleUploadUpdateImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, or WebP)');
      return;
    }
    setIsUploadingMedia(true);
    try {
      const compressed = await compressImageFile(file, 1400, 900, 0.84);
      if (compressed) {
        setUpdateMediaUrl(compressed);
        showToast('Photo attached to your School Circle update');
      }
    } catch {
      showToast('Could not process that image. Please try another photo.');
    } finally {
      setIsUploadingMedia(false);
      e.target.value = '';
    }
  };

  const handlePublishToSchoolCircle = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = updateText.trim();
    if (!trimmed) {
      showToast('Write an update or notice to publish to your School Circle');
      return;
    }
    addPost(
      trimmed,
      updateMediaUrl.trim() || undefined,
      undefined,
      schoolCircle?.id || `school-circle-${creator.id}`,
      schoolCircle?.name || `${schoolName} — School Circle`,
      creator.schoolDetails?.primaryDiscipline || creator.primaryCategory || 'Visual Art',
      'institution'
    );
    setUpdateText('');
    setUpdateMediaUrl('');
    showToast(
      `Published to ${schoolName}'s School Circle — now visible on students' School Wall and Campus Notice Board`
    );
  };

  const handleOpenStudentSignupForSchool = () => {
    window.dispatchEvent(
      new CustomEvent('artistocean:open-institutional-onboarding', {
        detail: {
          profileType: 'Individual',
          userType: 'Art Student',
          schoolProfileId: creator.id,
          schoolName,
        },
      })
    );
    setActiveModal('onboarding');
  };

  const handleCopyInviteLink = () => {
    const inviteUrl = `${window.location.origin}${window.location.pathname}?schoolInvite=${encodeURIComponent(
      creator.id
    )}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(inviteUrl).catch(() => {});
    }
    setCopiedInvite(true);
    showToast(`Student signup invite link copied for ${schoolName}`);
    setTimeout(() => setCopiedInvite(false), 2600);
  };

  const formatPostDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* ================================================================= */}
      {/* 1. SCHOOL CIRCLE HEADER CARD                                      */}
      {/* ================================================================= */}
      <div className="ao-main-card overflow-hidden">
        <div className="ao-card-ribbon" />
        <div className="p-5 sm:p-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-stone-200/80">
            <div className="flex items-start gap-4 min-w-0">
              <div className="h-14 w-14 rounded-2xl overflow-hidden border border-stone-200 bg-[#FAF8F4] shrink-0">
                {creator.avatar && !failedImages['school-avatar'] ? (
                  <img
                    src={resolveSafeImageUrl(creator.avatar)}
                    alt={schoolName}
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, 'school-avatar': true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="h-full w-full flex items-center justify-center text-white onboarding-white-text"
                    style={{ backgroundColor: accentColor }}
                  >
                    <GraduationCap className="h-6 w-6" />
                  </div>
                )}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="text-xs font-semibold text-[#A14B0C] tracking-wide">
                  Official School Circle · Auto-Created With School Profile
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1E38] leading-snug truncate">
                  {schoolCircle?.name || `${schoolName} — School Circle`}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="tabular-nums font-semibold text-[#0B1E38]">
                    {enrolledStudents.length}{' '}
                    {enrolledStudents.length === 1 ? 'Linked Student' : 'Linked Students'}
                  </span>
                  <span className="text-stone-300">·</span>
                  <span className="tabular-nums font-semibold text-[#0B1E38]">
                    {schoolPosts.length}{' '}
                    {schoolPosts.length === 1 ? 'Published Update' : 'Published Updates'}
                  </span>
                  {schoolCity && (
                    <>
                      <span className="text-stone-300">·</span>
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-[#0B556A]" />
                        {schoolCity}
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {schoolCircle && (
                <button
                  type="button"
                  onClick={() => navigateToCircle(schoolCircle.id, schoolCircle)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-200 bg-[#FAF8F4] hover:bg-stone-100 text-xs font-semibold text-[#0B1E38] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Users className="h-3.5 w-3.5 text-[#0B556A]" />
                  <span>Open Circle Page</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                </button>
              )}
              {onOpenPublicProfile && (
                <button
                  type="button"
                  onClick={onOpenPublicProfile}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white onboarding-white-text transition-opacity hover:opacity-95 cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: accentColor }}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Public School Page</span>
                </button>
              )}
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            Link your Art Students to this School Circle by searching registered ArtistOcean students below or inviting new students to sign up. Every update, workshop notice, exhibition announcement, or achievement you publish here appears directly on your linked students&apos; <strong className="text-[#0B1E38]">School Wall</strong>.
          </p>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 2. PUBLISH INFORMATION TO SCHOOL CIRCLE / STUDENT SCHOOL WALL     */}
      {/* ================================================================= */}
      <div className="ao-main-card overflow-hidden">
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0B1E38]">
                Publish to School Circle &amp; Student School Wall
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Broadcast schedules, workshops, competitions, exhibitions, or class announcements to all {enrolledStudents.length} linked students and your public Campus Notice Board.
              </p>
            </div>
          </div>

          <form onSubmit={handlePublishToSchoolCircle} className="space-y-3.5">
            <textarea
              value={updateText}
              onChange={(e) => setUpdateText(e.target.value)}
              rows={3}
              placeholder={`Share a notice, exhibition invite, workshop schedule, or student achievement from ${schoolName}...`}
              className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-4 py-3 text-sm text-[#0B1E38] placeholder:text-slate-400 focus:border-[#0B556A] focus:bg-white focus:outline-none transition-colors resize-y"
            />

            {updateMediaUrl && (
              <div className="relative rounded-xl overflow-hidden border border-stone-200 bg-stone-50 max-h-56">
                <img
                  src={resolveSafeImageUrl(updateMediaUrl)}
                  alt="Attached school update preview"
                  className="w-full max-h-56 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setUpdateMediaUrl('')}
                  aria-label="Remove attached photo"
                  className="absolute top-2.5 right-2.5 h-8 w-8 rounded-full bg-slate-900/75 hover:bg-slate-900 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <input
                  ref={mediaInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadUpdateImage}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isUploadingMedia}
                  onClick={() => mediaInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-200 bg-white hover:bg-[#FAF8F4] text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-[#0B556A]" />
                  <span>{isUploadingMedia ? 'Uploading...' : 'Attach Photo'}</span>
                </button>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white onboarding-white-text transition-all hover:opacity-95 active:scale-[0.99] cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: accentColor }}
              >
                <Send className="h-4 w-4" />
                <span>Publish to School Wall</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 3. LINK STUDENTS: SEARCH AO STUDENTS + INVITE NEW STUDENT SIGNUP  */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Search & Link Existing Art Students in AO */}
        <div className="lg:col-span-7 ao-main-card overflow-hidden">
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0B1E38]">
                  Link Students from ArtistOcean
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Search registered Art Students by name, AO ID, city, or discipline and add them directly to your School Circle.
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums font-semibold text-[#0B556A] shrink-0">
                {allArtStudents.length} Art Students on AO
              </span>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={studentQuery}
                onChange={(e) => setStudentQuery(e.target.value)}
                placeholder="Search students by name, AO ID, city, or art discipline..."
                className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] pl-10 pr-9 py-2.5 text-sm text-[#0B1E38] placeholder:text-slate-400 focus:border-[#0B556A] focus:bg-white focus:outline-none transition-colors"
              />
              {studentQuery && (
                <button
                  type="button"
                  onClick={() => setStudentQuery('')}
                  aria-label="Clear student search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Matching Students List */}
            {filteredStudents.length > 0 ? (
              <div className="divide-y divide-stone-200/80 border border-stone-200/80 rounded-xl overflow-hidden bg-white max-h-[380px] overflow-y-auto">
                {filteredStudents.map((student) => {
                  const isLinked = enrolledIds.includes(student.id);
                  const studentName = student.artistName || student.name;
                  const studentCity = [
                    student.cityVillage || student.locality,
                    student.state || student.region,
                  ]
                    .filter(Boolean)
                    .join(', ');
                  return (
                    <div
                      key={student.id}
                      className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#FAF8F4]/80 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => navigateToProfile(student.id)}
                        className="flex items-center gap-3 min-w-0 text-left cursor-pointer group"
                      >
                        <div className="h-10 w-10 rounded-full overflow-hidden border border-stone-200 bg-[#FAF8F4] shrink-0">
                          {student.avatar && !failedImages[`search-${student.id}`] ? (
                            <img
                              src={resolveSafeImageUrl(student.avatar)}
                              alt={studentName}
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [`search-${student.id}`]: true,
                                }))
                              }
                              className="h-full w-full object-cover object-top"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center bg-[#0171d3]/10 text-[#0171d3] font-bold text-sm">
                              {studentName.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#0B1E38] group-hover:text-[#0B556A] truncate">
                            {studentName}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {student.primaryCategory}
                            {studentCity ? ` · ${studentCity}` : ''}
                            {' · '}
                            <span className="font-mono text-[11px]">{getArtistOceanId(student)}</span>
                          </div>
                        </div>
                      </button>

                      {isLinked ? (
                        <button
                          type="button"
                          onClick={() => removeStudentFromSchoolCircle(creator.id, student.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-red-50 hover:border-red-200 text-emerald-800 hover:text-red-700 text-xs font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap group/rm"
                          title="Click to remove student from School Circle"
                        >
                          <UserCheck className="h-3.5 w-3.5 group-hover/rm:hidden" />
                          <UserMinus className="h-3.5 w-3.5 hidden group-hover/rm:block" />
                          <span className="group-hover/rm:hidden">In Circle</span>
                          <span className="hidden group-hover/rm:inline">Remove</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addStudentToSchoolCircle(creator.id, student.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white onboarding-white-text text-xs font-semibold transition-opacity hover:opacity-95 cursor-pointer shrink-0 whitespace-nowrap"
                          style={{ backgroundColor: accentColor }}
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          <span>Add Student</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-5 py-8 text-center space-y-2">
                <p className="text-sm font-semibold text-[#0B1E38]">
                  No Art Students matched &ldquo;{studentQuery}&rdquo;
                </p>
                <p className="text-xs text-slate-500">
                  Invite them to sign up as an Art Student so they automatically join {schoolName}&apos;s School Circle.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Invite / Ask Student to Sign Up as Art Student */}
        <div className="lg:col-span-5 ao-main-card overflow-hidden">
          <div className="p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#A14B0C] tracking-wide">
                New Student Onboarding
              </div>
              <h3 className="font-display text-lg font-bold text-[#0B1E38]">
                Ask a Student to Sign Up
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Not on ArtistOcean yet? Have your student register as an <strong className="text-[#0B1E38]">Art Student</strong> using your school invite — they will be added to <strong className="text-[#0B1E38]">{schoolName}&apos;s School Circle</strong> automatically upon signup.
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleOpenStudentSignupForSchool}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white onboarding-white-text transition-all hover:opacity-95 cursor-pointer"
                style={{ backgroundColor: accentColor }}
              >
                <UserPlus className="h-4 w-4" />
                <span>Sign Up Student into School Circle</span>
              </button>

              <button
                type="button"
                onClick={handleCopyInviteLink}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-stone-200 bg-[#FAF8F4] hover:bg-stone-100 text-xs sm:text-sm font-semibold text-[#0B1E38] transition-colors cursor-pointer"
              >
                {copiedInvite ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span>Invite Link Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-[#0B556A]" />
                    <span>Copy Student Signup Invite Link</span>
                  </>
                )}
              </button>
            </div>

            <div className="pt-3 border-t border-stone-200/80 space-y-1.5 text-xs text-slate-500">
              <div className="flex items-start gap-2">
                <Sparkles className="h-3.5 w-3.5 text-[#A14B0C] shrink-0 mt-0.5" />
                <span>
                  Students added to this circle automatically receive your school&apos;s posts in their <strong className="text-slate-700">School Wall</strong>.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 4. ENROLLED STUDENTS ROSTER                                       */}
      {/* ================================================================= */}
      <div className="ao-main-card overflow-hidden">
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0B1E38]">
                Enrolled Students in {schoolName}&apos;s School Circle
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Active Art Students receiving your School Circle broadcasts on their profile School Wall.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums font-bold text-[#0B556A]">
              {enrolledStudents.length} {enrolledStudents.length === 1 ? 'Student' : 'Students'}
            </span>
          </div>

          {enrolledStudents.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {enrolledStudents.map((student) => {
                const studentName = student.artistName || student.name;
                const studentCity = [
                  student.cityVillage || student.locality,
                  student.state || student.region,
                ]
                  .filter(Boolean)
                  .join(', ');
                return (
                  <div
                    key={student.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-stone-200/90 bg-[#FAF8F4]/70 p-3"
                  >
                    <button
                      type="button"
                      onClick={() => navigateToProfile(student.id)}
                      className="flex items-center gap-3 min-w-0 text-left cursor-pointer group"
                    >
                      <div className="h-11 w-11 rounded-full overflow-hidden border border-stone-200 bg-white shrink-0">
                        {student.avatar && !failedImages[`roster-${student.id}`] ? (
                          <img
                            src={resolveSafeImageUrl(student.avatar)}
                            alt={studentName}
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [`roster-${student.id}`]: true,
                              }))
                            }
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center bg-[#0171d3]/10 text-[#0171d3] font-bold text-sm">
                            {studentName.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#0B1E38] group-hover:text-[#0B556A] truncate">
                          {studentName}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {student.primaryCategory}
                          {studentCity ? ` · ${studentCity}` : ''}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => removeStudentFromSchoolCircle(creator.id, student.id)}
                      aria-label={`Remove ${studentName} from School Circle`}
                      title="Remove from School Circle"
                      className="h-8 w-8 rounded-lg border border-stone-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-400 hover:text-red-600 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    >
                      <UserMinus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-stone-300 bg-[#FAF8F4]/70 px-6 py-8 text-center space-y-2">
              <p className="text-sm font-semibold text-[#0B1E38]">
                No students linked to your School Circle yet
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Use the ArtistOcean student search above or invite your students to register as Art Students to start building your School Circle.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ================================================================= */}
      {/* 5. RECENT PUBLISHED SCHOOL CIRCLE UPDATES                         */}
      {/* ================================================================= */}
      <div className="ao-main-card overflow-hidden">
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0B1E38]">
                Published School Circle Updates
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Posts currently appearing on your linked students&apos; School Wall and your public Campus Notice Board.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {schoolPosts.length} {schoolPosts.length === 1 ? 'Post' : 'Posts'}
            </span>
          </div>

          {schoolPosts.length > 0 ? (
            <div className="space-y-3">
              {schoolPosts.slice(0, 8).map((post) => (
                <article
                  key={post.id}
                  className="rounded-xl border border-stone-200/80 bg-[#FAF8F4]/60 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#0B556A]">
                      {post.circleName || `${schoolName} — School Circle`}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="h-3 w-3" />
                      {formatPostDate(post.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-[#0B1E38] leading-relaxed whitespace-pre-line">
                    {post.text}
                  </p>
                  {post.mediaUrl && !failedImages[`post-${post.id}`] && (
                    <div className="rounded-lg overflow-hidden border border-stone-200/80 max-h-72 bg-white">
                      <img
                        src={resolveSafeImageUrl(post.mediaUrl)}
                        alt="School update media"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [`post-${post.id}`]: true,
                          }))
                        }
                        className="w-full max-h-72 object-cover"
                      />
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-stone-200/80 bg-[#FAF8F4]/60 px-6 py-8 text-center">
              <p className="text-sm text-slate-600">
                Publish your first announcement above — it will instantly show up on every linked student&apos;s School Wall.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
