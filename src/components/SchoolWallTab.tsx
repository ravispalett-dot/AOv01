import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useMemo, useState } from 'react';
import {
  GraduationCap,
  Heart,
  MessageCircle,
  Send,
  ArrowUpRight,
  Calendar,
  MapPin,
  Users,
  Compass,
} from 'lucide-react';
import { CreatorProfile, Circle, Post } from '../types';
import { useApp } from '../context/AppContext';

interface SchoolWallTabProps {
  student: CreatorProfile;
  accentColor?: string;
}

export const SchoolWallTab: React.FC<SchoolWallTabProps> = ({
  student,
  accentColor = '#0171d3',
}) => {
  const {
    creators,
    posts,
    getSchoolCirclesForStudent,
    navigateToPublicProfile,
    navigateToCircle,
    toggleLikePost,
    likedPostIds,
    addComment,
    setCurrentView,
  } = useApp();

  const enrolledSchoolCircles: Circle[] = useMemo(
    () => getSchoolCirclesForStudent(student.id),
    [getSchoolCirclesForStudent, student.id]
  );

  const enrolledSchools = useMemo(() => {
    return enrolledSchoolCircles
      .map((circle) => {
        const schoolId = circle.schoolProfileId || circle.creatorId;
        const school = creators.find((c) => c.id === schoolId);
        return { circle, school, schoolId };
      })
      .filter((entry) => Boolean(entry.school));
  }, [enrolledSchoolCircles, creators]);

  const [selectedSchoolId, setSelectedSchoolId] = useState<string>('all');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const schoolWallPosts: Array<{ post: Post; school: CreatorProfile; circle: Circle }> = useMemo(() => {
    const activeEntries =
      selectedSchoolId === 'all'
        ? enrolledSchools
        : enrolledSchools.filter((e) => e.schoolId === selectedSchoolId);

    const matched: Array<{ post: Post; school: CreatorProfile; circle: Circle }> = [];
    const seenPostIds = new Set<string>();

    for (const post of posts) {
      if (seenPostIds.has(post.id)) continue;
      const entry = activeEntries.find(
        (e) => post.creatorId === e.schoolId || post.circleId === e.circle.id
      );
      if (entry && entry.school) {
        seenPostIds.add(post.id);
        matched.push({ post, school: entry.school, circle: entry.circle });
      }
    }

    return matched.sort(
      (a, b) => new Date(b.post.createdAt).getTime() - new Date(a.post.createdAt).getTime()
    );
  }, [posts, enrolledSchools, selectedSchoolId]);

  const handleCommentSubmit = (postId: string) => {
    const text = (commentDrafts[postId] || '').trim();
    if (!text) return;
    addComment(postId, text);
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    setExpandedComments((prev) => ({ ...prev, [postId]: true }));
  };

  const formatDate = (iso: string) => {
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
      {/* 1. SCHOOL WALL HEADER + LINKED ART SCHOOLS DIRECTORY              */}
      {/* ================================================================= */}
      <div className="ao-main-card overflow-hidden">
        <div className="ao-card-ribbon" />
        <div className="p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-stone-200/80">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#A14B0C] tracking-wide">
                Student School Wall · Direct Broadcasts From Your Art Schools
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1E38] leading-snug">
                School Wall
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Announcements, exhibitions, workshops, and creative updates published by Art Schools whose School Circle you belong to.
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-slate-600 shrink-0">
              <span className="font-bold text-[#0B1E38]">
                {enrolledSchools.length}{' '}
                {enrolledSchools.length === 1 ? 'School Circle' : 'School Circles'}
              </span>
              <span className="text-stone-300">·</span>
              <span className="font-bold text-[#0B1E38]">
                {schoolWallPosts.length}{' '}
                {schoolWallPosts.length === 1 ? 'Update' : 'Updates'}
              </span>
            </div>
          </div>

          {enrolledSchools.length > 0 ? (
            <div className="space-y-3">
              {/* Filter Tabs by School */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSchoolId('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    selectedSchoolId === 'all'
                      ? 'text-white onboarding-white-text border-transparent'
                      : 'bg-[#FAF8F4] border-stone-200 text-slate-700 hover:bg-stone-100'
                  }`}
                  style={
                    selectedSchoolId === 'all'
                      ? { backgroundColor: accentColor }
                      : undefined
                  }
                >
                  All My Schools ({enrolledSchools.length})
                </button>
                {enrolledSchools.map(({ school, schoolId }) => {
                  const schoolName =
                    school!.schoolDetails?.institutionName || school!.artistName || school!.name;
                  const isActive = selectedSchoolId === schoolId;
                  return (
                    <button
                      key={schoolId}
                      type="button"
                      onClick={() => setSelectedSchoolId(schoolId)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'text-white onboarding-white-text border-transparent'
                          : 'bg-[#FAF8F4] border-stone-200 text-slate-700 hover:bg-stone-100'
                      }`}
                      style={isActive ? { backgroundColor: accentColor } : undefined}
                    >
                      {schoolName}
                    </button>
                  );
                })}
              </div>

              {/* Linked Schools Quick Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {enrolledSchools.map(({ school, circle, schoolId }) => {
                  const schoolName =
                    school!.schoolDetails?.institutionName || school!.artistName || school!.name;
                  const city = [
                    school!.cityVillage || school!.locality,
                    school!.state || school!.region,
                  ]
                    .filter(Boolean)
                    .join(', ');
                  return (
                    <div
                      key={circle.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-stone-200/80 bg-[#FAF8F4]/80 p-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-10 w-10 rounded-xl overflow-hidden border border-stone-200 bg-white shrink-0">
                          {school!.avatar && !failedImages[`school-${schoolId}`] ? (
                            <img
                              src={resolveSafeImageUrl(school!.avatar)}
                              alt={schoolName}
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [`school-${schoolId}`]: true,
                                }))
                              }
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center bg-[#0B556A]/10 text-[#0B556A]">
                              <GraduationCap className="h-5 w-5" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#0B1E38] truncate">
                            {schoolName}
                          </div>
                          <div className="text-xs text-slate-500 truncate flex items-center gap-1">
                            {city && (
                              <>
                                <MapPin className="h-3 w-3 text-[#0B556A] shrink-0" />
                                <span className="truncate">{city}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => navigateToCircle(circle.id, circle)}
                          className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
                          title="Open School Circle"
                        >
                          <Users className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateToPublicProfile(schoolId)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 text-xs font-semibold text-[#0B1E38] cursor-pointer whitespace-nowrap"
                        >
                          <span>School</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#0B556A]" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-stone-300 bg-[#FAF8F4]/70 px-6 py-10 text-center space-y-3">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-white border border-stone-200 flex items-center justify-center text-[#0171d3]">
                <GraduationCap className="h-6 w-6" />
              </div>
              <h3 className="font-display text-base font-bold text-[#0B1E38]">
                You are not linked to an Art School Circle yet
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                Visit any Art School&apos;s public page and select <strong className="text-[#0B1E38]">Add to School Circle</strong>, or ask your Art School to add you from their School Circle panel. All their published notices and activities will appear here.
              </p>
              <button
                type="button"
                onClick={() => setCurrentView('academia')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white onboarding-white-text cursor-pointer"
                style={{ backgroundColor: accentColor }}
              >
                <Compass className="h-4 w-4" />
                <span>Explore Art Schools</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ================================================================= */}
      {/* 2. SCHOOL WALL PUBLISHED POSTS STREAM                             */}
      {/* ================================================================= */}
      {enrolledSchools.length > 0 && (
        <div className="space-y-4">
          {schoolWallPosts.length > 0 ? (
            schoolWallPosts.map(({ post, school, circle }) => {
              const schoolName =
                school.schoolDetails?.institutionName || school.artistName || school.name;
              const isLiked = likedPostIds.includes(post.id);
              const showComments = Boolean(expandedComments[post.id]);
              return (
                <article
                  key={post.id}
                  className="ao-main-card overflow-hidden"
                >
                  <div className="p-5 sm:p-6 space-y-4">
                    {/* Post Author Header */}
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => navigateToPublicProfile(school.id)}
                        className="flex items-center gap-3 min-w-0 text-left cursor-pointer group"
                      >
                        <div className="h-11 w-11 rounded-xl overflow-hidden border border-stone-200 bg-[#FAF8F4] shrink-0">
                          {school.avatar && !failedImages[`author-${post.id}`] ? (
                            <img
                              src={resolveSafeImageUrl(school.avatar)}
                              alt={schoolName}
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [`author-${post.id}`]: true,
                                }))
                              }
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center bg-[#0B556A]/10 text-[#0B556A]">
                              <GraduationCap className="h-5 w-5" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm sm:text-base font-bold text-[#0B1E38] group-hover:text-[#0B556A] truncate">
                            {schoolName}
                          </div>
                          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                            <span className="font-semibold text-[#0B556A]">
                              {post.circleName || circle.name}
                            </span>
                            <span className="text-stone-300">·</span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Calendar className="h-3 w-3" />
                              {formatDate(post.createdAt)}
                            </span>
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => navigateToPublicProfile(school.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-200 bg-[#FAF8F4] hover:bg-stone-100 text-xs font-semibold text-[#0B1E38] cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        <span>Visit School</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#0B556A]" />
                      </button>
                    </div>

                    {/* Post Body */}
                    <p className="text-sm text-[#0B1E38] leading-relaxed whitespace-pre-line">
                      {post.text}
                    </p>

                    {/* Post Media */}
                    {post.mediaUrl && !failedImages[`media-${post.id}`] && (
                      <div className="rounded-xl overflow-hidden border border-stone-200/80 bg-[#FAF8F4]">
                        <img
                          src={resolveSafeImageUrl(post.mediaUrl)}
                          alt={`Update from ${schoolName}`}
                          loading="lazy"
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [`media-${post.id}`]: true,
                            }))
                          }
                          className="w-full max-h-[420px] object-cover"
                        />
                      </div>
                    )}

                    {/* Action Bar */}
                    <div className="flex items-center gap-4 pt-3 border-t border-stone-200/80">
                      <button
                        type="button"
                        onClick={() => toggleLikePost(post.id)}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          isLiked ? 'text-rose-600' : 'text-slate-600 hover:text-rose-600'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-600' : ''}`} />
                        <span className="tabular-nums">{post.likesCount || 0}</span>
                        <span>Appreciate</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedComments((prev) => ({
                            ...prev,
                            [post.id]: !prev[post.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B556A] transition-colors cursor-pointer"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span className="tabular-nums">
                          {post.comments?.length || post.commentsCount || 0}
                        </span>
                        <span>Responses</span>
                      </button>
                    </div>

                    {/* Inline Comments */}
                    {showComments && (
                      <div className="pt-3 border-t border-stone-200/70 space-y-3">
                        {post.comments && post.comments.length > 0 && (
                          <div className="space-y-2">
                            {post.comments.map((comment) => (
                              <div
                                key={comment.id}
                                className="rounded-xl bg-[#FAF8F4] border border-stone-200/70 px-3.5 py-2.5 text-xs"
                              >
                                <div className="font-bold text-[#0B1E38]">
                                  {comment.userName}
                                </div>
                                <p className="text-slate-700 mt-0.5 leading-relaxed">
                                  {comment.text}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={commentDrafts[post.id] || ''}
                            onChange={(e) =>
                              setCommentDrafts((prev) => ({
                                ...prev,
                                [post.id]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleCommentSubmit(post.id);
                              }
                            }}
                            placeholder="Write a response to your school..."
                            className="flex-1 rounded-xl border border-stone-200 bg-[#FAF8F4] px-3.5 py-2 text-xs text-[#0B1E38] placeholder:text-slate-400 focus:border-[#0B556A] focus:bg-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleCommentSubmit(post.id)}
                            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold text-white onboarding-white-text cursor-pointer"
                            style={{ backgroundColor: accentColor }}
                          >
                            <Send className="h-3.5 w-3.5" />
                            <span>Post</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          ) : (
            <div className="ao-main-card p-8 text-center space-y-2">
              <p className="font-display text-base font-bold text-[#0B1E38]">
                No school announcements yet
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                When your linked Art School publishes announcements, workshop dates, or student showcase updates to their School Circle, they will appear right here on your School Wall.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
