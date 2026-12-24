import React from 'react';
import { Lock, ShieldAlert } from 'lucide-react';
import type { AoAnalyticsDashboardPayload } from '../../../types/aoAnalyticsTypes';
import { formatAdminDate, formatAdminDateTime, formatINR } from '../adminTypes';
import {
  HorizontalBarBreakdown,
  KpiCardGrid,
  MetricIntegrityText,
  SectionHeader,
  SvgTrendChart,
} from './AnalyticsCharts';

export const OverviewModuleView: React.FC<{
  data: NonNullable<AoAnalyticsDashboardPayload['overview']>;
}> = ({ data }) => (
  <div className="space-y-6">
    <SectionHeader
      title="Platform Overview"
      subtitle="Platform-wide ArtistOcean KPI scorecard across accounts, active engagement, AO Mart GMV, Prime subscriptions, and net AO revenue."
      integrity="real_time"
    />

    <KpiCardGrid kpis={data.kpis} columns={4} />

    {data.highlights.length > 0 && (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {data.highlights.map((h) => (
          <div
            key={h.label}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-500 truncate">{h.label}</div>
              <div className="font-mono text-sm font-bold text-slate-900 tabular-nums mt-0.5 truncate">
                {h.value}
              </div>
            </div>
            <MetricIntegrityText status={h.status} />
          </div>
        ))}
      </div>
    )}

    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div className="xl:col-span-2">
        <SvgTrendChart
          title="Platform Activity & Registration Trend"
          subtitle="Daily tracked interaction events paired with new profile onboarding"
          points={data.growthTrend}
          primaryLabel="Tracked Events"
          secondaryLabel="Registrations"
        />
      </div>
      <HorizontalBarBreakdown
        title="Module Activity Share"
        subtitle="Events recorded per ArtistOcean module"
        rows={data.moduleActivity}
      />
    </div>

    <HorizontalBarBreakdown
      title="Top Active Countries"
      subtitle="Registered profile distribution by coarse country location"
      rows={data.topCountries}
      limit={8}
    />
  </div>
);

export const UsersModuleView: React.FC<{
  data: NonNullable<AoAnalyticsDashboardPayload['users']>;
}> = ({ data }) => (
  <div className="space-y-6">
    <SectionHeader
      title="User Growth & Intelligence"
      subtitle="Registrations, member classifications, individual vs ensemble/school profile types, verification statuses, and regional footprints."
      integrity="aggregated"
    />

    <KpiCardGrid kpis={data.kpis} columns={4} />

    <SvgTrendChart
      title="New Member Registrations Over Time"
      subtitle="Daily account/profile creation counts inside the active date range"
      points={data.registrationTrend}
      primaryLabel="New Profiles"
    />

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <HorizontalBarBreakdown
        title="Users by Role / Category"
        subtitle="Artist, Art School, Art Explorer, Student, and Enthusiast breakdown"
        rows={data.byUserType}
      />
      <HorizontalBarBreakdown
        title="Users by Profile Structure"
        subtitle="Individual vs Music Band / Ensemble vs Art School"
        rows={data.byProfileType}
      />
      <HorizontalBarBreakdown
        title="Verification Pipeline Status"
        subtitle="Verified, pending review, rejected, and unverified profiles"
        rows={data.byVerificationStatus}
      />
      <HorizontalBarBreakdown
        title="Account Health & Lifecycle State"
        subtitle="Active vs suspended accounts and deleted audit records"
        rows={data.byAccountStatus}
      />
      <HorizontalBarBreakdown
        title="Registrations by Country"
        rows={data.byCountry}
        limit={10}
      />
      <HorizontalBarBreakdown
        title="Top Cities / Localities"
        rows={data.byCity}
        limit={10}
      />
    </div>
  </div>
);

