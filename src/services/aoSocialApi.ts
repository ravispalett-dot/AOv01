import { getActivePlatformBearerToken, getPlatformAdminToken } from './aoAuthApi';
import type {
  ArtEvent,
  Circle,
  Creation,
  CreatorProfile,
  NetworkItem,
  Post,
  SocialLink,
  VerificationApplication,
  VerificationStatus,
} from '../types';

export interface SocialStatePayload {
  version: number;
  updatedAt: string;
  creators: CreatorProfile[];
  creations: Creation[];
  posts: Post[];
  circles: Circle[];
  networks: NetworkItem[];
  socialLinks: SocialLink[];
  events: ArtEvent[];
  verifications: VerificationApplication[];
  deletedProfileIds: string[];
}

async function socialRequest<T>(
  url: string,
  options: RequestInit = {},
  tokenOverride?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  const token = tokenOverride !== undefined ? tokenOverride : getActivePlatformBearerToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Sync request failed (${res.status})`);
  }
  return data as T;
}

export const aoSocialApi = {
  fetchVersion: () =>
    socialRequest<{ version: number; updatedAt: string; creatorCount: number }>(
      '/api/social/version',
      { method: 'GET' },
      null
    ),

  fetchState: () =>
    socialRequest<SocialStatePayload>('/api/social/state', { method: 'GET' }),

  upsertProfiles: (payload: {
    profiles: CreatorProfile[];
    creations?: Creation[];
    posts?: Post[];
    socialLinks?: SocialLink[];
    networks?: NetworkItem[];
    circles?: Circle[];
    verification?: VerificationApplication;
  }) =>
    socialRequest<{
      ok: boolean;
      version: number;
      updatedAt: string;
      profiles: CreatorProfile[];
    }>('/api/social/profiles/upsert', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  upsertCreation: (creation: Creation) =>
    socialRequest<{ ok: boolean; version: number; creation: Creation }>(
      '/api/social/creations/upsert',
      {
        method: 'POST',
        body: JSON.stringify({ creation }),
      }
    ),

  upsertPost: (post: Post) =>
    socialRequest<{ ok: boolean; version: number; post: Post }>(
      '/api/social/posts/upsert',
      {
        method: 'POST',
        body: JSON.stringify({ post }),
      }
    ),

  deletePost: (postId: string) =>
    socialRequest<{ ok: boolean; version: number }>(
      `/api/social/posts/${encodeURIComponent(postId)}`,
      { method: 'DELETE' }
    ),

  deleteProfile: (profileId: string, relatedProfileIds: string[] = []) =>
    socialRequest<{ ok: boolean; version: number; deletedProfileIds: string[] }>(
      `/api/social/profiles/${encodeURIComponent(profileId)}`,
      {
        method: 'DELETE',
        body: JSON.stringify({ relatedProfileIds }),
      }
    ),

  submitVerification: (verification: VerificationApplication) =>
    socialRequest<{ ok: boolean; version: number; verification: VerificationApplication }>(
      '/api/social/verifications/submit',
      {
        method: 'POST',
        body: JSON.stringify({ verification }),
      }
    ),

  adminUpdateProfile: (
    profileId: string,
    patch: Partial<Pick<CreatorProfile, 'isSuspended' | 'isFeatured' | 'verificationStatus' | 'tier' | 'primeActivatedAt' | 'primeExpiresAt' | 'primeExpiredAt'>>
  ) =>
    socialRequest<{ ok: boolean; version: number; profile: CreatorProfile }>(
      `/api/admin/social/profiles/${encodeURIComponent(profileId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(patch),
      },
      getPlatformAdminToken()
    ),

  adminReviewVerification: (id: string, status: VerificationStatus) =>
    socialRequest<{ ok: boolean; version: number; verification: VerificationApplication }>(
      `/api/admin/social/verifications/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
      getPlatformAdminToken()
    ),
};

export function subscribeToSocialUpdates(
  onVersion: (info: { version: number; updatedAt: string }) => void
): () => void {
  if (typeof window === 'undefined' || typeof EventSource === 'undefined') {
    return () => {};
  }
  const source = new EventSource('/api/social/stream');
  const handler = (event: MessageEvent) => {
    try {
      const parsed = JSON.parse(event.data);
      if (typeof parsed?.version === 'number') {
        onVersion({ version: parsed.version, updatedAt: parsed.updatedAt || '' });
      }
    } catch {
      // ignore malformed stream payload
    }
  };
  source.addEventListener('social-update', handler);
  return () => {
    source.removeEventListener('social-update', handler);
    source.close();
  };
}
