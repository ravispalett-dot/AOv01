import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Lock,
  MapPin,
} from 'lucide-react';
import { CreatorProfile } from '../types';
import {
  AutobiographyDocument,
  buildLifeTimeline,
} from '../utils/autobiographyStore';
import { getArtistOceanId } from '../utils/artistOceanId';
import { resolveSafeImageUrl } from '../utils/resolveSafeImageUrl';

const SERIF_FONT = "'Playfair Display', Georgia, 'Times New Roman', serif";

interface AutoBiographyEditorialViewProps {
  creator: CreatorProfile;
  document: AutobiographyDocument | null;
  registeredUserType: string;
  publicBiographyUrl: string;
  isOwnerPreview?: boolean;
  onBackToPublicProfile?: () => void;
  showToast: (msg: string) => void;
  embedded?: boolean;
}

export const AutoBiographyEditorialView: React.FC<AutoBiographyEditorialViewProps> = ({
  creator,
  document: doc,
  registeredUserType,
  publicBiographyUrl,
  isOwnerPreview = false,
  onBackToPublicProfile,
  showToast,
  embedded = false,
}) => {
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  const artistOceanId = getArtistOceanId(creator);
  const fallbackName = creator.artistName || creator.name;

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(publicBiographyUrl);
      setCopied(true);
      showToast('Biography link copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  // Private or unpublished guard for non-owner viewers
  if (!doc || (!isOwnerPreview && (doc.status === 'draft' || doc.visibility === 'private'))) {
    return (
      <div className={embedded ? 'py-10' : 'mx-auto max-w-[780px] px-5 sm:px-8 py-16 sm:py-24'}>
        <div className="border-t border-b border-stone-300 py-14 text-center space-y-5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-500">
            <Lock className="h-5 w-5" />
          </div>
          <p className="text-xs tracking-[0.2em] uppercase text-stone-500 font-semibold">
            Private Monograph · {artistOceanId}
          </p>
          <h2
            className="text-2xl sm:text-3xl font-medium text-stone-900"
            style={{ fontFamily: SERIF_FONT }}
          >
            {fallbackName}&apos;s Full Autobiography Is Private
          </h2>
          <p className="mx-auto max-w-md text-sm text-stone-600 leading-relaxed">
            The author is currently preparing or restricting public access to their complete digital autobiography.
          </p>
          {onBackToPublicProfile && (
            <div className="pt-2">
              <button
                type="button"
                onClick={onBackToPublicProfile}
                className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-stone-800 px-5 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Public Profile</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const s = doc.sections;
  const fullName = (s.fullName || creator.name || '').trim();
  const penName = (s.penName || creator.artistName || '').trim();
  const primaryDisplayName = fullName || penName || 'Artist';
  const showPenName = Boolean(penName && penName.toLowerCase() !== primaryDisplayName.toLowerCase());
  const portraitSrc = resolveSafeImageUrl(s.profilePhoto || creator.avatar);
  const monogram = primaryDisplayName.charAt(0).toUpperCase();

  const birthYear = doc.showDobPublicly && s.dob ? s.dob.slice(0, 4) : '';
  const birthLine = [
    s.pob ? s.pob : '',
    birthYear ? `b. ${birthYear}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const currentLocation =
    s.currentLocation ||
    [creator.locality || creator.cityVillage, creator.state, creator.country]
      .filter(Boolean)
      .filter((v, i, arr) => arr.indexOf(v) === i)
      .join(', ');

  // Life at a Glance — ONLY display fields supplied by the user
  const glanceRows: Array<{ label: string; value: string }> = [];
  if (doc.showDobPublicly && s.dob) {
    glanceRows.push({ label: 'Date of Birth', value: s.dob });
  }
  if (s.pob || s.hometownBackground) {
    glanceRows.push({
      label: 'Hometown',
      value: s.pob || currentLocation,
    });
  }
  if (s.currentOccupation || creator.primaryCategory) {
    glanceRows.push({
      label: 'Profession',
      value: s.currentOccupation || `${creator.primaryCategory} (${registeredUserType})`,
    });
  }
  if (s.universityDetails || s.degreesCertifications || s.schoolsAttended) {
    glanceRows.push({
      label: 'Education',
      value: [s.degreesCertifications, s.universityDetails || s.schoolsAttended]
        .filter(Boolean)
        .join(' — '),
    });
  }
  if (creator.artStyle || s.artisticPursuits) {
    glanceRows.push({
      label: 'Known For',
      value: s.artisticPursuits || creator.artStyle,
    });
  }
  if (s.industryContributions || s.contributionsToSociety || s.rememberedFor) {
    glanceRows.push({
      label: 'Major Contribution',
      value: s.industryContributions || s.contributionsToSociety || s.rememberedFor,
    });
  }
  if (s.languages) {
    glanceRows.push({ label: 'Languages', value: s.languages });
  }
  if (s.nationality) {
    glanceRows.push({ label: 'Nationality', value: s.nationality });
  }

  const timelineItems = buildLifeTimeline(s, {
    includeDob: doc.showDobPublicly,
    includeFamily: doc.showFamilySectionPublicly,
  });

  const hasAchievementsSection =
    s.achievementsRecords.length > 0 ||
    Boolean(s.majorPersonalAchievements.trim()) ||
    Boolean(s.educationalAccomplishments.trim()) ||
    Boolean(s.momentsOfPride.trim()) ||
    Boolean(s.publicRecognition.trim()) ||
    Boolean(s.contributionsToSociety.trim());

  const hasPhilosophySection =
    Boolean(s.guidingPrinciples.trim()) ||
    Boolean(s.personalBeliefsValues.trim()) ||
    Boolean(s.hobbies.trim()) ||
    Boolean(s.artisticPursuits.trim()) ||
    Boolean(s.sportsFitness.trim()) ||
    Boolean(s.spiritualBeliefs.trim());

  const hasLegacySection =
    Boolean(s.rememberedFor.trim()) ||
    Boolean(s.valuesForFuture.trim()) ||
    Boolean(s.adviceToYouth.trim()) ||
    Boolean(s.messageToYoungerSelf.trim()) ||
    Boolean(s.messageToFamilySociety.trim()) ||
    Boolean(s.finalReflection.trim());

  const formattedPublishedDate = new Date(
    doc.publishedAt || doc.updatedAt
  ).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <article
      className={
        embedded
          ? 'mx-auto max-w-[860px] py-4 sm:py-6 space-y-14 text-stone-900'
          : 'mx-auto max-w-[920px] px-5 sm:px-8 lg:px-10 py-10 sm:py-16 space-y-16 text-stone-900'
      }
    >
      {/* A. HERO SECTION — Editorial Monograph Opening */}
      <header className="border-b border-stone-300/90 pb-12">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-[0.18em] text-stone-500 font-medium mb-6">
          <span>ArtistOcean Monograph</span>
          <span aria-hidden="true">·</span>
          <span>{creator.primaryCategory}</span>
          {birthLine && (
            <>
              <span aria-hidden="true">·</span>
              <span>{birthLine}</span>
            </>
          )}
          {isOwnerPreview && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#0B556A] font-semibold">
                {doc.status === 'published' ? `Published (${doc.visibility})` : 'Draft Preview'}
              </span>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center">
          {/* Portrait Photography */}
          <div className="md:col-span-5">
            <div className="aspect-[3/4] w-full max-w-[300px] mx-auto md:mx-0 overflow-hidden bg-stone-200 border border-stone-300/80">
              {portraitSrc && !portraitFailed ? (
                <img
                  src={resolveSafeImageUrl(portraitSrc)}
                  alt={primaryDisplayName}
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center bg-[#EBE6DF] text-stone-600 p-6 text-center">
                  <span
                    className="text-6xl font-medium text-stone-800"
                    style={{ fontFamily: SERIF_FONT }}
                  >
                    {monogram}
                  </span>
                  <span className="mt-2 text-xs uppercase tracking-[0.2em] text-stone-500">
                    Archival Portrait
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Editorial Title & Introduction */}
          <div className="md:col-span-7 space-y-5 text-left">
            <div className="space-y-2">
              <h1
                className="text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-stone-950 leading-[1.12] [text-wrap:balance]"
                style={{ fontFamily: SERIF_FONT }}
              >
                {primaryDisplayName}
              </h1>
              {showPenName && (
                <p className="text-sm sm:text-base font-medium text-[#0B556A]">
                  Known professionally as {penName}
                </p>
              )}
              <p className="text-xs sm:text-sm uppercase tracking-[0.15em] text-stone-500 font-medium pt-1">
                {doc.headline || `${creator.primaryCategory} · ${registeredUserType}`}
              </p>
            </div>

            <div className="h-px w-16 bg-stone-400/70" aria-hidden="true" />

            {(s.shortIntro || creator.bio) && (
              <p className="text-base sm:text-[17px] text-stone-700 leading-[1.8] font-serif max-w-prose">
                {s.shortIntro || creator.bio}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-xs text-stone-500">
              {currentLocation && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-stone-400" />
                  <span>{currentLocation}</span>
                </span>
              )}
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-stone-600">{artistOceanId}</span>
              <span aria-hidden="true">·</span>
              <span>{doc.writingStyle}</span>
            </div>
          </div>
        </div>
      </header>

      {/* B. LIFE AT A GLANCE — Museum Accession Definition Grid */}
      {glanceRows.length > 0 && (
        <section aria-labelledby="glance-heading" className="space-y-6">
          <div className="flex items-baseline justify-between border-b border-stone-300/80 pb-3">
            <h2
              id="glance-heading"
              className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500"
            >
              Life at a Glance
            </h2>
            <span className="text-xs font-mono tabular-nums text-stone-400">
              Registry Record
            </span>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
            {glanceRows.map((row) => (
              <div key={row.label} className="border-b border-stone-200/80 pb-4">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                  {row.label}
                </dt>
                <dd className="mt-1.5 text-sm text-stone-900 leading-relaxed font-medium">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* C. BIOGRAPHY CHAPTERS — Chronological Editorial Reading Column */}
      <section aria-labelledby="chapters-heading" className="space-y-14">
        <div className="flex items-baseline justify-between border-b border-stone-300/80 pb-3">
          <h2
            id="chapters-heading"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500"
          >
            Chronological Chapters
          </h2>
          <span className="text-xs font-mono tabular-nums text-stone-400">
            {doc.chapters.length} {doc.chapters.length === 1 ? 'Chapter' : 'Chapters'}
          </span>
        </div>

        <div className="space-y-16">
          {doc.chapters.map((chapter, index) => {
            const paragraphs = (chapter.content || '')
              .split(/\n{2,}/)
              .map((p) => p.trim())
              .filter(Boolean);
            const chapterNum = String(index + 1).padStart(2, '0');

            return (
              <section
                key={chapter.id}
                className="space-y-6 pb-12 border-b border-stone-200/90 last:border-b-0 last:pb-0"
              >
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.18em] text-stone-500 font-medium tabular-nums">
                    <span>Chapter {chapterNum}</span>
                    {chapter.ageRange && (
                      <>
                        <span aria-hidden="true">/</span>
                        <span>{chapter.ageRange}</span>
                      </>
                    )}
                  </div>
                  <h3
                    className="text-2xl sm:text-3xl font-medium text-stone-950 leading-snug [text-wrap:balance]"
                    style={{ fontFamily: SERIF_FONT }}
                  >
                    {chapter.title}
                  </h3>
                </div>

                {/* Narrative Body (Optimal 65–75ch reading column) */}
                <div className="max-w-2xl space-y-5 text-[16px] sm:text-[17px] text-stone-800 leading-[1.85] font-serif">
                  {paragraphs.length > 0 ? (
                    paragraphs.map((para, pIdx) => (
                      <p
                        key={pIdx}
                        className={
                          index === 0 && pIdx === 0
                            ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:text-stone-900 whitespace-pre-line'
                            : 'whitespace-pre-line'
                        }
                      >
                        {para}
                      </p>
                    ))
                  ) : (
                    <p className="italic text-stone-500">
                      This chapter has not been narrated yet.
                    </p>
                  )}
                </div>

                {/* Pull Quote / Key Memory (Hairline top/bottom, no thick left bar) */}
                {chapter.quote && chapter.quote.trim() && (
                  <blockquote className="my-8 py-6 border-t border-b border-stone-300/80 max-w-2xl">
                    <p
                      className="text-xl sm:text-2xl italic text-stone-800 leading-relaxed"
                      style={{ fontFamily: SERIF_FONT }}
                    >
                      &ldquo;{chapter.quote.trim()}&rdquo;
                    </p>
                  </blockquote>
                )}

                {/* Chapter Photographs & Archival Figure Captions */}
                {chapter.photos && chapter.photos.length > 0 && (
                  <div
                    className={
                      chapter.photos.length === 1
                        ? 'max-w-2xl pt-2'
                        : 'grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2'
                    }
                  >
                    {chapter.photos.map((photo, phIdx) => (
                      <figure key={photo.id} className="space-y-2.5">
                        <div className="overflow-hidden border border-stone-200 bg-stone-100">
                          <img
                            src={resolveSafeImageUrl(photo.url)}
                            alt={photo.caption || `${chapter.title} photograph ${phIdx + 1}`}
                            referrerPolicy="no-referrer"
                            className="w-full max-h-[420px] object-cover"
                          />
                        </div>
                        {photo.caption && (
                          <figcaption className="text-xs font-serif italic text-stone-500">
                            Fig. {index + 1}.{phIdx + 1} — {photo.caption}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                )}

                {/* Owner-only note if source facts were sparse */}
                {isOwnerPreview && chapter.insufficientInfoNote && (
                  <p className="text-xs text-amber-800 bg-amber-50/70 border border-amber-200/80 px-4 py-2.5 max-w-2xl">
                    Editorial note (visible only to you): {chapter.insufficientInfoNote}
                  </p>
                )}
              </section>
            );
          })}
        </div>
      </section>

      {/* D. VISUAL CHRONOLOGICAL LIFE TIMELINE */}
      {timelineItems.length > 0 && (
        <section aria-labelledby="timeline-heading" className="space-y-8">
          <div className="flex items-baseline justify-between border-b border-stone-300/80 pb-3">
            <h2
              id="timeline-heading"
              className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500"
            >
              Chronological Life Timeline
            </h2>
            <span className="text-xs font-mono tabular-nums text-stone-400">
              {timelineItems.length} Milestones
            </span>
          </div>

          <ol className="divide-y divide-stone-200/90">
            {timelineItems.map((item) => (
              <li
                key={item.id}
                className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
              >
                <div className="sm:col-span-3 space-y-0.5">
                  <div className="text-xs font-mono tabular-nums font-semibold text-[#0B556A]">
                    {item.dateLabel}
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.14em] text-stone-400">
                    {item.stage}
                  </div>
                </div>
                <div className="sm:col-span-9 space-y-1">
                  <h3
                    className="text-base sm:text-lg font-medium text-stone-900"
                    style={{ fontFamily: SERIF_FONT }}
                  >
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-sm text-stone-600 leading-relaxed max-w-2xl">
                      {item.description}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* E. ACHIEVEMENTS & RECOGNITION */}
      {hasAchievementsSection && (
        <section aria-labelledby="achievements-heading" className="space-y-8">
          <div className="flex items-baseline justify-between border-b border-stone-300/80 pb-3">
            <h2
              id="achievements-heading"
              className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500"
            >
              Achievements &amp; Recognition
            </h2>
            <span className="text-xs font-mono tabular-nums text-stone-400">
              Honours &amp; Works
            </span>
          </div>

          {s.achievementsRecords.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {s.achievementsRecords.map((ach) => (
                <div
                  key={ach.id}
                  className="border-t border-stone-300/90 pt-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span className="uppercase tracking-[0.14em]">{ach.category || 'Milestone'}</span>
                    {ach.date && <span className="font-mono tabular-nums">{ach.date}</span>}
                  </div>
                  <h3
                    className="text-lg font-medium text-stone-950"
                    style={{ fontFamily: SERIF_FONT }}
                  >
                    {ach.title}
                  </h3>
                  {ach.description && (
                    <p className="text-sm text-stone-700 leading-relaxed">{ach.description}</p>
                  )}
                  {ach.image && (
                    <figure className="pt-2 space-y-1.5">
                      <img
                        src={resolveSafeImageUrl(ach.image)}
                        alt={ach.imageCaption || ach.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-44 object-cover border border-stone-200"
                      />
                      {ach.imageCaption && (
                        <figcaption className="text-xs font-serif italic text-stone-500">
                          {ach.imageCaption}
                        </figcaption>
                      )}
                    </figure>
                  )}
                </div>
              ))}
            </div>
          )}

          {(s.majorPersonalAchievements ||
            s.educationalAccomplishments ||
            s.momentsOfPride ||
            s.publicRecognition ||
            s.contributionsToSociety) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
              {s.majorPersonalAchievements && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                    Major Personal Achievements
                  </h3>
                  <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                    {s.majorPersonalAchievements}
                  </p>
                </div>
              )}
              {s.educationalAccomplishments && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                    Educational Accomplishments
                  </h3>
                  <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                    {s.educationalAccomplishments}
                  </p>
                </div>
              )}
              {s.publicRecognition && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                    Public Recognition
                  </h3>
                  <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                    {s.publicRecognition}
                  </p>
                </div>
              )}
              {s.contributionsToSociety && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                    Contributions to Society
                  </h3>
                  <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                    {s.contributionsToSociety}
                  </p>
                </div>
              )}
              {s.momentsOfPride && (
                <div className="space-y-1.5 md:col-span-2">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                    Moments of Greatest Pride
                  </h3>
                  <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                    {s.momentsOfPride}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* F. PERSONAL PHILOSOPHY & INTERESTS */}
      {hasPhilosophySection && (
        <section aria-labelledby="philosophy-heading" className="space-y-8">
          <div className="flex items-baseline justify-between border-b border-stone-300/80 pb-3">
            <h2
              id="philosophy-heading"
              className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500"
            >
              Personal Philosophy &amp; Passions
            </h2>
          </div>

          {s.guidingPrinciples && (
            <blockquote className="py-8 border-b border-stone-200/90 text-center max-w-2xl mx-auto">
              <p
                className="text-2xl sm:text-3xl italic text-stone-900 leading-relaxed"
                style={{ fontFamily: SERIF_FONT }}
              >
                &ldquo;{s.guidingPrinciples}&rdquo;
              </p>
            </blockquote>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6">
            {s.personalBeliefsValues && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                  Beliefs &amp; Values
                </h3>
                <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                  {s.personalBeliefsValues}
                </p>
              </div>
            )}
            {s.artisticPursuits && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                  Artistic &amp; Creative Pursuits
                </h3>
                <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                  {s.artisticPursuits}
                </p>
              </div>
            )}
            {s.hobbies && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                  Hobbies &amp; Interests
                </h3>
                <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                  {s.hobbies}
                </p>
              </div>
            )}
            {s.sportsFitness && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                  Sports &amp; Fitness
                </h3>
                <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                  {s.sportsFitness}
                </p>
              </div>
            )}
            {s.spiritualBeliefs && (
              <div className="space-y-1.5 sm:col-span-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                  Spiritual &amp; Cultural Influences
                </h3>
                <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                  {s.spiritualBeliefs}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* G. LEGACY & MESSAGE TO FUTURE GENERATIONS */}
      {hasLegacySection && (
        <section
          aria-labelledby="legacy-heading"
          className="bg-[#0B1E38] text-stone-100 p-8 sm:p-12 space-y-8"
        >
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.22em] text-amber-300/90 font-medium">
              Closing Reflection
            </p>
            <h2
              id="legacy-heading"
              className="text-2xl sm:text-3xl font-medium text-white"
              style={{ fontFamily: SERIF_FONT }}
            >
              Legacy &amp; Message to Future Generations
            </h2>
          </div>

          <div className="space-y-6 max-w-2xl font-serif text-[16px] leading-[1.85] text-stone-200">
            {s.rememberedFor && (
              <div>
                <h3 className="font-sans text-[11px] uppercase tracking-[0.18em] text-stone-400 mb-1.5">
                  What I Hope to Be Remembered For
                </h3>
                <p className="whitespace-pre-line">{s.rememberedFor}</p>
              </div>
            )}
            {s.valuesForFuture && (
              <div>
                <h3 className="font-sans text-[11px] uppercase tracking-[0.18em] text-stone-400 mb-1.5">
                  Values for Future Generations
                </h3>
                <p className="whitespace-pre-line">{s.valuesForFuture}</p>
              </div>
            )}
            {s.adviceToYouth && (
              <div>
                <h3 className="font-sans text-[11px] uppercase tracking-[0.18em] text-stone-400 mb-1.5">
                  Advice to Young People
                </h3>
                <p className="italic text-white whitespace-pre-line">
                  &ldquo;{s.adviceToYouth}&rdquo;
                </p>
              </div>
            )}
            {s.messageToYoungerSelf && (
              <div>
                <h3 className="font-sans text-[11px] uppercase tracking-[0.18em] text-stone-400 mb-1.5">
                  Note to My Younger Self
                </h3>
                <p className="whitespace-pre-line">{s.messageToYoungerSelf}</p>
              </div>
            )}
            {s.messageToFamilySociety && (
              <div>
                <h3 className="font-sans text-[11px] uppercase tracking-[0.18em] text-stone-400 mb-1.5">
                  Message to Family &amp; Society
                </h3>
                <p className="whitespace-pre-line">{s.messageToFamilySociety}</p>
              </div>
            )}
            {s.finalReflection && (
              <div className="pt-4 border-t border-white/15">
                <p className="whitespace-pre-line text-stone-100">{s.finalReflection}</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* H. EDITORIAL FOOTER */}
      <footer className="pt-8 border-t border-stone-300/90 flex flex-col sm:flex-row sm:items-center justify-between gap-5 text-xs text-stone-500">
        <div className="space-y-1">
          <p className="font-medium text-stone-800">
            {primaryDisplayName} · ArtistOcean Digital Autobiography
          </p>
          <p className="tabular-nums">
            {artistOceanId} · Updated {formattedPublishedDate}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-stone-800 px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-700" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-stone-600" />
            )}
            <span>{copied ? 'Link Copied' : 'Share Biography'}</span>
          </button>

          {onBackToPublicProfile && (
            <button
              type="button"
              onClick={onBackToPublicProfile}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#142D52] text-white onboarding-white-text px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Public Profile</span>
            </button>
          )}
        </div>
      </footer>
    </article>
  );
};
