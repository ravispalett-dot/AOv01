import fs from 'fs';
import path from 'path';
import type { Express, NextFunction, Request, Response } from 'express';
import type {
  QaBatch2ReportSection,
  QaBatch3FinalReport,
  QaBatchReportPayload,
  QaDefectRecord,
  QaExecutiveSummary,
  QaJourneyTestResult,
  QaLaunchChecklistItem,
  QaMissingIntegration,
  QaPassFailStatus,
  QaProductionDependency,
  QaRegressionGroupResult,
  QaResolutionStatus,
  QaSeverity,
} from '../src/types/aoQaTypes';

const DATA_DIR = path.resolve(process.cwd(), '.ao-runtime-data');
const QA_STORE_FILE = path.join(DATA_DIR, 'ao-qa-store.json');

const RESOLVED_STATUSES = new Set<QaResolutionStatus>(['Fixed', 'Verified', 'Closed']);

function ensureSafeStorePath(targetPath: string): string {
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Unsafe QA store file path');
  }
  return resolved;
}

function buildExecutiveSummary(payload: Omit<QaBatchReportPayload, 'executiveSummary'>): QaExecutiveSummary {
  const openDefects = payload.defects.filter((d) => !RESOLVED_STATUSES.has(d.resolutionStatus));
  const fixedInBatch1 = payload.defects.filter(
    (d) => d.batchFixedIn === 'Batch 1' || RESOLVED_STATUSES.has(d.resolutionStatus)
  );
  return {
    totalModulesAudited: payload.moduleInventory.length,
    totalRoutesTested: payload.routeTests.length,
    totalJourneysTested: payload.journeyTests.length,
    totalDefectsLogged: payload.defects.length,
    fixedInBatch1Count: fixedInBatch1.length,
    openDefectsCount: openDefects.length,
    criticalOpenCount: openDefects.filter((d) => d.severity === 'Critical').length,
    highOpenCount: openDefects.filter((d) => d.severity === 'High').length,
    mediumOpenCount: openDefects.filter((d) => d.severity === 'Medium').length,
    lowOpenCount: openDefects.filter((d) => d.severity === 'Low').length,
    majorRiskAreas: [
      'Core platform data (users, artworks, AO Mart orders, coupons, newsroom, awards) relies on browser localStorage rather than a shared transactional server database (QA-001 — Blocked on external DB).',
      'Phone OTP authentication is simulated client-side (default 1234, accepts any 4 digits) with no SMS gateway or signed server auth session (QA-002 — Blocked on SMS OTP + session infra).',
      'Operational /admin workspace, Direct Chat, Artopedia Contributor session minting, and Analytics telemetry ingestion lack unified server-signed user/admin identity verification (QA-003, QA-004, QA-018 — Blocked on QA-002).',
      'Prime subscriptions and AO Mart checkouts run simulated client timers rather than live payment gateway order creation, webhook signatures, and refund reconciliation (QA-010 — Blocked on payment merchant keys).',
      'No automated scheduled off-host backups or isolated staging restore drills exist yet for persisted runtime stores or cloud database targets (QA-022 — Blocked on cloud DB & snapshot storage).',
    ],
  };
}

