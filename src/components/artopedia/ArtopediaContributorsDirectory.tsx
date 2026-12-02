import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ExternalLink,
  Globe2,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  CMS_CONTRIBUTOR_CATEGORY_LABELS,
  CMS_RECOGNITION_LABELS,
  CMS_VERIFICATION_CATEGORY_LABELS,
  type CmsContributorCategory,
  type CmsContributorVerificationCategory,
  type CmsInstitutionRecord,
  type PublicContributorSummary,
} from '../../types/artopediaCmsTypes';
import { artopediaCmsApi } from '../../services/artopediaCmsApi';
import {
  ALL_DISCIPLINE_RECORDS,
  ARTOPEDIA_VOLUMES_CONFIG,
  getArtopediaArticlePath,
} from '../../data/artopediaData';

interface Props {
  selectedSlug: string | null;
  onNavigate: (path: string) => void;
  onOpenContributorDashboard: () => void;
}

export const ArtopediaContributorsDirectory: React.FC<Props> = ({
  selectedSlug,
  onNavigate,
  onOpenContributorDashboard,
}) => {
  const [contributors, setContributors] = useState<PublicContributorSummary[]>([]);
  const [institutions, setInstitutions] = useState<CmsInstitutionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CmsContributorCategory | 'all'>('all');
  const [countryFilter, setCountryFilter] = useState('all');
  const [disciplineFilter, setDisciplineFilter] = useState('all');
  const [badgeFilter, setBadgeFilter] = useState<CmsContributorVerificationCategory | 'all'>('all');
  const [institutionFilter, setInstitutionFilter] = useState('all');

  useEffect(() => {
    let active = true;
    setLoading(true);
    artopediaCmsApi
      .getPublicContributorsDirectory()
      .then((res) => {
        if (!active) return;
        setContributors(res.contributors || []);
        setInstitutions(res.verifiedInstitutions || []);
        setError(null);
      })
      .catch((err: any) => {
        if (active) setError(err?.message || 'Unable to load contributors directory.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedSlug]);

  const activeProfile = useMemo(() => {
    if (!selectedSlug) return null;
    const target = selectedSlug.toLowerCase();
    return (
      contributors.find(
        (c) => c.slug.toLowerCase() === target || c.id.toLowerCase() === target
      ) || null
    );
  }, [contributors, selectedSlug]);

  const distinctCountries = useMemo(() => {
    const set = new Set<string>();
    for (const c of contributors) {
      if (c.country) set.add(c.country);
    }
    return Array.from(set).sort();
  }, [contributors]);

  const filteredContributors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contributors.filter((c) => {
      if (categoryFilter !== 'all' && !c.categories.includes(categoryFilter)) return false;
      if (countryFilter !== 'all' && c.country !== countryFilter) return false;
      if (disciplineFilter !== 'all' && !c.disciplineIds.includes(disciplineFilter)) return false;
      if (badgeFilter !== 'all' && !c.approvedVerifications.includes(badgeFilter)) return false;
      if (institutionFilter !== 'all' && c.verifiedInstitution?.id !== institutionFilter) return false;
      if (!q) return true;
      const haystack = [
        c.fullName,
        c.professionalDesignation,
        c.country,
        c.region,
        c.institutionOrOrganisation,
        ...c.expertiseAreas,
        ...c.categories.map((cat) => CMS_CONTRIBUTOR_CATEGORY_LABELS[cat]),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [
    contributors,
    query,
    categoryFilter,
    countryFilter,
    disciplineFilter,
    badgeFilter,
    institutionFilter,
  ]);

  const getDisciplineTitle = (id: string) =>
    ALL_DISCIPLINE_RECORDS.find((d) => d.id === id)?.title || id;

  const getVolumeTitle = (id: string) =>
    ARTOPEDIA_VOLUMES_CONFIG.find((v) => v.id === id)?.title || id;

  // -------------------------------------------------------------------------
  // SINGLE PUBLIC CONTRIBUTOR PROFILE VIEW (/artopedia/contributors/:slug)
  // -------------------------------------------------------------------------
  if (selectedSlug) {
    if (loading) {
      return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 text-center text-stone-600">
          Loading contributor record…
        </div>
      );
    }
    if (!activeProfile) {
      return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
          <button
            type="button"
            onClick={() => onNavigate('/artopedia/contributors')}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-700 hover:text-stone-950 mb-6 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Contributors Directory
          </button>
          <div className="bg-white border border-stone-200 rounded-xl p-8">
            <h1 className="font-serif text-2xl font-bold text-stone-900 mb-2">
              Contributor Profile Unavailable
            </h1>
            <p className="text-sm text-stone-600">
              This profile may be private, awaiting verification review, or no longer listed in the public directory.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/artopedia/contributors')}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-700 hover:text-stone-950 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            All Artopedia Contributors
          </button>
          <button
            type="button"
            onClick={onOpenContributorDashboard}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-stone-900 text-amber-50 text-xs font-semibold hover:bg-stone-800 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Contributor Workspace
          </button>
        </div>

        {/* Hero Identity Card */}
        <section className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="w-24 h-24 rounded-xl bg-stone-100 border border-stone-200 overflow-hidden shrink-0 flex items-center justify-center">
              {activeProfile.profilePhoto ? (
                <img
                  src={activeProfile.profilePhoto}
                  alt={activeProfile.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-serif text-3xl font-bold text-stone-700">
                  {activeProfile.fullName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0 space-y-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-800">
                  Artopedia Global Contributor Profile
                </p>
                <h1 className="font-serif text-3xl font-bold text-stone-950 mt-1">
                  {activeProfile.fullName}
                </h1>
                {activeProfile.professionalDesignation && (
                  <p className="text-sm font-medium text-stone-700 mt-1">
                    {activeProfile.professionalDesignation}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stone-600">
                {(activeProfile.country || activeProfile.region) && (
                  <span className="inline-flex items-center gap-1.5">
                    <Globe2 className="w-3.5 h-3.5 text-stone-500" />
                    {[activeProfile.country, activeProfile.region].filter(Boolean).join(' · ')}
                  </span>
                )}
                {activeProfile.institutionOrOrganisation && (
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-stone-500" />
                    {activeProfile.institutionOrOrganisation}
                  </span>
                )}
                {activeProfile.orcidId && (
                  <a
                    href={`https://orcid.org/${activeProfile.orcidId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-amber-800 hover:underline font-medium"
                  >
                    ORCID: {activeProfile.orcidId}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {activeProfile.portfolioOrWebsite && (
                  <a
                    href={activeProfile.portfolioOrWebsite}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-stone-800 hover:underline font-medium"
                  >
                    Academic / Portfolio Website
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {/* Verified Credentials (Strictly Server-Approved Only) */}
              {activeProfile.approvedVerifications.length > 0 && (
                <div className="pt-2 flex flex-wrap gap-2">
                  {activeProfile.approvedVerifications.map((ver) => (
                    <span
                      key={ver}
                      title={CMS_VERIFICATION_CATEGORY_LABELS[ver].description}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs font-semibold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                      {CMS_VERIFICATION_CATEGORY_LABELS[ver].label}
                    </span>
                  ))}
                </div>
              )}

              {/* Categories (crisp rectangular tags) */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeProfile.categories.map((cat) => (
                  <span
                    key={cat}
                    className="px-2.5 py-0.5 rounded border border-stone-300 bg-stone-50 text-stone-800 text-xs font-medium"
                  >
                    {CMS_CONTRIBUTOR_CATEGORY_LABELS[cat]}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {activeProfile.biography && (
            <div className="mt-6 pt-6 border-t border-stone-200">
              <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                Biography & Scholarly Background
              </h2>
              <p className="text-sm leading-relaxed text-stone-800 whitespace-pre-line">
                {activeProfile.biography}
              </p>
            </div>
          )}
        </section>

        {/* Two-column Academic Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <h2 className="font-serif text-lg font-bold text-stone-900">
              Expertise & Disciplines
            </h2>
            {activeProfile.expertiseAreas.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                  Areas of Expertise
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeProfile.expertiseAreas.map((area) => (
                    <span
                      key={area}
                      className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-950 text-xs"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {activeProfile.disciplineIds.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                  Artopedia Disciplines Covered
                </p>
                <ul className="space-y-1 text-sm text-stone-800">
                  {activeProfile.disciplineIds.map((dId) => (
                    <li key={dId} className="flex items-center gap-2">
                      <BookOpen className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>{getDisciplineTitle(dId)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {activeProfile.researchInterests && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                  Research Interests
                </p>
                <p className="text-sm text-stone-700">{activeProfile.researchInterests}</p>
              </div>
            )}
            {activeProfile.preferredLanguages.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                  Research & Working Languages
                </p>
                <p className="text-sm text-stone-800">
                  {activeProfile.preferredLanguages.join(', ')}
                </p>
              </div>
            )}
          </section>

          <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <h2 className="font-serif text-lg font-bold text-stone-900">
              Qualifications & Institutional Links
            </h2>
            {activeProfile.academicQualifications && (
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                    Academic Qualifications
                  </p>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-stone-600">
                    {activeProfile.approvedVerifications.includes('academic_verified')
                      ? 'Independently Verified'
                      : 'Contributor-Declared'}
                  </span>
                </div>
                <p className="text-sm text-stone-800">{activeProfile.academicQualifications}</p>
              </div>
            )}
            {activeProfile.professionalExperience && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                  Professional & Practice Experience
                </p>
                <p className="text-sm text-stone-700 whitespace-pre-line">
                  {activeProfile.professionalExperience}
                </p>
              </div>
            )}
            {activeProfile.verifiedInstitution && (
              <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  Verified Institutional Partner: {activeProfile.verifiedInstitution.name}
                </div>
                <p className="text-[11px] text-stone-600">
                  Official institutional partnership verified by Artopedia Editorial Board. Individual articles remain attributed to their named authors.
                </p>
              </div>
            )}
            {!activeProfile.verifiedInstitution && activeProfile.institutionOrOrganisation && (
              <p className="text-[11px] text-stone-500 italic">
                Listed affiliation ({activeProfile.institutionOrOrganisation}) indicates self-reported association and does not imply institutional endorsement.
              </p>
            )}
            {activeProfile.publicationsAndResearch.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                  Selected Publications & Exhibitions
                </p>
                <ul className="list-disc pl-4 space-y-1 text-xs text-stone-700">
                  {activeProfile.publicationsAndResearch.map((pub, idx) => (
                    <li key={idx}>{pub}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>

        {/* Recognitions */}
        {activeProfile.recognitions.length > 0 && (
          <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <h2 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-700" />
              Editorial Recognitions & Citations
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeProfile.recognitions.map((rec) => (
                <div
                  key={rec.id}
                  className="p-3.5 rounded-lg border border-amber-200 bg-amber-50/40"
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-900">
                    {CMS_RECOGNITION_LABELS[rec.category]}
                  </p>
                  <p className="text-sm font-semibold text-stone-900 mt-0.5">
                    {rec.citationTitle}
                  </p>
                  <p className="text-[11px] text-stone-600 mt-1">
                    Verified by {rec.verifiedByEditorName} · {rec.awardedAt.slice(0, 10)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Published Contributions */}
        {activeProfile.showContributionHistoryPublicly && (
          <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-lg font-bold text-stone-900">
                Published Artopedia Contributions
              </h2>
              <span className="text-xs font-semibold text-stone-600 tabular-nums">
                {activeProfile.publishedArticles.length} Published Article(s) ·{' '}
                {activeProfile.approvedSubmissionsCount} Approved Research Submission(s)
              </span>
            </div>
            {activeProfile.publishedArticles.length === 0 ? (
              <p className="text-sm text-stone-600">
                No published articles are linked publicly yet. Drafts and works in peer review remain private until editorial publication.
              </p>
            ) : (
              <div className="divide-y divide-stone-200">
                {activeProfile.publishedArticles.map((art) => (
                  <div
                    key={art.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => onNavigate(getArtopediaArticlePath(art.slug))}
                        className="font-serif text-base font-bold text-stone-900 hover:text-amber-800 text-left inline-flex items-center gap-1.5"
                      >
                        {art.title}
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                      <p className="text-xs text-stone-600">
                        {getVolumeTitle(art.volumeId)} · Role: {art.roleLabel} · Published {art.publishedAt}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // PUBLIC CONTRIBUTORS DIRECTORY INDEX (/artopedia/contributors)
  // -------------------------------------------------------------------------
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-stone-200">
        <div className="max-w-3xl space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-800">
            Artopedia Global Knowledge Network
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-950 tracking-tight">
            Global Contributors, Scholars & Practitioners
          </h1>
          <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
            Discover art historians, university scholars, traditional and indigenous knowledge bearers, practising artists, museum curators, and peer reviewers collaborating across all 15 volumes of Artopedia.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenContributorDashboard}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-stone-900 text-amber-50 text-xs font-semibold hover:bg-stone-800 transition-colors whitespace-nowrap"
          >
            <UserCheck className="w-4 h-4 text-amber-400" />
            Become a Contributor / Dashboard
          </button>
        </div>
      </div>

      {/* Filters */}
      <section className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search contributors by name, expertise, institution, or city..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-600/30"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as any)}
            className="px-3 py-2 text-sm rounded-lg border border-stone-300 bg-white"
          >
            <option value="all">All 16 Contributor Categories</option>
            {(Object.keys(CMS_CONTRIBUTOR_CATEGORY_LABELS) as CmsContributorCategory[]).map(
              (cat) => (
                <option key={cat} value={cat}>
                  {CMS_CONTRIBUTOR_CATEGORY_LABELS[cat]}
                </option>
              )
            )}
          </select>
          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-stone-300 bg-white"
          >
            <option value="all">All Countries</option>
            {distinctCountries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={badgeFilter}
            onChange={(e) => setBadgeFilter(e.target.value as any)}
            className="px-3 py-2 text-sm rounded-lg border border-stone-300 bg-white"
          >
            <option value="all">All Verification Statuses</option>
            {(
              Object.keys(
                CMS_VERIFICATION_CATEGORY_LABELS
              ) as CmsContributorVerificationCategory[]
            ).map((ver) => (
              <option key={ver} value={ver}>
                Verified: {CMS_VERIFICATION_CATEGORY_LABELS[ver].label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100 text-xs text-stone-600">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={disciplineFilter}
              onChange={(e) => setDisciplineFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded border border-stone-300 bg-white max-w-xs"
            >
              <option value="all">Filter by Art Discipline</option>
              {ALL_DISCIPLINE_RECORDS.filter((d) => d.level === 'L2').map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
            {institutions.length > 0 && (
              <select
                value={institutionFilter}
                onChange={(e) => setInstitutionFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded border border-stone-300 bg-white max-w-xs"
              >
                <option value="all">All Partner Institutions ({institutions.length})</option>
                {institutions.map((inst) => (
                  <option key={inst.id} value={inst.id}>
                    {inst.name} ({inst.country})
                  </option>
                ))}
              </select>
            )}
          </div>
          <span className="font-semibold tabular-nums">
            Showing {filteredContributors.length} of {contributors.length} Public Contributor(s)
          </span>
        </div>
      </section>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-sm text-stone-600">
          Loading Artopedia contributors directory…
        </div>
      ) : filteredContributors.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center space-y-3">
          <Users className="w-8 h-8 text-stone-400 mx-auto" />
          <h2 className="font-serif text-xl font-bold text-stone-900">
            No Public Contributors Match These Filters
          </h2>
          <p className="text-sm text-stone-600 max-w-lg mx-auto">
            Artopedia lists only real contributor profiles activated by ArtistOcean members and approved for public visibility.
          </p>
          <button
            type="button"
            onClick={onOpenContributorDashboard}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-stone-900 text-amber-50 text-xs font-semibold hover:bg-stone-800 whitespace-nowrap"
          >
            Activate Your Contributor Profile
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredContributors.map((c) => (
            <article
              key={c.id}
              className="bg-white border border-stone-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-stone-400 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-lg bg-stone-100 border border-stone-200 overflow-hidden shrink-0 flex items-center justify-center">
                    {c.profilePhoto ? (
                      <img
                        src={c.profilePhoto}
                        alt={c.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-serif text-lg font-bold text-stone-700">
                        {c.fullName.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-serif text-lg font-bold text-stone-950 truncate">
                      {c.fullName}
                    </h2>
                    {c.professionalDesignation && (
                      <p className="text-xs text-stone-600 truncate">
                        {c.professionalDesignation}
                      </p>
                    )}
                    {c.country && (
                      <p className="text-[11px] text-stone-500 mt-0.5">{c.country}</p>
                    )}
                  </div>
                </div>

                {c.approvedVerifications.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {c.approvedVerifications.map((ver) => (
                      <span
                        key={ver}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-emerald-200 bg-emerald-50 text-emerald-900 text-[11px] font-semibold"
                      >
                        <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                        {CMS_VERIFICATION_CATEGORY_LABELS[ver].label}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-1">
                  {c.categories.slice(0, 3).map((cat) => (
                    <span
                      key={cat}
                      className="px-2 py-0.5 rounded bg-stone-100 border border-stone-200 text-stone-700 text-[11px]"
                    >
                      {CMS_CONTRIBUTOR_CATEGORY_LABELS[cat]}
                    </span>
                  ))}
                </div>

                {c.biography && (
                  <p className="text-xs text-stone-700 line-clamp-3 leading-relaxed">
                    {c.biography}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2 text-xs">
                <span className="text-stone-600 tabular-nums">
                  {c.publishedArticles.length} Published Article(s)
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate(`/artopedia/contributors/${c.slug}`)}
                  className="inline-flex items-center gap-1 font-semibold text-amber-900 hover:underline whitespace-nowrap"
                >
                  View Profile
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Verified Institutional Partners */}
      {institutions.length > 0 && (
        <section className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl font-bold text-stone-900">
                Verified Institutional & Cultural Partners
              </h2>
              <p className="text-xs text-stone-600">
                Universities, museums, archives, and art schools officially verified for collaborative Artopedia research.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {institutions.map((inst) => (
              <div
                key={inst.id}
                className="p-4 rounded-xl border border-stone-200 bg-stone-50/70 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                    {inst.institutionType.replace(/_/g, ' ')}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                </div>
                <h3 className="font-serif text-base font-bold text-stone-900">{inst.name}</h3>
                <p className="text-xs text-stone-600">
                  {[inst.cityRegion, inst.country].filter(Boolean).join(', ')}
                </p>
                {inst.website && (
                  <a
                    href={inst.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 hover:underline"
                  >
                    Official Website <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
