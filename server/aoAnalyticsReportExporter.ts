import {
  REPORT_CATALOG,
  type AoAnalyticsDashboardPayload,
  type ReportCategoryId,
} from '../src/types/aoAnalyticsTypes.ts';

export interface ExportTablePayload {
  title: string;
  subtitle: string;
  headers: string[];
  rows: Array<Array<string | number>>;
}

function escapeCsvCell(val: string | number | undefined | null): string {
  const s = val === undefined || val === null ? '' : String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function escapeXml(val: string | number | undefined | null): string {
  const s = val === undefined || val === null ? '' : String(val);
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, '?')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

export function buildReportTable(
  category: ReportCategoryId,
  dashboard: AoAnalyticsDashboardPayload
): ExportTablePayload {
  const meta = REPORT_CATALOG.find((r) => r.id === category);
  const rangeLabel = `${dashboard.filter.startDate} to ${dashboard.filter.endDate} (${dashboard.filter.preset})`;

  switch (category) {
    case 'executive_summary': {
      const kpis = dashboard.overview?.kpis || [];
      return {
        title: meta?.title || 'Executive Platform Summary',
        subtitle: `Period: ${rangeLabel}`,
        headers: ['Metric', 'Value', 'Previous Period', 'Delta %', 'Integrity', 'Definition'],
        rows: kpis.map((k) => [
          k.label,
          k.formattedValue,
          k.previousValue === null ? 'N/A' : k.previousValue,
          k.deltaPct === null ? 'N/A' : `${k.deltaPct >= 0 ? '+' : ''}${k.deltaPct}%`,
          k.integrity,
          k.definition,
        ]),
      };
    }

    case 'user_growth': {
      const u = dashboard.users;
      const rows: Array<Array<string | number>> = [];
      (u?.kpis || []).forEach((k) =>
        rows.push(['KPI', k.label, k.formattedValue, k.integrity])
      );
      (u?.byUserType || []).forEach((r) =>
        rows.push(['User Type', r.label, r.count, `${r.sharePct ?? 0}% share`])
      );
      (u?.byProfileType || []).forEach((r) =>
        rows.push(['Profile Type', r.label, r.count, `${r.sharePct ?? 0}% share`])
      );
      (u?.byVerificationStatus || []).forEach((r) =>
        rows.push(['Verification', r.label, r.count, `${r.sharePct ?? 0}% share`])
      );
      return {
        title: meta?.title || 'User Growth & Directory Report',
        subtitle: `Period: ${rangeLabel}`,
        headers: ['Dimension', 'Segment / Metric', 'Count / Value', 'Notes'],
        rows,
      };
    }

    case 'user_engagement': {
      const e = dashboard.engagement;
      const rows: Array<Array<string | number>> = [];
      (e?.kpis || []).forEach((k) =>
        rows.push(['KPI', k.label, k.formattedValue, k.definition])
      );
      (e?.actionBreakdown || []).forEach((r) =>
        rows.push(['Action', r.label, r.count, r.meta || 'Tracked interaction'])
      );
      (e?.topVisitedPages || []).forEach((r) =>
        rows.push(['Landing / Page', r.label, r.count, 'Page views'])
      );
      return {
        title: meta?.title || 'Engagement & Activity Report',
        subtitle: `Period: ${rangeLabel}`,
        headers: ['Section', 'Item', 'Count / Value', 'Detail'],
        rows,
      };
    }

    case 'artist_ecosystem': {
      const a = dashboard.artists;
      return {
        title: meta?.title || 'Artist Ecosystem Performance',
        subtitle: `Period: ${rangeLabel}`,
        headers: [
          'Artist / Profile',
          'Discipline',
          'Country',
          'Tier',
          'Verified',
          'Followers',
          'Creations',
          'Profile Views',
          'Completion %',
          'Mart Listings',
        ],
        rows: (a?.topArtists || []).map((row) => [
          row.name,
          row.discipline,
          row.country,
          row.tier,
          row.verified ? 'Verified' : 'Unverified',
          row.followers,
          row.creations,
          row.profileViews,
          `${row.completionScore}%`,
          row.martItemsCount,
        ]),
      };
    }

    case 'art_schools': {
      const s = dashboard.schools;
      return {
        title: meta?.title || 'Art School Ecosystem Report',
        subtitle: `Period: ${rangeLabel} (Confirmed students reflect School Circle rosters only)`,
        headers: [
          'School Name',
          'Country',
          'City',
          'Discipline',
          'Verified',
          'Tier',
          'Confirmed Students',
          'Courses',
          'Gallery Items',
          'Events',
          'Profile Views',
          'Mart Listings',
        ],
        rows: (s?.schoolsTable || []).map((sc) => [
          sc.name,
          sc.country,
          sc.city,
          sc.discipline,
          sc.verified ? 'Verified' : 'Pending/None',
          sc.tier,
          sc.confirmedStudents,
          sc.coursesCount,
          sc.galleryCount,
          sc.eventsCount,
          sc.profileViews,
          sc.martListings,
        ]),
      };
    }

    case 'ao_mart_marketplace': {
      const m = dashboard.mart;
      return {
        title: meta?.title || 'AO Mart Marketplace & Orders',
        subtitle: `Period: ${rangeLabel} (GMV separated from Seller Payouts & AO Commission)`,
        headers: [
          'Store / Artist',
          'Total Listings',
          'Active Listings',
          'Orders',
          'Units Sold',
          'Gross GMV (INR)',
          'Seller Earnings (INR)',
          'AO Commission (INR)',
        ],
        rows: (m?.topStores || []).map((st) => [
          st.sellerName,
          st.listingsCount,
          st.activeListingsCount,
          st.ordersCount,
          st.unitsSold,
          st.grossSalesINR,
          st.sellerEarningsINR,
          st.aoCommissionINR,
        ]),
      };
    }

    case 'subscriptions_prime': {
      const sub = dashboard.subscriptions;
      const rows: Array<Array<string | number>> = [];
      (sub?.byUserType || []).forEach((u) =>
        rows.push(['User Type', u.userType, u.total, u.basicCount, u.primeCount, `${u.adoptionPct}%`])
      );
      (sub?.couponPerformance || []).forEach((c) =>
        rows.push([
          'Coupon',
          `${c.code} (${c.scope})`,
          c.usedCount,
          c.discountLabel,
          c.isActive ? 'Active' : 'Inactive',
          '-',
        ])
      );
      return {
        title: meta?.title || 'Prime Subscriptions & Coupons',
        subtitle: `Period: ${rangeLabel}`,
        headers: ['Type', 'Segment / Code', 'Total / Uses', 'Basic / Discount', 'Prime / Status', 'Prime %'],
        rows,
      };
    }

    case 'financial_revenue': {
      const f = dashboard.finance;
      return {
        title: meta?.title || 'Revenue & Financial Ledger Report',
        subtitle: `Period: ${rangeLabel} — Seller pass-through GMV is excluded from AO Net Revenue`,
        headers: [
          'Transaction ID',
          'Date',
          'Type',
          'Module',
          'Status',
          'Gross Amount (INR)',
          'Discount (INR)',
          'AO Net Revenue (INR)',
          'Seller Payout (INR)',
          'Method',
          'Country',
        ],
        rows: (f?.recentTransactions || []).map((t) => [
          t.id,
          t.createdAt.slice(0, 10),
          t.transactionType,
          t.module,
          t.status,
          t.grossAmountINR,
          t.discountAmountINR,
          t.netPlatformRevenueINR,
          t.sellerEarningsINR,
          t.paymentMethod || '-',
          t.country || '-',
        ]),
      };
    }

    case 'content_community': {
      const c = dashboard.content;
      const rows: Array<Array<string | number>> = [];
      (c?.byMediaType || []).forEach((r) => rows.push(['Media Type', r.label, r.count, r.meta || '']));
      (c?.byCategory || []).forEach((r) => rows.push(['Category', r.label, r.count, r.meta || '']));
      (c?.moderationAndQueues || []).forEach((r) =>
        rows.push(['Moderation & Queues', r.label, r.count, r.meta || ''])
      );
      return {
        title: meta?.title || 'Content & Community Report',
        subtitle: `Period: ${rangeLabel}`,
        headers: ['Dimension', 'Segment', 'Count', 'Notes'],
        rows,
      };
    }

    case 'marketing_acquisition': {
      const mk = dashboard.marketing;
      const rows: Array<Array<string | number>> = [];
      (mk?.utmSources || []).forEach((r) => rows.push(['UTM Source', r.label, r.count, `${r.sharePct ?? 0}%`]));
      (mk?.utmCampaigns || []).forEach((r) => rows.push(['UTM Campaign', r.label, r.count, `${r.sharePct ?? 0}%`]));
      (mk?.topReferrers || []).forEach((r) => rows.push(['Referrer', r.label, r.count, `${r.sharePct ?? 0}%`]));
      (mk?.topLandingPages || []).forEach((r) => rows.push(['Landing Page', r.label, r.count, `${r.sharePct ?? 0}%`]));
      return {
        title: meta?.title || 'Marketing & Acquisition Attribution',
        subtitle: `Period: ${rangeLabel}`,
        headers: ['Channel Type', 'Channel / Path', 'Sessions / Events', 'Share'],
        rows,
      };
    }

    case 'feature_usage': {
      const ft = dashboard.features;
      return {
        title: meta?.title || 'Feature Adoption Matrix',
        subtitle: `Period: ${rangeLabel}`,
        headers: ['Feature', 'Module', 'Recorded Events', 'Unique Actors', 'Adoption %', 'Integrity'],
        rows: (ft?.adoptionMatrix || []).map((f) => [
          f.feature,
          f.module,
          f.eventsCount,
          f.uniqueActors,
          `${f.adoptionPct}%`,
          f.integrity,
        ]),
      };
    }

    case 'geographic_footprint': {
      const g = dashboard.geography;
      return {
        title: meta?.title || 'Geographic Footprint Report',
        subtitle: `Period: ${rangeLabel}`,
        headers: [
          'Country',
          'Profiles',
          'Artists',
          'Art Schools',
          'Art Explorers',
          'Art Students',
          'Mart Listings',
          'Mart GMV (INR)',
          'AO Revenue (INR)',
          'Tracked Events',
        ],
        rows: (g?.countries || []).map((c) => [
          c.country,
          c.totalProfiles,
          c.artists,
          c.schools,
          c.explorers,
          c.students,
          c.martListings,
          c.martGmvINR,
          c.aoRevenueINR,
          c.eventsCount,
        ]),
      };
    }

    case 'retention_funnel': {
      const r = dashboard.retention;
      const rows: Array<Array<string | number>> = [];
      (r?.lifecycleFunnel || []).forEach((st) =>
        rows.push([
          'Platform Lifecycle',
          st.stage,
          st.count,
          `${st.conversionFromTopPct}%`,
          `${st.stepConversionPct}%`,
          st.definition,
        ])
      );
      (r?.martFunnel || []).forEach((st) =>
        rows.push(['AO Mart Funnel', st.stage, st.count, `${st.conversionPct}%`, '-', 'Marketplace progression'])
      );
      return {
        title: meta?.title || 'Retention & Lifecycle Funnel',
        subtitle: `Period: ${rangeLabel}`,
        headers: ['Funnel', 'Stage', 'Count', 'Top Conv %', 'Step Conv %', 'Definition'],
        rows,
      };
    }

    case 'artopedia_knowledge': {
      const art = dashboard.artopedia;
      return {
        title: meta?.title || 'Artopedia Encyclopedia Analytics',
        subtitle: `Period: ${rangeLabel}`,
        headers: ['Volume ID', 'Volume Title', 'Research Topics', 'Completed Dossiers', 'Articles', 'Published'],
        rows: (art?.volumeReadiness || []).map((v) => [
          v.volumeId,
          v.title,
          v.researchTotal,
          v.researchCompleted,
          v.articlesCount,
          v.publishedCount,
        ]),
      };
    }

    case 'operational_health': {
      const op = dashboard.operations;
      const rows: Array<Array<string | number>> = [];
      (op?.storageFootprint || []).forEach((f) =>
        rows.push(['Runtime Storage', f.fileName, f.formattedSize, f.sizeBytes, 'Active disk store'])
      );
      (op?.recentIncidents || []).forEach((inc) =>
        rows.push([inc.category, inc.source, inc.severity, inc.timestamp.slice(0, 19), inc.message])
      );
      return {
        title: meta?.title || 'Technical & Operational Health',
        subtitle: `Period: ${rangeLabel}`,
        headers: ['Category', 'Source / File', 'Severity / Size', 'Timestamp / Bytes', 'Details'],
        rows,
      };
    }
  }
}

export function renderReportCsv(table: ExportTablePayload): string {
  const lines = [
    [table.title, table.subtitle].map(escapeCsvCell).join(','),
    table.headers.map(escapeCsvCell).join(','),
    ...table.rows.map((r) => r.map(escapeCsvCell).join(',')),
  ];
  // UTF-8 BOM so Excel opens INR currency symbols cleanly
  return `\uFEFF${lines.join('\r\n')}`;
}

export function renderReportExcelSpreadsheetMl(table: ExportTablePayload): string {
  const headerXml = `<Row>${table.headers
    .map((h) => `<Cell ss:StyleID="hdr"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`)
    .join('')}</Row>`;

  const rowsXml = table.rows
    .map(
      (row) =>
        `<Row>${row
          .map((cell) => {
            const isNum = typeof cell === 'number' && Number.isFinite(cell);
            return `<Cell><Data ss:Type="${isNum ? 'Number' : 'String'}">${escapeXml(cell)}</Data></Cell>`;
          })
          .join('')}</Row>`
    )
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="title"><Font ss:Bold="1" ss:Size="13"/></Style>
  <Style ss:ID="sub"><Font ss:Italic="1" ss:Color="#475569" ss:Size="10"/></Style>
  <Style ss:ID="hdr"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#0A2566" ss:Pattern="Solid"/></Style>
 </Styles>
 <Worksheet ss:Name="AO Analytics">
  <Table>
   <Row><Cell ss:StyleID="title"><Data ss:Type="String">${escapeXml(table.title)}</Data></Cell></Row>
   <Row><Cell ss:StyleID="sub"><Data ss:Type="String">${escapeXml(table.subtitle)}</Data></Cell></Row>
   <Row/>
   ${headerXml}
   ${rowsXml}
  </Table>
 </Worksheet>
</Workbook>`;
}

export function renderReportPdfBuffer(table: ExportTablePayload): Buffer {
  // Minimal standards-compliant PDF 1.4 tabular report generator (no browser print popups required)
  const maxLinesPerPage = 44;
  const colWidths = table.headers.map((_, idx) => {
    const maxLen = Math.max(
      table.headers[idx]?.length || 8,
      ...table.rows.slice(0, 80).map((r) => String(r[idx] ?? '').length)
    );
    return Math.min(28, Math.max(10, maxLen));
  });

  const formatRowText = (cells: Array<string | number>) =>
    cells
      .map((cell, idx) => {
        const str = String(cell ?? '').replace(/\s+/g, ' ');
        const w = colWidths[idx] || 14;
        return str.length > w ? `${str.slice(0, w - 1)}~` : str.padEnd(w, ' ');
      })
      .join(' | ')
      .slice(0, 118);

  const allLines: string[] = [
    `ARTISTOCEAN ANALYTICS & BUSINESS INTELLIGENCE`,
    table.title,
    table.subtitle,
    `Generated: ${new Date().toISOString()}`,
    '-'.repeat(110),
    formatRowText(table.headers),
    '-'.repeat(110),
    ...table.rows.map((r) => formatRowText(r)),
  ];

  if (table.rows.length === 0) {
    allLines.push('(No records available for the selected date range and filters)');
  }

  const pages: string[][] = [];
  for (let i = 0; i < allLines.length; i += maxLinesPerPage) {
    pages.push(allLines.slice(i, i + maxLinesPerPage));
  }
  if (pages.length === 0) pages.push(['Empty Report']);

  const objects: string[] = [];
  const addObj = (body: string): number => {
    objects.push(body);
    return objects.length; // 1-indexed
  };

  const catalogObjId = addObj(''); // placeholder 1
  const pagesObjId = addObj(''); // placeholder 2
  const fontObjId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>');

  const pageIds: number[] = [];
  for (let p = 0; p < pages.length; p++) {
    const lines = pages[p];
    const commands: string[] = ['BT', '/F1 7.5 Tf', '36 565 Td', '11 TL'];
    for (let li = 0; li < lines.length; li++) {
      commands.push(`(${escapePdfText(lines[li])}) Tj T*`);
    }
    commands.push(`(Page ${p + 1} of ${pages.length}) Tj`);
    commands.push('ET');
    const stream = commands.join('\n');
    const contentId = addObj(`<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}\nendstream`);
    // Landscape A4: 842 x 595 points for wide BI tables
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesObjId} 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F1 ${fontObjId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[catalogObjId - 1] = `<< /Type /Catalog /Pages ${pagesObjId} 0 R >>`;
  objects[pagesObjId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogObjId} 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  return Buffer.from(pdf, 'utf8');
}