export const EngagementModuleView: React.FC<{
  data: NonNullable<AoAnalyticsDashboardPayload['engagement']>;
}> = ({ data }) => (
  <div className="space-y-6">
    <SectionHeader
      title="User Engagement & Activity"
      subtitle="Real-time DAU/WAU/MAU cohorts, page view telemetry, community interactions, WhatsApp connects, and privacy-safe Direct Chat counts."
      integrity="real_time"
    />

    <KpiCardGrid kpis={data.kpis} columns={4} />

    <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div className="flex items-start gap-3">
        <Lock className="h-4 w-4 text-[#0A2566] shrink-0 mt-0.5" />
        <div>
          <div className="text-sm font-bold text-slate-900">
            Direct Chat Aggregate Telemetry
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {data.directChatSummary.privacyNote}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-6 font-mono tabular-nums shrink-0">
        <div>
          <div className="font-sans text-[11px] text-slate-500">Threads</div>
          <div className="text-lg font-extrabold text-slate-900">
            {data.directChatSummary.totalConversations.toLocaleString('en-IN')}
          </div>
        </div>
        <div>
          <div className="font-sans text-[11px] text-slate-500">Messages</div>
          <div className="text-lg font-extrabold text-slate-900">
            {data.directChatSummary.totalMessages.toLocaleString('en-IN')}
          </div>
        </div>
        <div>
          <div className="font-sans text-[11px] text-slate-500">Participants</div>
          <div className="text-lg font-extrabold text-slate-900">
            {data.directChatSummary.activeChatMembers.toLocaleString('en-IN')}
          </div>
        </div>
      </div>
    </div>

    <SvgTrendChart
      title="Daily Active Actors & Interaction Volume"
      subtitle="Unique active actors vs total tracked interaction events"
      points={data.activityTrend}
      primaryLabel="Total Events"
      secondaryLabel="Unique Actors"
    />

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <HorizontalBarBreakdown
        title="Tracked Action Breakdown"
        subtitle="Likes, comments, follows, shares, searches, Mart actions, and WhatsApp clicks"
        rows={data.actionBreakdown}
        limit={12}
      />
      <HorizontalBarBreakdown
        title="Top Visited Platform Pages & Routes"
        subtitle="Aggregated page_view and artopedia_page_viewed route hits"
        rows={data.topVisitedPages}
        limit={12}
      />
    </div>
  </div>
);

