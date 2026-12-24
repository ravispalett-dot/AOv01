export interface PlatformAdminUser {
  id: string;
  name: string;
  email: string;
  role: 'admin';
  isAdmin: true;
}

export interface PlatformAdminAuthStatus {
  needsBootstrap: boolean;
  envConfigured: boolean;
  authenticated: boolean;
  admin: PlatformAdminUser | null;
}

export interface PlatformRegisteredUser {
  id: string;
  profileId: string;
  name: string;
  email?: string;
  mobileNumber?: string;
  role: 'user';
  isAdmin: false;
  emailVerified: boolean;
  status: 'active' | 'suspended';
  createdAt: string;
  lastLoginAt?: string;
}

// Security: Session Bearer tokens live strictly in JS/React memory (never localStorage/sessionStorage)
let inMemoryAdminToken: string | null = null;
let inMemoryUserToken: string | null = null;

export function getPlatformAdminToken(): string | null {
  return inMemoryAdminToken;
}

export function setPlatformAdminToken(token: string | null): void {
  inMemoryAdminToken = token;
}

export function getPlatformUserToken(): string | null {
  return inMemoryUserToken;
}

export function setPlatformUserToken(token: string | null): void {
  inMemoryUserToken = token;
}

export function getActivePlatformBearerToken(): string | null {
  return inMemoryAdminToken || inMemoryUserToken;
}

async function authRequest<T>(
  path: string,
  options: RequestInit = {},
  tokenKind: 'admin' | 'user' | 'none' = 'none'
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  const token =
    tokenKind === 'admin'
      ? inMemoryAdminToken
      : tokenKind === 'user'
      ? inMemoryUserToken
      : null;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) {
      if (tokenKind === 'admin') inMemoryAdminToken = null;
      if (tokenKind === 'user') inMemoryUserToken = null;
    }
    throw new Error(data?.error || `Authentication request failed (${res.status})`);
  }
  return data as T;
}

export const aoAuthApi = {
  // ---------------- Administrator Auth ----------------
  getAdminStatus: () =>
    authRequest<PlatformAdminAuthStatus>('/api/admin/auth/status', { method: 'GET' }, 'admin'),

  bootstrapAdmin: async (payload: { name: string; email: string; password: string }) => {
    const res = await authRequest<{ token: string; admin: PlatformAdminUser }>(
      '/api/admin/auth/bootstrap',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    inMemoryAdminToken = res.token;
    return res;
  },

  loginAdmin: async (payload: { email: string; password: string }) => {
    const res = await authRequest<{ token: string; admin: PlatformAdminUser }>(
      '/api/admin/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    inMemoryAdminToken = res.token;
    return res;
  },

  logoutAdmin: async () => {
    try {
      if (inMemoryAdminToken) {
        await authRequest<{ ok: boolean }>('/api/admin/auth/logout', { method: 'POST' }, 'admin');
      }
    } finally {
      inMemoryAdminToken = null;
    }
  },

  verifyAdminSession: () =>
    authRequest<{ authenticated: boolean; admin: PlatformAdminUser }>(
      '/api/admin/auth/me',
      { method: 'GET' },
      'admin'
    ),

  setUserSuspensionStatus: (userId: string, status: 'active' | 'suspended') =>
    authRequest<{ ok: boolean; user: PlatformRegisteredUser }>(
      `/api/admin/users/${encodeURIComponent(userId)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
      'admin'
    ),

  // ---------------- Regular User Auth ----------------
  registerUser: async (payload: {
    name: string;
    email?: string;
    mobileNumber?: string;
    password: string;
    profileId?: string;
  }) => {
    const res = await authRequest<{
      token: string;
      user: PlatformRegisteredUser;
      emailVerificationRequired: boolean;
    }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    inMemoryUserToken = res.token;
    return res;
  },

  loginUser: async (payload: { identifier: string; password: string }) => {
    const res = await authRequest<{ token: string; user: PlatformRegisteredUser }>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    inMemoryUserToken = res.token;
    return res;
  },

  logoutUser: async () => {
    try {
      if (inMemoryUserToken) {
        await authRequest<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }, 'user');
      }
    } finally {
      inMemoryUserToken = null;
    }
  },

  getCurrentUser: () =>
    authRequest<{ authenticated: boolean; user: PlatformRegisteredUser }>(
      '/api/auth/me',
      { method: 'GET' },
      'user'
    ),

  requestPasswordReset: (identifier: string) =>
    authRequest<{ ok: boolean; message: string }>('/api/auth/password-reset/request', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    }),

  confirmPasswordReset: (payload: { token: string; newPassword: string }) =>
    authRequest<{ ok: boolean; message: string }>('/api/auth/password-reset/confirm', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    authRequest<{ ok: boolean; message: string }>(
      '/api/auth/change-password',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'user'
    ),

  verifyEmail: (token: string) =>
    authRequest<{ ok: boolean; emailVerified: boolean }>('/api/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    }),

  adminResetUserPassword: (userId: string, newPassword: string) =>
    authRequest<{ ok: boolean; message: string }>(
      `/api/admin/users/${userId}/password`,
      {
        method: 'PATCH',
        body: JSON.stringify({ newPassword }),
      },
      'admin'
    ),
};
