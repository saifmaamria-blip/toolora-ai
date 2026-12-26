# Security Summary

**Reviewed Areas**: Backend AI Quota & Auth (`server.ts`), Client Auth/AI Context (`AuthContext.tsx`, `AiTools.tsx`), Image Pipeline (`imageUtils.ts`, `ImageTools.tsx`), PDF Tools (`PdfTools.tsx`), Firestore Security Rules (`firestore.rules`), Production Bundle (`dist/`)
**Stage 1 Issues Resolved**: 6
**Stage 2 Issues Resolved**: 7

### Issues Resolved (Stage 1 + Stage 2)
| Area | File | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|
| Unverified AI Requests & Client-Side Quotas | `server.ts`, `src/contexts/AuthContext.tsx`, `src/components/tools/AiTools.tsx` | `POST /api/ai/process` did not verify Firebase ID tokens, and guest/user AI usage was tracked in `localStorage` and client Firestore updates. | High | Fixed | Added zero-IAM Firebase ID token verification (`verifyIdToken`), removed `localStorage` quota enforcement, added `GET /api/ai/quota`, and attached `Authorization: Bearer <token>` on authenticated requests. |
| Race Conditions & Spoofed Plans on AI Endpoint | `server.ts` | Concurrent bursts had no atomic reservation, and nothing documented ignoring client entitlement fields. | High | Fixed | Implemented synchronous all-or-nothing quota reservation before any `await` (with idempotent refund on upstream failure), explicitly ignored client-supplied `planTier`/`aiUsageCount`/`limit` fields, and returned `X-Quota-*` headers plus `429 QUOTA_EXHAUSTED`. |
| Guest Quota Bypass via Storage/Cookie Wipe | `server.ts` | Clearing `localStorage` or cookies could reset guest usage. | High | Fixed | Enforced guest limit (`5/day`) across **both** an HMAC-signed `HttpOnly; Secure; SameSite=None; Partitioned` cookie (`toolora_gid`) **and** a hashed IP daily bucket. |
| Future/Past `aiUsageDate` & Loose `photoURL` | `firestore.rules` | A signed-in user could jump `aiUsageDate` forward to an arbitrary date, and `photoURL` permitted whitespace/special characters. | Medium | Fixed | Added UTC date pinning (`isTodayUtc`) on `create` and `update`, restricted `photoURL` to `^https://[^\s<>"']+$`, and added `isValidId(userId)` on subcollection `list` rules. Redeployed rules. |
| Missing Image Size/Dimension Limits & Unhandled Errors | `src/lib/imageUtils.ts`, `src/components/tools/ImageTools.tsx` | Resize/Crop lacked error handling, busy states, and file-size/dimension caps; Crop silently converted WebP to JPEG; filenames were not sanitized against traversal/control chars. | Medium | Fixed | Added 25 MB file cap, 10,000 px / 40 MP canvas caps, Arabic/Unicode-safe filename sanitization, `role="alert"` error banners, `onPointerCancel` crop reset, WebP crop preservation, duplicate ZIP filename protection, and removed `setError`-inside-`setState` updaters. |
| Clipboard Copy Unhandled Rejection & PDF State Updaters | `src/components/tools/AiTools.tsx`, `src/components/tools/PdfTools.tsx` | Clipboard write failures were uncaught; `MergePdfTool`/`ImagesToPdfTool` called `setError` inside `setFiles` updaters; `SplitPdfTool` ZIP export lacked `try/catch`. | Low | Fixed | Added `try/catch` around clipboard copy and ZIP generation, and refactored file list updates to compute arrays before calling `setState`. |
| Stage 1 Hardening Retained | `server.ts`, `firestore.rules` | Magic-byte checks for PNG/JPEG/WEBP, sanitized host header for `/sitemap.xml`, 25 s Gemini timeout (`504`), malformed JSON (`400 INVALID_JSON`), and `413` oversized payload handler. | Medium | Verified | Re-tested live during Stage 2 audit. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `server.ts`, `dist/` | `GEMINI_API_KEY`, `QUOTA_COOKIE_SECRET`, `PREMIUM_UID_ALLOWLIST`, and `firebase-admin` never appear in `dist/`. Only the public Firebase client `apiKey` is bundled. |
| Cross-User Data Isolation | `firestore.rules` | `/users/{userId}` denies `list`; `get`, `favorites`, `history`, and `subscriptions` enforce `request.auth.uid == userId`. |
| Subscription Entitlement Lock | `firestore.rules`, `server.ts` | Client cannot modify `planTier` or write to `/users/{userId}/subscriptions/{subId}`. Server derives tier strictly from verified identity and server-side allowlist. |
| Safe Rendering & Memory Cleanup | `src/` | Zero `dangerouslySetInnerHTML`, `innerHTML`, `eval(`, `window.open`, `window.alert`, or `toolora_guest_ai_usage`. All image/OCR previews and results call `URL.revokeObjectURL`. |

