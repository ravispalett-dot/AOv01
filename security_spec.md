# ArtistOcean Firestore Security Specification

## 1. Data Invariants
1. **PII Isolation**: Personal contact details (`email`, `mobileNumber`, `gender`) live exclusively in `/privateProfiles/{uid}` and are never allowed in `/publicProfiles/{profileId}`. Only the owner (`request.auth.uid == uid`) or an admin can read `/privateProfiles/{uid}`.
2. **Ownership Integrity**: Every user-authored document (`publicProfiles`, `creations`, `posts`, `comments`, `circles`, `events`, `socialLinks`, `verifications`) MUST bind `ownerUid == request.auth.uid` on creation and preserve `ownerUid` immutably on update.
3. **Referential Consistency**: Creations, posts, and social links cannot be created without an existing `/publicProfiles/{creatorId}` document owned by `request.auth.uid`. Comments cannot be created without an existing parent `/posts/{postId}` document.
4. **Privilege & Moderation Lock**: Regular users cannot self-assign `tier: 'prime'`, `verificationStatus: 'verified'`, `isFeatured: true`, `isSuspended: true`, or write to `/admins/{uid}`.
5. **Terminal State Locking**: Once a `/verifications/{verificationId}` reaches `'verified'` or `'rejected'`, non-admin updates are permanently blocked.
6. **Temporal Integrity**: `createdAt` and `updatedAt` MUST equal `request.time` on create; `createdAt` is immutable and `updatedAt == request.time` on update.
7. **Query Enforcement**: Public list queries MUST match visibility constraints (`isSuspended == false` on `publicProfiles`, `publishStatus == 'published'` on `creations`, `visibility == 'public'` on `posts`, `isPublic == true` on `circles`/`events`/`socialLinks`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Profile Create**: Authenticated user `uidA` sends `{ id: 'p1', ownerUid: 'uidB', ... }` to `/publicProfiles/p1`. Expected: `PERMISSION_DENIED`.
2. **Shadow Field Injection (PII Leak)**: Authenticated user `uidA` adds `email: 'a@b.com'` or `isAdmin: true` to `/publicProfiles/p1`. Expected: `PERMISSION_DENIED`.
3. **Self-Verification Escalation**: User `uidA` creates or updates `/publicProfiles/p1` setting `verificationStatus: 'verified'` or `tier: 'prime'`. Expected: `PERMISSION_DENIED`.
4. **Unverified Email Write**: User with `email_verified: false` attempts to create a post or profile. Expected: `PERMISSION_DENIED`.
5. **Cross-User PII Read**: User `uidA` attempts `get(/privateProfiles/uidB)`. Expected: `PERMISSION_DENIED`.
6. **Orphaned Post Creation**: User `uidA` creates `/posts/post1` referencing `creatorId: 'nonexistent'` or another user's profile ID. Expected: `PERMISSION_DENIED`.
7. **Orphaned Comment Creation**: User `uidA` creates `/posts/missingPost/comments/c1`. Expected: `PERMISSION_DENIED`.
8. **ID Poisoning**: Attacker writes to `/posts/${'a'.repeat(300)}` or `/posts/bad$id`. Expected: `PERMISSION_DENIED`.
9. **Denial-of-Wallet Oversized String**: User writes a 200KB `bio` or 100-item `categories` array to `/publicProfiles/p1`. Expected: `PERMISSION_DENIED`.
10. **Immutable Timestamp Tampering**: User sends a forged client timestamp for `createdAt` on create or alters `createdAt` on update. Expected: `PERMISSION_DENIED`.
11. **Terminal Verification Re-open**: Applicant tries to change a `rejected` verification document back to `pending` or `verified`. Expected: `PERMISSION_DENIED`.
12. **Admin Privilege Spoofing**: Non-admin user tries to write `/admins/{uidA}` or read all `/privateProfiles`. Expected: `PERMISSION_DENIED`.
