import React, { useState } from 'react';
import { AlertCircle, ShieldCheck, WifiOff } from 'lucide-react';
import type { AoAnalyticsDashboardPayload } from '../../../types/aoAnalyticsTypes';
import { formatAdminDate, formatAdminDateTime, formatINR } from '../adminTypes';
import {
  HorizontalBarBreakdown,
  InteractiveGeoBubbleMap,
  KpiCardGrid,
  LifecycleFunnelChart,
  MetricIntegrityText,
  SectionHeader,
  SvgTrendChart,
} from './AnalyticsCharts';

export const ContentModuleView: React.FC<{
  data: NonNullable<AoAnalyticsDashboardPayload['content']>;
}> = ({ data }) => (
  <div className="space-y-6">
    <SectionHeader
      title="Content & Community Analytics"
      subtitle="Portfolio creations across visual/audio/video/writing media, community posts, Circles, Awards nominations, and platform moderation/feedback queues."
      integrity="aggregated"
    />

    <KpiCardGrid kpis={data.kpis} columns={4} />

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <HorizontalBarBreakdown
        title="Creations by Media Format"
        rows={data.byMediaType}
      />
      <HorizontalBarBreakdown
        title="Posts by Community Type"
        rows={data.byPostType}
      />
      <HorizontalBarBreakdown
        title="Content Volume by Discipline"
        rows={data.byCategory}
        limit={10}
      />
      <HorizontalBarBreakdown
        title="Moderation & Community Queues"
        rows={data.moderationAndQueues}
      />
    </div>

    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200">
        <h3 className="text-sm font-bold text-slate-900">Top Community Posts</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500">
              <th className="py-2.5 px-4">Post ID</th>
              <th className="py-2.5 px-4">Type</th>
              <th className="py-2.5 px-4">Discipline</th>
              <th className="py-2.5 px-4 text-right">Likes</th>
              <th className="py-2.5 px-4 text-right">Comments</th>
              <th className="py-2.5 px-4 text-right">Reach</th>
              <th className="py-2.5 px-4">Published</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.topPosts.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-slate-400">
                  No posts match active filters.
                </td>
              </tr>
            ) : (
              data.topPosts.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-4 font-mono text-slate-700">{p.id}</td>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">{p.postType}</td>
                  <td className="py-2.5 px-4 text-slate-600">{p.category}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold">
                    {p.likesCount}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                    {p.commentsCount}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                    {p.reachCount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-500">
                    {formatAdminDate(p.createdAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export const MarketingModuleView: React.FC<{
  data: NonNullable<AoAnalyticsDashboardPayload['marketing']>;
}> = ({ data }) => (
  <div className="space-y-6">
    <SectionHeader
      title="Marketing & Acquisition Analytics"
      subtitle="UTM source/medium/campaign attribution, referral hosts, top landing pages, and visitor-to-registration conversion."
      integrity="real_time"
    />

    {!data.paidAdsStatus.connected && (
      <div className="rounded-xl border border-rose-200 bg-rose-50/60 px-4 py-3 flex items-start gap-3 text-xs text-rose-950">
        <WifiOff className="h-4 w-4 text-rose-700 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Paid Ad Spend / CAC / ROAS — Not Connected: </span>
          <span>{data.paidAdsStatus.message}</span>
        </div>
      </div>
    )}

    <KpiCardGrid kpis={data.kpis} columns={4} />

    <SvgTrendChart
      title="Tracked Visitor Sessions vs Registrations"
      subtitle="Daily unique session starts paired with onboarding/signup conversions"
      points={data.acquisitionTrend}
      primaryLabel="Unique Sessions"
      secondaryLabel="Signups"
    />

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <HorizontalBarBreakdown
        title="UTM Sources"
        rows={data.utmSources}
      />
      <HorizontalBarBreakdown
        title="UTM Mediums"
        rows={data.utmMediums}
      />
      <HorizontalBarBreakdown
        title="Active Campaigns (utm_campaign)"
        rows={data.utmCampaigns}
        emptyText="No UTM campaign parameters captured in this period."
      />
      <HorizontalBarBreakdown
        title="Top External Referrers"
        rows={data.topReferrers}
        emptyText="No external referral domains recorded in this period."
      />
    </div>

    <HorizontalBarBreakdown
      title="Top First-Touch Landing Paths"
      rows={data.topLandingPages}
      limit={12}
    />
  </div>
);

export const FeaturesModuleView: React.FC<{
  data: NonNullable<AoAnalyticsDashboardPayload['features']>;
}> = ({ data }) => (
  <div className="space-y-6">
    <SectionHeader
      title="Feature Usage Analytics"
      subtitle="Module-level adoption rates and unique actor penetration across Discover, Circles, AO Mart, Direct Chat, Prime, Art Schools, and Artopedia."
      integrity="real_time"
    />

    <KpiCardGrid kpis={data.kpis} columns={4} />

    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200">
        <h3 className="text-sm font-bold text-slate-900">Feature Adoption Matrix</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Shows genuine tracked interaction counts and unique actor share against active profiles
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500">
              <th className="py-2.5 px-4">Platform Feature</th>
              <th className="py-2.5 px-4">Module</th>
              <th className="py-2.5 px-4 text-right">Events</th>
              <th className="py-2.5 px-4 text-right">Unique Actors</th>
              <th className="py-2.5 px-4 text-right">Member Adoption</th>
              <th className="py-2.5 px-4">Data Basis</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.adoptionMatrix.map((row) => (
              <tr key={row.feature} className="hover:bg-slate-50/60">
                <td className="py-2.5 px-4 font-bold text-slate-900">{row.feature}</td>
                <td className="py-2.5 px-4 text-slate-600">{row.module}</td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold">
                  {row.eventsCount.toLocaleString('en-IN')}
                </td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                  {row.uniqueActors.toLocaleString('en-IN')}
                </td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold text-[#0A2566]">
                  {row.adoptionPct}%
                </td>
                <td className="py-2.5 px-4">
                  <MetricIntegrityText status={row.integrity} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export const GeographyModuleView: React.FC<{
  data: NonNullable<AoAnalyticsDashboardPayload['geography']>;
}> = ({ data }) => {
  const [geoTab, setGeoTab] = useState<'countries' | 'regions' | 'cities'>('countries');

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Geographic Analytics"
        subtitle="Global footprint by country, state/region, and city across artists, art schools, explorers, AO Mart activity, and recorded revenue."
        integrity="aggregated"
      />

      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex items-start gap-3 text-xs text-slate-700">
        <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
        <span>{data.privacyNote}</span>
      </div>

      <KpiCardGrid kpis={data.kpis} columns={4} />

      <InteractiveGeoBubbleMap countries={data.countries} />

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4 flex-wrap">
          <h3 className="text-sm font-bold text-slate-900">Regional Breakdown</h3>
          <div className="flex items-center gap-1.5 text-xs">
            {(
              [
                { id: 'countries', label: `Countries (${data.countries.length})` },
                { id: 'regions', label: `States / Regions (${data.regions.length})` },
                { id: 'cities', label: `Cities (${data.cities.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setGeoTab(t.id)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                  geoTab === t.id
                    ? 'bg-[#0A2566] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {geoTab === 'countries' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500">
                  <th className="py-2.5 px-4">Country</th>
                  <th className="py-2.5 px-4 text-right">Total</th>
                  <th className="py-2.5 px-4 text-right">Artists</th>
                  <th className="py-2.5 px-4 text-right">Schools</th>
                  <th className="py-2.5 px-4 text-right">Explorers</th>
                  <th className="py-2.5 px-4 text-right">Students</th>
                  <th className="py-2.5 px-4 text-right">Mart Items</th>
                  <th className="py-2.5 px-4 text-right">Mart GMV</th>
                  <th className="py-2.5 px-4 text-right">AO Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.countries.map((c) => (
                  <tr key={c.country} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-4 font-bold text-slate-900">{c.country}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold">
                      {c.totalProfiles}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{c.artists}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{c.schools}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{c.explorers}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{c.students}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{c.martListings}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                      {formatINR(c.martGmvINR)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold text-[#0A2566]">
                      {formatINR(c.aoRevenueINR)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-5">
            <HorizontalBarBreakdown
              title={geoTab === 'regions' ? 'Top States & Regions' : 'Top Cities & Towns'}
              rows={geoTab === 'regions' ? data.regions : data.cities}
              limit={20}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export const RetentionModuleView: React.FC<{
  data: NonNullable<AoAnalyticsDashboardPayload['retention']>;
}> = ({ data }) => (
  <div className="space-y-6">
    <SectionHeader
      title="Retention, Conversion & Lifecycle Funnel"
      subtitle="End-to-end member lifecycle funnel, AO Mart checkout funnel, and weekly cohort retention tracking."
      integrity="real_time"
    />

    <KpiCardGrid kpis={data.kpis} columns={4} />

    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div className="xl:col-span-2">
        <LifecycleFunnelChart
          title="9-Stage ArtistOcean Lifecycle Funnel"
          subtitle="Tracks progression from Visitor Session -> Profile Onboarding -> Verification & Portfolio -> Prime & Commerce"
          stages={data.lifecycleFunnel}
        />
      </div>

      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-slate-900">AO Mart Buyer Funnel</h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Store/item browse to cart & completed order conversion
          </p>
          <div className="space-y-3">
            {data.martFunnel.map((m) => (
              <div key={m.stage} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">{m.stage}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900">
                    {m.count}{' '}
                    <span className="text-slate-400 font-normal">({m.conversionPct}%)</span>
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: `${Math.max(2, Math.min(100, m.conversionPct))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">Weekly Cohort Retention</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Return activity in Week 1, Week 2, and Week 4 post-registration
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500">
                  <th className="py-2 px-3.5">Cohort</th>
                  <th className="py-2 px-3 text-right">Size</th>
                  <th className="py-2 px-3 text-right">W1</th>
                  <th className="py-2 px-3 text-right">W2</th>
                  <th className="py-2 px-3 text-right">W4</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                {data.cohorts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center font-sans text-slate-400">
                      Cohort metrics populate as members register across multiple weeks.
                    </td>
                  </tr>
                ) : (
                  data.cohorts.map((c) => (
                    <tr key={c.cohortLabel}>
                      <td className="py-2 px-3.5 font-semibold text-slate-900">{c.cohortLabel}</td>
                      <td className="py-2 px-3 text-right">{c.size}</td>
                      <td className="py-2 px-3 text-right">
                        {c.week1Pct === null ? '—' : `${c.week1Pct}%`}
                      </td>
                      <td className="py-2 px-3 text-right">
                        {c.week2Pct === null ? '—' : `${c.week2Pct}%`}
                      </td>
                      <td className="py-2 px-3 text-right">
                        {c.week4Pct === null ? '—' : `${c.week4Pct}%`}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export const ArtopediaIntegrationModuleView: React.FC<{
  data: NonNullable<AoAnalyticsDashboardPayload['artopedia']>;
}> = ({ data }) => (
  <div className="space-y-6">
    <SectionHeader
      title="Artopedia Analytics Integration"
      subtitle="Live integration with Artopedia CMS, 15-volume academic research pipeline, contributor ecosystem, and centralised SEO crawl audit."
      integrity="aggregated"
    />

    <KpiCardGrid kpis={data.kpis} columns={4} />

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <HorizontalBarBreakdown
        title="Article Editorial Workflow Stages"
        rows={data.articleStages}
      />
      <HorizontalBarBreakdown
        title="Verified & Active Contributor Categories"
        rows={data.contributorCategories}
        emptyText="No contributor specializations registered yet."
      />
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Artopedia SEO Indexability Audit</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Computed directly from live Artopedia SEO metadata & article records
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 font-mono tabular-nums text-xs">
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <div className="font-sans text-[11px] text-slate-500">Pages Audited</div>
            <div className="text-lg font-extrabold text-slate-900 mt-0.5">
              {data.seoSummary.totalPagesAudited}
            </div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <div className="font-sans text-[11px] text-slate-500">Indexable</div>
            <div className="text-lg font-extrabold text-emerald-700 mt-0.5">
              {data.seoSummary.indexableCount}
            </div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <div className="font-sans text-[11px] text-slate-500">Noindex Held</div>
            <div className="text-lg font-extrabold text-slate-700 mt-0.5">
              {data.seoSummary.noindexCount}
            </div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <div className="font-sans text-[11px] text-slate-500">Metadata Issues</div>
            <div
              className={`text-lg font-extrabold mt-0.5 ${
                data.seoSummary.issuesCount > 0 ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {data.seoSummary.issuesCount}
            </div>
          </div>
        </div>
      </div>
    </div>

    {data.articleProduction && (
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Academic Article Production Engine Pipeline</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Live status across planned subjects, source discovery gates, editorial reviews, and citation audits
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs font-mono tabular-nums">
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <div className="font-sans text-[11px] text-slate-500">Article Plans</div>
            <div className="text-base font-extrabold text-slate-900 mt-0.5">{data.articleProduction.plansTotal}</div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <div className="font-sans text-[11px] text-slate-500">Source Discovery</div>
            <div className="text-base font-extrabold text-slate-800 mt-0.5">{data.articleProduction.sourceDiscoveryNeeded}</div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <div className="font-sans text-[11px] text-slate-500">Ready to Draft</div>
            <div className="text-base font-extrabold text-[#0A2566] mt-0.5">{data.articleProduction.readyForDrafting}</div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <div className="font-sans text-[11px] text-slate-500">In Drafting / Review</div>
            <div className="text-base font-extrabold text-slate-900 mt-0.5">
              {data.articleProduction.inDrafting +
                data.articleProduction.academicReview +
                data.articleProduction.culturalReview +
                data.articleProduction.editorialReview}
            </div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <div className="font-sans text-[11px] text-slate-500">Published / Restricted</div>
            <div className="text-base font-extrabold text-emerald-700 mt-0.5">
              {data.articleProduction.published} / {data.articleProduction.restricted}
            </div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <div className="font-sans text-[11px] text-slate-500">Citation Warnings</div>
            <div
              className={`text-base font-extrabold mt-0.5 ${
                data.articleProduction.incompleteCitationsCount > 0 ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {data.articleProduction.incompleteCitationsCount}
            </div>
          </div>
        </div>
      </div>
    )}

    {data.countryProgrammeSummary && (
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Global 195-Country Arts Documentation Programme
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              195 sovereign states ({data.countryProgrammeSummary.separateGeographicEntities} dependent/associated territories tracked separately)
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-600">
            {data.countryProgrammeSummary.researchInitiated}/{data.countryProgrammeSummary.totalCountries} initiated ·{' '}
            {data.countryProgrammeSummary.dossiersCompleted} completed ·{' '}
            {data.countryProgrammeSummary.countriesWithPublishedArticles} published
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-mono tabular-nums">
          {data.countryProgrammeSummary.regionBreakdown.map((reg) => (
            <div key={reg.macroRegion} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
              <div className="font-sans font-bold text-slate-800 truncate">{reg.macroRegion}</div>
              <div className="text-base font-extrabold text-[#0A2566] mt-0.5">
                {reg.initiated}/{reg.totalCountries}
              </div>
              <div className="font-sans text-[11px] text-slate-500 mt-0.5">
                {reg.published} pub · {reg.batchStatus.replace(/_/g, ' ')}
              </div>
            </div>
          ))}
        </div>
      </div>
    )}

    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200">
        <h3 className="text-sm font-bold text-slate-900">
          15-Volume Encyclopedia Research & Publication Coverage
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500">
              <th className="py-2.5 px-4">Volume</th>
              <th className="py-2.5 px-4 text-right">Research Dossiers</th>
              <th className="py-2.5 px-4 text-right">Research Completed</th>
              <th className="py-2.5 px-4 text-right">Articles Total</th>
              <th className="py-2.5 px-4 text-right">Published</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.volumeReadiness.map((v) => (
              <tr key={v.volumeId} className="hover:bg-slate-50/60">
                <td className="py-2.5 px-4 font-bold text-slate-900">{v.title}</td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums">{v.researchTotal}</td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums text-emerald-700 font-semibold">
                  {v.researchCompleted}
                </td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums">{v.articlesCount}</td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold text-[#0A2566]">
                  {v.publishedCount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export const OperationsModuleView: React.FC<{
  data: NonNullable<AoAnalyticsDashboardPayload['operations']>;
}> = ({ data }) => {
  const uptimeHours = (data.runtimeHealth.uptimeSeconds / 3600).toFixed(2);
  return (
    <div className="space-y-6">
      <SectionHeader
        title="AO Operational Analytics"
        subtitle="Restricted to Technical Admin & Super Admin. Real-time server latency, memory health, runtime JSON storage footprint, and application/API failure log."
        integrity="real_time"
      />

      <KpiCardGrid kpis={data.kpis} columns={4} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] text-slate-500">Process Uptime</div>
          <div className="font-mono text-lg font-extrabold text-slate-900 mt-1 tabular-nums">
            {uptimeHours} hrs
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] text-slate-500">Node Runtime</div>
          <div className="font-mono text-lg font-extrabold text-slate-900 mt-1">
            {data.runtimeHealth.nodeVersion}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] text-slate-500">Heap / RSS Memory</div>
          <div className="font-mono text-lg font-extrabold text-slate-900 mt-1 tabular-nums">
            {data.runtimeHealth.memoryHeapUsedMB} / {data.runtimeHealth.memoryRssMB} MB
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] text-slate-500">Avg API Latency</div>
          <div className="font-mono text-lg font-extrabold text-slate-900 mt-1 tabular-nums">
            {data.runtimeHealth.avgTrackedApiLatencyMs !== null
              ? `${data.runtimeHealth.avgTrackedApiLatencyMs} ms`
              : '—'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HorizontalBarBreakdown
          title="Tracked Operational Incidents by Category"
          rows={data.incidentsByCategory}
          emptyText="Zero operational errors or failure incidents recorded."
        />

        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">Runtime Persistence Storage</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Actual disk usage of files in .ao-runtime-data/
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500">
                  <th className="py-2.5 px-4">Store File</th>
                  <th className="py-2.5 px-4 text-right">Size</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {data.storageFootprint.map((f) => (
                  <tr key={f.fileName}>
                    <td className="py-2.5 px-4 text-slate-800">{f.fileName}</td>
                    <td className="py-2.5 px-4 text-right font-bold text-slate-900 tabular-nums">
                      {f.formattedSize}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-slate-500" />
          <h3 className="text-sm font-bold text-slate-900">Recent Operational Incidents</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500">
                <th className="py-2.5 px-4">Timestamp</th>
                <th className="py-2.5 px-4">Severity</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4">Source</th>
                <th className="py-2.5 px-4">Diagnostic Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.recentIncidents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No errors or failed operational events recorded in the selected window.
                  </td>
                </tr>
              ) : (
                data.recentIncidents.map((inc) => (
                  <tr key={inc.id} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-4 font-mono text-slate-500 whitespace-nowrap">
                      {formatAdminDateTime(inc.timestamp)}
                    </td>
                    <td className="py-2.5 px-4">
                      <span
                        className={
                          inc.severity === 'critical'
                            ? 'text-rose-700 font-bold uppercase'
                            : inc.severity === 'warning'
                            ? 'text-amber-700 font-semibold uppercase'
                            : 'text-slate-600 uppercase'
                        }
                      >
                        {inc.severity}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-700">{inc.category}</td>
                    <td className="py-2.5 px-4 font-mono text-slate-600">{inc.source}</td>
                    <td className="py-2.5 px-4 text-slate-800 max-w-md truncate">{inc.message}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
