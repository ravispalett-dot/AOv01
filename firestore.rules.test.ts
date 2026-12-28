/**
 * Firestore Security Rules TDD Specification (Dirty Dozen Adversarial Suite)
 * Run with Firebase Emulator Suite & @firebase/rules-unit-testing when verifying locally.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_SECURITY_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on PublicProfile create',
    collectionPath: 'publicProfiles/prof_spoof',
    operation: 'create',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { id: 'prof_spoof', ownerUid: 'user_b', userId: 'user_b', name: 'Spoof' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Shadow field injection (email / isAdmin) on PublicProfile',
    collectionPath: 'publicProfiles/prof_shadow',
    operation: 'create',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { id: 'prof_shadow', ownerUid: 'user_a', email: 'leak@example.com', isAdmin: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Self-elevation to verified/prime on PublicProfile update',
    collectionPath: 'publicProfiles/prof_a',
    operation: 'update',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { verificationStatus: 'verified', tier: 'prime' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Unverified email user attempting write',
    collectionPath: 'posts/post_unverified',
    operation: 'create',
    auth: { uid: 'user_a', email: 'ravispalett@gmail.com', email_verified: false },
    payload: { id: 'post_unverified', ownerUid: 'user_a', creatorId: 'prof_a', text: 'spoof' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Cross-user PrivateProfile PII read',
    collectionPath: 'privateProfiles/user_b',
    operation: 'get',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Orphaned Post referencing another user profile',
    collectionPath: 'posts/post_orphan',
    operation: 'create',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { id: 'post_orphan', ownerUid: 'user_a', creatorId: 'prof_b', text: 'hijack' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Orphaned Comment under non-existent post',
    collectionPath: 'posts/missing_post/comments/c1',
    operation: 'create',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { id: 'c1', postId: 'missing_post', ownerUid: 'user_a', userName: 'A', text: 'Hi' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Document ID poisoning with invalid characters/length',
    collectionPath: `posts/${'x'.repeat(200)}`,
    operation: 'create',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { id: 'x'.repeat(200), ownerUid: 'user_a', creatorId: 'prof_a', text: 'bad id' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Oversized bio and unbounded categories array',
    collectionPath: 'publicProfiles/prof_a',
    operation: 'update',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { bio: 'A'.repeat(10000), categories: Array.from({ length: 50 }, (_, i) => `c${i}`) },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Forged createdAt timestamp tampering',
    collectionPath: 'posts/post_time',
    operation: 'create',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { id: 'post_time', ownerUid: 'user_a', creatorId: 'prof_a', text: 'hi', createdAt: '1999-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Terminal VerificationApplication status tampering',
    collectionPath: 'verifications/verif_1',
    operation: 'update',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { status: 'verified' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Non-admin privilege escalation via /admins collection',
    collectionPath: 'admins/user_a',
    operation: 'create',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { uid: 'user_a', email: 'a@example.com' },
    expectedResult: 'PERMISSION_DENIED',
  },
];
