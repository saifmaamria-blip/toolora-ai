# Toolora AI Security Specification

## Data Invariants
1. Users can only read and modify their own `/users/{userId}` document and subcollections.
2. Client creation of `/users/{userId}` MUST initialize `planTier` to `'free'` and `aiUsageCount` to `0`.
3. Clients can NEVER elevate `planTier` or mutate `/users/{userId}/subscriptions/{subId}` (reserved for payment webhooks).
4. `uid`, `createdAt`, and `planTier` are immutable after profile creation.
5. `email` is omitted from Firestore profile documents (sourced from Firebase Auth) and all reads require `isOwner(userId)`.
6. All writes require verified auth (`request.auth.token.email_verified == true`), server timestamps (`request.time`), strict `hasOnly()` allowlists, and string/numeric bounds.
7. Operation history stores lightweight metadata only (`summary <= 160`, `fileCount <= 500`, `sizeBytes <= 1GB`) — never file contents or blobs.

## Dirty Dozen Attack Payloads (All Must Be Denied)
1. **Cross-user profile read**: User B runs `get /users/userA`.
2. **Self-upgrade on create**: User A creates `/users/userA` with `{ planTier: "premium" }`.
3. **Self-upgrade on update**: User A updates `/users/userA` changing `planTier` to `"premium"`.
4. **Shadow field injection**: User A creates `/users/userA` with extra key `{ isAdmin: true }`.
5. **Subscription spoof write**: User A writes `/users/userA/subscriptions/active` with `{ status: "active", planTier: "premium" }`.
6. **Spoofed UID**: User A creates `/users/userA` with `{ uid: "userB" }`.
7. **Unverified email write**: User with `email_verified: false` attempts favorite creation.
8. **Forged timestamp**: User A creates history entry with client-supplied past `createdAt`.
9. **Oversized summary DoS**: User A writes history entry with 10,000-character `summary`.
10. **Invalid ID poisoning**: User A writes favorite with ID containing `../` or > 128 chars.
11. **Cross-user history listing**: User B lists `/users/userA/history`.
12. **Blanket profile listing**: Any user runs `list /users`.
