import React, { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import type {
  BreakdownRow,
  KpiComparisonMetric,
  MetricIntegrityStatus,
  TimeSeriesPoint,
} from '../../../types/aoAnalyticsTypes';
import { formatINR } from '../adminTypes';

export const INTEGRITY_LABEL: Record<
  MetricIntegrityStatus,
  { text: string; tone: string }
> = {
  real_time: { text: 'Real-time', tone: 'text-emerald-700' },
  aggregated: { text: 'Aggregated', tone: 'text-slate-500' },
  estimated: { text: 'Estimated', tone: 'text-amber-700' },
  not_connected: { text: 'Not Connected', tone: 'text-rose-700' },
};

export const MetricIntegrityText: React.FC<{ status: MetricIntegrityStatus }> = ({
  status,
}) => {
  const cfg = INTEGRITY_LABEL[status] || INTEGRITY_LABEL.aggregated;
  return (
    <span className={`text-[11px] font-semibold tracking-wide ${cfg.tone}`}>
      {cfg.text}
    </span>
  );
};

export const SectionHeader: React.FC<{
  title: string;
  subtitle: string;
  integrity?: MetricIntegrityStatus;
  rightSlot?: React.ReactNode;
}> = ({ title, subtitle, integrity, rightSlot }) => (
  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 pb-4 border-b border-slate-200">
    <div>
      <div className="flex items-center gap-2.5 flex-wrap">
        <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
          {title}
        </h2>
        {integrity && (
          <>
            <span className="text-slate-300">·</span>
            <MetricIntegrityText status={integrity} />
          </>
        )}
      </div>
      <p className="text-xs text-slate-500 mt-1 max-w-3xl">{subtitle}</p>
    </div>
    {rightSlot && <div className="shrink-0">{rightSlot}</div>}
  </div>
);

export const KpiCardGrid: React.FC<{
  kpis: KpiComparisonMetric[];
  columns?: 2 | 3 | 4;
}> = ({ kpis, columns = 4 }) => {
  const [openDefId, setOpenDefId] = useState<string | null>(null);
  const gridCols =
    columns === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : columns === 3
      ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4';

  return (
    <div className={`grid ${gridCols} gap-4`}>
      {kpis.map((kpi) => {
        const deltaPositive = kpi.deltaPct !== null && kpi.deltaPct > 0;
        const deltaNegative = kpi.deltaPct !== null && kpi.deltaPct < 0;
        const showDef = openDefId === kpi.id;

        return (
          <div
            key={kpi.id}
            className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between transition-colors hover:border-slate-300"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 leading-snug">
                  {kpi.label}
                </span>
                <button
                  type="button"
                  onClick={() => setOpenDefId(showDef ? null : kpi.id)}
                  className="text-slate-400 hover:text-[#0A2566] transition-colors shrink-0 cursor-pointer"
                  title={kpi.definition}
                  aria-label={`Inspect definition for ${kpi.label}`}
                >
                  <Info className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-2.5 font-mono text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                {kpi.formattedValue}
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
              <div className="font-mono tabular-nums">
                {kpi.deltaPct === null ? (
                  <span className="text-slate-400">No prior period</span>
                ) : (
                  <span
                    className={
                      deltaPositive
                        ? 'font-bold text-emerald-700'
                        : deltaNegative
                        ? 'font-bold text-rose-700'
                        : 'font-semibold text-slate-500'
                    }
                  >
                    {deltaPositive ? '+' : ''}
                    {kpi.deltaPct}% vs prior
                  </span>
                )}
              </div>
              <MetricIntegrityText status={kpi.integrity} />
            </div>

            {showDef && (
              <div className="mt-2.5 pt-2 border-t border-slate-100 text-[11px] text-slate-600 leading-relaxed">
                {kpi.definition}
                {kpi.previousValue !== null && (
                  <div className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
                    Previous period: {kpi.previousValue.toLocaleString('en-IN')}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const SvgTrendChart: React.FC<{
  title: string;
  subtitle?: string;
  points: TimeSeriesPoint[];
  primaryLabel: string;
  secondaryLabel?: string;
  formatValue?: (v: number) => string;
  height?: number;
}> = ({
  title,
  subtitle,
  points,
  primaryLabel,
  secondaryLabel,
  formatValue = (v) => v.toLocaleString('en-IN'),
  height = 220,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const chartGeom = useMemo(() => {
    const width = 680;
    const padL = 44;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const innerW = width - padL - padR;
    const innerH = height - padT - padB;

    const maxPrimary = Math.max(1, ...points.map((p) => p.value));
    const maxSecondary = secondaryLabel
      ? Math.max(1, ...points.map((p) => p.secondaryValue ?? 0))
      : 0;
    const yMax = Math.max(maxPrimary, maxSecondary, 1);

    const coords = points.map((p, idx) => {
      const x =
        points.length <= 1
          ? padL + innerW / 2
          : padL + (idx / (points.length - 1)) * innerW;
      const y1 = padT + innerH - (p.value / yMax) * innerH;
      const y2 =
        secondaryLabel !== undefined
          ? padT + innerH - ((p.secondaryValue ?? 0) / yMax) * innerH
          : null;
      return { x, y1, y2, point: p };
    });

    const primaryPath = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y1.toFixed(1)}`)
      .join(' ');
    const areaPath =
      coords.length > 0
        ? `${primaryPath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(
            1
          )} L ${coords[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`
        : '';

    const secondaryPath =
      secondaryLabel && coords.length > 0
        ? coords
            .map(
              (c, i) =>
                `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${(c.y2 ?? padT + innerH).toFixed(1)}`
            )
            .join(' ')
        : '';

    const ticks = [0, 0.5, 1].map((ratio) => ({
      y: padT + innerH - ratio * innerH,
      val: Math.round(yMax * ratio),
    }));

    return { width, padL, padR, padT, padB, innerW, innerH, coords, primaryPath, areaPath, secondaryPath, ticks };
  }, [points, secondaryLabel, height]);

  const activePoint = hoverIdx !== null ? chartGeom.coords[hoverIdx] : null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
            <span className="h-2 w-2 rounded-full bg-[#0A2566]" />
            {primaryLabel}
          </span>
          {secondaryLabel && (
            <span className="inline-flex items-center gap-1.5 text-slate-500 font-medium">
              <span className="h-2 w-2 rounded-full bg-[#3B82F6]" />
              {secondaryLabel}
            </span>
          )}
        </div>
      </div>

      {points.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-400">
          No time-series records in the selected filter window.
        </div>
      ) : (
        <div className="relative">
          <svg
            viewBox={`0 0 ${chartGeom.width} ${height}`}
            className="w-full h-auto overflow-visible"
            onMouseLeave={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id={`aoArea-${title.replace(/\W+/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0A2566" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#0A2566" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {chartGeom.ticks.map((t) => (
              <g key={t.val}>
                <line
                  x1={chartGeom.padL}
                  y1={t.y}
                  x2={chartGeom.width - chartGeom.padR}
                  y2={t.y}
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                />
                <text
                  x={chartGeom.padL - 8}
                  y={t.y + 3}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] font-mono"
                >
                  {t.val >= 1000 ? `${(t.val / 1000).toFixed(1)}k` : t.val}
                </text>
              </g>
            ))}

            {chartGeom.areaPath && (
              <path
                d={chartGeom.areaPath}
                fill={`url(#aoArea-${title.replace(/\W+/g, '')})`}
              />
            )}

            {chartGeom.primaryPath && (
              <path
                d={chartGeom.primaryPath}
                fill="none"
                stroke="#0A2566"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {chartGeom.secondaryPath && (
              <path
                d={chartGeom.secondaryPath}
                fill="none"
                stroke="#3B82F6"
                strokeWidth="1.8"
                strokeDasharray="4 3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {chartGeom.coords.map((c, idx) => {
              const step = Math.max(1, Math.ceil(chartGeom.coords.length / 7));
              const showLabel = idx % step === 0 || idx === chartGeom.coords.length - 1;
              return (
                <g key={c.point.date}>
                  {showLabel && (
                    <text
                      x={c.x}
                      y={height - 6}
                      textAnchor="middle"
                      className="fill-slate-400 text-[10px] font-mono"
                    >
                      {c.point.label}
                    </text>
                  )}
                  <rect
                    x={c.x - Math.max(8, chartGeom.innerW / Math.max(1, chartGeom.coords.length * 2))}
                    y={chartGeom.padT}
                    width={Math.max(16, chartGeom.innerW / Math.max(1, chartGeom.coords.length))}
                    height={chartGeom.innerH}
                    fill="transparent"
                    onMouseEnter={() => setHoverIdx(idx)}
                  />
                </g>
              );
            })}

            {activePoint && (
              <g>
                <line
                  x1={activePoint.x}
                  y1={chartGeom.padT}
                  x2={activePoint.x}
                  y2={chartGeom.padT + chartGeom.innerH}
                  stroke="#94A3B8"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y1}
                  r="4"
                  fill="#0A2566"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                {activePoint.y2 !== null && (
                  <circle
                    cx={activePoint.x}
                    cy={activePoint.y2}
                    r="3.5"
                    fill="#3B82F6"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                )}
              </g>
            )}
          </svg>

          {activePoint && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-2 text-xs text-slate-600 font-mono tabular-nums">
              <span className="font-semibold text-slate-900">{activePoint.point.date}</span>
              <div className="flex items-center gap-4">
                <span>
                  {primaryLabel}: <strong className="text-[#0A2566]">{formatValue(activePoint.point.value)}</strong>
                </span>
                {secondaryLabel && (
                  <span>
                    {secondaryLabel}:{' '}
                    <strong className="text-blue-600">
                      {formatValue(activePoint.point.secondaryValue ?? 0)}
                    </strong>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const HorizontalBarBreakdown: React.FC<{
  title: string;
  subtitle?: string;
  rows: BreakdownRow[];
  valueType?: 'count' | 'currency';
  emptyText?: string;
  limit?: number;
}> = ({
  title,
  subtitle,
  rows,
  valueType = 'count',
  emptyText = 'No breakdown records in selected range.',
  limit = 10,
}) => {
  const visible = rows.slice(0, limit);
  const maxVal = Math.max(
    1,
    ...visible.map((r) => (valueType === 'currency' ? r.valueINR ?? r.count : r.count))
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-4">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>

      {visible.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">{emptyText}</div>
      ) : (
        <div className="space-y-3">
          {visible.map((row) => {
            const metricVal =
              valueType === 'currency' ? row.valueINR ?? row.count : row.count;
            const widthPct = Math.max(2, Math.round((metricVal / maxVal) * 100));
            return (
              <div key={row.key} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-800 truncate">
                    {row.label}
                    {row.meta && (
                      <span className="text-slate-400 font-normal"> · {row.meta}</span>
                    )}
                  </span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums shrink-0">
                    {valueType === 'currency'
                      ? formatINR(metricVal)
                      : metricVal.toLocaleString('en-IN')}
                    {typeof row.sharePct === 'number' && (
                      <span className="text-slate-400 font-normal ml-1.5">
                        ({row.sharePct}%)
                      </span>
                    )}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0A2566]"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const LifecycleFunnelChart: React.FC<{
  title: string;
  subtitle?: string;
  stages: Array<{
    stage: string;
    count: number;
    conversionFromTopPct: number;
    stepConversionPct: number;
    definition: string;
  }>;
}> = ({ title, subtitle, stages }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5">
    <div className="mb-4">
      <h3 className="text-sm font-bold text-slate-900">{title}</h3>
      {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
    </div>

    <div className="space-y-2.5">
      {stages.map((s, idx) => (
        <div
          key={s.stage}
          className="rounded-lg border border-slate-100 bg-slate-50/60 px-3.5 py-2.5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold text-slate-400 w-5">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="font-bold text-slate-900">{s.stage}</span>
            </div>
            <div className="flex items-center gap-3 font-mono tabular-nums text-[11px]">
              <span className="font-bold text-slate-900">
                {s.count.toLocaleString('en-IN')}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-[#0A2566] font-semibold">
                {s.conversionFromTopPct}% of top
              </span>
              {idx > 0 && (
                <>
                  <span className="text-slate-400">·</span>
                  <span className="text-emerald-700 font-semibold">
                    {s.stepConversionPct}% step conv
                  </span>
                </>
              )}
            </div>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0A2566] transition-all"
              style={{ width: `${Math.max(2, Math.min(100, s.conversionFromTopPct))}%` }}
            />
          </div>
          <div className="mt-1 text-[11px] text-slate-500">{s.definition}</div>
        </div>
      ))}
    </div>
  </div>
);

interface GeoCountryNode {
  country: string;
  totalProfiles: number;
  artists: number;
  schools: number;
  explorers: number;
  students: number;
  martListings: number;
  martGmvINR: number;
  aoRevenueINR: number;
  eventsCount: number;
  lat: number;
  lng: number;
}

export const InteractiveGeoBubbleMap: React.FC<{
  countries: GeoCountryNode[];
}> = ({ countries }) => {
  const [selectedCountry, setSelectedCountry] = useState<string | null>(
    countries[0]?.country ?? null
  );

  const activeNode =
    countries.find((c) => c.country === selectedCountry) || countries[0] || null;
  const maxProfiles = Math.max(1, ...countries.map((c) => c.totalProfiles));

  // Equirectangular projection into 760 x 340 SVG viewport
  const project = (lat: number, lng: number) => ({
    x: ((lng + 180) / 360) * 760,
    y: ((90 - lat) / 180) * 340,
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Global Footprint Map (Country-Level Coarse Location)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any country marker to inspect creator distribution, art schools, Mart GMV, and AO net revenue.
          </p>
        </div>
        {activeNode && (
          <div className="text-xs font-semibold text-[#0A2566]">
            Focused: {activeNode.country}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className="lg:col-span-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2 overflow-hidden">
          <svg viewBox="0 0 760 340" className="w-full h-auto">
            {/* Subtle Latitude/Longitude Graticule */}
            {[-60, -30, 0, 30, 60].map((lat) => {
              const { y } = project(lat, 0);
              return (
                <line
                  key={`lat-${lat}`}
                  x1={0}
                  y1={y}
                  x2={760}
                  y2={y}
                  stroke={lat === 0 ? '#CBD5E1' : '#E2E8F0'}
                  strokeWidth={lat === 0 ? 1 : 0.7}
                  strokeDasharray={lat === 0 ? undefined : '3 3'}
                />
              );
            })}
            {[-120, -60, 0, 60, 120].map((lng) => {
              const { x } = project(0, lng);
              return (
                <line
                  key={`lng-${lng}`}
                  x1={x}
                  y1={0}
                  x2={x}
                  y2={340}
                  stroke="#E2E8F0"
                  strokeWidth={0.7}
                  strokeDasharray="3 3"
                />
              );
            })}

            {/* Simplified stylized continental landmass silhouettes for spatial reference */}
            <path
              d="M78,68 L182,58 L208,95 L175,148 L145,168 L112,145 L82,110 Z M172,182 L222,186 L248,236 L220,295 L192,288 L175,230 Z M348,62 L442,56 L455,98 L398,118 L352,102 Z M354,132 L438,136 L462,195 L428,266 L385,254 L356,192 Z M454,58 L645,52 L678,108 L612,158 L536,162 L478,138 Z M594,218 L668,215 L686,262 L638,284 L596,262 Z"
              fill="#E2E8F0"
              opacity="0.65"
            />

            {/* Country Proportional Markers */}
            {countries.map((node) => {
              const { x, y } = project(node.lat, node.lng);
              const radius = 5 + Math.sqrt(node.totalProfiles / maxProfiles) * 16;
              const isSelected = activeNode?.country === node.country;
              return (
                <g
                  key={node.country}
                  className="cursor-pointer"
                  onClick={() => setSelectedCountry(node.country)}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={radius + 4}
                    fill={isSelected ? '#0A2566' : '#2563EB'}
                    opacity={isSelected ? 0.22 : 0.12}
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r={radius}
                    fill={isSelected ? '#0A2566' : '#2563EB'}
                    stroke="#FFFFFF"
                    strokeWidth={1.8}
                  />
                  <text
                    x={x}
                    y={y - radius - 4}
                    textAnchor="middle"
                    className="fill-slate-700 text-[9px] font-bold pointer-events-none"
                  >
                    {node.country}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Country Details */}
        <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
          {activeNode ? (
            <>
              <div className="border-b border-slate-100 pb-2.5">
                <div className="text-xs text-slate-400 font-semibold">Country Spotlight</div>
                <div className="text-base font-extrabold text-slate-900 mt-0.5">
                  {activeNode.country}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs font-mono tabular-nums">
                <div>
                  <div className="font-sans text-[11px] text-slate-500">Total Profiles</div>
                  <div className="text-sm font-bold text-slate-900">
                    {activeNode.totalProfiles.toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <div className="font-sans text-[11px] text-slate-500">Tracked Events</div>
                  <div className="text-sm font-bold text-slate-900">
                    {activeNode.eventsCount.toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <div className="font-sans text-[11px] text-slate-500">Artists</div>
                  <div className="text-sm font-bold text-slate-900">{activeNode.artists}</div>
                </div>
                <div>
                  <div className="font-sans text-[11px] text-slate-500">Art Schools</div>
                  <div className="text-sm font-bold text-slate-900">{activeNode.schools}</div>
                </div>
                <div>
                  <div className="font-sans text-[11px] text-slate-500">Mart Listings</div>
                  <div className="text-sm font-bold text-slate-900">{activeNode.martListings}</div>
                </div>
                <div>
                  <div className="font-sans text-[11px] text-slate-500">Mart GMV</div>
                  <div className="text-sm font-bold text-slate-900">
                    {formatINR(activeNode.martGmvINR)}
                  </div>
                </div>
              </div>
              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">AO Net Revenue</span>
                <span className="font-mono font-bold text-[#0A2566] tabular-nums">
                  {formatINR(activeNode.aoRevenueINR)}
                </span>
              </div>
            </>
          ) : (
            <div className="text-xs text-slate-400 py-8 text-center">
              No geographic profiles recorded yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