export const ArtistsModuleView: React.FC<{
  data: NonNullable<AoAnalyticsDashboardPayload['artists']>;
}> = ({ data }) => (
  <div className="space-y-6">
    <SectionHeader
      title="Artist Ecosystem Analytics"
      subtitle="Discipline representation, profile completion quality, portfolio creation output, verification rates, and top artist profiles."
      integrity="aggregated"
    />

    <KpiCardGrid kpis={data.kpis} columns={4} />

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <HorizontalBarBreakdown
        title="Artists by Primary Discipline"
        rows={data.byDiscipline}
        limit={10}
      />
      <HorizontalBarBreakdown
        title="Artists by Country"
        rows={data.byCountry}
        limit={10}
      />
      <HorizontalBarBreakdown
        title="Profile Completion Distribution"
        subtitle="Evaluated across 8 core portfolio & identity fields"
        rows={data.profileCompletionBuckets}
      />
    </div>

    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200">
        <h3 className="text-sm font-bold text-slate-900">Top Artists Leaderboard</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Ranked by follower reach, profile views, creations count, and AO Mart listings
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500">
              <th className="py-2.5 px-4">Artist</th>
              <th className="py-2.5 px-4">Discipline</th>
              <th className="py-2.5 px-4">Country</th>
              <th className="py-2.5 px-4">Tier / Seal</th>
              <th className="py-2.5 px-4 text-right">Followers</th>
              <th className="py-2.5 px-4 text-right">Creations</th>
              <th className="py-2.5 px-4 text-right">Views</th>
              <th className="py-2.5 px-4 text-right">Completion</th>
              <th className="py-2.5 px-4 text-right">Mart Items</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.topArtists.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-slate-400">
                  No artist profiles match current filters.
                </td>
              </tr>
            ) : (
              data.topArtists.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-4 font-bold text-slate-900">{a.name}</td>
                  <td className="py-2.5 px-4 text-slate-600">{a.discipline}</td>
                  <td className="py-2.5 px-4 text-slate-600">{a.country}</td>
                  <td className="py-2.5 px-4">
                    <span className={a.tier === 'prime' ? 'font-bold text-[#0A2566]' : 'text-slate-600'}>
                      {a.tier === 'prime' ? 'Prime' : 'Basic'}
                    </span>
                    <span className="text-slate-300"> · </span>
                    <span className={a.verified ? 'text-emerald-700 font-semibold' : 'text-slate-400'}>
                      {a.verified ? 'Verified' : 'Unverified'}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold">
                    {a.followers.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                    {a.creations.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                    {a.profileViews.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                    {a.completionScore}%
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                    {a.martItemsCount}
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

export const SchoolsModuleView: React.FC<{
  data: NonNullable<AoAnalyticsDashboardPayload['schools']>;
}> = ({ data }) => (
  <div className="space-y-6">
    <SectionHeader
      title="Art School Ecosystem Analytics"
      subtitle="Registered art schools & academies, confirmed students linked via Circle.studentProfileIds (never estimated), courses, galleries, and academic events."
      integrity="aggregated"
    />

    <KpiCardGrid kpis={data.kpis} columns={4} />

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <HorizontalBarBreakdown
        title="Schools by Primary Discipline"
        rows={data.byDiscipline}
        limit={10}
      />
      <HorizontalBarBreakdown
        title="Schools by Country"
        rows={data.byCountry}
        limit={10}
      />
    </div>

    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200">
        <h3 className="text-sm font-bold text-slate-900">Art School Directory Scorecard</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Confirmed Student counts come strictly from verified Circle.studentProfileIds membership records.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500">
              <th className="py-2.5 px-4">School Name</th>
              <th className="py-2.5 px-4">Location</th>
              <th className="py-2.5 px-4">Discipline</th>
              <th className="py-2.5 px-4">Status</th>
              <th className="py-2.5 px-4 text-right">Students</th>
              <th className="py-2.5 px-4 text-right">Courses</th>
              <th className="py-2.5 px-4 text-right">Gallery</th>
              <th className="py-2.5 px-4 text-right">Events</th>
              <th className="py-2.5 px-4 text-right">Views</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.schoolsTable.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-slate-400">
                  No Art School profiles match current filters.
                </td>
              </tr>
            ) : (
              data.schoolsTable.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-4 font-bold text-slate-900">{s.name}</td>
                  <td className="py-2.5 px-4 text-slate-600">
                    {s.city}, {s.country}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600">{s.discipline}</td>
                  <td className="py-2.5 px-4">
                    <span className={s.verified ? 'text-emerald-700 font-semibold' : 'text-slate-400'}>
                      {s.verified ? 'Verified' : 'Unverified'}
                    </span>
                    <span className="text-slate-300"> · </span>
                    <span className={s.tier === 'prime' ? 'text-[#0A2566] font-bold' : 'text-slate-500'}>
                      {s.tier === 'prime' ? 'Prime' : 'Basic'}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                    {s.confirmedStudents}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">{s.coursesCount}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">{s.galleryCount}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">{s.eventsCount}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                    {s.profileViews.toLocaleString('en-IN')}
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

export const MartModuleView: React.FC<{
  data: NonNullable<AoAnalyticsDashboardPayload['mart']>;
}> = ({ data }) => (
  <div className="space-y-6">
    <SectionHeader
      title="AO Mart Marketplace Analytics"
      subtitle="Marketplace GMV, order fulfillment pipeline, product category demand, seller storefronts, and strict 0% AO commission vs Seller Pass-Through reporting."
      integrity="aggregated"
    />

    <KpiCardGrid kpis={data.kpis} columns={4} />

    <SvgTrendChart
      title="AO Mart GMV & Order Volume"
      subtitle="Daily gross marketplace transaction value (INR) paired with order counts"
      points={data.gmvTrend}
      primaryLabel="GMV (INR)"
      secondaryLabel="Orders"
      formatValue={(v) => v.toLocaleString('en-IN')}
    />

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <HorizontalBarBreakdown
        title="Listings by Artwork Category"
        rows={data.byCategory}
      />
      <HorizontalBarBreakdown
        title="Order Item Fulfillment Status"
        rows={data.orderStatusBreakdown}
      />
      <HorizontalBarBreakdown
        title="Payment Methods"
        rows={data.paymentMethodBreakdown}
      />
    </div>

    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Top AO Mart Storefronts</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Seller earnings shown separately from AO Platform commission (0% Mart fee policy)
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500">
                <th className="py-2.5 px-4">Seller Store</th>
                <th className="py-2.5 px-4 text-right">Active</th>
                <th className="py-2.5 px-4 text-right">Units</th>
                <th className="py-2.5 px-4 text-right">Gross GMV</th>
                <th className="py-2.5 px-4 text-right">Seller Payout</th>
                <th className="py-2.5 px-4 text-right">AO Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.topStores.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No active AO Mart storefronts recorded.
                  </td>
                </tr>
              ) : (
                data.topStores.map((st) => (
                  <tr key={st.sellerProfileId} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-4 font-bold text-slate-900">{st.sellerName}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                      {st.activeListingsCount}/{st.listingsCount}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{st.unitsSold}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold">
                      {formatINR(st.grossSalesINR)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-emerald-700 font-semibold">
                      {formatINR(st.sellerEarningsINR)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-500">
                      {formatINR(st.aoCommissionINR)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Top Performing Artworks & Products</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Sorted by gross item sales, tracked views, and enquiries
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500">
                <th className="py-2.5 px-4">Artwork</th>
                <th className="py-2.5 px-4 text-right">Price</th>
                <th className="py-2.5 px-4 text-right">Stock</th>
                <th className="py-2.5 px-4 text-right">Views</th>
                <th className="py-2.5 px-4 text-right">Sold</th>
                <th className="py-2.5 px-4 text-right">GMV</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.topItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No artworks listed in AO Mart yet.
                  </td>
                </tr>
              ) : (
                data.topItems.map((it) => (
                  <tr key={it.itemId} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-4">
                      <div className="font-bold text-slate-900 truncate max-w-[180px]">{it.title}</div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {it.sellerName} · {it.category}
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                      {formatINR(it.priceINR)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{it.stock}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{it.viewsCount}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{it.unitsSold}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold">
                      {formatINR(it.grossRevenueINR)}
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
);

export const SubscriptionsModuleView: React.FC<{
  data: NonNullable<AoAnalyticsDashboardPayload['subscriptions']>;
}> = ({ data }) => (
  <div className="space-y-6">
    <SectionHeader
      title="Subscription & Membership Analytics"
      subtitle="AO Basic Seal vs AO Prime annual membership adoption (₹49/year offer · ₹299 display price), Prime coupon redemptions, upcoming expirations, and user-type conversion rates."
      integrity="aggregated"
    />

    <KpiCardGrid kpis={data.kpis} columns={4} />

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <HorizontalBarBreakdown
        title="Membership Tier Distribution"
        rows={data.tierDistribution}
      />

      <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Prime Adoption by Member Type</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Expiring within 30d: <strong className="font-mono">{data.upcomingExpirationsCount}</strong> · Expired/reverted: <strong className="font-mono">{data.expiredRevertedCount}</strong>
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500">
                <th className="py-2.5 px-4">User Type</th>
                <th className="py-2.5 px-4 text-right">Total</th>
                <th className="py-2.5 px-4 text-right">Basic Seal</th>
                <th className="py-2.5 px-4 text-right">AO Prime</th>
                <th className="py-2.5 px-4 text-right">Prime Adoption</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.byUserType.map((row) => (
                <tr key={row.userType} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-4 font-bold text-slate-900">{row.userType}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">{row.total}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600">
                    {row.basicCount}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold text-[#0A2566]">
                    {row.primeCount}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-emerald-700">
                    {row.adoptionPct}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200">
        <h3 className="text-sm font-bold text-slate-900">Prime Promo & Discount Coupons</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500">
              <th className="py-2.5 px-4">Coupon Code</th>
              <th className="py-2.5 px-4">Eligibility Scope</th>
              <th className="py-2.5 px-4">Discount</th>
              <th className="py-2.5 px-4 text-right">Redemptions</th>
              <th className="py-2.5 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.couponPerformance.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-400">
                  No Prime coupons configured yet.
                </td>
              </tr>
            ) : (
              data.couponPerformance.map((cp) => (
                <tr key={cp.code} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-4 font-mono font-bold text-slate-900">{cp.code}</td>
                  <td className="py-2.5 px-4 text-slate-600">{cp.scope}</td>
                  <td className="py-2.5 px-4 font-mono text-slate-800">{cp.discountLabel}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold">
                    {cp.usedCount}
                  </td>
                  <td className="py-2.5 px-4">
                    <span className={cp.isActive ? 'text-emerald-700 font-semibold' : 'text-slate-400'}>
                      {cp.isActive ? 'Active' : 'Paused'}
                    </span>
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

export const FinanceModuleView: React.FC<{
  data: NonNullable<AoAnalyticsDashboardPayload['finance']>;
}> = ({ data }) => (
  <div className="space-y-6">
    <SectionHeader
      title="Revenue & Financial Analytics"
      subtitle="Strictly separated AO Platform Net Revenue (Prime subscriptions + recorded fees) vs AO Mart Gross Merchandise Value & Seller Pass-Through Earnings."
      integrity="aggregated"
    />

    <div className="rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3 flex items-start gap-3 text-xs text-amber-950">
      <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
      <div>
        <span className="font-bold">Financial Accounting Policy: </span>
        <span>{data.accountingNote}</span>
      </div>
    </div>

    <KpiCardGrid kpis={data.kpis} columns={4} />

    <SvgTrendChart
      title="AO Net Revenue vs AO Mart Pass-Through GMV"
      subtitle="Daily recorded AO Platform revenue alongside seller-retained Mart GMV (INR)"
      points={data.revenueTrend}
      primaryLabel="AO Net Revenue (INR)"
      secondaryLabel="AO Mart GMV (INR)"
      formatValue={(v) => formatINR(v)}
    />

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <HorizontalBarBreakdown
        title="AO Net Revenue by Module"
        rows={data.revenueByModule}
        valueType="currency"
      />
      <HorizontalBarBreakdown
        title="AO Net Revenue by User Type"
        rows={data.revenueByUserType}
        valueType="currency"
      />
      <HorizontalBarBreakdown
        title="AO Net Revenue by Country"
        rows={data.revenueByCountry}
        valueType="currency"
      />
      <HorizontalBarBreakdown
        title="Gross Transaction Volume by Payment Method"
        rows={data.paymentMethodBreakdown}
        valueType="currency"
      />
    </div>

    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200">
        <h3 className="text-sm font-bold text-slate-900">Recorded Financial Ledger</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Recent Prime subscriptions, renewals, AO Mart order settlements, and refunds
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500">
              <th className="py-2.5 px-4">Timestamp</th>
              <th className="py-2.5 px-4">Type</th>
              <th className="py-2.5 px-4">Module</th>
              <th className="py-2.5 px-4">Reference</th>
              <th className="py-2.5 px-4">Status</th>
              <th className="py-2.5 px-4 text-right">Gross (INR)</th>
              <th className="py-2.5 px-4 text-right">Discount</th>
              <th className="py-2.5 px-4 text-right">Seller Payout</th>
              <th className="py-2.5 px-4 text-right">AO Net Rev</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.recentTransactions.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-slate-400">
                  No financial transactions recorded in this date window.
                </td>
              </tr>
            ) : (
              data.recentTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                    {formatAdminDateTime(tx.createdAt)}
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    {tx.transactionType.replace(/_/g, ' ')}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 uppercase font-mono text-[11px]">
                    {tx.module}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-600">
                    {tx.referenceId}
                    {tx.couponCode && (
                      <span className="text-slate-400"> · {tx.couponCode}</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4">
                    <span
                      className={
                        tx.status === 'completed'
                          ? 'text-emerald-700 font-semibold'
                          : tx.status === 'failed'
                          ? 'text-rose-700 font-semibold'
                          : 'text-amber-700 font-semibold'
                      }
                    >
                      {tx.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                    {formatINR(tx.grossAmountINR)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-500">
                    {formatINR(tx.discountAmountINR)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600">
                    {formatINR(tx.sellerEarningsINR)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold text-[#0A2566]">
                    {formatINR(tx.netPlatformRevenueINR)}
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

export { formatAdminDate };
