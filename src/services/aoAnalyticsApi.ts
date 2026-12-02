import type {
  AnalyticsAdminAccountPublic,
  AnalyticsAdminRole,
  AnalyticsAuthStatus,
  AnalyticsFilterQuery,
  AoAnalyticsDashboardPayload,
  ReportCategoryId,
} from '../types/aoAnalyticsTypes';

// Security: Admin analytics session Bearer token lives strictly in JS memory (never localStorage/sessionStorage)
let inMemoryAnalyticsToken: string | null = null;

export function getAnalyticsSessionToken(): string | null {
  return inMemoryAnalyticsToken;
}

export function setAnalyticsSessionToken(token: string | null): void {
  inMemoryAnalyticsToken = token;
}

async function analyticsFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (inMemoryAnalyticsToken) {
    headers.Authorization = `Bearer ${inMemoryAnalyticsToken}`;
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) {
      inMemoryAnalyticsToken = null;
    }
    throw new Error(data?.error || `Analytics request failed (${res.status})`);
  }
  return data as T;
}

function buildFilterSearchParams(filter: AnalyticsFilterQuery): string {
  const params = new URLSearchParams();
  params.set('preset', filter.preset);
  if (filter.startDate) params.set('startDate', filter.startDate);
  if (filter.endDate) params.set('endDate', filter.endDate);
  if (filter.country && filter.country !== 'all') params.set('country', filter.country);
  if (filter.userType && filter.userType !== 'all') params.set('userType', filter.userType);
  if (filter.module && filter.module !== 'all') params.set('module', filter.module);
  return params.toString();
}

export const aoAnalyticsApi = {
  getAuthStatus: () => analyticsFetch<AnalyticsAuthStatus>('/api/admin/analytics/auth/status'),

  bootstrapSuperAdmin: async (payload: {
    name: string;
    email: string;
    password: string;
  }) => {
    const res = await analyticsFetch<{
      token: string;
      status: AnalyticsAuthStatus;
    }>('/api/admin/analytics/auth/bootstrap', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    inMemoryAnalyticsToken = res.token;
    return res;
  },

  login: async (payload: { email: string; password: string }) => {
    const res = await analyticsFetch<{
      token: string;
      status: AnalyticsAuthStatus;
    }>('/api/admin/analytics/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    inMemoryAnalyticsToken = res.token;
    return res;
  },

  logout: async () => {
    try {
      await analyticsFetch<{ ok: boolean }>('/api/admin/analytics/auth/logout', {
        method: 'POST',
      });
    } finally {
      inMemoryAnalyticsToken = null;
    }
  },

  getDashboard: (filter: AnalyticsFilterQuery) =>
    analyticsFetch<AoAnalyticsDashboardPayload>(
      `/api/admin/analytics/dashboard?${buildFilterSearchParams(filter)}`
    ),

  listAdmins: () =>
    analyticsFetch<{ admins: AnalyticsAdminAccountPublic[] }>('/api/admin/analytics/admins'),

  createAdmin: (payload: {
    name: string;
    email: string;
    password: string;
    role: AnalyticsAdminRole;
  }) =>
    analyticsFetch<{ admin: AnalyticsAdminAccountPublic }>('/api/admin/analytics/admins', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAdmin: (
    adminId: string,
    payload: Partial<Pick<AnalyticsAdminAccountPublic, 'role' | 'status' | 'name'>> & {
      resetPassword?: string;
    }
  ) =>
    analyticsFetch<{ admin: AnalyticsAdminAccountPublic }>(
      `/api/admin/analytics/admins/${encodeURIComponent(adminId)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    ),

  downloadReport: async (
    category: ReportCategoryId,
    format: 'csv' | 'xls' | 'pdf',
    filter: AnalyticsFilterQuery
  ): Promise<void> => {
    const qs = buildFilterSearchParams(filter);
    const url = `/api/admin/analytics/reports/export?category=${encodeURIComponent(
      category
    )}&format=${encodeURIComponent(format)}&${qs}`;

    const res = await fetch(url, {
      headers: inMemoryAnalyticsToken
        ? { Authorization: `Bearer ${inMemoryAnalyticsToken}` }
        : {},
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody?.error || `Failed to export ${format.toUpperCase()} report (${res.status})`);
    }
    const blob = await res.blob();
    const ext = format === 'xls' ? 'xls' : format;
    const filename = `ao-analytics-${category}-${new Date().toISOString().slice(0, 10)}.${ext}`;
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(objectUrl);
  },
};
