# Cinnavolt Firestore Security Specification

## 1. Data Invariants
1. **Strict PII Isolation**: Waitlist entries in `/waitlist/{entryId}` contain personal email addresses (`email`). Unauthenticated visitors and non-admin users must NEVER be allowed to `get` or `list` any document in `/waitlist`. Only the verified project admin (`request.auth.token.email == 'theinfernalbeast@gmail.com' && request.auth.token.email_verified == true`) may read, update, or delete waitlist records.
2. **Write-Only Public Drop-Box**: Unauthenticated landing-page visitors may only `create` a new `/waitlist/{entryId}` document when `entryId` is a valid bounded identifier (`^[a-zA-Z0-9_\-]+$`, max 128 chars) and all fields strictly satisfy `isValidWaitlistEntry`.
3. **Zero Shadow Fields & Strict Types**: Documents in `/waitlist/{entryId}` must have all and only `['email', 'source', 'market', 'notifyInbox', 'createdAt']`.
4. **Server Timestamp Integrity**: `createdAt` on create MUST equal `request.time` (`serverTimestamp()`), preventing backdated or forged client timestamps.
5. **Immutable Records for Public Visitors**: Non-admin visitors cannot update or delete existing waitlist entries, preventing tampering or enumeration.

## 2. The "Dirty Dozen" Payloads
1. **Unauthenticated PII Read (`get`)**: Public caller reads `/waitlist/entry_1` -> **DENIED**.
2. **Unauthenticated PII Scrape (`list`)**: Public caller queries `/waitlist` -> **DENIED**.
3. **Non-Admin Authenticated Read (`get` / `list`)**: Signed-in user with a different email queries `/waitlist` -> **DENIED**.
4. **Unverified Admin Email Spoof**: Caller claims admin email with `email_verified: false` -> **DENIED**.
5. **Shadow / Ghost Field Injection**: Create `{ email: "a@b.com", source: "hero", market: "USA", notifyInbox: "Moh@cinnavolt.com", createdAt: serverTimestamp(), isAdmin: true }` -> **DENIED**.
6. **Missing Required Field**: Create `{ email: "a@b.com", source: "hero", notifyInbox: "Moh@cinnavolt.com", createdAt: serverTimestamp() }` (missing `market`) -> **DENIED**.
7. **Forged Client Timestamp**: Create with `createdAt: Timestamp.fromMillis(0)` instead of `serverTimestamp()` -> **DENIED**.
8. **Malformed Email Injection**: Create with `email: "not-an-email"` or `email: "a@b"` -> **DENIED**.
9. **Denial-of-Wallet Oversized String**: Create with `email` length > 254 chars -> **DENIED**.
10. **ID Poisoning**: Create at `/waitlist/${"x".repeat(200)}` or invalid characters in `entryId` -> **DENIED**.
11. **Invalid Enum (`source` / `market`)**: Create with `source: "unknown"` or `market: "EU"` -> **DENIED**.
12. **Public Overwrite / Delete**: Public caller attempts `update` or `delete` on `/waitlist/entry_1` -> **DENIED**.