## PoC Verification

### 1. Server-Side AI Quota, ID Token Validation & Concurrency Protection
- **Live `/api/health`**: HTTP `200` — `aiConfigured: true`, `authVerifierReady: true`.
- **Live `/api/ai/quota`**: HTTP `200` — `tier: "guest"`, `used: 0`, `limit: 5`, `remaining: 5`; sets `HttpOnly` cookie (with `SameSite=None; Secure; Partitioned` under `X-Forwarded-Proto: https`).
- **Invalid Auth Header Rejection**: `Basic abc123`, fake JWT, and empty `Bearer` all returned HTTP `401` on both `GET /api/ai/quota` and `POST /api/ai/process` (never silently downgraded to guest).
- **Invalid Payload Protection**: `INVALID_MIME` (`400`), spoofed PNG/JPEG/WEBP signatures (`400`), `MISSING_TEXT` (`400`), and >10 MB base64 (`413`) were rejected and consumed `0` quota.
- **Spoofed Entitlement & 7-Request Concurrent Burst**: 7 simultaneous requests claiming `planTier: "premium"`, `aiUsageCount: 0`, `limit: 9999` returned: `3 x 200 OK`, `2 x 429 QUOTA_EXHAUSTED`, and `2 x 504 TIMEOUT` (whose slots were automatically refunded, dropping `used` from `5` to `3`). All 7 responses enforced `tier: "guest"`, `limit: 5`.
- **Cookie-Wipe Bypass Test**: Subsequent `GET /api/ai/quota` with **no Cookie header** still reported `used: 3`, `remaining: 2`. After 2 real OCR requests (`PNG` + `WEBP` → `5/5`), the 6th request with **no Cookie header** returned HTTP `429 QUOTA_EXHAUSTED`.

### 2. Image Pipeline & Real Binary Format Tests
- **Automated `imageUtils.ts` Unit Suite**: Verified Arabic (`"صورة تجريبية.png"` → `"صورة تجريبية.webp"`), multi-dot Arabic (`"تقرير.نهائي.jpg"`), French accented (`"photo été.jpeg"`), traversal stripping (`"../evil/photo.webp"` → `"_evil_photo.png"`), dotfiles (`".hidden"` → `"image.png"`), empty file rejection, and >25 MB file rejection.
- **Live Real Binary OCR Tests**: Verified real valid `PNG` (`200`), real valid `WEBP` (`200`), and real 678 KB `JPEG` asset (`200`) accepted and processed end-to-end.

### 3. Deployment & Limitation Notes
- **In-memory quota ledger**: Because this project is provisioned without billing/IAM service credentials for server-side Firestore Admin reads/writes, authoritative quota counts reside in server memory and reset on server process restart. Multi-instance persistence and live webhook-backed Premium entitlements require upgrading to a user-owned backend/database later (not enabled here).
- **Manual tests still required**: No headless browser (`chromium`/`playwright`) is available in this container, and two independent Google accounts cannot be signed in here. Real browser canvas encoding/cropping/download verification, mobile/tablet/desktop visual RTL verification, and two-account Firestore isolation testing must be performed manually before declaring full production readiness.