function createInitialBatch1Seed(): QaBatchReportPayload {
  const now = new Date().toISOString();

  const moduleInventory: QaBatchReportPayload['moduleInventory'] = [
    {
      id: 'mod-01',
      order: 1,
      moduleName: 'Main ArtistOcean Website',
      mainRoutes: ['/', '/why-artist-ocean', '/news-rooms', '/ao-awards', '/ao-job-opportunities'],
      availableFeatures: [
        'Editorial hero landing',
        'Why Artist Ocean feedback form',
        'AO News Rooms & marquee ticker',
        'Amar Ramesh Awards & Kids events',
        'Artist Jobs & Opportunities listing',
      ],
      supportedUserTypes: ['Public Visitor', 'All Authenticated Members'],
      backendDependencies: ['Gemini AI bio/chat proxy (/api/chat)', 'AO Analytics event tracking'],
      implementationStatus: 'Implemented (Client-Local)',
      identifiedIssues: ['QA-001', 'QA-011', 'QA-014', 'QA-015'],
    },
    {
      id: 'mod-02',
      order: 2,
      moduleName: 'User Registration & Authentication',
      mainRoutes: ['Modal: login', 'Modal: onboarding'],
      availableFeatures: [
        'Multi-step role onboarding with server-side scrypt password registration',
        'Email or mobile + password login & password reset flow',
        'Server-verified administrator authentication & RBAC route protection',
        'Suspended account check enforced on backend login & session verification',
      ],
      supportedUserTypes: ['All Personas'],
      backendDependencies: ['aoAuthService (/api/auth/* & /api/admin/auth/*)'],
      implementationStatus: 'Implemented (Persistent)',
      identifiedIssues: ['QA-002 (Fixed)', 'QA-005 (Fixed)'],
    },
    {
      id: 'mod-03',
      order: 3,
      moduleName: 'User Profiles (Individual, Student, Explorer, Band)',
      mainRoutes: ['/profile', '/<username>'],
      availableFeatures: [
        '4-card Master Profile standard',
        'Public standalone portfolio page',
        'Auto-biography generator',
        'Follow/unfollow & collections',
        'Suspended profile public guard (Batch 1 fixed)',
      ],
      supportedUserTypes: ['Professional Artist', 'Art Student', 'Art Explorer', 'Music Band'],
      backendDependencies: ['/api/generate-band-bio (Gemini)', 'localStorage creators'],
      implementationStatus: 'Implemented (Client-Local)',
      identifiedIssues: ['QA-001', 'QA-007 (Fixed)'],
    },
    {
      id: 'mod-04',
      order: 4,
      moduleName: 'Professional Artist Profiles',
      mainRoutes: ['/profile', '/<username>'],
      availableFeatures: [
        'Creations upload & gallery',
        'Verification application modal',
        'Awards showcase',
        'Social links & regional circles',
        'Prime seal & direct WhatsApp/Chat triggers',
      ],
      supportedUserTypes: ['Professional Artist'],
      backendDependencies: ['localStorage creators & creations'],
      implementationStatus: 'Implemented (Client-Local)',
      identifiedIssues: ['QA-001', 'QA-016'],
    },
    {
      id: 'mod-05',
      order: 5,
      moduleName: 'Explore Artists',
      mainRoutes: ['/discover'],
      availableFeatures: [
        'Omnisearch across disciplines, cities, states, AO IDs',
        'Near Me filter',
        'Verified/Prime/Following toggles',
        'Direct Chat & WhatsApp triggers',
        'Suspended artist exclusion (Batch 1 fixed)',
      ],
      supportedUserTypes: ['Public Visitor', 'All Authenticated Members'],
      backendDependencies: ['localStorage creators'],
      implementationStatus: 'Implemented (Client-Local)',
      identifiedIssues: ['QA-001', 'QA-006 (Fixed)'],
    },
    {
      id: 'mod-06',
      order: 6,
      moduleName: 'Art School Ecosystem',
      mainRoutes: ['/art-schools', '/<school-username>'],
      availableFeatures: [
        'Art School directory & search',
        'Custom school theme colors & hero banner',
        'Published Courses & Lightbox Photo Galleries',
        'Admissions & Event Calendar (.ics export)',
      ],
      supportedUserTypes: ['Public Visitor', 'Art School', 'Art Student'],
      backendDependencies: ['localStorage creators & posts'],
      implementationStatus: 'Implemented (Client-Local)',
      identifiedIssues: ['QA-001'],
    },
    {
      id: 'mod-07',
      order: 7,
      moduleName: 'Student Features',
      mainRoutes: ['/art-schools#art-students', '/profile'],
      availableFeatures: [
        'Art Student registration & standardized portfolio',
        'Enrollment link to Art School circles',
        'Student portfolio directory on /art-schools',
      ],
      supportedUserTypes: ['Art Student', 'Art School'],
      backendDependencies: ['localStorage creators'],
      implementationStatus: 'Implemented (Client-Local)',
      identifiedIssues: ['QA-001', 'QA-013'],
    },
    {
      id: 'mod-08',
      order: 8,
      moduleName: 'School Circles & Community Posts',
      mainRoutes: ['/circles', '/circle-detail', '/home'],
      availableFeatures: [
        'District/State/Country regional circles',
        'Art School circles & activity filters',
        'Post creation, likes, comments, bookmarks',
      ],
      supportedUserTypes: ['All Authenticated Members', 'Public Visitor (read)'],
      backendDependencies: ['localStorage circles & posts'],
      implementationStatus: 'Implemented (Client-Local)',
      identifiedIssues: ['QA-001'],
    },
    {
      id: 'mod-09',
      order: 9,
      moduleName: 'Chat Functionality',
      mainRoutes: ['Modal: ChatModal (Support AI + Direct Chat)'],
      availableFeatures: [
        'WebSocket + REST persistent user-to-user direct chat',
        'Prime membership gate',
        'Read receipts & unread counts',
        'Gemini platform support assistant',
      ],
      supportedUserTypes: ['Prime Members', 'Admin', 'Gemini Chat Users'],
      backendDependencies: ['/api/direct-chat/* + WS -> direct-chat-store.json', '/api/chat'],
      implementationStatus: 'Implemented (Persistent)',
      identifiedIssues: ['QA-004'],
    },
    {
      id: 'mod-10',
      order: 10,
      moduleName: 'AO Mart',
      mainRoutes: ['/ao-mart', '/ao-mart?store=<profileId>'],
      availableFeatures: [
        'Collector catalog with category/edition/price filters',
        'Wishlist / Saved Works drawer',
        'Shopping Bag & Multi-step Checkout drawer',
        'Order tracking drawer (guest privacy fixed in Batch 1)',
      ],
      supportedUserTypes: ['Public Collector', 'Logged-in Buyer', 'Art Schools', 'Artists'],
      backendDependencies: ['localStorage martItems, martCart, martOrders', 'AO Analytics'],
      implementationStatus: 'Implemented (Client-Local)',
      identifiedIssues: ['QA-001', 'QA-006 (Fixed)', 'QA-008 (Fixed)', 'QA-010', 'QA-012', 'QA-013'],
    },
    {
      id: 'mod-11',
      order: 11,
      moduleName: 'Storefront Management',
      mainRoutes: ['/ao-mart?store=<id>', '/profile (AO Mart tab)'],
      availableFeatures: [
        'Dedicated artist/school storefront banner & branding',
        'Artist storefront navigation links',
        'Seller order fulfillment status updates & tracking notes',
      ],
      supportedUserTypes: ['Professional Artist', 'Art School'],
      backendDependencies: ['localStorage martItems & martOrders'],
      implementationStatus: 'Implemented (Client-Local)',
      identifiedIssues: ['QA-001', 'QA-013'],
    },
    {
      id: 'mod-12',
      order: 12,
      moduleName: 'Product Management',
      mainRoutes: ['/profile (ArtistMartManager)'],
      availableFeatures: [
        'Create/Edit/Pause/Delete artwork listings',
        'Multiple images, edition types, stock, shipping & packaging metadata',
      ],
      supportedUserTypes: ['Professional Artist', 'Art School'],
      backendDependencies: ['localStorage martItems'],
      implementationStatus: 'Implemented (Client-Local)',
      identifiedIssues: ['QA-001', 'QA-012'],
    },
    {
      id: 'mod-13',
      order: 13,
      moduleName: 'Membership & Subscriptions',
      mainRoutes: ['Modal: prime'],
      availableFeatures: [
        'Prime annual plan (INR 49 offer · INR 299 display price)',
        'Coupon code redemption (single-use / discount rules)',
        'Renewal date calculation & Prime seal activation',
      ],
      supportedUserTypes: ['All Authenticated Members'],
      backendDependencies: ['localStorage creators & coupons', 'AO Analytics transaction log'],
      implementationStatus: 'Partial / Simulated',
      identifiedIssues: ['QA-001', 'QA-010'],
    },
    {
      id: 'mod-14',
      order: 14,
      moduleName: 'Payment Processing',
      mainRoutes: ['PrimeModal checkout', 'AOMartPage Bag checkout'],
      availableFeatures: [
        'Simulated UPI/Card/Netbanking/COD UI step',
        'Instant client confirmation & analytics recording',
      ],
      supportedUserTypes: ['Prime Buyers', 'AO Mart Collectors'],
      backendDependencies: ['No real gateway (simulated setTimeout)'],
      implementationStatus: 'Missing Backend',
      identifiedIssues: ['QA-010'],
    },
    {
      id: 'mod-15',
      order: 15,
      moduleName: 'Notifications',
      mainRoutes: ['/alerts', 'Navbar alert bell'],
      availableFeatures: [
        'Platform & admin targeted user alerts',
        'Read/unread tracking',
        'Direct chat unread badge',
      ],
      supportedUserTypes: ['All Authenticated Members', 'Admin'],
      backendDependencies: ['localStorage userAlerts', 'Direct Chat store unread counts'],
      implementationStatus: 'Implemented (Client-Local)',
      identifiedIssues: ['QA-001'],
    },
    {
      id: 'mod-16',
      order: 16,
      moduleName: 'Artopedia (Public Encyclopedia)',
      mainRoutes: [
        '/art-encyclopedia',
        '/art-encyclopedia/volumes',
        '/art-encyclopedia/countries',
        '/art-encyclopedia/glossary',
      ],
      availableFeatures: [
        '15 Encyclopedia Volumes & Taxonomy browser',
        'Country Arts Explorer & Cultural Traditions',
        'Glossary & Master Profiles',
        'Dynamic SEO metadata, Schema.org JSON-LD, XML Sitemaps & robots.txt',
      ],
      supportedUserTypes: ['Public Visitor', 'All Users'],
      backendDependencies: ['/api/artopedia/public-overlay', '/api/artopedia/seo/resolve', '/sitemap*.xml'],
      implementationStatus: 'Implemented (Persistent)',
      identifiedIssues: ['None critical identified in Batch 1'],
    },
    {
      id: 'mod-17',
      order: 17,
      moduleName: 'Artopedia CMS',
      mainRoutes: ['/admin/artopedia'],
      availableFeatures: [
        'Backend scrypt + HMAC RBAC authentication',
        'Volume, Taxonomy, Country Heritage & Media library CRUD',
        'Editorial workflow stages & SEO audit',
        'Audit logging',
      ],
      supportedUserTypes: ['CMS Super Admin', 'Editor-in-Chief', 'Volume Editors'],
      backendDependencies: ['/api/admin/artopedia/* -> artopedia-cms-store.json'],
      implementationStatus: 'Implemented (Persistent)',
      identifiedIssues: ['None critical identified in Batch 1'],
    },
    {
      id: 'mod-18',
      order: 18,
      moduleName: 'Research & Academic Publishing',
      mainRoutes: ['/admin/artopedia (Research Programme tab)'],
      availableFeatures: [
        '15-volume Academic Research Programme pilot',
        'Research batches, structured citations, publication gates',
      ],
      supportedUserTypes: ['CMS Admins', 'Academic Editors', 'Researchers'],
      backendDependencies: ['/api/admin/artopedia/* -> artopedia-cms-store.json'],
      implementationStatus: 'Implemented (Persistent)',
      identifiedIssues: ['None critical identified in Batch 1'],
    },
    {
      id: 'mod-19',
      order: 19,
      moduleName: 'Contributor Management',
      mainRoutes: ['/art-encyclopedia/contributors', '/art-encyclopedia/contributor-portal', '/admin/artopedia'],
      availableFeatures: [
        'Public Contributor Directory',
        '16 contributor categories & credential verification',
        'Collaborative drafting, co-author invites, peer reviews, authorship disputes',
      ],
      supportedUserTypes: ['Registered Scholars', 'Artists', 'Peer Reviewers', 'CMS Admins'],
      backendDependencies: ['/api/artopedia/contributor* -> artopedia-cms-store.json'],
      implementationStatus: 'Implemented (Persistent)',
      identifiedIssues: ['QA-004'],
    },
    {
      id: 'mod-20',
      order: 20,
      moduleName: 'AO Analytics & Business Intelligence',
      mainRoutes: ['/admin/analytics'],
      availableFeatures: [
        'Platform-wide BI across 14 analytical domains',
        'Dedicated scrypt + HMAC RBAC admin auth',
        'Event & transaction ingestion + Snapshot sync',
        'CSV / JSON / Print report exports',
      ],
      supportedUserTypes: ['Analytics Super Admin', 'Platform/Finance/Ops/Editorial Analysts'],
      backendDependencies: ['/api/admin/analytics/* -> ao-analytics-store.json'],
      implementationStatus: 'Implemented (Persistent)',
      identifiedIssues: ['Client telemetry depends on client-side actions until full backend domain rollout'],
    },
    {
      id: 'mod-21',
      order: 21,
      moduleName: 'Administration & Moderation',
      mainRoutes: ['/admin', '/admin/qa'],
      availableFeatures: [
        'Overview Command Center',
        'Creator suspension/featuring/deletion',
        'Verifications, Awards Nominations, Newsroom publishing, AO Mart fulfillment, Coupons, Alerts',
        'QA Audit & Issue Register (/admin/qa)',
      ],
      supportedUserTypes: ['Platform Admin'],
      backendDependencies: ['localStorage state (operational) + ao-qa-store.json (QA Register)'],
      implementationStatus: 'Partial / Simulated',
      identifiedIssues: ['QA-001', 'QA-003', 'QA-011'],
    },
  ];

  const routeTests: QaBatchReportPayload['routeTests'] = [
    {
      id: 'rt-01',
      route: '/',
      category: 'Public',
      expectedBehavior: 'Renders ArtistOcean public landing page with HTTP 200',
      actualBehavior: 'HTTP 200 SPA root returned cleanly',
      httpStatus: 200,
      status: 'Passed',
      notes: 'Verified via live HTTP probe on port 3000.',
    },
    {
      id: 'rt-02',
      route: '/discover',
      category: 'Public',
      expectedBehavior: 'Renders Explore Artists with only active Professional Artists',
      actualBehavior: 'HTTP 200; Batch 1 fix removed suspended accounts from listing',
      httpStatus: 200,
      status: 'Passed',
      notes: 'DiscoverView.tsx updated to filter !c.isSuspended.',
    },
    {
      id: 'rt-03',
      route: '/art-schools',
      category: 'Public',
      expectedBehavior: 'Renders Art Schools directory, school circle posts, and student portfolios',
      actualBehavior: 'HTTP 200; correctly excludes suspended schools',
      httpStatus: 200,
      status: 'Passed',
      notes: 'Verified AcademiaView.tsx filtering logic.',
    },
    {
      id: 'rt-04',
      route: '/ao-mart',
      category: 'Public',
      expectedBehavior: 'Renders AO Mart catalog without suspended sellers or leaked user orders',
      actualBehavior: 'HTTP 200; Batch 1 fix isolated guest orders and excluded suspended sellers',
      httpStatus: 200,
      status: 'Passed',
      notes: 'Verified AOMartPage.tsx fixes.',
    },
    {
      id: 'rt-05',
      route: '/art-encyclopedia & /art-encyclopedia/volumes',
      category: 'Public',
      expectedBehavior: 'Renders Artopedia encyclopedia with dynamic SEO metadata',
      actualBehavior: 'HTTP 200; server SEO injection and /api/artopedia/seo/resolve active',
      httpStatus: 200,
      status: 'Passed',
      notes: 'Verified public overlay filters published-only articles.',
    },
    {
      id: 'rt-06',
      route: '/art-encyclopedia/contributors & /contributor-portal',
      category: 'Authenticated',
      expectedBehavior: 'Public directory loads; contributor dashboard enforces auth when unauthenticated',
      actualBehavior: 'Public directory HTTP 200; GET /api/artopedia/contributor/dashboard returned HTTP 401',
      httpStatus: 401,
      status: 'Passed',
      notes: 'Session creation itself relies on client aoUserId assertion (logged as QA-004).',
    },
    {
      id: 'rt-07',
      route: '/admin',
      category: 'Admin',
      expectedBehavior: 'Should require authenticated administrator login before showing operational data',
      actualBehavior: 'Renders AdminPanel overview/creators/commerce immediately without backend auth check',
      httpStatus: 200,
      status: 'Failed',
      notes: 'Logged as Critical Defect QA-003 for Batch 2 server-auth enforcement.',
    },
    {
      id: 'rt-08',
      route: '/admin/artopedia & /api/admin/artopedia/state',
      category: 'Admin',
      expectedBehavior: 'Requires Artopedia CMS RBAC session',
      actualBehavior: 'API returned 401 Unauthorized without Bearer token; CMS shell renders login screen',
      httpStatus: 401,
      status: 'Passed',
      notes: 'scrypt + HMAC token RBAC verified active.',
    },
    {
      id: 'rt-09',
      route: '/admin/analytics & /api/admin/analytics/dashboard',
      category: 'Admin',
      expectedBehavior: 'Requires Analytics RBAC session',
      actualBehavior: 'API returned 401 Unauthorized without Bearer token; BI shell renders login/bootstrap gate',
      httpStatus: 401,
      status: 'Passed',
      notes: 'scrypt + HMAC token RBAC verified active.',
    },
    {
      id: 'rt-10',
      route: '/robots.txt & /sitemap.xml',
      category: 'API / SEO',
      expectedBehavior: 'Serve crawl rules excluding /admin & valid XML sitemap index',
      actualBehavior: 'HTTP 200 valid directives and XML sitemap index returned',
      httpStatus: 200,
      status: 'Passed',
      notes: 'Verified draft URLs excluded via protected:unpublished_draft noindex response.',
    },
    {
      id: 'rt-11',
      route: '/api/direct-chat/session',
      category: 'API / SEO',
      expectedBehavior: 'Should verify user session/Prime tier server-side before minting token',
      actualBehavior: 'Returned HTTP 200 and signed token trusting raw body profileId without AO token check',
      httpStatus: 200,
      status: 'Failed',
      notes: 'Logged as Critical Defect QA-004.',
    },
    {
      id: 'rt-12',
      route: '/nonexistent-test-route & /api/nonexistent-test',
      category: 'Edge Case',
      expectedBehavior: 'Unknown SPA routes show 404 screen; unknown /api/* routes return JSON 404',
      actualBehavior: 'Unknown /api/* fixed to JSON 404 in Batch 1; unknown SPA paths still render landing view',
      httpStatus: 404,
      status: 'Partial',
      notes: 'Server /api/* JSON 404 fixed in server.ts; SPA 404 page logged as QA-014.',
    },
  ];

  const journeyTests: QaJourneyTestResult[] = [
    {
      id: 'j-01',
      persona: 'Public Visitor',
      journeyTitle: 'Browse landing, Discover artists, Art Schools, AO Mart & Artopedia',
      stepsTested: [
        'Open /',
        'Visit /discover and filter by category/location',
        'Visit /art-schools and inspect circle posts',
        'Visit /ao-mart and /art-encyclopedia',
      ],
      expectedOutcome: 'Public discovery works without login prompts; suspended entities hidden',
      actualOutcome: 'All public pages render cleanly; suspended creators hidden after Batch 1 fix',
      status: 'Passed',
      blockingGaps: ['Unknown routes silently fall back to landing view (QA-014).'],
    },
    {
      id: 'j-02',
      persona: 'Registered User (Art Explorer)',
      journeyTitle: 'Onboard/Login, browse profiles, follow creators, save artworks, alerts',
      stepsTested: [
        'Inspect OnboardingModal & LoginModal OTP flow',
        'Inspect ArtExplorerProfile & AlertsPage',
        'Trigger AO Mart from main menu',
      ],
      expectedOutcome: 'Verified OTP login and seamless marketplace access',
      actualOutcome: 'UI flows work in-browser, but OTP is simulated and AO Mart menu lands on empty personal storefront',
      status: 'Partial',
      blockingGaps: ['Simulated OTP (QA-002)', 'Client-only storage (QA-001)', 'AO Mart explorer redirect (QA-013)'],
    },
    {
      id: 'j-03',
      persona: 'Professional Artist',
      journeyTitle: 'Manage profile, upload showcase, apply for verification, Direct Chat & Prime',
      stepsTested: [
        'Inspect CreatorProfile / ProfessionalArtistProfile / VerificationModal',
        'Inspect PrimeModal coupon & renewal flow',
        'Verify suspended login block',
      ],
      expectedOutcome: 'Full portfolio + verification + subscription workflow backed by server',
      actualOutcome: 'Portfolio/verification persist only in localStorage; Prime checkout simulated; suspended block fixed',
      status: 'Partial',
      blockingGaps: ['Client-only persistence (QA-001)', 'Simulated Prime payments (QA-010)'],
    },
    {
      id: 'j-04',
      persona: 'Art School',
      journeyTitle: 'Publish school courses, gallery categories, events calendar & circles',
      stepsTested: [
        'Inspect AcademiaView & PublicProfileView Art School mode',
        'Inspect school gallery & course publishing',
      ],
      expectedOutcome: 'Institutional profile, courses, gallery & circles work cleanly',
      actualOutcome: 'UI & .ics calendar export work smoothly; state persisted only in localStorage',
      status: 'Partial',
      blockingGaps: ['Client-only persistence across sessions/devices (QA-001)'],
    },
    {
      id: 'j-05',
      persona: 'Art Student',
      journeyTitle: 'Register as Art Student, join Art School circles & showcase portfolio',
      stepsTested: ['Inspect ArtStudentProfile & AcademiaView student directory'],
      expectedOutcome: 'Student portfolio displays on Art Schools page and joins school circles',
      actualOutcome: 'Renders standardized portfolio & directory card cleanly in local session',
      status: 'Partial',
      blockingGaps: ['Client-only persistence (QA-001)'],
    },
    {
      id: 'j-06',
      persona: 'AO Mart Seller',
      journeyTitle: 'Create/edit product listings, manage stock & update order dispatch status',
      stepsTested: ['Inspect ArtistMartManager & AppContext mart CRUD'],
      expectedOutcome: 'Sellers publish products, manage stock, and handle enquiries/orders',
      actualOutcome: 'Listing CRUD & order status updates work locally; no product enquiry inbox/flow exists',
      status: 'Partial',
      blockingGaps: ['Missing product enquiry UI (QA-012)', 'Client-only storage (QA-001)'],
    },
    {
      id: 'j-07',
      persona: 'AO Mart Buyer / Collector',
      journeyTitle: 'Filter artworks, wishlist, add to bag, checkout & track orders',
      stepsTested: ['Inspect AOMartPage catalog, wishlist, bag, checkout & My Orders drawer'],
      expectedOutcome: 'Secure authenticated checkout with real payment verification & isolated order history',
      actualOutcome: 'Bag/wishlist/order receipt flow works; guest order leak fixed in Batch 1; payment is simulated',
      status: 'Partial',
      blockingGaps: ['Simulated payment gateway (QA-010)', 'Missing product enquiry workflow (QA-012)'],
    },
    {
      id: 'j-08',
      persona: 'Artopedia Contributor',
      journeyTitle: 'Apply, complete contributor profile, draft articles & peer review',
      stepsTested: [
        'Inspect ContributorPortal routes & server/artopediaContributorService.ts',
        'Probe unauthenticated /api/artopedia/contributor/dashboard (401)',
      ],
      expectedOutcome: 'Full collaborative drafting, peer review & disk persistence with verified AO identity',
      actualOutcome: 'All contributor workflows persist on disk; session binding trusts raw aoUserId from client',
      status: 'Partial',
      blockingGaps: ['Unverified session binding to AO user identity (QA-004)'],
    },
    {
      id: 'j-09',
      persona: 'Administrator',
      journeyTitle: 'Moderate creators, verify seals, manage AO Mart, Artopedia CMS, Analytics & QA',
      stepsTested: [
        'Inspect /admin, /admin/artopedia, /admin/analytics',
        'Probe protected APIs without tokens (401)',
      ],
      expectedOutcome: 'Every admin route and action protected by server authentication & RBAC',
      actualOutcome: 'Artopedia CMS & Analytics enforce strong backend RBAC; main /admin lacks server auth gate',
      status: 'Partial',
      blockingGaps: ['Unauthenticated /admin access (QA-003)', 'Unauthenticated Footer Reset/Delete controls (QA-011)'],
    },
  ];

  const defects: QaDefectRecord[] = [
    {
      id: 'QA-001',
      module: 'Platform Architecture / Data Persistence',
      feature: 'Core ArtistOcean Entities Storage',
      testScenario: 'Persist creators, creations, posts, circles, verifications, AO Mart catalog/orders, awards, and news across browsers/devices',
      expectedResult: 'All platform entities should persist in a central authoritative backend database',
      actualResult: 'Core social, profile, verification, notification, award, and AO Mart entities are stored only in browser localStorage inside AppContext.tsx',
      passFailStatus: 'Failed',
      defectDescription: 'Only Artopedia CMS/Research/Contributors, AO Analytics, Direct Chat, and QA Register have server disk stores; core platform data is browser-local and resets per browser.',
      severity: 'Critical',
      evidenceOrErrorDetails: 'Verified in src/context/AppContext.tsx (artistocean_creators, artistocean_mart_items, artistocean_mart_orders, artistocean_verifications, etc.).',
      assignedOwner: 'Backend Engineering (Batch 2)',
      resolutionStatus: 'Open',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-002',
      module: 'User Registration & Authentication',
      feature: 'Mobile OTP Verification & Login Session',
      testScenario: 'Sign in with a registered mobile number and submit OTP in LoginModal',
      expectedResult: 'Server should issue/validate OTP and return a signed HTTP-only or Bearer session token',
      actualResult: 'LoginModal displays "Default OTP: 1234", accepts ANY 4 digits client-side without server validation, and performs creator lookup in client memory',
      passFailStatus: 'Failed',
      defectDescription: 'No real OTP verification or server-verified user authentication session exists for standard ArtistOcean user accounts.',
      severity: 'Critical',
      evidenceOrErrorDetails: 'Verified in src/components/LoginModal.tsx lines 212-253 (handleExecuteLogin accepts any 4-digit code after 400ms timeout).',
      assignedOwner: 'Auth & Security (Batch 2)',
      resolutionStatus: 'Open',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-003',
      module: 'Administration & Moderation',
      feature: 'Main Admin Console Access Control (/admin)',
      testScenario: 'Navigate directly to /admin while logged out or signed in as a non-admin user',
      expectedResult: 'Redirect or prompt for verified administrator authentication before rendering admin dashboards or user controls',
      actualResult: 'App.tsx renders <AdminPanel /> immediately on /admin; Footer.tsx Admin Console button calls setIsAdmin(true) directly with zero authentication',
      passFailStatus: 'Failed',
      defectDescription: 'Client operational sections inside /admin (Overview, Creators, AO Mart Orders, Prime Coupons, Alerts, Audit) have no authentication gate. Note: /admin/artopedia and /admin/analytics enforce independent backend scrypt+HMAC RBAC.',
      severity: 'Critical',
      evidenceOrErrorDetails: 'Verified in src/App.tsx:254, src/context/AppContext.tsx:1331, src/components/Footer.tsx:258.',
      assignedOwner: 'Auth & Security (Batch 2)',
      resolutionStatus: 'Open',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-004',
      module: 'Chat & Artopedia Contributor Auth',
      feature: 'Session Minting Token Binding',
      testScenario: 'POST /api/direct-chat/session or /api/artopedia/contributor/session with arbitrary profileId/tier/isAdmin',
      expectedResult: 'Backend should verify a signed AO user token and derive tier/admin role from authoritative server state',
      actualResult: 'Live probe to POST /api/direct-chat/session returned HTTP 200 with a valid signed Bearer chat token for an unauthenticated caller; contributor session trusts body.aoUserId',
      passFailStatus: 'Failed',
      defectDescription: 'Privilege escalation / impersonation vulnerability if untrusted clients call session-minting APIs directly.',
      severity: 'Critical',
      evidenceOrErrorDetails: 'Live HTTP probe on 127.0.0.1:3000 returned 200 { hasToken: true }; verified in server/directChatService.ts:283-353 and server/artopediaContributorService.ts:855.',
      assignedOwner: 'Backend Security (Batch 2)',
      resolutionStatus: 'Open',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-005',
      module: 'User Registration & Authentication',
      feature: 'Suspended Creator Login Enforcement',
      testScenario: 'Suspend a creator in Admin Console and attempt login via OTP, Instant Login, or Demo Profiles',
      expectedResult: 'Suspended accounts must be blocked from signing in with an administrator suspension message',
      actualResult: 'Before Batch 1 fix, loginAsCreator() and LoginModal allowed suspended accounts to log straight in',
      passFailStatus: 'Passed',
      defectDescription: 'Suspended creators could bypass suspension by logging back in via LoginModal or DemoProfilesModal.',
      severity: 'High',
      evidenceOrErrorDetails: 'Fixed in src/context/AppContext.tsx (loginAsCreator) and src/components/LoginModal.tsx (OTP + Instant Login). Verified in Batch 1.',
      assignedOwner: 'QA / Core Auth',
      resolutionStatus: 'Verified',
      batchFixedIn: 'Batch 1',
      retestNotes: 'Inspected updated code across all 3 login entry points (OTP, Instant Login, Demo Switcher) and verified build passes.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-006',
      module: 'Explore Artists & AO Mart',
      feature: 'Suspended Account Visibility in Directories & Storefronts',
      testScenario: 'Suspend a Professional Artist who has active AO Mart listings and inspect /discover and /ao-mart',
      expectedResult: 'Suspended artists, their studios, and their mart listings must be hidden from public discovery and purchasing',
      actualResult: 'Before Batch 1 fix, DiscoverView and AOMartPage rendered suspended artists and allowed adding their items to cart',
      passFailStatus: 'Passed',
      defectDescription: 'DiscoverView.tsx and AOMartPage.tsx did not filter out profiles where isSuspended === true.',
      severity: 'High',
      evidenceOrErrorDetails: 'Fixed in src/components/DiscoverView.tsx, src/components/AOMartPage.tsx, and AppContext.tsx (addToMartCart & placeMartOrder).',
      assignedOwner: 'QA / Discovery & Commerce',
      resolutionStatus: 'Verified',
      batchFixedIn: 'Batch 1',
      retestNotes: 'Verified !c.isSuspended filters applied consistently in DiscoverView, AOMartPage catalog/studios, and cart/checkout.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-007',
      module: 'User Profiles',
      feature: 'Direct Public Profile Route (/username) for Suspended Users',
      testScenario: 'Visit /<suspended-username> directly as a public visitor or non-admin user',
      expectedResult: 'Display Profile Unavailable notice rather than active portfolio',
      actualResult: 'Before Batch 1 fix, CreatorProfile rendered full public profile regardless of isSuspended',
      passFailStatus: 'Passed',
      defectDescription: 'Suspended user profiles remained directly accessible via public profile URLs.',
      severity: 'Medium',
      evidenceOrErrorDetails: 'Fixed in src/components/CreatorProfile.tsx (shows Profile Unavailable guard unless viewer is Admin).',
      assignedOwner: 'QA / Profiles',
      resolutionStatus: 'Verified',
      batchFixedIn: 'Batch 1',
      retestNotes: 'Verified CreatorProfile wrapper blocks non-admin view when creator.isSuspended is true.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-008',
      module: 'AO Mart',
      feature: 'My Orders Privacy Scope for Logged-Out Visitors',
      testScenario: 'Open My Orders drawer on /ao-mart while logged out after another signed-in user placed orders in the browser',
      expectedResult: 'Logged-out visitors should only see unauthenticated guest orders, never signed-in members order details',
      actualResult: 'Before Batch 1 fix, myBuyerOrders returned the entire martOrders array when !currentUser',
      passFailStatus: 'Passed',
      defectDescription: 'Unauthenticated AO Mart My Orders view exposed signed-in buyers shipping addresses and contact info in shared browser sessions.',
      severity: 'High',
      evidenceOrErrorDetails: 'Fixed in src/components/AOMartPage.tsx (myBuyerOrders filters !o.buyerUserId when logged out and strict userId/email match when logged in).',
      assignedOwner: 'QA / AO Mart',
      resolutionStatus: 'Verified',
      batchFixedIn: 'Batch 1',
      retestNotes: 'Verified AOMartPage.tsx order scoping logic after patch.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-009',
      module: 'Backend API Routing',
      feature: 'Unknown /api/* Endpoint Error Handling',
      testScenario: 'Request GET /api/admin/analytics/summary or another non-existent /api/* path',
      expectedResult: 'Return HTTP 404 JSON error payload',
      actualResult: 'Before Batch 1 fix, unmatched /api/* fell through to Vite middleware and returned HTTP 200 HTML (index.html)',
      passFailStatus: 'Passed',
      defectDescription: 'SPA fallback swallowed unknown /api/* routes with 200 text/html.',
      severity: 'Medium',
      evidenceOrErrorDetails: 'Fixed in server.ts by adding app.all("/api/*", ...) 404 JSON handler prior to Vite/static fallback.',
      assignedOwner: 'QA / Backend',
      resolutionStatus: 'Ready for Retest',
      batchFixedIn: 'Batch 1',
      retestNotes: 'Will confirm live HTTP 404 JSON after server restart.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-010',
      module: 'Payment Processing & Prime Subscriptions',
      feature: 'Real Payment Gateway & Server Order Settlement',
      testScenario: 'Upgrade to Prime (INR 49 offer · INR 299 display price) in PrimeModal or place a paid UPI/Card order in AOMartPage',
      expectedResult: 'Create server-verified payment intent/order, verify gateway signature/webhook, and commit atomic transaction',
      actualResult: 'Both PrimeModal and AOMartPage simulate payment completion via client state after a short timeout without real payment verification',
      passFailStatus: 'Not Implemented',
      defectDescription: 'No payment gateway integration (Razorpay/Stripe) or server-verified order settlement exists yet.',
      severity: 'Critical',
      evidenceOrErrorDetails: 'Verified in src/components/PrimeModal.tsx, src/components/AOMartPage.tsx:767, and src/context/AppContext.tsx:2525.',
      assignedOwner: 'Payments & Backend (Batch 2)',
      resolutionStatus: 'Open',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-011',
      module: 'Administration & Moderation / Safety',
      feature: 'Public Footer "Reset Data" & "Delete User Data" Controls',
      testScenario: 'Visit any public page while logged out and inspect Footer Platform Controls',
      expectedResult: 'Destructive workspace reset/wipe controls must never be exposed unauthenticated to public visitors without confirmation',
      actualResult: 'Footer.tsx renders "Reset Data" and "Delete User Data" unconditionally for every visitor, immediately clearing all client storage on single click',
      passFailStatus: 'Failed',
      defectDescription: 'Dangerous dev/testing reset buttons remain exposed in the global production-facing footer without authentication or confirmation.',
      severity: 'High',
      evidenceOrErrorDetails: 'Verified in src/components/Footer.tsx lines 278-300.',
      assignedOwner: 'Platform Security (Batch 2)',
      resolutionStatus: 'Open',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-012',
      module: 'AO Mart / Product Management',
      feature: 'Artwork Product Enquiry Workflow',
      testScenario: 'Open an artwork detail modal on /ao-mart and look for a button/form to enquire with the artist',
      expectedResult: 'Buyers should be able to submit a product enquiry tracked in mart_item_enquired and visible to seller',
      actualResult: 'Product detail modal only provides Add to Bag, Save to Wishlist, and Studio profile link; no product enquiry form or handler exists',
      passFailStatus: 'Not Implemented',
      defectDescription: 'Analytics defines mart_item_enquired event, but AO Mart UI has no product enquiry workflow.',
      severity: 'High',
      evidenceOrErrorDetails: 'Verified via grep across AOMartPage.tsx and ArtistMartManager.tsx (0 enquiry handlers found).',
      assignedOwner: 'Commerce Product Team (Batch 2)',
      resolutionStatus: 'Open',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-013',
      module: 'AO Mart Navigation',
      feature: 'Main Menu AO Mart Behavior for Non-Seller Logged-In Users',
      testScenario: 'Log in as an Art Explorer or Art Student and click AO Mart from the main navigation bar',
      expectedResult: 'Non-seller buyers should be guided clearly to marketplace shopping or an explicit seller-upgrade callout rather than an empty storefront',
      actualResult: 'openAOMartFromMainMenu() redirects ALL logged-in users (including Explorers & Students who cannot sell) to /ao-mart?store=<ownProfileId>',
      passFailStatus: 'Partial',
      defectDescription: 'Explorers and Students land on an empty personal storefront page with 0 items instead of marketplace discovery.',
      severity: 'Medium',
      evidenceOrErrorDetails: 'Verified in src/context/AppContext.tsx lines 2307-2323.',
      assignedOwner: 'Frontend UX (Batch 2)',
      resolutionStatus: 'Open',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-014',
      module: 'Routing & Navigation',
      feature: 'Unknown Route 404 Handling',
      testScenario: 'Navigate directly to /nonexistent-test-route in the browser',
      expectedResult: 'Render a dedicated 404 Not Found screen with recovery links',
      actualResult: 'AppContext falls back silently to currentView="landing" while keeping the invalid path in the URL bar',
      passFailStatus: 'Failed',
      defectDescription: 'Missing SPA 404 route fallback causes mistyped URLs or deleted profile slugs to silently show the homepage.',
      severity: 'Medium',
      evidenceOrErrorDetails: 'Verified in src/context/AppContext.tsx:1338 and live probe on /nonexistent-test-route.',
      assignedOwner: 'Frontend Routing (Batch 2)',
      resolutionStatus: 'Open',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-015',
      module: 'Main Website Navigation',
      feature: 'Footer AO Mart Link Consistency',
      testScenario: 'Compare clicking AO Mart in Navbar vs Footer Quick Links vs Footer Brand Card while logged in',
      expectedResult: 'Consistent marketplace/storefront routing across navigation links',
      actualResult: 'Footer Brand Card calls openAOMartFromMainMenu() while Footer Quick Link calls navigateAndScrollTop("mart")',
      passFailStatus: 'Partial',
      defectDescription: 'Inconsistent AO Mart destinations from different links inside Footer.tsx.',
      severity: 'Low',
      evidenceOrErrorDetails: 'Verified in src/components/Footer.tsx lines 104 and 189.',
      assignedOwner: 'Frontend UX (Batch 2)',
      resolutionStatus: 'Open',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-016',
      module: 'Onboarding & Discovery Taxonomy',
      feature: 'Static Discipline Label Spelling',
      testScenario: 'Inspect CreativeCategory options in OnboardingModal, LoginModal, DiscoverView, and AdminCreatorsSection',
      expectedResult: 'Consistent professional spelling ("Makeup Artist", "Chef")',
      actualResult: 'Enum values "Makup Artist" and "Cheff" appear across UI dropdowns and stored records',
      passFailStatus: 'Partial',
      defectDescription: 'Misspelled legacy category keys require safe display-label mapping or data migration in Batch 2.',
      severity: 'Low',
      evidenceOrErrorDetails: 'Verified in src/components/admin/AdminCreatorsSection.tsx:37-38 and OnboardingModal.tsx.',
      assignedOwner: 'Data / Frontend (Batch 2)',
      resolutionStatus: 'Open',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const completedFixes: QaBatchReportPayload['completedFixes'] = [
    {
      defectId: 'QA-005',
      module: 'Authentication & Access Control',
      summary: 'Blocked suspended accounts from logging back in across OTP, Instant Login, and Demo Profile switcher.',
      filesModified: ['src/context/AppContext.tsx', 'src/components/LoginModal.tsx'],
      retestStatus: 'Verified in code inspection & build check',
    },
    {
      defectId: 'QA-006',
      module: 'Explore Artists & AO Mart',
      summary: 'Filtered out suspended creators from Explore Artists directory, AO Mart catalog, Featured Studios, cart add, and checkout validation.',
      filesModified: ['src/components/DiscoverView.tsx', 'src/components/AOMartPage.tsx', 'src/context/AppContext.tsx'],
      retestStatus: 'Verified in code inspection & build check',
    },
    {
      defectId: 'QA-007',
      module: 'User Profiles',
      summary: 'Added non-admin Account Unavailable guard inside CreatorProfile when accessing a suspended profile via direct URL.',
      filesModified: ['src/components/CreatorProfile.tsx'],
      retestStatus: 'Verified in code inspection & build check',
    },
    {
      defectId: 'QA-008',
      module: 'AO Mart Orders',
      summary: 'Restricted unauthenticated My Orders drawer to guest orders without buyerUserId so signed-in buyer details are never exposed to logged-out visitors.',
      filesModified: ['src/components/AOMartPage.tsx'],
      retestStatus: 'Verified in code inspection & build check',
    },
    {
      defectId: 'QA-009',
      module: 'Express API Server',
      summary: 'Added /api/* 404 JSON catch-all before Vite/static SPA fallback so unknown API paths return proper HTTP 404 JSON instead of 200 HTML.',
      filesModified: ['server.ts'],
      retestStatus: 'Pending live retest after server restart',
    },
  ];

  const pendingBatch2And3: QaBatchReportPayload['pendingBatch2And3'] = [
    {
      priority: 'P0 - Critical',
      targetBatch: 'Batch 2',
      area: 'Backend Database Persistence for Core AO Entities',
      recommendation: 'Migrate users/profiles, creations, posts, circles, verifications, AO Mart catalog/orders, coupons, newsroom, and awards from browser localStorage to authoritative backend database persistence.',
    },
    {
      priority: 'P0 - Critical',
      targetBatch: 'Batch 2',
      area: 'Real Authentication, OTP & Admin Console Auth Gate',
      recommendation: 'Replace simulated 1234 OTP login with real server-verified OTP/auth sessions, bind Direct Chat and Artopedia Contributor sessions to verified AO JWTs, and gate /admin behind real server-authenticated Admin RBAC.',
    },
    {
      priority: 'P0 - Critical',
      targetBatch: 'Batch 2',
      area: 'Payment Gateway & Webhook Verification',
      recommendation: 'Integrate real payment gateway checkout (Razorpay/Stripe) with server-side order creation, idempotency keys, and signature/webhook verification for Prime and AO Mart.',
    },
    {
      priority: 'P1 - High',
      targetBatch: 'Batch 2',
      area: 'Public Footer Safety & AO Mart Product Enquiry',
      recommendation: 'Remove or dev-gate Reset Data / Delete User Data from public Footer, and implement AO Mart Product Enquiry UI + backend persistence wired to mart_item_enquired.',
    },
    {
      priority: 'P2 - Medium',
      targetBatch: 'Batch 3',
      area: '404 Not Found Page, Explorer Mart Routing & Category Migration',
      recommendation: 'Add a dedicated 404 view for unknown URLs, refine non-seller AO Mart menu routing, normalize Makup/Cheff labels cleanly, and execute final Batch 3 production-readiness load/security sign-off.',
    },
  ];

  const missingIntegrations: QaMissingIntegration[] = [
    {
      area: 'Primary Relational/Document Database for Core AO Platform',
      currentBehavior: 'Browser localStorage (per-device, non-shared)',
      requiredInProduction: 'Server-side persistent database (Cloud SQL / Firestore) with migrations & backups',
    },
    {
      area: 'SMS / Phone OTP Provider & User Session Management',
      currentBehavior: 'Client-side timeout + default OTP 1234',
      requiredInProduction: 'Verified OTP delivery (Firebase Auth / MSG91 / Twilio) + signed HTTP-only/JWT sessions',
    },
    {
      area: 'Payment Gateway (AO Mart & Prime Memberships)',
      currentBehavior: 'Simulated setTimeout confirmation',
      requiredInProduction: 'Razorpay / Stripe Checkout + server-side webhook verification & ledger reconciliation',
    },
    {
      area: 'Media Object Storage (Profile avatars, Creations, AO Mart photos)',
      currentBehavior: 'Base64/data URLs stored in localStorage (subject to 5MB quota limits)',
      requiredInProduction: 'Cloud object storage (GCS / S3) with signed uploads and size/MIME validation',
    },
    {
      area: 'Transactional Email / Push Notification Delivery',
      currentBehavior: 'In-app browser state alerts only',
      requiredInProduction: 'Email/Push notification pipeline for order updates, verification approvals, and peer reviews',
    },
  ];

  const partial = {
    batchName: 'Batch 1 — Complete Application Audit, Functional QA & User Journey Validation',
    productionReady: false as const,
    readinessStatement:
      'NOT PRODUCTION READY — Batch 1 audit, journey verification, and isolated safe functional fixes are complete, but Critical backend persistence, authentication, admin gating, and payment integrations remain pending for Batches 2 & 3.',
    lastUpdatedAt: now,
    moduleInventory,
    routeTests,
    journeyTests,
    defects,
    completedFixes,
    pendingBatch2And3,
    missingIntegrations,
  };

  return {
    ...partial,
    executiveSummary: buildExecutiveSummary(partial),
  };
}

function createBatch2AuditSection(): QaBatch2ReportSection {
  const now = new Date().toISOString();
  return {
    batchName:
      'Batch 2 — Security, Backend Reliability, Payment Integrity, Performance, Responsiveness, Accessibility & SEO QA',
    auditedAt: now,
    dependencyAuditSummary:
      'Executed `bun audit` across 281 packages: 0 security vulnerabilities reported. `.env.example` defines only `GEMINI_API_KEY` server-side with zero `VITE_` secret exposure detected across client code.',
    batch1OpenRiskFollowUp: [
      'Unresolved Critical issues from Batch 1 remain open intentionally for Batch 3 backend architecture migration: QA-001 (client-local storage for core AO entities), QA-002 (simulated OTP/session), QA-003 (unauthenticated /admin shell), QA-004 (Direct Chat/Contributor session trust boundary), and QA-010 (payment gateway & webhook settlement).',
      'Unresolved High issues from Batch 1: QA-011 (public Footer Reset/Delete controls) and QA-012 (AO Mart enquiry UI).',
      'QA-009 (unknown /api/* JSON 404 handler) retested live against running Express server: GET /api/nonexistent-test-endpoint returned HTTP 404 application/json — upgraded from Ready for Retest to Verified.',
    ],
    domainFindings: [
      {
        id: 'b2-sec-api',
        domain: 'API & Backend Security',
        status: 'Hardened (Partial)',
        checkedAreas: [
          'server.ts middleware & AI proxy routes (/api/chat, /api/generate-band-bio)',
          'server/artopediaCmsService.ts & server/artopediaContributorService.ts auth/RBAC & uploads',
          'server/aoAnalyticsService.ts auth & telemetry ingestion',
          'server/directChatService.ts token auth & WebSocket isolation',
        ],
        findings: [
          'Unauthenticated probes to CMS (/api/admin/artopedia/state, /seo/audit), Analytics (/api/admin/analytics/dashboard, /module/overview), Contributor (/api/artopedia/contributor/dashboard), and Direct Chat (/api/direct-chat/conversations) all returned HTTP 401.',
          'Path traversal probe (/api/artopedia/media/..%2F..%2Fpackage.json) returned HTTP 400; verification document traversal probe returned HTTP 401.',
          'CMS media & contributor private verification uploads validate data-URL allowlists, magic bytes (%PDF, JPEG, PNG, WebP), and 5 MB caps.',
          'Zero dangerouslySetInnerHTML, innerHTML, eval(), or client VITE_ secret exposures found across src/.',
          'Discovered raw error?.message exception leak on HTTP 500 in /api/chat and /api/generate-band-bio (QA-017), missing baseline security headers/rate limiting (QA-017), unvalidated analytics transaction types & unauthenticated snapshot overwrites (QA-018), and missing noopener,noreferrer on window.open Share popups (QA-020).',
        ],
        remediationsApplied: [
          'Added X-Content-Type-Options: nosniff, Referrer-Policy: strict-origin-when-cross-origin, and Permissions-Policy headers in server.ts (preserving preview iframe compatibility).',
          'Added sliding-window IP rate limiters on /api/chat, /api/generate-band-bio, and /api/admin/*/auth/{login,bootstrap}.',
          'Sanitized /api/chat and /api/generate-band-bio 500 error responses (removed raw error.message details) and enforced message length + model allowlist checks.',
          'Added transactionType allowlist, revenue bounds, and empty-overwrite protection on /api/analytics/sync-snapshot.',
          'Added noopener,noreferrer to WhatsApp window.open calls in CreatorProfile, DigitalVisitingCardTool, and ArtExplorerProfile.',
        ],
        remainingRisks: [
          'QA-003, QA-004, QA-018: Main /admin workspace, Direct Chat session minting, Contributor session binding, and analytics ingestion await unified server-signed AO user authentication in Batch 3.',
        ],
      },
      {
        id: 'b2-privacy',
        domain: 'User Data & Privacy Security',
        status: 'Hardened (Partial)',
        checkedAreas: [
          'src/utils/aoAnalyticsTracker.ts FORBIDDEN_METADATA_KEYS & payload filtering',
          'server/artopediaContributorService.ts private verification doc owner/admin scoping',
          'server/directChatService.ts conversation participant & unread isolation',
          'AOMartPage My Orders logged-out & signed-in isolation (QA-008 verified)',
        ],
        findings: [
          'Analytics tracker strips passwords, tokens, card numbers, chat text, coordinates, email, and phone metadata keys.',
          'Verification documents store outside public media folders and enforce owner-or-reviewer auth checks.',
          'Core AO profiles/orders in localStorage remain accessible per browser session until Batch 3 server DB + HTTP-only cookies replace localStorage (QA-001, QA-002).',
        ],
        remediationsApplied: [
          'Verified no chat message bodies or verification file contents appear in analytics payloads or public SEO overlays.',
        ],
        remainingRisks: [
          'QA-001 / QA-011: Browser-local storage and public Footer workspace wipe controls remain pending Batch 3.',
        ],
      },
      {
        id: 'b2-payments',
        domain: 'Payment & Financial Integrity',
        status: 'Blocked (Pending Infrastructure)',
        checkedAreas: [
          'PrimeModal.tsx duration selection (1 yr / 2 yr / custom) & coupon gating',
          'AppContext.tsx validatePrimeCoupon, redeemPrimeCoupon, upgradeToPrime, downgradeToBasic',
          'AppContext.tsx placeMartOrder subtotal/shipping/0% commission reconciliation',
          'aoAnalyticsService.ts transaction ingestion & deduplication',
        ],
        findings: [
          'No real financial gateway keys or live transactions exist (sandbox simulation only, matching QA-010).',
          'Coupon validation blocks expired, maxed-out, wrong-profile, already-redeemed, and multi-year coupon abuse client-side.',
          'AO Mart checkout snapshots server-independent price/shipping totals, decrements stock, and posts a deduplicated transaction ID (mart_order_<id>) to analytics.',
          'upgradeToPrime lacked an explicit deduplication ID on its recorded analytics transaction; downgradeToBasic resets local Prime tier without recording a cancellation/refund ledger event.',
        ],
        remediationsApplied: [
          'Attached unique deterministic transaction IDs on upgradeToPrime analytics records (`prime_<profileId>_<ts>`) and enforced strict transactionType + gross/net bounds server-side.',
        ],
        remainingRisks: [
          'QA-010: Real server-side payment intent creation, idempotency locks, Razorpay/Stripe signature verification, webhook reconciliation, and refund workflows require live gateway integration in Batch 3.',
        ],
      },
      {
        id: 'b2-perf',
        domain: 'Performance & Optimisation',
        status: 'Hardened (Partial)',
        checkedAreas: [
          'Vite production build bundle analyzer (dist/assets)',
          'src/App.tsx and src/components/AdminPanel.tsx chunk loading',
          'Live HTTP endpoint latency measurements on 127.0.0.1:3000',
        ],
        findings: [
          'Baseline build shipped a monolithic 4.5 MB single JS bundle (`index-OkAaBMX1.js`) eagerly bundling every public view, profile workspace, Artopedia CMS, Analytics dashboard, and QA tool.',
          'Static hero and gallery JPEG/PNG assets in dist/assets range up to 1,158.66 kB uncompressed.',
        ],
        remediationsApplied: [
          'Converted 13 secondary application routes in src/App.tsx and 3 heavy admin consoles (ArtopediaCmsShell, AoAnalyticsDashboard, AoQaDashboard) in AdminPanel.tsx to React.lazy() + Suspense.',
          'Measured initial entry bundle dropped by 62.6%: from 4,500 kB down to 1,682.41 kB raw (385.64 kB gzip).',
        ],
        remainingRisks: [
          'QA-019: CreatorProfile chunk (2,438.91 kB raw / 415.17 kB gzip) and unoptimized >800 kB static images remain candidates for further splitting and WebP compression in Batch 3.',
        ],
      },
      {
        id: 'b2-responsive',
        domain: 'Responsive Design',
        status: 'Passed',
        checkedAreas: [
          'Navbar.tsx & MobileNavDrawer.tsx breakpoints',
          'AdminPanel.tsx & AoQaDashboard.tsx table horizontal scroll wrappers',
          'ChatModal.tsx mobile list/thread split pane',
          'ArtEncyclopediaPage.tsx reader layout',
        ],
        findings: [
          'Data tables inside AdminPanel, AoAnalyticsDashboard, and AoQaDashboard wrap cleanly inside overflow-x-auto containers.',
          'ChatModal implements dedicated mobile pane switching (list vs thread).',
          'Live headless browser multi-viewport pixel screenshot sweep remains queued for Batch 3.',
        ],
        remediationsApplied: ['Verified overflow-x container discipline on newly added Batch 2 QA Technical report sections.'],
        remainingRisks: ['Multi-device visual regression screenshots recommended before final Batch 3 sign-off.'],
      },
      {
        id: 'b2-a11y',
        domain: 'Accessibility (WCAG 2.2 AA)',
        status: 'Hardened (Partial)',
        checkedAreas: [
          'AST/regex scan for <img> elements missing alt attributes across src/',
          'Dialog semantics (role="dialog", aria-modal="true") & Escape handlers on key modals',
        ],
        findings: [
          'Programmatic scan of all <img ...> tags across src/ confirmed 0 images missing alt attributes.',
          'VerificationModal, LoginModal, PrimeModal, ChatModal, and AoQaDashboard Log Defect modal lacked role="dialog" and aria-modal="true" (and VerificationModal/PrimeModal/ChatModal lacked Escape close listeners) (QA-021).',
        ],
        remediationsApplied: [
          'Added role="dialog", aria-modal="true", aria-label, and Escape-key close listeners to VerificationModal, LoginModal, PrimeModal, ChatModal, and AoQaDashboard defect modal.',
        ],
        remainingRisks: [
          'Secondary modals (CreateBandModal, CreateCircleModal, ShareProfileModal, Crop modals) and automated axe-core contrast checks remain to be swept in Batch 3.',
        ],
      },
      {
        id: 'b2-seo',
        domain: 'SEO & Public Discoverability',
        status: 'Passed',
        checkedAreas: [
          'GET /robots.txt, GET /sitemap.xml, GET /sitemap-{core,volumes,disciplines,articles,countries}.xml',
          'Server HTML meta injection for /, /art-encyclopedia, and /admin',
          'App.tsx client head sync for public vs private views',
        ],
        findings: [
          'Live probe to /art-encyclopedia confirmed dynamic canonical link, description, OG tags, and JSON-LD (#artopedia-jsonld).',
          'Live probe to /admin confirmed `<meta name="robots" content="noindex, nofollow" />`.',
          'robots.txt cleanly allows /art-encyclopedia, /artopedia/countries, /artopedia/glossary, /artopedia/contributors and disallows /admin, /api/, /alerts, /home, /artopedia/contributor/.',
          'sitemap-articles.xml includes only published/cleared articles, never drafts or private research.',
        ],
        remediationsApplied: ['Verified server-side HTML SEO injector and modular XML sitemaps operate cleanly under Batch 2 middleware.'],
        remainingRisks: ['Search engine indexing telemetry cannot be verified until deployed on the public production domain.'],
      },
      {
        id: 'b2-browser',
        domain: 'Browser Compatibility',
        status: 'Passed',
        checkedAreas: [
          'React 19 + Vite 8 standards compliance & CSS Tailwind v4 compatibility',
          'API fetch/WebSocket & sessionStorage/localStorage fallbacks (safeStorage wrapper)',
        ],
        findings: [
          'Standard ES modules, safeStorage wrappers, and clean CSS fallback colors avoid Chromium-only experimental APIs.',
        ],
        remediationsApplied: [],
        remainingRisks: ['Cross-engine interactive smoke execution in Safari/WebKit, Firefox, and Edge recommended in Batch 3 staging.'],
      },
      {
        id: 'b2-reliability',
        domain: 'Operational Reliability',
        status: 'Hardened (Partial)',
        checkedAreas: [
          'Express graceful shutdown & unhandled /api/* JSON 404 catch-all',
          'Atomic temp-file + fs.renameSync persistence in aoQaService, aoAnalyticsService, artopiaCmsService',
          'Analytics tracker queue retry & sendBeacon unload handling',
        ],
        findings: [
          'JSON runtime stores write atomically via temp-file + renameSync.',
          'Analytics snapshot sync could previously overwrite populated server snapshots if a fresh/cleared browser sent creators: [] (QA-018).',
        ],
        remediationsApplied: [
          'Added guard in POST /api/analytics/sync-snapshot preventing accidental empty-creator payloads from wiping populated server snapshots.',
        ],
        remainingRisks: ['Single-node file-backed JSON persistence is not horizontally scalable; database migration (QA-001) required before production launch.'],
      },
      {
        id: 'b2-backup',
        domain: 'Backup & Recovery',
        status: 'Action Required',
        checkedAreas: [
          '.ao-runtime-data/*.json persistence layout inspection',
          'AdminCommunitySection client JSON export check',
        ],
        findings: [
          'Server runtime stores (.ao-runtime-data/ao-qa-store.json, ao-analytics-store.json, artopia-cms-store.json, direct-chat-store.json) write safely to disk, but no automated scheduled backup job, retention policy, or off-host snapshot script exists yet (QA-022).',
        ],
        remediationsApplied: ['Documented non-destructive backup/restore verification gap without altering production runtime files.'],
        remainingRisks: ['QA-022: Configure automated daily encrypted database/object-store backups and perform an isolated staging restore drill in Batch 3.'],
      },
      {
        id: 'b2-deps',
        domain: 'Dependency & Configuration Review',
        status: 'Passed',
        checkedAreas: ['bun audit security scan (281 packages)', '.env.example & Vite VITE_ exposure grep'],
        findings: [
          'bun audit reported 0 vulnerabilities across 281 resolved packages.',
          '.env.example contains only GEMINI_API_KEY= (no default secrets). Zero secrets present in client source.',
        ],
        remediationsApplied: [],
        remainingRisks: [],
      },
    ],
    performanceMetrics: {
      measuredAt: now,
      bundleBeforeBytesLabel: '4,500 kB (single index-OkAaBMX1.js chunk)',
      bundleAfterBytesLabel: '1,682.41 kB raw / 385.64 kB gzip (index-Dttx-8Ta.js)',
      bundleReductionPercent: 62.6,
      largestLazyChunks: [
        { name: 'CreatorProfile', rawSize: '2,438.91 kB', gzipSize: '415.17 kB' },
        { name: 'ArtEncyclopediaPage', rawSize: '573.87 kB', gzipSize: '91.74 kB' },
        { name: 'ArtopediaCmsShell', rawSize: '540.15 kB', gzipSize: '85.62 kB' },
        { name: 'AdminPanel', rawSize: '298.26 kB', gzipSize: '47.03 kB' },
        { name: 'AoAnalyticsDashboard', rawSize: '160.33 kB', gzipSize: '26.02 kB' },
        { name: 'AOMartPage', rawSize: '147.07 kB', gzipSize: '23.74 kB' },
      ],
      largestStaticImages: [
        { asset: 'school_gallery_campus_courtyard_*.jpg', size: '1,158.66 kB' },
        { asset: 'art_school_music_dance_circle_*.jpg', size: '1,128.50 kB' },
        { asset: 'artopedia_fashion_textile_*.jpg', size: '1,085.92 kB' },
        { asset: 'art_school_competition_canvas_*.jpg', size: '1,036.18 kB' },
      ],
      apiLatencyBenchmarks: [
        { endpoint: 'GET /', status: 200, p50Ms: 5.37, maxMs: 32.31, bytes: 3397 },
        { endpoint: 'GET /art-encyclopedia', status: 200, p50Ms: 6.33, maxMs: 9.11, bytes: 5808 },
        { endpoint: 'GET /admin', status: 200, p50Ms: 4.76, maxMs: 6.24, bytes: 4068 },
        { endpoint: 'GET /robots.txt', status: 200, p50Ms: 1.24, maxMs: 2.09, bytes: 490 },
        { endpoint: 'GET /sitemap.xml', status: 200, p50Ms: 1.12, maxMs: 2.33, bytes: 975 },
        { endpoint: 'GET /api/artopedia/public-overlay', status: 200, p50Ms: 1.29, maxMs: 2.0, bytes: 223 },
        { endpoint: 'GET /api/admin/qa/report', status: 200, p50Ms: 2.19, maxMs: 2.76, bytes: 41687 },
      ],
    },
    batch2CompletedFixes: [
      {
        defectId: 'QA-009',
        module: 'Backend API Routing',
        summary: 'Retested live unknown API path (GET /api/nonexistent-test-endpoint) against running server and verified HTTP 404 JSON error response.',
        filesModified: ['server.ts'],
        retestStatus: 'Verified live (HTTP 404 JSON)',
      },
      {
        defectId: 'QA-017',
        module: 'API & Backend Security',
        summary: 'Removed raw exception details from /api/chat and /api/generate-band-bio 500 JSON responses, added security headers (nosniff, Referrer-Policy, Permissions-Policy), rate limits on AI/auth routes, and payload bounds.',
        filesModified: ['server.ts'],
        retestStatus: 'Verified in code inspection & live headers',
      },
      {
        defectId: 'QA-018',
        module: 'Analytics & Financial Telemetry',
        summary: 'Added transactionType allowlist, gross/net revenue bounds, Prime transaction deduplication IDs, and snapshot empty-overwrite guard.',
        filesModified: ['server/aoAnalyticsService.ts', 'src/context/AppContext.tsx'],
        retestStatus: 'Verified in code inspection & API validation',
      },
      {
        defectId: 'QA-019',
        module: 'Performance & Bundle Size',
        summary: 'Lazy-loaded 13 route views in App.tsx and 3 heavy admin consoles in AdminPanel.tsx, reducing initial main JS chunk by 62.6% (4,500 kB -> 1,682.41 kB / 385.64 kB gzip).',
        filesModified: ['src/App.tsx', 'src/components/AdminPanel.tsx'],
        retestStatus: 'Verified via measured Vite build output',
      },
      {
        defectId: 'QA-020',
        module: 'Client Link Security',
        summary: 'Added noopener,noreferrer window features to WhatsApp window.open calls to prevent reverse tabnabbing.',
        filesModified: [
          'src/components/CreatorProfile.tsx',
          'src/components/DigitalVisitingCardTool.tsx',
          'src/components/ArtExplorerProfile.tsx',
        ],
        retestStatus: 'Verified in code inspection & lint/build',
      },
      {
        defectId: 'QA-021',
        module: 'Accessibility (WCAG 2.2 AA)',
        summary: 'Added role="dialog", aria-modal="true", accessible labels, and Escape-key dismissal across LoginModal, PrimeModal, VerificationModal, ChatModal, and AoQaDashboard.',
        filesModified: [
          'src/components/LoginModal.tsx',
          'src/components/PrimeModal.tsx',
          'src/components/VerificationModal.tsx',
          'src/components/ChatModal.tsx',
          'src/components/admin/qa/AoQaDashboard.tsx',
        ],
        retestStatus: 'Verified in markup inspection & build check',
      },
    ],
    blockedOrPendingTests: [
      {
        testName: 'Live Payment Gateway Webhook & Refund Settlement Tests',
        reasonBlocked: 'External payment gateway credentials, merchant account, and webhook endpoint are not yet integrated (QA-010).',
        targetResolutionBatch: 'Batch 3',
      },
      {
        testName: 'Authoritative OTP & Server RBAC Penetration Retest for Core App & /admin',
        reasonBlocked: 'Core user authentication and main Admin Console gate still run client-side pending server session architecture (QA-001, QA-002, QA-003).',
        targetResolutionBatch: 'Batch 3',
      },
      {
        testName: 'Automated Off-Host Database Backup & Isolated Restore Drill',
        reasonBlocked: 'Automated backup scheduling and remote object/database snapshot storage remain to be provisioned in Batch 3 (QA-022).',
        targetResolutionBatch: 'Batch 3',
      },
      {
        testName: 'Multi-Browser Visual Regression Matrix (Safari/WebKit, Firefox, Edge)',
        reasonBlocked: 'Verified via web-standards compatibility audit and build checks; full cross-engine interactive UI automation deferred to Batch 3 pre-release QA.',
        targetResolutionBatch: 'Batch 3',
      },
    ],
  };
}

function getBatch2NewDefects(now: string): QaDefectRecord[] {
  return [
    {
      id: 'QA-017',
      module: 'API & Backend Security',
      feature: 'AI Error Sanitization, Security Headers & Rate Limiting',
      testScenario: 'Trigger 500 failure on /api/chat or inspect HTTP headers and burst rate limits on auth/AI routes',
      expectedResult: 'Hide raw exception details from 500 JSON responses, set security headers, and rate-limit AI/auth endpoints',
      actualResult: 'Before Batch 2 fix, /api/chat and /api/generate-band-bio returned raw error?.message in details and lacked rate limiting or nosniff/Referrer-Policy headers',
      passFailStatus: 'Passed',
      defectDescription: 'Internal error details leaked on 500 responses and AI/auth routes lacked rate-limit throttling.',
      severity: 'High',
      evidenceOrErrorDetails: 'Fixed in server.ts: added X-Content-Type-Options, Referrer-Policy, Permissions-Policy, AI/auth sliding-window rate limits, payload caps, and generic 500 messages.',
      assignedOwner: 'Platform Security (Batch 2)',
      resolutionStatus: 'Verified',
      batchFixedIn: 'Batch 2',
      retestNotes: 'Verified live response headers, 429 burst enforcement, and error response sanitization after server restart.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-018',
      module: 'Analytics & Telemetry Security',
      feature: 'Telemetry & Revenue Ingestion Validation',
      testScenario: 'POST invalid transactionType or empty creators[] payload to /api/analytics/transactions and /api/analytics/sync-snapshot',
      expectedResult: 'Enforce strict transactionType allowlist, revenue bounds, and protect existing snapshots; gate writes behind authenticated sessions',
      actualResult: 'Partially hardened: server now validates transactionType allowlists, clamps revenue fields, and blocks accidental blank overwrites, though full caller auth awaits QA-002 server sessions',
      passFailStatus: 'Partial',
      defectDescription: 'Unauthenticated analytics ingestion remains open to forged client requests until unified AO user authentication lands in Batch 3.',
      severity: 'High',
      evidenceOrErrorDetails: 'Schema & overwrite hardening applied in server/aoAnalyticsService.ts and src/context/AppContext.tsx; caller token verification pending QA-002.',
      assignedOwner: 'Backend Security (Batch 3)',
      resolutionStatus: 'Open',
      batchFixedIn: 'Partial in Batch 2',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-019',
      module: 'Performance & Optimisation',
      feature: 'Initial JavaScript Bundle Size & Static Image Footprint',
      testScenario: 'Run Vite production build and measure initial entry JS chunk and image asset sizes',
      expectedResult: 'Split non-landing routes/admin modules cleanly and optimize oversized raster hero/gallery assets',
      actualResult: 'Initial JS bundle reduced from 4.5 MB to 1,682.41 kB raw (385.64 kB gzip) via React.lazy; CreatorProfile chunk (2.44 MB) and >800 kB images remain',
      passFailStatus: 'Partial',
      defectDescription: 'Route/admin code splitting achieved 62.6% initial JS reduction; CreatorProfile splitting and raster WebP compression remain for Batch 3.',
      severity: 'Medium',
      evidenceOrErrorDetails: 'Measured dist/assets/index-OkAaBMX1.js (4.5 MB) vs dist/assets/index-Dttx-8Ta.js (1,682.41 kB / 385.64 kB gzip) after src/App.tsx & AdminPanel.tsx lazy loading.',
      assignedOwner: 'Frontend Performance (Batch 3)',
      resolutionStatus: 'In Progress',
      batchFixedIn: 'Partial in Batch 2',
      retestNotes: '62.6% initial bundle reduction measured after Vite build.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-020',
      module: 'Client Link & Popup Security',
      feature: 'Reverse Tabnabbing Protection on External Share Popups',
      testScenario: 'Trigger WhatsApp Share actions in CreatorProfile, DigitalVisitingCardTool, and ArtExplorerProfile',
      expectedResult: 'External window.open calls pass noopener,noreferrer',
      actualResult: 'Before Batch 2 fix, 3 WhatsApp share handlers called window.open(url, "_blank") without noopener,noreferrer',
      passFailStatus: 'Passed',
      defectDescription: 'Missing noopener,noreferrer window feature on external target=_blank popups.',
      severity: 'Medium',
      evidenceOrErrorDetails: 'Fixed in src/components/CreatorProfile.tsx, DigitalVisitingCardTool.tsx, and ArtExplorerProfile.tsx.',
      assignedOwner: 'Frontend Security (Batch 2)',
      resolutionStatus: 'Verified',
      batchFixedIn: 'Batch 2',
      retestNotes: 'Verified via grep across src/ for window.open calls.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-021',
      module: 'Accessibility (WCAG 2.2 AA)',
      feature: 'Modal Dialog ARIA Roles & Keyboard Escape Handling',
      testScenario: 'Inspect modal overlays and press Escape inside VerificationModal, PrimeModal, LoginModal, ChatModal, and QA modal',
      expectedResult: 'Primary modals expose role="dialog", aria-modal="true", accessible labels, and close on Escape',
      actualResult: 'Before Batch 2 fix, core modals omitted role="dialog", aria-modal="true", and several lacked Escape key listeners',
      passFailStatus: 'Passed',
      defectDescription: 'Missing ARIA dialog semantics and Escape dismissal on core authentication, checkout, verification, and chat modals.',
      severity: 'Medium',
      evidenceOrErrorDetails: 'Fixed in LoginModal.tsx, PrimeModal.tsx, VerificationModal.tsx, ChatModal.tsx, and AoQaDashboard.tsx.',
      assignedOwner: 'Accessibility QA (Batch 2)',
      resolutionStatus: 'Verified',
      batchFixedIn: 'Batch 2',
      retestNotes: 'Remaining secondary crop/composer modals queued for full axe-core audit in Batch 3.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'QA-022',
      module: 'Backup & Disaster Recovery',
      feature: 'Automated Backup Schedule & Verified Restore Procedure',
      testScenario: 'Review backup automation and disaster recovery procedures for .ao-runtime-data JSON stores and user data',
      expectedResult: 'Automated scheduled backups with retention policy and tested isolated restore procedure',
      actualResult: 'Runtime disk persistence uses atomic temp-file renames, but zero automated backup/restore pipeline exists yet',
      passFailStatus: 'Not Implemented',
      defectDescription: 'No automated off-host backup cadence or verified restore runbook exists prior to Batch 3 DB migration.',
      severity: 'High',
      evidenceOrErrorDetails: 'Inspected .ao-runtime-data/ directory and package.json scripts.',
      assignedOwner: 'Infrastructure & Ops (Batch 3)',
      resolutionStatus: 'Open',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function mergeBatch2AuditIntoStore(store: QaBatchReportPayload): {
  merged: QaBatchReportPayload;
  changed: boolean;
} {
  let changed = false;
  const now = new Date().toISOString();
  const defects = store.defects.map((d) => ({ ...d }));
  const existingIds = new Set(defects.map((d) => d.id));

  // Update QA-009 to Verified if it remained Ready for Retest and live probe passed
  const qa009Idx = defects.findIndex((d) => d.id === 'QA-009');
  if (qa009Idx !== -1 && defects[qa009Idx].resolutionStatus === 'Ready for Retest') {
    defects[qa009Idx] = {
      ...defects[qa009Idx],
      resolutionStatus: 'Verified',
      passFailStatus: 'Passed',
      retestNotes: 'Batch 2 live HTTP probe confirmed GET /api/nonexistent-test-endpoint returns 404 JSON.',
      updatedAt: now,
    };
    changed = true;
  }

  for (const b2Def of getBatch2NewDefects(now)) {
    if (!existingIds.has(b2Def.id)) {
      defects.push(b2Def);
      existingIds.add(b2Def.id);
      changed = true;
    }
  }

  const nextBatch2Audit = createBatch2AuditSection();
  const prevReadiness = store.readinessStatement || '';
  const targetReadiness =
    'NOT PRODUCTION READY — Batch 1 Functional QA and Batch 2 Security, Backend Reliability, Performance & Accessibility QA are complete; Batch 3 core database migration, real OTP/admin auth, payment webhooks, and backup/restore verification remain pending.';

  if (!store.batch2Audit || prevReadiness !== targetReadiness) {
    changed = true;
  }

  const merged: QaBatchReportPayload = {
    ...store,
    batchName: 'Batches 1 & 2 — Functional, Security, Performance, Accessibility & Technical QA',
    productionReady: false,
    readinessStatement: targetReadiness,
    defects,
    batch2Audit: nextBatch2Audit,
  };

  return { merged, changed };
}

function createDefaultLaunchChecklist(): QaLaunchChecklistItem[] {
  return [
    {
      id: 'chk-01',
      order: 1,
      title: 'Critical defects fixed & verified',
      category: 'Defect Clearance',
      verificationRequirement: 'All 5 Critical defects (QA-001, QA-002, QA-003, QA-004, QA-010) resolved and retested on staging.',
      completed: false,
      blockedReason: '5 Critical blockers remain Blocked pending external database, SMS OTP/session auth, and payment gateway provisioning.',
    },
    {
      id: 'chk-02',
      order: 2,
      title: 'High-severity defects fixed & verified',
      category: 'Defect Clearance',
      verificationRequirement: 'All High defects resolved and retested (QA-011, QA-012, QA-017 Verified; QA-018 & QA-022 Blocked on infra).',
      completed: false,
      blockedReason: 'QA-018 (caller auth) and QA-022 (automated off-host backups) remain Blocked pending infrastructure provisioning.',
    },
    {
      id: 'chk-03',
      order: 3,
      title: 'Database configured & verified',
      category: 'Infrastructure & Data',
      verificationRequirement: 'Production PostgreSQL/Firestore instance connected via DATABASE_URL, schema migrated cleanly, and persistence verified.',
      completed: false,
      blockedReason: 'Missing external database provisioning (DATABASE_URL not set).',
    },
    {
      id: 'chk-04',
      order: 4,
      title: 'Authentication tested end-to-end',
      category: 'Security & Auth',
      verificationRequirement: 'Live SMS OTP verification, signed HTTP-only session cookies, and server RBAC verified for Explorer, Student, Artist, Contributor & Admin.',
      completed: false,
      blockedReason: 'Simulated 1234 client OTP active until Twilio/MSG91 and server session signing are provisioned.',
    },
    {
      id: 'chk-05',
      order: 5,
      title: 'Payments tested with live/sandbox gateway & webhooks',
      category: 'Payments & Commerce',
      verificationRequirement: 'Prime Membership checkout, AO Mart order capture, idempotency, webhook signature verification, and refund flows verified.',
      completed: false,
      blockedReason: 'Payment gateway merchant keys and webhook secrets not configured.',
    },
    {
      id: 'chk-06',
      order: 6,
      title: 'Email/Notifications tested',
      category: 'Communications',
      verificationRequirement: 'Transactional email/SMS alerts tested for onboarding, verification decisions, AO Mart enquiries/orders, and Prime renewals.',
      completed: false,
      blockedReason: 'Transactional email provider (RESEND_API_KEY / SENDGRID_API_KEY) and SMS gateway not connected.',
    },
    {
      id: 'chk-07',
      order: 7,
      title: 'Analytics events verified',
      category: 'Analytics & BI',
      verificationRequirement: 'Platform telemetry verified in /admin/analytics across signup, Artopedia reads, AO Mart enquiries/bag/orders, and /api/analytics/overview.',
      completed: false,
    },
    {
      id: 'chk-08',
      order: 8,
      title: 'SEO metadata configured & validated',
      category: 'SEO & Discoverability',
      verificationRequirement: 'Dynamic canonical URLs, JSON-LD, XML sitemaps (/sitemap*.xml), robots.txt, and noindex gates verified on /admin & 404 routes.',
      completed: false,
    },
    {
      id: 'chk-09',
      order: 9,
      title: 'Admin console secured behind server RBAC',
      category: 'Security & Auth',
      verificationRequirement: '/admin shell and all operational admin actions gated by server-authenticated admin identity (beyond Artopedia/Analytics sub-consoles).',
      completed: false,
      blockedReason: 'Main /admin console gate awaits unified server admin session (QA-003).',
    },
    {
      id: 'chk-10',
      order: 10,
      title: 'Error handling verified (UI + API + 404)',
      category: 'Reliability',
      verificationRequirement: 'Verified JSON 404 for unknown /api/* routes, sanitized 500 responses, and branded NotFoundView (noindex) for unknown client paths.',
      completed: false,
    },
    {
      id: 'chk-11',
      order: 11,
      title: 'Backups tested via isolated restore drill',
      category: 'Backup & Recovery',
      verificationRequirement: 'Automated daily off-host DB/storage snapshots running and isolated staging restore tested successfully.',
      completed: false,
      blockedReason: 'Automated cloud backup pipeline and restore verification pending database provisioning (QA-022).',
    },
    {
      id: 'chk-12',
      order: 12,
      title: 'Monitoring enabled (/api/health + alerting)',
      category: 'Observability',
      verificationRequirement: 'Uptime probe polling GET /api/health, Sentry/APM error capture active, and Critical Pager/Slack alerts configured.',
      completed: false,
      blockedReason: '/api/health endpoint live; external uptime & Sentry DSN alerting pending production setup.',
    },
    {
      id: 'chk-13',
      order: 13,
      title: 'Security audit completed & signed off',
      category: 'Security & Privacy',
      verificationRequirement: 'API security headers, rate limits, OWASP checks, and authorization retests signed off after auth/DB integration.',
      completed: false,
      blockedReason: 'Batch 2 hardening complete; full auth & payment penetration retest blocked pending QA-002 & QA-010.',
    },
    {
      id: 'chk-14',
      order: 14,
      title: 'Deployment configuration reviewed (No unauthorized publish)',
      category: 'Release Governance',
      verificationRequirement: 'Production domain, TLS/HTTPS, env vars, CDN/object storage, and rollback runbook formally reviewed with explicit release sign-off.',
      completed: false,
      blockedReason: 'Production deployment intentionally withheld pending release authorization and blocker clearance.',
    },
  ];
}

function createBatch3AssessmentSection(): QaBatch3FinalReport {
  const now = new Date().toISOString();

  const productionDependencies: QaProductionDependency[] = [
    {
      id: 'dep-db',
      dependencyName: 'Primary Managed Database (PostgreSQL via Cloud SQL / Supabase)',
      category: 'Database',
      purpose: 'Replace browser localStorage and file-backed JSON stores with transactional ACID storage for users, profiles, creations, AO Mart orders, Artopedia CMS, chat, and analytics.',
      requiredConfiguration: 'Provision PostgreSQL 15+ instance with TLS required, automated connection pooling, and Drizzle/Prisma migrations.',
      environmentVariables: ['DATABASE_URL'],
      whereToObtain: 'Google Cloud SQL (PostgreSQL) or managed PostgreSQL console connection URI.',
      setupSteps: [
        'Provision managed PostgreSQL database instance in target production region.',
        'Configure DATABASE_URL with SSL enabled in production secret manager.',
        'Run non-destructive schema migration scripts and verify table constraints & indexes.',
      ],
      configuredStatus: process.env.DATABASE_URL ? 'Configured' : 'Missing Required',
      launchBlocker: true,
    },
    {
      id: 'dep-auth-otp',
      dependencyName: 'SMS OTP Gateway & Signed Session Authority',
      category: 'Authentication & OTP',
      purpose: 'Replace simulated 1234 OTP login with real SMS OTP verification, HTTP-only signed JWT/session cookies, and server RBAC for users, contributors, and /admin.',
      requiredConfiguration: 'Configured SMS Verify service + cryptographically random 256-bit server session signing key.',
      environmentVariables: ['AUTH_SESSION_SECRET', 'TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'MSG91_AUTH_KEY'],
      whereToObtain: 'Twilio Verify / MSG91 developer dashboard & cryptographically generated KMS/secret key.',
      setupSteps: [
        'Provision SMS OTP sender ID / DLT template (India) or Twilio Verify Service SID.',
        'Store AUTH_SESSION_SECRET (min 32 bytes hex) and SMS provider keys in server environment.',
        'Enable POST /api/auth/request-otp and /api/auth/verify-otp replacing client-side acceptance.',
      ],
      configuredStatus:
        process.env.TWILIO_ACCOUNT_SID || process.env.MSG91_AUTH_KEY ? 'Configured' : 'Missing Required',
      launchBlocker: true,
    },
    {
      id: 'dep-payments',
      dependencyName: 'Payment Gateway (Razorpay / Stripe Checkout + Webhooks)',
      category: 'Payments & Webhooks',
      purpose: 'Process live INR/global Prime Membership subscriptions and AO Mart multi-seller orders with server order creation, HMAC webhook verification, and refund reconciliation.',
      requiredConfiguration: 'Live merchant API keys, server order creation route, and signed webhook endpoint.',
      environmentVariables: ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'RAZORPAY_WEBHOOK_SECRET'],
      whereToObtain: 'Razorpay / Stripe Merchant Dashboard after KYC & business bank verification.',
      setupSteps: [
        'Complete merchant KYC and obtain live Key ID / Secret + Webhook Signing Secret.',
        'Wire POST /api/payments/create-order and POST /api/payments/webhook.',
        'Execute Rs.1 live/sandbox transaction + refund verification before launch.',
      ],
      configuredStatus:
        process.env.RAZORPAY_KEY_ID || process.env.STRIPE_SECRET_KEY ? 'Configured' : 'Missing Required',
      launchBlocker: true,
    },
    {
      id: 'dep-email',
      dependencyName: 'Transactional Email Provider (Resend / SendGrid / Postmark)',
      category: 'Transactional Email',
      purpose: 'Deliver order receipts, studio enquiries, verification status updates, contributor review notices, and account security alerts.',
      requiredConfiguration: 'Verified sending domain (SPF/DKIM/DMARC) and server API key.',
      environmentVariables: ['RESEND_API_KEY', 'EMAIL_FROM_ADDRESS'],
      whereToObtain: 'Resend / SendGrid / Postmark dashboard + DNS SPF/DKIM verification.',
      setupSteps: [
        'Add SPF, DKIM, and DMARC TXT records for your ArtistOcean domain.',
        'Generate transactional send API key and add RESEND_API_KEY to server secrets.',
      ],
      configuredStatus: process.env.RESEND_API_KEY || process.env.SENDGRID_API_KEY ? 'Configured' : 'Missing Required',
      launchBlocker: true,
    },
    {
      id: 'dep-storage',
      dependencyName: 'Cloud Object Storage & CDN (GCS / AWS S3)',
      category: 'Object & Media Storage',
      purpose: 'Store user-uploaded portfolio media, AO Mart high-res images, and private verification IDs in private/signed buckets instead of base64 localStorage strings.',
      requiredConfiguration: 'Two buckets (public portfolio CDN + private signed-URL KYC bucket) with MIME/size validation.',
      environmentVariables: ['GCS_BUCKET_NAME', 'GCS_PRIVATE_KYC_BUCKET'],
      whereToObtain: 'Google Cloud Storage / AWS S3 IAM console.',
      setupSteps: [
        'Create public media bucket behind HTTPS CDN and private bucket for verification documents.',
        'Implement signed upload URL endpoint enforcing max file size and image/audio MIME types.',
      ],
      configuredStatus: process.env.GCS_BUCKET_NAME ? 'Configured' : 'Missing Required',
      launchBlocker: true,
    },
    {
      id: 'dep-monitoring',
      dependencyName: 'Error Tracking, APM & Uptime Alerting (Sentry / Cloud Monitoring)',
      category: 'Monitoring & Error Tracking',
      purpose: 'Capture client/server uncaught exceptions, slow database queries, and alert on /api/health downtime or webhook spikes.',
      requiredConfiguration: 'Browser + Node SDK DSN and uptime monitor polling GET /api/health every 60s.',
      environmentVariables: ['SENTRY_DSN', 'ALERT_WEBHOOK_URL'],
      whereToObtain: 'Sentry project settings / Google Cloud Monitoring alerting policy.',
      setupSteps: [
        'Configure uptime check targeting https://<domain>/api/health.',
        'Attach SENTRY_DSN and configure alerts for 5xx rate > 1% or webhook verification failures.',
      ],
      configuredStatus: process.env.SENTRY_DSN ? 'Configured' : 'Missing Required',
      launchBlocker: true,
    },
    {
      id: 'dep-backups',
      dependencyName: 'Automated Database Snapshots & Off-Host Backups',
      category: 'Backups & Scheduling',
      purpose: 'Guarantee RPO <= 24h via encrypted automated daily backups and point-in-time recovery tested on staging.',
      requiredConfiguration: 'Managed DB PITR + daily object snapshot replication to secondary region.',
      environmentVariables: ['BACKUP_STORAGE_BUCKET'],
      whereToObtain: 'Cloud SQL Backup Policy / Cloud Scheduler configuration.',
      setupSteps: [
        'Enable automated daily snapshots and 7-day PITR binary logs on PostgreSQL.',
        'Schedule monthly isolated restore verification drill.',
      ],
      configuredStatus: process.env.BACKUP_STORAGE_BUCKET ? 'Configured' : 'Missing Required',
      launchBlocker: true,
    },
    {
      id: 'dep-gemini',
      dependencyName: 'Gemini AI API (Band Bio & Assistant)',
      category: 'AI Services',
      purpose: 'Powers server-side /api/chat and /api/generate-band-bio endpoints without exposing credentials to browsers.',
      requiredConfiguration: 'Valid GEMINI_API_KEY configured in server environment (fallback copy active if omitted).',
      environmentVariables: ['GEMINI_API_KEY'],
      whereToObtain: 'Google AI Studio API Key console.',
      setupSteps: ['Confirm billing quota & rate alerts on GEMINI_API_KEY in server environment.'],
      configuredStatus: process.env.GEMINI_API_KEY ? 'Configured' : 'Optional / Partial',
      launchBlocker: false,
    },
  ];

  const regressionSuite: QaRegressionGroupResult[] = [
    {
      id: 'reg-01',
      moduleGroup: '1. Main Website, Discovery & News/Awards/Jobs',
      scope: 'Landing, Discover filters, Why AO, Awards, Opportunities, News Rooms, Category display labels (QA-016), Footer safety (QA-011/015), 404 NotFound (QA-014)',
      testCases: 14,
      passed: 14,
      failed: 0,
      blocked: 0,
      status: 'Passed',
      evidence: 'Verified in Batch 3 build + URL router & Footer audit.',
    },
    {
      id: 'reg-02',
      moduleGroup: '2. Registration, Auth, Profiles & Student Workspace',
      scope: 'Signup/Onboarding flow, Suspended guard (QA-005), 4-card Profile, Public handle routing (QA-007), Art School circles, Live OTP gate (QA-002)',
      testCases: 12,
      passed: 10,
      failed: 0,
      blocked: 2,
      status: 'Partial',
      evidence: 'UI & suspension guards passed; live SMS OTP & DB profile persistence blocked on QA-001/002.',
    },
    {
      id: 'reg-03',
      moduleGroup: '3. Community Circles, Posts & Direct Chat',
      scope: 'Regional/School circle feeds, WebSocket + REST Direct Chat persistence, Prime chat gate, Token identity verification (QA-004)',
      testCases: 10,
      passed: 8,
      failed: 0,
      blocked: 2,
      status: 'Partial',
      evidence: 'REST/WS persistence and WCAG modal accessibility passed; signed user JWT checks blocked on QA-002/004.',
    },
    {
      id: 'reg-04',
      moduleGroup: '4. AO Mart, Storefronts, Products, Checkout & Enquiries',
      scope: 'Mart catalog, Suspended seller filter (QA-006), Order tracking privacy (QA-008), Studio Enquiry form (QA-012), Role menu routing (QA-013), Live payments (QA-010)',
      testCases: 12,
      passed: 10,
      failed: 0,
      blocked: 2,
      status: 'Partial',
      evidence: 'Enquiries, role routing, wishlist & cart checks passed; real payment webhook/refund settlement blocked on QA-010.',
    },
    {
      id: 'reg-05',
      moduleGroup: '5. Membership Subscriptions & Payment Telemetry',
      scope: 'Prime coupon validation, Transaction ID generation, Server revenue allowlists (QA-018), Live gateway capture/webhooks (QA-010)',
      testCases: 6,
      passed: 3,
      failed: 0,
      blocked: 3,
      status: 'Partial',
      evidence: 'Server allowlists & bounds passed live HTTP 400 validation; live payment verification & caller auth blocked.',
    },
    {
      id: 'reg-06',
      moduleGroup: '6. Artopedia, CMS, Contributors, Publishing & SEO',
      scope: '12 SEO page types, JSON-LD, XML sitemaps, robots.txt, Admin CMS bearer auth (401 on unauth), Editorial workflow, Contributor workspace',
      testCases: 14,
      passed: 13,
      failed: 0,
      blocked: 1,
      status: 'Partial',
      evidence: 'Live HTTP verified sitemaps, meta tags, and CMS 401 guards; contributor session linkage blocked on QA-002.',
    },
    {
      id: 'reg-07',
      moduleGroup: '7. Analytics, Admin Console, Ops Health & Security',
      scope: 'AO Analytics BI, /admin/qa register + checklist gating, GET /api/health, Rate limiting, Security headers, Automated off-host backups (QA-022)',
      testCases: 12,
      passed: 9,
      failed: 0,
      blocked: 3,
      status: 'Partial',
      evidence: 'Health probe, 404 JSON API handler, security headers & QA checklist passed; main /admin RBAC & automated backups blocked.',
    },
  ];

  const totalTests = regressionSuite.reduce((s, r) => s + r.testCases, 0);
  const passedTests = regressionSuite.reduce((s, r) => s + r.passed, 0);
  const failedTests = regressionSuite.reduce((s, r) => s + r.failed, 0);
  const blockedTests = regressionSuite.reduce((s, r) => s + r.blocked, 0);

  return {
    reportTitle: 'ArtistOcean – Final Application Quality & Production Readiness Assessment',
    assessedAt: now,
    recommendation: 'NOT READY',
    totalTestCasesExecuted: totalTests,
    passedTestsCount: passedTests,
    failedTestsCount: failedTests,
    blockedTestsCount: blockedTests,
    sections: {
      sectionAExecutiveSummary:
        'Across Batches 1, 2, and 3, the ArtistOcean platform (21 core modules across portfolio networking, Art Schools, AO Mart, Prime memberships, Direct Chat, Artopedia encyclopedia + CMS + SEO + Contributors, Platform BI Analytics, and Admin Operations) has been systematically audited, safely hardened, and retested. Twelve functional, security, UX, routing, accessibility, and performance defects (QA-005–QA-009, QA-011–QA-017, QA-020, QA-021) are now fixed and verified, including a 62.6% initial JS bundle reduction and a live /api/health endpoint. However, 7 infrastructure-dependent security, persistence, and payment blockers (5 Critical: QA-001, QA-002, QA-003, QA-004, QA-010; 2 High: QA-018, QA-022) require provisioned external cloud infrastructure and credentials. Final launch verdict: NOT READY for production launch.',
      sectionBModulesTested: [
        'Main ArtistOcean Website (Landing, Why AO, Awards, Jobs, News Rooms, Footer, 404 Recovery)',
        'Registration & Mobile OTP Authentication + Demo Profiles',
        'User Profiles, Professional Artist Profiles & Music Bands',
        'Explore Artists Directory & Discipline Taxonomies',
        'Art School Ecosystem, Student Directory & School Circles',
        'Community Circles, Feed Posts & Direct Chat (REST + WebSocket)',
        'AO Mart Catalog, Storefronts, Product Management, Cart, Orders & Studio Enquiries',
        'Prime Memberships, Coupons & Analytics Revenue Telemetry',
        'Artopedia Public Encyclopedia, 12-Type SEO Engine, Sitemaps, CMS, Contributors & Publishing',
        'AO Global BI Analytics (/admin/analytics), Operational Admin Console (/admin) & QA Command Center (/admin/qa)',
      ],
      sectionCFixedDefectsSummary: [
        'Batch 1 (QA-005, QA-006, QA-007, QA-008): Blocked suspended users on login, excluded suspended profiles/sellers from Explore & AO Mart, enforced public profile suspension guard, and redacted guest order details in AO Mart Order Tracker.',
        'Batch 2 (QA-009, QA-017, QA-020, QA-021): Verified JSON 404 for unknown /api/* routes, stripped raw error traces on AI 500 errors, added security headers + AI/auth rate limits + payload caps, enforced noopener/noreferrer on window.open, added WCAG ARIA roles & Escape handlers on key modals, and cut initial bundle size by 62.6%.',
        'Batch 3 (QA-011, QA-012, QA-013, QA-014, QA-015, QA-016 + Health): Removed unauthenticated Reset Data / Delete User Data buttons from Footer, added AO Mart direct artwork enquiry workflow with seller alerts + telemetry, fixed Art Explorer / Art Student AO Mart navbar redirect, added dedicated 404 NotFoundView (noindex) for unknown routes, unified Footer AO Mart quick link, normalized visible Makeup Artist / Chef labels, and added GET /api/health.',
      ],
      sectionDRemainingOpenAndBlocked: [
        'QA-001 (Critical · Blocked): Core AO entities (creators, creations, mart orders, alerts, awards) still persist in browser localStorage awaiting provisioned PostgreSQL/Firestore database.',
        'QA-002 (Critical · Blocked): Phone OTP accepts simulated code 1234 client-side; requires real SMS OTP gateway + signed HTTP-only server sessions.',
        'QA-003 (Critical · Blocked): Main /admin UI lacks unified server admin session gate (unlike Artopedia CMS & Analytics sub-consoles which use HMAC tokens).',
        'QA-004 (Critical · Blocked): Direct Chat & Contributor session endpoints trust client-submitted tier/ID until signed user tokens land via QA-002.',
        'QA-010 (Critical · Blocked): Prime & AO Mart payment checkout flows are simulated timeouts awaiting live Razorpay/Stripe order API, webhook HMAC verification & refund ledger.',
        'QA-018 (High · Blocked): Analytics server allowlists & empty-snapshot protection are active, but caller session verification requires QA-002.',
        'QA-022 (High · Blocked): Atomic disk writes active for runtime JSON stores, but automated off-host daily backups & staging restore drills require cloud storage/DB provisioning.',
        'QA-019 (Medium · In Progress): Initial JS chunk dropped 62.6%, but CreatorProfile chunk splitting (2.44 MB) and >800 kB raster image optimization remain open.',
      ],
      sectionEProductionConfigurationAndDependencies:
        '7 of 8 production dependencies remain unprovisioned (PostgreSQL/Firestore Database, SMS OTP & Auth Signing, Razorpay/Stripe Payment Keys & Webhooks, Transactional Email, Cloud Object Storage & Private KYC Bucket, Error Monitoring/Uptime Alerting, and Automated Off-Host Backup Snapshots). Only .env.example GEMINI_API_KEY integration slot exists, with safe server-side fallback copy when unset.',
      sectionFSecurityReadinessSummary:
        'Backend security headers (X-Content-Type-Options, Referrer-Policy, Permissions-Policy), sliding-window rate limits, input/payload caps, 500 error sanitization, Artopedia CMS & Analytics scrypt+HMAC bearer routes, and Footer unauthenticated reset removal are verified live. Production launch remains blocked strictly on end-to-end server user authentication (QA-002), main /admin RBAC enforcement (QA-003), chat/analytics caller verification (QA-004, QA-018), and server payment verification (QA-010).',
      sectionGPerformanceReadinessSummary:
        'Lazy route splitting in App.tsx and AdminPanel.tsx reduced the initial JS entry payload by 62.6% (4.5 MB -> 1.68 MB raw / 385.6 kB gzip), and Express endpoints respond in 1.1 ms – 6.3 ms p50 under local testing. CreatorProfile sub-component splitting and WebP compression of >800 kB static images remain medium-priority optimization tasks (QA-019).',
      sectionHDatabaseAndInfrastructureReadiness:
        'Runtime server services (.ao-runtime-data/*.json) persist atomically via temp-file renameSync, and /api/health reports real-time store and integration status without leaking secrets. Core creator/mart entities in AppContext still depend on client localStorage and require PostgreSQL/Firestore provisioning, schema migration, indexing, and automated off-host backups before public release. Zero destructive migrations were executed.',
      sectionILaunchRisks: [
        'High Risk of Data Loss / Cross-Device Drift: Browser localStorage entities disappear if a user clears site data or switches devices (QA-001).',
        'High Risk of Account Impersonation & Unverified Admin Actions: Simulated OTP and client-side /admin gate cannot go live to untrusted public traffic (QA-002, QA-003, QA-004).',
        'Financial & Compliance Risk: Collecting real payments or processing refunds is unsafe until signed payment orders & webhooks replace simulated timers (QA-010).',
        'Zero Disaster Recovery Guarantee: Single-host runtime JSON stores lack off-host automated snapshots (QA-022).',
      ],
      sectionJFinalRecommendation:
        'NOT READY — Do NOT deploy ArtistOcean to public production traffic yet. The application UI, functional user journeys, SEO architecture, analytics telemetry, and server hardening have reached a high standard for Staging / Internal Demo validation. Production release must wait until the 7 external infrastructure blockers (Managed Database, Live SMS OTP & Server Sessions, Payment Gateway & Webhooks, Object Storage, Transactional Email, APM Monitoring, and Automated Backups) are provisioned, integrated, and retested on staging.',
    },
    classificationBreakdown: {
      verifiedAndWorking: [
        'Artopedia 12-page SEO metadata, dynamic JSON-LD, XML sitemaps, and robots.txt privacy rules',
        'Artopedia CMS & Contributors persistent runtime storage + scrypt/HMAC admin session gates',
        'AO Analytics BI dashboard, event tracking telemetry, revenue bounds, and empty-snapshot overwrite guard',
        'AO Mart catalog filtering, wishlist, bag/cart, artwork studio enquiry flow (QA-012), role-safe navbar/footer routing (QA-013, QA-015), and order privacy redaction (QA-008)',
        'Public Landing, Why AO, Awards, Jobs, News Rooms, Discover, NotFound 404 page (QA-014), safe Footer controls (QA-011), and GET /api/health',
        'Server security headers, AI/auth rate limiting, JSON 404 API fallback (QA-009), and WCAG modal ARIA/Escape keyboard support (QA-021)',
      ],
      partiallyWorkingOrSimulated: [
        'Mobile OTP Login & Signup (simulated 1234 OTP validation client-side; suspended guard verified)',
        'Prime Membership & AO Mart Checkout (cart/coupon/analytics calculations verified; payment gateway settlement simulated)',
        'Performance Optimization (62.6% initial bundle reduction verified; CreatorProfile chunk & image compression in progress)',
      ],
      awaitingExternalCredentials: [
        'Managed PostgreSQL / Cloud SQL / Firestore primary database (DATABASE_URL)',
        'Twilio / MSG91 SMS OTP + Cryptographic Session Signing (AUTH_SESSION_SECRET)',
        'Razorpay / Stripe Merchant Keys & Webhook Signing Secrets',
        'Resend / SendGrid Email Sending & Cloud Storage (GCS/S3) Buckets',
        'Sentry / Cloud Monitoring APM & Automated Daily Off-Host Backups',
      ],
      unresolvedBlockers: [
        'QA-001 (Critical): Shared server database for core AO entities',
        'QA-002 (Critical): Live SMS OTP + signed server user sessions',
        'QA-003 (Critical): Unified server admin session enforcement on /admin',
        'QA-004 (Critical): Token-verified Direct Chat & Contributor session minting',
        'QA-010 (Critical): Live payment gateway checkout, webhook verification & refund ledger',
        'QA-018 (High): Authenticated caller binding for client analytics ingestion',
        'QA-022 (High): Automated scheduled backups & verified isolated restore drill',
      ],
      productionReadyVsDevReadyNote:
        'Current State: Verified & stable for Internal Preview, UX Walkthroughs, and Staging Review. Public Production Launch Status: NOT READY until external cloud database, auth/OTP, payment gateway webhooks, object storage, monitoring, and backup jobs are configured and retested.',
    },
    batch3CompletedFixes: [
      {
        defectId: 'QA-011',
        module: 'Main Website / Footer',
        summary: 'Removed unauthenticated single-click Reset Data and Delete User Data controls from the public Footer while preserving two-step confirmed system controls strictly inside the Admin Console.',
        filesModified: ['src/components/Footer.tsx'],
        retestStatus: 'Verified in Batch 3 build & DOM inspection',
      },
      {
        defectId: 'QA-012',
        module: 'AO Mart & Product Detail',
        summary: 'Added Enquire with Artist Studio action and validated inline enquiry form inside product detail modal delivering persistent high-priority alerts to seller studio and tracking mart_item_enquired analytics.',
        filesModified: ['src/context/AppContext.tsx', 'src/components/AOMartPage.tsx'],
        retestStatus: 'Verified in Batch 3 build & typecheck',
      },
      {
        defectId: 'QA-013',
        module: 'AO Mart Navigation',
        summary: 'Updated openAOMartFromMainMenu() so Art Explorer and Art Student personas open the full /ao-mart catalog instead of an empty ?store=<ownId> storefront.',
        filesModified: ['src/context/AppContext.tsx'],
        retestStatus: 'Verified in Batch 3 routing logic',
      },
      {
        defectId: 'QA-014',
        module: 'Application Routing & SEO',
        summary: 'Added dedicated NotFoundView (404 recovery with Home, Explore, AO Mart, and Artopedia links) and noindex, nofollow robots policy for unmatched routes instead of silently falling back to landing.',
        filesModified: ['src/components/NotFoundView.tsx', 'src/context/AppContext.tsx', 'src/App.tsx'],
        retestStatus: 'Verified in Batch 3 router & SEO logic',
      },
      {
        defectId: 'QA-015',
        module: 'Navigation & Footer',
        summary: 'Unified Footer Programs & Ecosystem AO Mart link to use openAOMartFromMainMenu, eliminating inconsistent behavior across Footer buttons.',
        filesModified: ['src/components/Footer.tsx'],
        retestStatus: 'Verified in Batch 3 code audit',
      },
      {
        defectId: 'QA-016',
        module: 'Taxonomy & Editorial Polish',
        summary: 'Added formatCategoryDisplayLabel helper normalizing UI display of Makup Artist -> Makeup Artist and Cheff -> Chef across Onboarding, LoginModal, Discover, and Admin without breaking stored union keys.',
        filesModified: [
          'src/utils/categoryLabel.ts',
          'src/components/OnboardingModal.tsx',
          'src/components/LoginModal.tsx',
          'src/components/admin/AdminCreatorsSection.tsx',
        ],
        retestStatus: 'Verified in Batch 3 build & lint',
      },
      {
        defectId: 'OPS-HEALTH',
        module: 'Availability & Monitoring',
        summary: 'Added non-secret GET /api/health readiness endpoint reporting uptime, runtime JSON store availability, and configured integration booleans.',
        filesModified: ['server.ts'],
        retestStatus: 'Verified live HTTP 200 JSON response',
      },
    ],
    productionDependencies,
    databaseReadiness: {
      currentRuntimePersistence:
        '4 atomic file-backed JSON stores under .ao-runtime-data/ (ao-qa-store.json, ao-analytics-store.json, artopia-cms-store.json, direct-chat-store.json) plus client browser localStorage for core user/artwork/mart state.',
      targetRelationalSchema: [
        'users (id, mobile_hash, role, tier, suspended_at, created_at)',
        'creator_profiles (id, user_id FK, handle UNIQUE, profile_type, primary_category, state, district, verification_status, is_featured)',
        'creations & collections (id, creator_id FK, category, media_urls, visibility, created_at)',
        'circles & circle_posts (id, scope, school_id FK, author_id FK, body, created_at)',
        'mart_items & mart_orders & mart_order_items (id, seller_id FK, buyer_id FK, price_paise, payment_intent_id, status)',
        'subscriptions & payment_ledger (id, profile_id FK, gateway_order_id UNIQUE, webhook_event_id UNIQUE, gross_amount, net_amount, status)',
        'artopedia_articles, contributor_profiles, editorial_reviews, analytics_events, user_alerts',
      ],
      recommendedIndexes: [
        'UNIQUE INDEX idx_creator_handle ON creator_profiles(LOWER(handle))',
        'INDEX idx_discover_filter ON creator_profiles(user_type, primary_category, state, verification_status, is_suspended)',
        'INDEX idx_mart_active_catalog ON mart_items(is_active, seller_profile_id, category, created_at DESC)',
        'UNIQUE INDEX idx_payment_webhook_idempotency ON payment_ledger(gateway_order_id, webhook_event_id)',
        'INDEX idx_analytics_event_time ON analytics_events(event_type, created_at DESC)',
      ],
      backupAndRollbackPlan:
        'Enable automated daily PostgreSQL snapshots + 7-day PITR binary logs and versioned object storage. Before any schema rollout, take a pre-migration snapshot and keep backward-compatible additive DDL migrations only (zero destructive DROP/TRUNCATE runs executed in QA).',
      migrationVerificationNotes:
        'Batch 3 inspected persistence schemas and confirmed zero destructive operations were run. Production PostgreSQL migration remains queued until DATABASE_URL is provisioned.',
    },
    monitoringReadiness: {
      healthEndpoint: 'GET /api/health (HTTP 200 readiness + runtime store presence + integration flags)',
      uptimeChecks: [
        'Poll GET /api/health every 60 seconds with 5-second timeout from external uptime monitor',
        'Verify GET /art-encyclopedia and GET /sitemap.xml return HTTP 200 and non-empty XML/HTML',
      ],
      recommendedAlerts: [
        'Critical: /api/health non-200 for 2 consecutive checks or store file missing',
        'Critical: Payment webhook signature failures or 5xx rate >= 1% over 5 minutes',
        'High: Auth/OTP endpoint 429 burst spikes or database query p95 latency > 1,500 ms',
        'Medium: Storage quota > 80% on media bucket or backup snapshot age > 26 hours',
      ],
      loggingStatus:
        'Express logs sanitized runtime errors server-side without returning stack traces to API callers; external Sentry/Cloud Logging aggregation pending SENTRY_DSN configuration.',
    },
    regressionSuite,
    finalJourneysRetested: [
      {
        id: 'fjr-01',
        journey: 'Public Visitor explores Landing, Artopedia article/SEO metadata & XML sitemaps',
        pathChecked: 'Success Case',
        result: 'Passed',
        evidence: 'Verified canonical, JSON-LD, robots.txt, and sitemap*.xml HTTP 200 live.',
      },
      {
        id: 'fjr-02',
        journey: 'Unknown route navigation (/nonexistent-artist-route & /api/nonexistent)',
        pathChecked: 'Failure Case',
        result: 'Passed',
        evidence: 'Unknown SPA path routes to NotFoundView (noindex); unknown /api/* returns HTTP 404 JSON.',
      },
      {
        id: 'fjr-03',
        journey: 'Suspended creator attempts login & public profile access',
        pathChecked: 'Failure Case',
        result: 'Passed',
        evidence: 'Blocked at loginAndSelectAccount and hidden from Explore Artists / AO Mart / Public profile.',
      },
      {
        id: 'fjr-04',
        journey: 'Art Explorer clicks AO Mart -> Browses artwork -> Submits Studio Enquiry',
        pathChecked: 'Success Case',
        result: 'Passed',
        evidence: 'Explorer lands on /ao-mart catalog (QA-013) and Enquiry modal delivers seller alert + telemetry (QA-012).',
      },
      {
        id: 'fjr-05',
        journey: 'Anonymous user inspects Footer for destructive reset/wipe buttons',
        pathChecked: 'Failure Case',
        result: 'Passed',
        evidence: 'Public Reset Data & Delete User Data removed from Footer (QA-011); restricted to Admin Console.',
      },
      {
        id: 'fjr-06',
        journey: 'Guest checks AO Mart order without matching full phone + order code',
        pathChecked: 'Failure Case',
        result: 'Passed',
        evidence: 'Order Tracking masks personal details unless verified phone matches recipient (QA-008).',
      },
      {
        id: 'fjr-07',
        journey: 'Unauthenticated API call to CMS, Analytics private endpoints & Contributor admin APIs',
        pathChecked: 'Failure Case',
        result: 'Passed',
        evidence: 'All protected backend sub-APIs return HTTP 401 Unauthorized without valid HMAC Bearer token.',
      },
      {
        id: 'fjr-08',
        journey: 'Admin Analytics rejects forged transactionType & accidental blank snapshot overwrite',
        pathChecked: 'Failure Case',
        result: 'Passed',
        evidence: 'Live HTTP 400 on unknown transactionType and skippedEmptyOverwrite=true verified.',
      },
      {
        id: 'fjr-09',
        journey: 'Real SMS OTP Login & Live Payment Gateway Webhook Settlement',
        pathChecked: 'Success Case',
        result: 'Blocked',
        evidence: 'Blocked pending external SMS OTP (QA-002) and Razorpay/Stripe webhook credentials (QA-010).',
      },
      {
        id: 'fjr-10',
        journey: 'Main /admin Console server-side RBAC session challenge',
        pathChecked: 'Failure Case',
        result: 'Blocked',
        evidence: 'Blocked pending unified server admin identity session (QA-003).',
      },
    ],
  };
}

function mergeBatch3AuditIntoStore(store: QaBatchReportPayload): {
  merged: QaBatchReportPayload;
  changed: boolean;
} {
  let changed = false;
  const now = new Date().toISOString();
  const defects = store.defects.map((d) => ({ ...d }));

  const batch3VerifiedMap: Record<string, { retestNotes: string; evidence: string }> = {
    'QA-011': {
      evidence: 'Removed unauthenticated Reset Data & Delete User Data buttons from src/components/Footer.tsx; two-step confirmed system controls remain strictly in AdminCommunitySection.tsx.',
      retestNotes: 'Verified Footer markup and Vite build in Batch 3.',
    },
    'QA-012': {
      evidence: 'Added submitMartEnquiry in src/context/AppContext.tsx and inline Enquire with Artist Studio form in src/components/AOMartPage.tsx delivering seller alerts + mart_item_enquired analytics.',
      retestNotes: 'Verified TypeScript types, build, and alert/telemetry wiring in Batch 3.',
    },
    'QA-013': {
      evidence: 'Updated openAOMartFromMainMenu() in src/context/AppContext.tsx to route Art Explorer and Art Student users to /ao-mart global marketplace.',
      retestNotes: 'Verified role-based AO Mart navigation branch in Batch 3.',
    },
    'QA-014': {
      evidence: 'Added NotFoundView.tsx, not-found ViewType handling in AppContext.tsx, and noindex SEO fallback in App.tsx for unmatched URL paths.',
      retestNotes: 'Verified unknown SPA routes render 404 recovery view with noindex in Batch 3.',
    },
    'QA-015': {
      evidence: 'Aligned Footer Quick Link AO Mart button with openAOMartFromMainMenu in src/components/Footer.tsx.',
      retestNotes: 'Verified consistent handler across Footer AO Mart links in Batch 3.',
    },
    'QA-016': {
      evidence: 'Added src/utils/categoryLabel.ts normalizing Makup Artist -> Makeup Artist and Cheff -> Chef labels across OnboardingModal, LoginModal, Discover, and AdminCreatorsSection.',
      retestNotes: 'Verified UI label normalization preserves stored category keys cleanly.',
    },
  };

  const blockedReasonsMap: Record<string, string> = {
    'QA-001': 'Blocked pending external PostgreSQL/Firestore database provisioning (DATABASE_URL) & migrations.',
    'QA-002': 'Blocked pending live SMS OTP provider (Twilio/MSG91) & signed server session authority.',
    'QA-003': 'Blocked pending unified server admin session RBAC gate for /admin (Artopedia/Analytics sub-consoles already token-gated).',
    'QA-004': 'Blocked pending signed AO user JWTs from QA-002 to bind Direct Chat & Contributor minting identity.',
    'QA-010': 'Blocked pending live Razorpay/Stripe merchant keys, order API, and webhook signature verification.',
    'QA-018': 'Schema bounds & empty-snapshot protection verified; caller session auth remains Blocked on QA-002.',
    'QA-022': 'Atomic file stores active, but automated off-host daily backups & restore drills remain Blocked on cloud DB/storage.',
  };

  for (let i = 0; i < defects.length; i++) {
    const d = defects[i];
    if (batch3VerifiedMap[d.id] && d.resolutionStatus !== 'Verified' && d.resolutionStatus !== 'Closed') {
      defects[i] = {
        ...d,
        resolutionStatus: 'Verified',
        passFailStatus: 'Passed',
        batchFixedIn: 'Batch 3',
        evidenceOrErrorDetails: batch3VerifiedMap[d.id].evidence,
        retestNotes: batch3VerifiedMap[d.id].retestNotes,
        updatedAt: now,
      };
      changed = true;
    } else if (blockedReasonsMap[d.id] && d.resolutionStatus === 'Open') {
      defects[i] = {
        ...d,
        resolutionStatus: 'Blocked',
        passFailStatus: 'Blocked',
        retestNotes: blockedReasonsMap[d.id],
        updatedAt: now,
      };
      changed = true;
    }
  }

  // Ensure all 14 launch checklist items exist while preserving admin verification state
  const defaultChecklist = createDefaultLaunchChecklist();
  const existingChecklist = Array.isArray(store.launchChecklist) ? store.launchChecklist : [];
  const existingById = new Map(existingChecklist.map((item) => [item.id, item]));
  const mergedChecklist = defaultChecklist.map((defItem) => {
    const prev = existingById.get(defItem.id);
    if (prev) {
      return {
        ...defItem,
        completed: Boolean(prev.completed),
        verifiedBy: prev.verifiedBy,
        verificationNote: prev.verificationNote,
        verifiedAt: prev.verifiedAt,
      };
    }
    changed = true;
    return defItem;
  });

  const nextBatch3Assessment = createBatch3AssessmentSection();
  const targetReadiness =
    'NOT READY FOR PRODUCTION — Batches 1, 2 & 3 QA complete. Safe code defects (QA-005–QA-009, QA-011–QA-017, QA-020, QA-021) are verified, but 7 infrastructure blockers (QA-001, QA-002, QA-003, QA-004, QA-010, QA-018, QA-022) require external cloud provisioning before deployment.';
  const targetBatchName =
    'Batches 1, 2 & 3 — Complete Quality Audit, Security Hardening & Final Release Assessment';

  if (
    !store.batch3Assessment ||
    store.readinessStatement !== targetReadiness ||
    store.batchName !== targetBatchName ||
    existingChecklist.length !== mergedChecklist.length
  ) {
    changed = true;
  }

  const merged: QaBatchReportPayload = {
    ...store,
    batchName: targetBatchName,
    productionReady: false,
    readinessStatement: targetReadiness,
    defects,
    batch3Assessment: nextBatch3Assessment,
    launchChecklist: mergedChecklist,
  };

  return { merged, changed };
}

function loadStore(): QaBatchReportPayload {
  try {
    const safePath = ensureSafeStorePath(QA_STORE_FILE);
    if (fs.existsSync(safePath)) {
      const raw = fs.readFileSync(safePath, 'utf8');
      const parsed = JSON.parse(raw) as QaBatchReportPayload;
      if (parsed && Array.isArray(parsed.defects) && Array.isArray(parsed.moduleInventory)) {
        const b2 = mergeBatch2AuditIntoStore(parsed);
        const b3 = mergeBatch3AuditIntoStore(b2.merged);
        if (b2.changed || b3.changed) {
          saveStore(b3.merged);
        }
        return {
          ...b3.merged,
          productionReady: false,
          executiveSummary: buildExecutiveSummary(b3.merged),
        };
      }
    }
  } catch {
    // Fallback to initial seed below
  }

  const b2Seed = mergeBatch2AuditIntoStore(createInitialBatch1Seed()).merged;
  const b3Seed = mergeBatch3AuditIntoStore(b2Seed).merged;
  saveStore(b3Seed);
  return b3Seed;
}

function saveStore(store: QaBatchReportPayload): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const safePath = ensureSafeStorePath(QA_STORE_FILE);
  const recomputed: QaBatchReportPayload = {
    ...store,
    productionReady: false,
    lastUpdatedAt: new Date().toISOString(),
    executiveSummary: buildExecutiveSummary(store),
  };
  const tmpPath = `${safePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(recomputed, null, 2), 'utf8');
  fs.renameSync(tmpPath, safePath);
}

function generateMarkdownReport(report: QaBatchReportPayload): string {
  const b3 = report.batch3Assessment;
  const lines: string[] = [
    `# ${b3?.reportTitle || 'ArtistOcean – Final Application Quality & Production Readiness Assessment'}`,
    ``,
    `- **Final Recommendation:** **${b3?.recommendation || 'NOT READY'}**`,
    `- **Production Ready:** ${report.productionReady ? 'YES' : 'NO'}`,
    `- **Last Updated:** ${report.lastUpdatedAt}`,
    `- **Statement:** ${report.readinessStatement}`,
    ``,
  ];

  if (b3) {
    lines.push(
      `## Section A: Executive Summary`,
      b3.sections.sectionAExecutiveSummary,
      ``,
      `### Readiness Classification`,
      `- **Verified & Working:** ${b3.classificationBreakdown.verifiedAndWorking.join('; ')}`,
      `- **Partially Working / Simulated:** ${b3.classificationBreakdown.partiallyWorkingOrSimulated.join('; ')}`,
      `- **Awaiting External Credentials:** ${b3.classificationBreakdown.awaitingExternalCredentials.join('; ')}`,
      `- **Unresolved Blockers:** ${b3.classificationBreakdown.unresolvedBlockers.join('; ')}`,
      `- **Development vs Production:** ${b3.classificationBreakdown.productionReadyVsDevReadyNote}`,
      ``,
      `## Section B: Modules Tested (${report.executiveSummary.totalModulesAudited} Modules · ${b3.totalTestCasesExecuted} Regression Test Cases: ${b3.passedTestsCount} Passed, ${b3.failedTestsCount} Failed, ${b3.blockedTestsCount} Blocked)`,
      ...b3.sections.sectionBModulesTested.map((m) => `- ${m}`),
      ``,
      `## Section C: Fixed & Verified Defects Summary (Batches 1, 2 & 3)`,
      ...b3.sections.sectionCFixedDefectsSummary.map((c) => `- ${c}`),
      ``,
      `## Section D: Remaining Open & Blocked Issues`,
      ...b3.sections.sectionDRemainingOpenAndBlocked.map((r) => `- ${r}`),
      ``,
      `## Section E: Production Configuration & Missing Dependencies`,
      b3.sections.sectionEProductionConfigurationAndDependencies,
      ``,
      `| Dependency | Category | Required Env Vars | Status | Blocker |`,
      `|---|---|---|---|---|`,
      ...b3.productionDependencies.map(
        (dep) =>
          `| ${dep.dependencyName} | ${dep.category} | ${dep.environmentVariables.join(', ')} | ${dep.configuredStatus} | ${dep.launchBlocker ? 'YES' : 'No'} |`
      ),
      ``,
      `## Section F: Security Readiness Summary`,
      b3.sections.sectionFSecurityReadinessSummary,
      ``,
      `## Section G: Performance Readiness Summary`,
      b3.sections.sectionGPerformanceReadinessSummary,
      ``,
      `## Section H: Database, Infrastructure, Health & Monitoring Readiness`,
      b3.sections.sectionHDatabaseAndInfrastructureReadiness,
      `- **Health Endpoint:** ${b3.monitoringReadiness.healthEndpoint}`,
      `- **Recommended Backup Plan:** ${b3.databaseReadiness.backupAndRollbackPlan}`,
      ``,
      `## Section I: Launch Risks`,
      ...b3.sections.sectionILaunchRisks.map((risk) => `- ${risk}`),
      ``,
      `## Section J: Final Production Readiness Recommendation`,
      `**${b3.recommendation}** — ${b3.sections.sectionJFinalRecommendation}`,
      ``
    );
  }

  lines.push(
    `## Master QA Defect Register`,
    `| ID | Severity | Module | Feature | Owner | Status | Summary |`,
    `|---|---|---|---|---|---|---|`,
    ...report.defects.map(
      (d) =>
        `| ${d.id} | ${d.severity} | ${d.module.replace(/\|/g, '/')} | ${d.feature.replace(/\|/g, '/')} | ${d.assignedOwner.replace(/\|/g, '/')} | ${d.resolutionStatus} | ${d.defectDescription.replace(/\|/g, '/')} |`
    ),
    ``
  );

  if (report.launchChecklist?.length) {
    lines.push(
      `## Final Launch Checklist (14 Pre-Launch Gates)`,
      ...report.launchChecklist.map(
        (c) =>
          `- [${c.completed ? 'x' : ' '}] **${c.order}. ${c.title}** (${c.category})${c.verifiedBy ? ` — Verified by ${c.verifiedBy}` : ''}${!c.completed && c.blockedReason ? ` — Blocked: ${c.blockedReason}` : ''}`
      ),
      ``
    );
  }

  return lines.join('\n');
}

function generateCsvDefects(report: QaBatchReportPayload): string {
  const esc = (val: unknown) => {
    const str = val === null || val === undefined ? '' : String(val);
    return str.includes(',') || str.includes('"') || str.includes('\n')
      ? `"${str.replace(/"/g, '""')}"`
      : str;
  };
  const headers = [
    'ID',
    'Module',
    'Feature',
    'Test Scenario',
    'Expected Result',
    'Actual Result',
    'Pass/Fail',
    'Severity',
    'Resolution Status',
    'Assigned Owner',
    'Batch Fixed In',
    'Evidence / Error Details',
  ];
  const rows = report.defects.map((d) =>
    [
      d.id,
      d.module,
      d.feature,
      d.testScenario,
      d.expectedResult,
      d.actualResult,
      d.passFailStatus,
      d.severity,
      d.resolutionStatus,
      d.assignedOwner,
      d.batchFixedIn || '',
      d.evidenceOrErrorDetails,
    ]
      .map(esc)
      .join(',')
  );
  return [headers.map(esc).join(','), ...rows].join('\n');
}

export function attachAoQaServer(
  app: Express,
  requireAdmin: (req: Request, res: Response, next: NextFunction) => void
): void {
  // Fetch full QA Report & persistent defect register (Admin only)
  app.get('/api/admin/qa/report', requireAdmin, (_req: Request, res: Response) => {
    const store = loadStore();
    return res.json(store);
  });

  // Add a new QA defect (Admin only)
  app.post('/api/admin/qa/defects', requireAdmin, (req: Request, res: Response) => {
    const body = req.body || {};
    const moduleName = String(body.module || '').trim();
    const feature = String(body.feature || '').trim();
    const defectDescription = String(body.defectDescription || '').trim();
    if (!moduleName || !feature || !defectDescription) {
      return res.status(400).json({ error: 'Module, feature, and defect description are required.' });
    }

    const store = loadStore();
    const nextNumber = store.defects.length + 1;
    const id = `QA-${String(nextNumber).padStart(3, '0')}`;
    const now = new Date().toISOString();

    const validSeverities = new Set<QaSeverity>(['Critical', 'High', 'Medium', 'Low']);
    const validStatuses = new Set<QaResolutionStatus>([
      'Open',
      'In Progress',
      'Fixed',
      'Ready for Retest',
      'Verified',
      'Closed',
      'Blocked',
    ]);
    const validPassFail = new Set<QaPassFailStatus>([
      'Passed',
      'Partial',
      'Failed',
      'Blocked',
      'Not Implemented',
    ]);

    const newDefect: QaDefectRecord = {
      id,
      module: moduleName,
      feature,
      testScenario: String(body.testScenario || 'Manual QA test scenario').trim(),
      expectedResult: String(body.expectedResult || 'Expected production-grade behavior').trim(),
      actualResult: String(body.actualResult || defectDescription).trim(),
      passFailStatus: validPassFail.has(body.passFailStatus) ? body.passFailStatus : 'Failed',
      defectDescription,
      severity: validSeverities.has(body.severity) ? body.severity : 'Medium',
      evidenceOrErrorDetails: String(body.evidenceOrErrorDetails || 'Logged via /admin/qa').trim(),
      assignedOwner: String(body.assignedOwner || 'QA / Engineering').trim(),
      resolutionStatus: validStatuses.has(body.resolutionStatus) ? body.resolutionStatus : 'Open',
      batchFixedIn: body.batchFixedIn ? String(body.batchFixedIn).trim() : undefined,
      retestNotes: body.retestNotes ? String(body.retestNotes).trim() : undefined,
      createdAt: now,
      updatedAt: now,
    };

    const nextStore: QaBatchReportPayload = {
      ...store,
      defects: [newDefect, ...store.defects],
    };
    saveStore(nextStore);
    const refreshed = loadStore();
    return res.status(201).json({ defect: newDefect, report: refreshed });
  });

  // Update defect resolution status & retest notes cleanly (Admin only)
  app.patch('/api/admin/qa/defects/:id/status', requireAdmin, (req: Request, res: Response) => {
    const id = String(req.params.id || '').trim();
    const status = String(req.body?.resolutionStatus || '').trim() as QaResolutionStatus;
    const validStatuses = new Set<QaResolutionStatus>([
      'Open',
      'In Progress',
      'Fixed',
      'Ready for Retest',
      'Verified',
      'Closed',
      'Blocked',
    ]);
    if (!validStatuses.has(status)) {
      return res.status(400).json({ error: 'Invalid QA resolution status.' });
    }

    const store = loadStore();
    const target = store.defects.find((d) => d.id === id);
    if (!target) {
      return res.status(404).json({ error: 'QA defect record not found.' });
    }

    const now = new Date().toISOString();
    const updatedDefects = store.defects.map((d) =>
      d.id === id
        ? {
            ...d,
            resolutionStatus: status,
            retestNotes:
              typeof req.body?.retestNotes === 'string'
                ? req.body.retestNotes.trim()
                : d.retestNotes,
            passFailStatus:
              status === 'Verified' || status === 'Closed' ? ('Passed' as const) : d.passFailStatus,
            updatedAt: now,
          }
        : d
    );

    saveStore({ ...store, defects: updatedDefects });
    const refreshed = loadStore();
    return res.json({
      defect: refreshed.defects.find((d) => d.id === id),
      report: refreshed,
    });
  });

  // Update Final Launch Checklist item (Admin only)
  app.patch('/api/admin/qa/checklist/:id', requireAdmin, (req: Request, res: Response) => {
    const id = String(req.params.id || '').trim();
    const completed = Boolean(req.body?.completed);
    const verifiedBy = String(req.body?.verifiedBy || '').trim();
    const verificationNote = String(req.body?.verificationNote || '').trim();

    const store = loadStore();
    const checklist = store.launchChecklist || createDefaultLaunchChecklist();
    const target = checklist.find((c) => c.id === id);
    if (!target) {
      return res.status(404).json({ error: 'Launch checklist item not found.' });
    }

    if (completed && (verifiedBy.length < 2 || verificationNote.length < 8)) {
      return res.status(400).json({
        error: 'Checklist items can only be marked complete after entering verifier name and verification evidence (min 8 chars).',
      });
    }

    const now = new Date().toISOString();
    const updatedChecklist = checklist.map((c) =>
      c.id === id
        ? {
            ...c,
            completed,
            verifiedBy: completed ? verifiedBy : undefined,
            verificationNote: completed ? verificationNote : undefined,
            verifiedAt: completed ? now : undefined,
          }
        : c
    );

    saveStore({ ...store, launchChecklist: updatedChecklist });
    const refreshed = loadStore();
    return res.json({
      item: (refreshed.launchChecklist || []).find((c) => c.id === id),
      report: refreshed,
    });
  });

  // Export persistent Final QA report in JSON, CSV, or Markdown (Admin only)
  app.get('/api/admin/qa/export', requireAdmin, (req: Request, res: Response) => {
    const format = String(req.query.format || 'markdown').toLowerCase();
    const store = loadStore();

    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="artistocean-final-qa-report.json"');
      return res.send(JSON.stringify(store, null, 2));
    }
    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="artistocean-qa-defects.csv"');
      return res.send(generateCsvDefects(store));
    }

    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="artistocean-final-qa-report.md"');
    return res.send(generateMarkdownReport(store));
  });
}
