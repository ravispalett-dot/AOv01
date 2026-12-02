import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock,
  CornerDownRight,
  FolderTree,
  Globe2,
  Home,
  Layers,
  Link2,
} from 'lucide-react';
import {
  ARTOPEDIA_BASE_PATH,
  ARTOPEDIA_VOLUMES_CONFIG,
  ArtopediaVolumeConfig,
} from '../../data/artopediaVolumesConfig';
import {
  CLASSIFICATION_LEVEL_MAP,
  DisciplineRecord,
  ENTITY_KIND_LABELS,
  TRADITION_LABELS,
  getArtopediaDisciplinePath,
  getChildDisciplines,
  getClassificationLineage,
  getDisciplineById,
  getRelatedDisciplines,
  getRelatedVolumesForDiscipline,
} from '../../data/artopediaClassification';
import {
  getArtopediaArticlePath,
  getRecommendedPreviewArticleForVolume,
} from '../../data/artopediaArticleSystem';
import { KnowledgeNodeRecord } from '../../data/artopediaRelationships';
import { ArtopediaRelatedKnowledge } from './ArtopediaRelatedKnowledge';
import { ArtopediaVolumeIcon } from './ArtopediaVolumeIcon';
import { ArtopediaVolumeNav } from './ArtopediaVolumeNav';

interface ArtopediaDisciplineDetailPageProps {
  discipline: DisciplineRecord;
  parentVolume: ArtopediaVolumeConfig;
  onSelectVolume: (volumeSlug: string) => void;
  onSelectDiscipline: (volumeSlug: string, disciplineSlug: string) => void;
  onSelectArticle: (articleSlug: string) => void;
  onNavigateKnowledgeNode?: (node: KnowledgeNodeRecord) => void;
  onOpenRelationshipManager?: () => void;
  onExploreCountriesDirectory?: () => void;
  onExploreGlobalSearch?: () => void;
  onNavigateArtopediaHome: () => void;
  onNavigateSiteHome: () => void;
}

const ResearchPlaceholderBox: React.FC<{
  label: string;
  description: string;
}> = ({ label, description }) => (
  <div className="border border-dashed border-stone-300 bg-[#FAF9F6] px-5 py-5">
    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#9A5B32]">
      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </div>
    <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">{description}</p>
  </div>
);

/**
 * Reusable Discipline Detail Page template shared across every canonical discipline record
 * in Artopedia's Global Art Discipline Classification System (/art-encyclopedia/:volumeSlug/:disciplineSlug).
 */
export const ArtopediaDisciplineDetailPage: React.FC<ArtopediaDisciplineDetailPageProps> = ({
  discipline,
  parentVolume,
  onSelectVolume,
  onSelectDiscipline,
  onSelectArticle,
  onNavigateKnowledgeNode,
  onOpenRelationshipManager,
  onExploreCountriesDirectory,
  onExploreGlobalSearch,
  onNavigateArtopediaHome,
  onNavigateSiteHome,
}) => {
  const previewArticle = getRecommendedPreviewArticleForVolume(parentVolume.id);
  const levelMeta = CLASSIFICATION_LEVEL_MAP[discipline.level];
  const lineage = getClassificationLineage(discipline);
  const parentDiscipline = getDisciplineById(discipline.parentId);
  const childDisciplines = getChildDisciplines(discipline.id);
  const relatedVolumes = getRelatedVolumesForDiscipline(discipline);
  const relatedDisciplines = getRelatedDisciplines(discipline);

  const volumeById = new Map(ARTOPEDIA_VOLUMES_CONFIG.map((v) => [v.id, v]));

  // Derive genuine indexed art forms & techniques without fabricating anything
  const indexedArtForms = [
    ...childDisciplines.filter((c) => c.entityKind === 'art-form'),
    ...relatedDisciplines.filter((r) => r.entityKind === 'art-form'),
  ].filter((item, idx, arr) => arr.findIndex((x) => x.id === item.id) === idx);

  const indexedTechniques = [
    ...childDisciplines.filter((c) => c.entityKind === 'technique'),
    ...relatedDisciplines.filter((r) => r.entityKind === 'technique'),
  ].filter((item, idx, arr) => arr.findIndex((x) => x.id === item.id) === idx);

  const crossVolumeDisciplines = relatedDisciplines.filter(
    (r) => r.primaryVolumeId !== discipline.primaryVolumeId
  );
  const sameVolumeDisciplines = relatedDisciplines.filter(
    (r) => r.primaryVolumeId === discipline.primaryVolumeId
  );

  const canonicalRoute = getArtopediaDisciplinePath(
    parentVolume.slug,
    discipline.slug
  );

  // Ancestor discipline steps between L1 Volume and current discipline
  const intermediateAncestors = lineage.filter(
    (step) => step.level !== 'L1' && step.id !== discipline.id
  );

  return (
    <div className="w-full bg-[#F8F6F1] text-[#0B1E38]">
      {/* ================================================================= */}
      {/* BREADCRUMB NAVIGATION (Home > Artopedia > Volume > ... > Name)    */}
      {/* ================================================================= */}
      <div className="border-b border-stone-200/90 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 min-w-0 text-stone-500"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSiteHome();
              }}
              className="inline-flex items-center gap-1 font-medium text-stone-600 hover:text-[#0B1E38] transition-colors shrink-0"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </a>
            <ChevronRight className="h-3.5 w-3.5 text-stone-300 shrink-0" aria-hidden="true" />
            <a
              href={ARTOPEDIA_BASE_PATH}
              onClick={(e) => {
                e.preventDefault();
                onNavigateArtopediaHome();
              }}
              className="font-semibold text-[#0B1E38] hover:text-[#0E7490] transition-colors shrink-0"
            >
              Artopedia
            </a>
            <ChevronRight className="h-3.5 w-3.5 text-stone-300 shrink-0" aria-hidden="true" />
            <a
              href={parentVolume.routePath}
              onClick={(e) => {
                e.preventDefault();
                onSelectVolume(parentVolume.slug);
              }}
              className="font-semibold text-[#0B1E38] hover:text-[#0E7490] transition-colors shrink-0"
            >
              {parentVolume.title}
            </a>

            {intermediateAncestors.map((step) => (
              <React.Fragment key={step.id}>
                <ChevronRight
                  className="h-3.5 w-3.5 text-stone-300 shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={step.routePath}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectDiscipline(parentVolume.slug, step.slug);
                  }}
                  className="font-medium text-stone-600 hover:text-[#0E7490] transition-colors shrink-0"
                >
                  {step.title}
                </a>
              </React.Fragment>
            ))}

            <ChevronRight className="h-3.5 w-3.5 text-stone-300 shrink-0" aria-hidden="true" />
            <span aria-current="page" className="truncate font-semibold text-[#0E7490]">
              {discipline.title}
            </span>
          </nav>

          <a
            href={parentVolume.routePath}
            onClick={(e) => {
              e.preventDefault();
              onSelectVolume(parentVolume.slug);
            }}
            className="inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to {parentVolume.volumeNumber}</span>
          </a>
        </div>
      </div>

      {/* Main Responsive Layout */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Sticky 15-Volume Rail */}
          <div className="lg:col-span-3">
            <ArtopediaVolumeNav
              variant="rail"
              activeVolumeSlug={parentVolume.slug}
              onSelectVolume={onSelectVolume}
              onSelectHome={onNavigateArtopediaHome}
            />
          </div>

          {/* Right Discipline Record Reading Column */}
          <article className="lg:col-span-9 space-y-8">
            {/* =============================================================== */}
            {/* HEADER: DISCIPLINE NAME, UNIQUE ID, PARENT VOLUME & INTRO       */}
            {/* =============================================================== */}
            <header className="bg-white border border-stone-200/90 p-6 sm:p-8 lg:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2 font-mono font-bold uppercase tracking-[0.16em] text-[#0E7490]">
                  <span>
                    {discipline.level} · {levelMeta.label}
                  </span>
                  <span className="text-stone-300" aria-hidden="true">
                    /
                  </span>
                  <span className="text-[#0B1E38]">
                    {ENTITY_KIND_LABELS[discipline.entityKind]}
                  </span>
                </div>
                <span className="font-mono text-stone-500 tabular-nums">
                  ID: {discipline.id}
                </span>
              </div>

              <h1 className="mt-3 fredericka-the-great-regular font-fredericka text-4xl sm:text-5xl text-[#0B1E38] leading-[1.08] tracking-tight text-balance">
                {discipline.title}
              </h1>

              {/* Introduction */}
              <p className="mt-4 text-base sm:text-lg text-[#0B1E38]/85 leading-relaxed max-w-3xl">
                {discipline.introduction}
              </p>

              {/* Canonical Record Metadata Ledger */}
              <dl className="mt-7 pt-6 border-t border-stone-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
                <div>
                  <dt className="font-bold uppercase tracking-[0.14em] text-stone-500">
                    Unique Discipline ID
                  </dt>
                  <dd className="mt-1 font-mono font-semibold text-[#0B1E38]">
                    {discipline.id}
                  </dd>
                  <dd className="mt-0.5 font-mono text-[11px] text-stone-400">
                    Code {discipline.code}
                  </dd>
                </div>

                <div>
                  <dt className="font-bold uppercase tracking-[0.14em] text-stone-500">
                    Parent Volume (L1)
                  </dt>
                  <dd className="mt-1">
                    <a
                      href={parentVolume.routePath}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectVolume(parentVolume.slug);
                      }}
                      className="inline-flex items-center gap-1.5 font-semibold text-[#0E7490] hover:underline"
                    >
                      <ArtopediaVolumeIcon
                        icon={parentVolume.icon}
                        className="h-3.5 w-3.5 shrink-0"
                      />
                      <span>
                        {parentVolume.volumeNumber}: {parentVolume.title}
                      </span>
                    </a>
                  </dd>
                </div>

                <div>
                  <dt className="font-bold uppercase tracking-[0.14em] text-stone-500">
                    Classification Type
                  </dt>
                  <dd className="mt-1 font-semibold text-[#0B1E38]">
                    {ENTITY_KIND_LABELS[discipline.entityKind]} ({discipline.level})
                  </dd>
                  <dd className="mt-0.5 text-stone-500">
                    {discipline.traditions.map((t) => TRADITION_LABELS[t]).join(' · ')}
                  </dd>
                </div>

                <div>
                  <dt className="font-bold uppercase tracking-[0.14em] text-stone-500">
                    Canonical Route
                  </dt>
                  <dd className="mt-1 font-mono text-[11px] text-stone-600 break-all">
                    {canonicalRoute}
                  </dd>
                </div>
              </dl>

              {/* Hierarchical Lineage Strip (L1 -> Current Level) */}
              <div className="mt-6 pt-5 border-t border-stone-200/80">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-stone-500">
                  Full Classification Hierarchy
                </p>
                <ol className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs">
                  {lineage.map((step, idx) => {
                    const isCurrent = idx === lineage.length - 1;
                    return (
                      <React.Fragment key={step.id}>
                        {idx > 0 && (
                          <span className="text-stone-300" aria-hidden="true">
                            →
                          </span>
                        )}
                        <li className="inline-flex items-center gap-1">
                          <span className="font-mono font-bold text-[#0E7490]">
                            {step.level}
                          </span>
                          {isCurrent ? (
                            <span className="font-bold text-[#0B1E38]">{step.title}</span>
                          ) : step.level === 'L1' ? (
                            <a
                              href={step.routePath}
                              onClick={(e) => {
                                e.preventDefault();
                                onSelectVolume(parentVolume.slug);
                              }}
                              className="text-stone-600 hover:text-[#0E7490] hover:underline"
                            >
                              {step.title}
                            </a>
                          ) : (
                            <a
                              href={step.routePath}
                              onClick={(e) => {
                                e.preventDefault();
                                onSelectDiscipline(parentVolume.slug, step.slug);
                              }}
                              className="text-stone-600 hover:text-[#0E7490] hover:underline"
                            >
                              {step.title}
                            </a>
                          )}
                        </li>
                      </React.Fragment>
                    );
                  })}
                </ol>
              </div>
            </header>

            {/* =============================================================== */}
            {/* SCOPE & DEFINITION + ALTERNATIVE TERMINOLOGY                    */}
            {/* =============================================================== */}
            <section
              aria-labelledby="discipline-scope-heading"
              className="bg-white border border-stone-200/90 p-6 sm:p-8 lg:p-10 space-y-6"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
                  Classification Record
                </p>
                <h2
                  id="discipline-scope-heading"
                  className="mt-1.5 fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B1E38]"
                >
                  Scope and Definition
                </h2>
                <p className="mt-3 text-sm sm:text-base text-stone-700 leading-[1.75]">
                  {discipline.scopeDefinition}
                </p>
                {parentDiscipline && (
                  <p className="mt-3 text-sm text-stone-600">
                    Parent Classification:{' '}
                    <a
                      href={getArtopediaDisciplinePath(
                        parentVolume.slug,
                        parentDiscipline.slug
                      )}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectDiscipline(parentVolume.slug, parentDiscipline.slug);
                      }}
                      className="font-semibold text-[#0E7490] hover:underline"
                    >
                      {parentDiscipline.level} · {parentDiscipline.title} ({parentDiscipline.id})
                    </a>
                  </p>
                )}
              </div>

              <div className="pt-5 border-t border-stone-200">
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-stone-500">
                  Alternative Names, Translations &amp; Historical Terminology
                </h3>
                {discipline.alternativeNames.length > 0 ? (
                  <ul className="mt-3 divide-y divide-stone-100 text-sm">
                    {discipline.alternativeNames.map((alt) => (
                      <li
                        key={`${alt.kind}-${alt.term}`}
                        className="py-2 flex flex-wrap items-baseline justify-between gap-2"
                      >
                        <span className="font-semibold text-[#0B1E38]">{alt.term}</span>
                        <span className="text-xs text-stone-500">
                          {alt.kind.replace('-', ' ')}
                          {alt.language ? ` · ${alt.language}` : ''}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="mt-3">
                    <ResearchPlaceholderBox
                      label="Research Placeholder — Terminology Ledger Pending"
                      description="Verified alternative names, multilingual translations, and historical terms for this classification record will be documented during the scholarly research phase."
                    />
                  </div>
                )}
              </div>
            </section>

            {/* =============================================================== */}
            {/* SUB-DISCIPLINES (CHILD HIERARCHY)                               */}
            {/* =============================================================== */}
            <section
              aria-labelledby="discipline-subdisciplines-heading"
              className="bg-white border border-stone-200/90 p-6 sm:p-8 lg:p-10"
            >
              <div className="flex flex-wrap items-end justify-between gap-3 pb-4 border-b border-stone-200">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
                    <FolderTree className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Child Hierarchy</span>
                  </div>
                  <h2
                    id="discipline-subdisciplines-heading"
                    className="mt-1.5 fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B1E38]"
                  >
                    Sub-disciplines
                  </h2>
                </div>
                <span className="text-xs text-stone-500 tabular-nums">
                  {childDisciplines.length} Indexed
                </span>
              </div>

              {childDisciplines.length > 0 ? (
                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {childDisciplines.map((child) => {
                    const childRoute = getArtopediaDisciplinePath(
                      child.primaryVolumeSlug,
                      child.slug
                    );
                    const grandChildCount = getChildDisciplines(child.id).length;
                    return (
                      <div
                        key={child.id}
                        className="border border-stone-200 bg-[#FAF9F6] p-5 flex flex-col"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-stone-500">
                          <span className="font-bold text-[#0E7490]">
                            {child.level} · {ENTITY_KIND_LABELS[child.entityKind]}
                          </span>
                          <span>{child.id}</span>
                        </div>
                        <h3 className="mt-1.5 text-lg font-bold text-[#0B1E38]">
                          <a
                            href={childRoute}
                            onClick={(e) => {
                              e.preventDefault();
                              onSelectDiscipline(child.primaryVolumeSlug, child.slug);
                            }}
                            className="hover:text-[#0E7490] transition-colors"
                          >
                            {child.title}
                          </a>
                        </h3>
                        <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
                          {child.introduction}
                        </p>
                        <div className="mt-auto pt-4 flex items-center justify-between text-xs">
                          <a
                            href={childRoute}
                            onClick={(e) => {
                              e.preventDefault();
                              onSelectDiscipline(child.primaryVolumeSlug, child.slug);
                            }}
                            className="inline-flex items-center gap-1 font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] transition-colors"
                          >
                            <span>Explore</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                          {grandChildCount > 0 && (
                            <span className="text-stone-500 tabular-nums">
                              {grandChildCount} nested
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-5">
                  <ResearchPlaceholderBox
                    label="Flexible Hierarchy — Sub-disciplines Pending"
                    description="No child sub-disciplines are yet indexed beneath this entry in the initial taxonomy. Because Artopedia's L1–L6 structure is flexible, sub-disciplines, art forms, styles, and specialisations can be added directly under this parent ID without altering the schema."
                  />
                </div>
              )}
            </section>

            {/* =============================================================== */}
            {/* RELATED ART FORMS & RELATED TECHNIQUES                          */}
            {/* =============================================================== */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <section
                aria-labelledby="related-art-forms-heading"
                className="bg-white border border-stone-200/90 p-6 sm:p-7 space-y-4"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                  <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Art Forms (L4)</span>
                </div>
                <h2
                  id="related-art-forms-heading"
                  className="fredericka-the-great-regular font-fredericka text-2xl text-[#0B1E38]"
                >
                  Related Art Forms
                </h2>

                {indexedArtForms.length > 0 ? (
                  <ul className="divide-y divide-stone-100 border-t border-stone-200">
                    {indexedArtForms.map((af) => {
                      const afRoute = getArtopediaDisciplinePath(
                        af.primaryVolumeSlug,
                        af.slug
                      );
                      return (
                        <li key={af.id} className="py-3 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <a
                              href={afRoute}
                              onClick={(e) => {
                                e.preventDefault();
                                onSelectDiscipline(af.primaryVolumeSlug, af.slug);
                              }}
                              className="text-sm font-bold text-[#0B1E38] hover:text-[#0E7490] transition-colors"
                            >
                              {af.title}
                            </a>
                            <p className="text-xs text-stone-500 font-mono mt-0.5">
                              {af.level} · {af.id}
                            </p>
                          </div>
                          <a
                            href={afRoute}
                            onClick={(e) => {
                              e.preventDefault();
                              onSelectDiscipline(af.primaryVolumeSlug, af.slug);
                            }}
                            className="text-xs font-bold uppercase tracking-[0.14em] text-[#0E7490] hover:underline shrink-0"
                          >
                            Explore
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <ResearchPlaceholderBox
                    label="Research Placeholder — Related Art Forms"
                    description="Verified art-form classifications linked to this discipline have not yet been compiled. Curated art-form entries will appear here as the taxonomy expands."
                  />
                )}
              </section>

              <section
                aria-labelledby="related-techniques-heading"
                className="bg-white border border-stone-200/90 p-6 sm:p-7 space-y-4"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                  <CornerDownRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Methods &amp; Craft</span>
                </div>
                <h2
                  id="related-techniques-heading"
                  className="fredericka-the-great-regular font-fredericka text-2xl text-[#0B1E38]"
                >
                  Related Techniques
                </h2>

                {indexedTechniques.length > 0 ? (
                  <ul className="divide-y divide-stone-100 border-t border-stone-200">
                    {indexedTechniques.map((tech) => {
                      const techRoute = getArtopediaDisciplinePath(
                        tech.primaryVolumeSlug,
                        tech.slug
                      );
                      return (
                        <li
                          key={tech.id}
                          className="py-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <a
                              href={techRoute}
                              onClick={(e) => {
                                e.preventDefault();
                                onSelectDiscipline(tech.primaryVolumeSlug, tech.slug);
                              }}
                              className="text-sm font-bold text-[#0B1E38] hover:text-[#0E7490] transition-colors"
                            >
                              {tech.title}
                            </a>
                            <p className="text-xs text-stone-500 font-mono mt-0.5">
                              {tech.level} · {tech.id}
                            </p>
                          </div>
                          <a
                            href={techRoute}
                            onClick={(e) => {
                              e.preventDefault();
                              onSelectDiscipline(tech.primaryVolumeSlug, tech.slug);
                            }}
                            className="text-xs font-bold uppercase tracking-[0.14em] text-[#0E7490] hover:underline shrink-0"
                          >
                            Explore
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <ResearchPlaceholderBox
                    label="Research Placeholder — Related Techniques"
                    description="Studio techniques, technical methodologies, and craft processes for this discipline are scheduled for editorial compilation in the next phase."
                  />
                )}
              </section>
            </div>

            {/* =============================================================== */}
            {/* COUNTRY & REGIONAL ASSOCIATIONS                                 */}
            {/* =============================================================== */}
            <section
              aria-labelledby="country-associations-heading"
              className="bg-white border border-stone-200/90 p-6 sm:p-8 lg:p-10 space-y-4"
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
                <Globe2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Geographic &amp; Cultural Attribution</span>
              </div>
              <h2
                id="country-associations-heading"
                className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B1E38]"
              >
                Country and Regional Associations
              </h2>

              {discipline.countryAssociations.length > 0 ? (
                <ul className="flex flex-wrap gap-3 text-sm text-[#0B1E38]">
                  {discipline.countryAssociations.map((country) => (
                    <li
                      key={country}
                      className="border border-stone-200 bg-[#FAF9F6] px-3.5 py-1.5 font-medium"
                    >
                      {country}
                    </li>
                  ))}
                </ul>
              ) : (
                <ResearchPlaceholderBox
                  label="Research Placeholder — Country & Cultural Associations Pending"
                  description="Artopedia's data model supports multiple country and cultural associations per record without duplicating entries. Verified geographical attributions will be populated once scholarly research is reviewed."
                />
              )}
            </section>

            {/* =============================================================== */}
            {/* RELATED ENCYCLOPEDIA SUBJECTS & CROSS-VOLUME DISCIPLINES        */}
            {/* =============================================================== */}
            <section
              aria-labelledby="related-subjects-heading"
              className="bg-white border border-stone-200/90 p-6 sm:p-8 lg:p-10 space-y-6"
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
                  <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Cross-Volume &amp; Encyclopedia Connections</span>
                </div>
                <h2
                  id="related-subjects-heading"
                  className="mt-1.5 fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B1E38]"
                >
                  Related Encyclopedia Subjects
                </h2>
              </div>

              {/* Associated Volumes (Primary + Shared Related Volumes) */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-stone-500">
                  Associated Encyclopedia Volumes
                </h3>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[parentVolume, ...relatedVolumes].map((vol, index) => (
                    <a
                      key={vol.id}
                      href={vol.routePath}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectVolume(vol.slug);
                      }}
                      className="group flex items-center justify-between gap-3 border border-stone-200 bg-[#FAF9F6] px-4 py-3 hover:border-[#0B1E38]/40 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ArtopediaVolumeIcon
                          icon={vol.icon}
                          className="h-4 w-4 text-[#0E7490] shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500">
                            {index === 0 ? 'Primary Volume' : 'Related Volume'} · {vol.volumeNumber}
                          </span>
                          <span className="block text-sm font-bold text-[#0B1E38] group-hover:text-[#0E7490] truncate">
                            {vol.title}
                          </span>
                        </div>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 text-stone-400 group-hover:text-[#0E7490] shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                  ))}
                </div>
              </div>

              {/* Cross-Volume Related Disciplines */}
              {(crossVolumeDisciplines.length > 0 || sameVolumeDisciplines.length > 0) && (
                <div className="pt-5 border-t border-stone-200">
                  <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-stone-500">
                    Related Disciplines Across Artopedia
                  </h3>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[...crossVolumeDisciplines, ...sameVolumeDisciplines].map((rel) => {
                      const relVol = volumeById.get(rel.primaryVolumeId);
                      const relRoute = getArtopediaDisciplinePath(
                        rel.primaryVolumeSlug,
                        rel.slug
                      );
                      return (
                        <a
                          key={rel.id}
                          href={relRoute}
                          onClick={(e) => {
                            e.preventDefault();
                            onSelectDiscipline(rel.primaryVolumeSlug, rel.slug);
                          }}
                          className="group flex items-center justify-between gap-3 border border-stone-200 bg-white px-4 py-3 hover:border-[#0E7490] transition-colors"
                        >
                          <div className="min-w-0">
                            <span className="block text-[11px] font-mono text-stone-500 truncate">
                              {rel.level} · {relVol ? `${relVol.volumeNumber} (${relVol.shortTitle})` : rel.primaryVolumeSlug}
                            </span>
                            <span className="block text-sm font-bold text-[#0B1E38] group-hover:text-[#0E7490] truncate">
                              {rel.title}
                            </span>
                          </div>
                          <ArrowRight
                            className="h-3.5 w-3.5 text-stone-400 group-hover:text-[#0E7490] shrink-0"
                            aria-hidden="true"
                          />
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            {/* =============================================================== */}
            {/* EXPLORE RELATED KNOWLEDGE & INTERACTIVE KNOWLEDGE MAP           */}
            {/* =============================================================== */}
            <ArtopediaRelatedKnowledge
              recordId={discipline.id}
              recordTitle={discipline.title}
              onNavigateNode={(node) => {
                if (onNavigateKnowledgeNode) {
                  onNavigateKnowledgeNode(node);
                } else if (node.target.kind === 'volume') {
                  onSelectVolume(node.target.volumeSlug);
                } else if (node.target.kind === 'discipline') {
                  onSelectDiscipline(node.target.volumeSlug, node.target.disciplineSlug);
                } else if (node.target.kind === 'article') {
                  onSelectArticle(node.target.articleSlug);
                }
              }}
              onOpenRelationshipManager={onOpenRelationshipManager}
              onExploreCountriesDirectory={onExploreCountriesDirectory}
              onExploreGlobalSearch={onExploreGlobalSearch}
            />

            {/* =============================================================== */}
            {/* ACADEMIC RESEARCH STATUS                                        */}
            {/* =============================================================== */}
            <section
              aria-labelledby="academic-research-status-heading"
              className="bg-[#FAF9F6] border border-stone-300/90 p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#9A5B32]">
                  <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Academic Research Status</span>
                </div>
                <span className="text-xs font-bold text-[#0B1E38]">
                  {discipline.researchStatus}
                </span>
              </div>

              <h2
                id="academic-research-status-heading"
                className="mt-2.5 text-lg font-bold text-[#0B1E38]"
              >
                Initial Starting Taxonomy Record
              </h2>
              <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
                This page defines the canonical taxonomy identity, parent-child placement, and cross-volume connections for <strong className="text-[#0B1E38]">{discipline.title}</strong> ({discipline.id}). The current classification list is a non-exhaustive starting framework; full peer-reviewed academic articles, historical essays, artist biographies, verified country associations, and bibliographic references will be authored and published in upcoming Artopedia editorial phases.
              </p>

              <div className="mt-5 pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={parentVolume.routePath}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectVolume(parentVolume.slug);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Return to {parentVolume.title}</span>
                </a>
                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href={getArtopediaArticlePath(previewArticle.slug)}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectArticle(previewArticle.slug);
                    }}
                    className="inline-flex items-center gap-1.5 bg-[#0B1E38] hover:bg-[#071A48] px-3.5 py-2 text-xs font-bold uppercase tracking-[0.13em] text-white onboarding-white-text transition-colors"
                  >
                    <span>Preview 16-Section Article Template</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={ARTOPEDIA_BASE_PATH}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateArtopediaHome();
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0E7490] hover:underline"
                  >
                    <span>All 15 Volumes</span>
                  </a>
                </div>
              </div>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
};
