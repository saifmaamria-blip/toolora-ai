import express from "express";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { cert, getApp, getApps, initializeApp, type ServiceAccount } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APP_ROOT =
  path.basename(__dirname) === "dist-server" ? path.resolve(__dirname, "..") : __dirname;

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";

// Firebase Hosting forwards ONLY the "__session" cookie to Cloud Run backends.
const GUEST_COOKIE_NAME = "__session";
const LEGACY_GUEST_COOKIE_NAME = "toolora_gid";
const GUEST_DAILY_AI_LIMIT = 5;
const FREE_DAILY_AI_LIMIT = 15;
const PREMIUM_DAILY_AI_LIMIT = 250;
const MIN_COOKIE_SECRET_LENGTH = 32;
const REAUTH_MAX_AGE_SECONDS = 10 * 60; // Require sign-in within 10 min for account deletion
const SERVER_QUOTA_COLLECTION = "_server_ai_quotas"; // Client-denied via default-deny firestore.rules

interface FirebaseConfigFile {
  projectId?: unknown;
  firestoreDatabaseId?: unknown;
  authDomain?: unknown;
}

function loadExpectedFirebaseProjectId(): string | null {
  try {
    const rcPath = path.resolve(APP_ROOT, ".firebaserc");
    if (!fs.existsSync(rcPath)) return null;
    const parsed = JSON.parse(fs.readFileSync(rcPath, "utf8")) as {
      projects?: { default?: unknown };
    };
    const def = parsed?.projects?.default;
    return typeof def === "string" && def.trim() ? def.trim() : null;
  } catch {
    return null;
  }
}

function loadFirebaseConfig(): {
  projectId: string | null;
  firestoreDatabaseId: string | null;
  authDomain: string | null;
} {
  let fileCfg: FirebaseConfigFile = {};
  try {
    const configPath = path.resolve(APP_ROOT, "firebase-applet-config.json");
    if (fs.existsSync(configPath)) {
      fileCfg = JSON.parse(fs.readFileSync(configPath, "utf8")) as FirebaseConfigFile;
    }
  } catch {
    fileCfg = {};
  }
  const fileProjectId =
    typeof fileCfg.projectId === "string" && fileCfg.projectId.trim()
      ? fileCfg.projectId.trim()
      : null;
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim() || fileProjectId;

  // Never inherit another project's named firestoreDatabaseId when FIREBASE_PROJECT_ID overrides the file.
  const rawDbId =
    process.env.FIRESTORE_DATABASE_ID !== undefined && process.env.FIRESTORE_DATABASE_ID.trim()
      ? process.env.FIRESTORE_DATABASE_ID.trim()
      : projectId === fileProjectId &&
          typeof fileCfg.firestoreDatabaseId === "string" &&
          fileCfg.firestoreDatabaseId.trim()
        ? fileCfg.firestoreDatabaseId.trim()
        : "";
  const firestoreDatabaseId = rawDbId && rawDbId !== "(default)" ? rawDbId : null;

  const authDomain =
    projectId === fileProjectId && typeof fileCfg.authDomain === "string" && fileCfg.authDomain.trim()
      ? fileCfg.authDomain.trim()
      : projectId
        ? `${projectId}.firebaseapp.com`
        : null;
  return { projectId, firestoreDatabaseId, authDomain };
}

function loadServiceAccountCredential(): { credential: ServiceAccount | null; source: string | null; error: string | null } {
  const inlineJson =
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY?.trim() ||
    process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  if (inlineJson) {
    try {
      const parsed: unknown = JSON.parse(inlineJson);
      if (
        parsed &&
        typeof parsed === "object" &&
        (typeof (parsed as Record<string, unknown>).projectId === "string" ||
          typeof (parsed as Record<string, unknown>).project_id === "string")
      ) {
        return { credential: parsed as ServiceAccount, source: "env_json", error: null };
      }
      return { credential: null, source: null, error: "FIREBASE_SERVICE_ACCOUNT_KEY JSON is missing project_id." };
    } catch {
      return { credential: null, source: null, error: "FIREBASE_SERVICE_ACCOUNT_KEY is not valid JSON." };
    }
  }

  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim();
  if (credPath) {
    try {
      if (!fs.existsSync(credPath)) {
        return { credential: null, source: null, error: "GOOGLE_APPLICATION_CREDENTIALS file path does not exist." };
      }
      const parsed: unknown = JSON.parse(fs.readFileSync(credPath, "utf8"));
      if (
        parsed &&
        typeof parsed === "object" &&
        (typeof (parsed as Record<string, unknown>).projectId === "string" ||
          typeof (parsed as Record<string, unknown>).project_id === "string")
      ) {
        return { credential: parsed as ServiceAccount, source: "file", error: null };
      }
      return { credential: null, source: null, error: "GOOGLE_APPLICATION_CREDENTIALS JSON is missing project_id." };
    } catch {
      return { credential: null, source: null, error: "GOOGLE_APPLICATION_CREDENTIALS file could not be read or parsed." };
    }
  }

  return { credential: null, source: null, error: null };
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function isValidHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const expectedProjectId = loadExpectedFirebaseProjectId();
const fbConfig = loadFirebaseConfig();
const svcAccount = loadServiceAccountCredential();
const appUrlRaw = process.env.APP_URL?.trim() || process.env.RENDER_EXTERNAL_URL?.trim() || "";
const cookieSecretEnv = process.env.QUOTA_COOKIE_SECRET?.trim() || "";
const apiKey = process.env.GEMINI_API_KEY?.trim() || "";
const projectMismatch = Boolean(expectedProjectId && fbConfig.projectId && fbConfig.projectId !== expectedProjectId);

function getServiceAccountProjectId(cred: ServiceAccount | null): string | null {
  if (!cred) return null;
  const raw = cred as Record<string, unknown>;
  if (typeof raw.projectId === "string" && raw.projectId.trim()) return raw.projectId.trim();
  if (typeof raw.project_id === "string" && raw.project_id.trim()) return raw.project_id.trim();
  return null;
}

// Validate production & development startup configuration strictly (never logs secret values)
function validateStartupConfig(): { cookieSecret: string; fatalErrors: string[]; warnings: string[] } {
  const fatalErrors: string[] = [];
  const warnings: string[] = [];

  if (!fbConfig.projectId) {
    const msg = "Missing Firebase project ID (set FIREBASE_PROJECT_ID or provide firebase-applet-config.json).";
    if (IS_PROD) fatalErrors.push(msg);
    else warnings.push(msg);
  } else if (projectMismatch) {
    const msg = `Firebase project mismatch: server resolved "${fbConfig.projectId}" while .firebaserc targets "${expectedProjectId}". Set FIREBASE_PROJECT_ID=${expectedProjectId} (and matching official config/credentials) before production deployment.`;
    if (IS_PROD) fatalErrors.push(msg);
    else warnings.push(msg);
  }

  const svcProjectId = getServiceAccountProjectId(svcAccount.credential);
  if (svcProjectId && fbConfig.projectId && svcProjectId !== fbConfig.projectId) {
    const msg = `Service account project_id ("${svcProjectId}") does not match active FIREBASE_PROJECT_ID ("${fbConfig.projectId}").`;
    if (IS_PROD) fatalErrors.push(msg);
    else warnings.push(msg);
  }

  if (!apiKey) {
    const msg = "Missing GEMINI_API_KEY. AI endpoints will return 503 until configured.";
    if (IS_PROD) fatalErrors.push(msg);
    else warnings.push(msg);
  }

  if (IS_PROD) {
    if (!appUrlRaw || !isValidHttpsUrl(appUrlRaw)) {
      fatalErrors.push("Missing or invalid APP_URL. Production requires an explicit https:// APP_URL.");
    }
    if (!cookieSecretEnv || cookieSecretEnv.length < MIN_COOKIE_SECRET_LENGTH) {
      fatalErrors.push(
        `Missing or weak QUOTA_COOKIE_SECRET. Production requires a persistent secret of at least ${MIN_COOKIE_SECRET_LENGTH} characters.`
      );
    }
    if (svcAccount.error) {
      fatalErrors.push(svcAccount.error);
    } else if (!svcAccount.credential) {
      warnings.push(
        "Running in free zero-credential mode (no service account key). ID token verification remains active, AI daily quotas use in-memory storage (reset on server restart/sleep), and DELETE /api/account returns 503."
      );
    }
  } else {
    if (!appUrlRaw || !isValidHttpUrl(appUrlRaw)) {
      warnings.push("APP_URL is unset or invalid; falling back to sanitized request host for sitemap/robots.");
    }
    if (!cookieSecretEnv || cookieSecretEnv.length < MIN_COOKIE_SECRET_LENGTH) {
      warnings.push(
        `QUOTA_COOKIE_SECRET is unset (or <${MIN_COOKIE_SECRET_LENGTH} chars). Using an ephemeral dev-only signing key; set QUOTA_COOKIE_SECRET before production launch.`
      );
    }
    if (svcAccount.error) {
      warnings.push(svcAccount.error);
    } else if (!svcAccount.credential) {
      warnings.push(
        "Firebase Admin service credentials are not configured. Persistent Firestore quotas and server-side account deletion are unavailable (dev preview uses non-persistent in-memory quota only)."
      );
    }
  }

  const cookieSecret =
    cookieSecretEnv.length >= MIN_COOKIE_SECRET_LENGTH
      ? cookieSecretEnv
      : IS_PROD
        ? "" // Will fail closed immediately below; never auto-generate in production.
        : crypto.randomBytes(32).toString("hex");

  return { cookieSecret, fatalErrors, warnings };
}

const startup = validateStartupConfig();
for (const warn of startup.warnings) {
  console.warn(`[Toolora Config Warning] ${warn}`);
}
if (startup.fatalErrors.length > 0) {
  console.error("[Toolora Fatal Configuration Error] Server startup blocked:");
  for (const err of startup.fatalErrors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

const COOKIE_SECRET = startup.cookieSecret;

// Shared Gemini client initialized strictly on the server
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    })
  : null;

// Firebase Admin init:
// - Token verification (verifyIdToken without checkRevoked) works with projectId alone (zero IAM).
// - Persistent quota storage & server-side account deletion require service account credentials.
let adminAuth: Auth | null = null;
let adminDb: Firestore | null = null;
if (fbConfig.projectId) {
  try {
    const adminApp =
      getApps().length > 0
        ? getApp()
        : svcAccount.credential
          ? initializeApp({
              credential: cert(svcAccount.credential),
              projectId: fbConfig.projectId,
            })
          : initializeApp({ projectId: fbConfig.projectId });
    adminAuth = getAuth(adminApp);
    if (svcAccount.credential) {
      adminDb = fbConfig.firestoreDatabaseId
        ? getFirestore(adminApp, fbConfig.firestoreDatabaseId)
        : getFirestore(adminApp);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown init error";
    console.error(`[Toolora Firebase Admin Init Error] ${msg}`);
    if (IS_PROD && svcAccount.credential) {
      process.exit(1);
    }
  }
}

// Strictly server-side allowlist for future webhook/admin-provisioned premium entitlements.
// Client-supplied planTier / usage counts are never trusted.
const PREMIUM_UID_ALLOWLIST = new Set(
  (process.env.PREMIUM_UID_ALLOWLIST || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
);

interface QuotaBucket {
  date: string;
  count: number;
}

interface QuotaSnapshot {
  tier: "guest" | "free" | "premium";
  used: number;
  limit: number;
  remaining: number;
  resetAt: string;
  isGuest: boolean;
}

type RequestIdentity =
  | {
      ok: true;
      isGuest: false;
      uid: string;
      authTime: number;
      tier: "free" | "premium";
      keys: string[];
      limit: number;
    }
  | {
      ok: true;
      isGuest: true;
      uid: null;
      authTime: 0;
      tier: "guest";
      keys: string[];
      limit: number;
    }
  | {
      ok: false;
      status: number;
      code: string;
      error: string;
    };

// Dev-only fallback map used exclusively when Firebase Admin service credentials are absent.
const quotaLedger = new Map<string, QuotaBucket>();

function getUtcDateKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

function getNextUtcResetIso(now = new Date()): string {
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  return next.toISOString();
}

function sha256Short(value: string): string {
  return crypto
    .createHmac("sha256", COOKIE_SECRET)
    .update(value)
    .digest("hex")
    .slice(0, 32);
}

function quotaDocId(key: string, dateKey: string): string {
  return `${dateKey}_${sha256Short(key)}`;
}

function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        // Ignore malformed cookie encoding
      }
    }
  }
  return out;
}

function signGuestId(gid: string): string {
  const sig = crypto.createHmac("sha256", COOKIE_SECRET).update(gid).digest("base64url");
  return `${gid}.${sig}`;
}

function verifySignedGuestId(cookieVal: string | undefined): string | null {
  if (!cookieVal) return null;
  const dot = cookieVal.indexOf(".");
  if (dot <= 0 || dot >= cookieVal.length - 1) return null;
  const gid = cookieVal.slice(0, dot);
  const sig = cookieVal.slice(dot + 1);
  if (!/^[a-f0-9]{32}$/.test(gid)) return null;
  const expected = crypto.createHmac("sha256", COOKIE_SECRET).update(gid).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  return gid;
}

function isSecureRequest(req: express.Request): boolean {
  if (req.secure) return true;
  const proto = req.get("x-forwarded-proto");
  return typeof proto === "string" && proto.split(",")[0].trim() === "https";
}

function setGuestCookie(req: express.Request, res: express.Response, gid: string): void {
  const value = encodeURIComponent(signGuestId(gid));
  const attrs = [
    `${GUEST_COOKIE_NAME}=${value}`,
    "HttpOnly",
    "Path=/",
    "Max-Age=2592000",
  ];
  if (isSecureRequest(req) || IS_PROD) {
    attrs.push("SameSite=None", "Secure", "Partitioned");
  }
  res.append("Set-Cookie", attrs.join("; "));
}

function pruneQuotaLedger(today: string): void {
  if (quotaLedger.size <= 10000) return;
  for (const [key, bucket] of quotaLedger.entries()) {
    if (bucket.date !== today) quotaLedger.delete(key);
  }
}

function getMemoryCount(key: string, today: string): number {
  const bucket = quotaLedger.get(key);
  if (!bucket || bucket.date !== today) return 0;
  return bucket.count;
}

function buildMemorySnapshot(
  identity: Extract<RequestIdentity, { ok: true }>,
  today: string
): QuotaSnapshot {
  const used = identity.keys.reduce((max, k) => Math.max(max, getMemoryCount(k, today)), 0);
  return {
    tier: identity.tier,
    used,
    limit: identity.limit,
    remaining: Math.max(0, identity.limit - used),
    resetAt: getNextUtcResetIso(),
    isGuest: identity.isGuest,
  };
}

// Persistent atomic quota reader (uses Firestore Admin when configured, else in-memory dev store)
async function readQuotaSnapshot(
  identity: Extract<RequestIdentity, { ok: true }>
): Promise<QuotaSnapshot> {
  const today = getUtcDateKey();
  if (!adminDb) {
    return buildMemorySnapshot(identity, today);
  }
  const refs = identity.keys.map((k) =>
    adminDb!.collection(SERVER_QUOTA_COLLECTION).doc(quotaDocId(k, today))
  );
  const snaps = await adminDb.getAll(...refs);
  const used = snaps.reduce((max, snap) => {
    const data = snap.exists ? (snap.data() as { count?: unknown }) : null;
    const count = data && typeof data.count === "number" ? Math.max(0, data.count) : 0;
    return Math.max(max, count);
  }, 0);
  return {
    tier: identity.tier,
    used,
    limit: identity.limit,
    remaining: Math.max(0, identity.limit - used),
    resetAt: getNextUtcResetIso(),
    isGuest: identity.isGuest,
  };
}

// Atomic all-or-nothing quota reservation:
// - Firestore runTransaction() when Admin credentials are configured (persists across restarts & instances).
// - Synchronous single-thread reservation when running dev-only in-memory mode.
async function reserveQuotaAtomic(identity: Extract<RequestIdentity, { ok: true }>): Promise<{
  allowed: boolean;
  snapshot: QuotaSnapshot;
  release: () => Promise<void>;
}> {
  const today = getUtcDateKey();

  if (adminDb) {
    const dbRef = adminDb;
    const docRefs = identity.keys.map((k) =>
      dbRef.collection(SERVER_QUOTA_COLLECTION).doc(quotaDocId(k, today))
    );
    const txResult = await dbRef.runTransaction(async (tx) => {
      const snaps = await Promise.all(docRefs.map((ref) => tx.get(ref)));
      const counts = snaps.map((s) => {
        const d = s.exists ? (s.data() as { count?: unknown }) : null;
        return d && typeof d.count === "number" ? Math.max(0, d.count) : 0;
      });
      const maxBefore = counts.reduce((m, c) => Math.max(m, c), 0);
      if (maxBefore >= identity.limit) {
        return { allowed: false as const, used: maxBefore };
      }
      const expiresAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
      docRefs.forEach((ref, i) => {
        tx.set(
          ref,
          {
            date: today,
            count: counts[i] + 1,
            tier: identity.tier,
            updatedAt: new Date(),
            expiresAt,
          },
          { merge: true }
        );
      });
      return { allowed: true as const, used: maxBefore + 1 };
    });

    const snapshot: QuotaSnapshot = {
      tier: identity.tier,
      used: txResult.used,
      limit: identity.limit,
      remaining: Math.max(0, identity.limit - txResult.used),
      resetAt: getNextUtcResetIso(),
      isGuest: identity.isGuest,
    };

    let released = false;
    const release = async () => {
      if (!txResult.allowed || released) return;
      released = true;
      await dbRef.runTransaction(async (tx) => {
        const snaps = await Promise.all(docRefs.map((ref) => tx.get(ref)));
        snaps.forEach((s, i) => {
          const d = s.exists ? (s.data() as { count?: unknown }) : null;
          const cur = d && typeof d.count === "number" ? d.count : 0;
          if (cur > 0) {
            tx.set(docRefs[i], { count: cur - 1, updatedAt: new Date() }, { merge: true });
          }
        });
      });
    };

    return { allowed: txResult.allowed, snapshot, release };
  }

  // Dev-only synchronous in-memory atomic reservation
  pruneQuotaLedger(today);
  for (const key of identity.keys) {
    if (getMemoryCount(key, today) >= identity.limit) {
      return {
        allowed: false,
        snapshot: buildMemorySnapshot(identity, today),
        release: async () => {},
      };
    }
  }
  for (const key of identity.keys) {
    quotaLedger.set(key, { date: today, count: getMemoryCount(key, today) + 1 });
  }
  let released = false;
  const release = async () => {
    if (released) return;
    released = true;
    const nowKey = getUtcDateKey();
    for (const key of identity.keys) {
      const bucket = quotaLedger.get(key);
      if (bucket && bucket.date === nowKey && bucket.count > 0) {
        bucket.count -= 1;
      }
    }
  };
  return {
    allowed: true,
    snapshot: buildMemorySnapshot(identity, today),
    release,
  };
}

function applyQuotaHeaders(res: express.Response, snapshot: QuotaSnapshot): void {
  res.setHeader("X-Quota-Limit", String(snapshot.limit));
  res.setHeader("X-Quota-Used", String(snapshot.used));
  res.setHeader("X-Quota-Remaining", String(snapshot.remaining));
  res.setHeader("X-Quota-Reset", snapshot.resetAt);
}

async function resolveUserTierServerSide(uid: string): Promise<"free" | "premium"> {
  if (PREMIUM_UID_ALLOWLIST.has(uid)) return "premium";
  if (adminDb) {
    try {
      const subSnap = await adminDb
        .collection("users")
        .doc(uid)
        .collection("subscriptions")
        .doc("active")
        .get();
      if (subSnap.exists) {
        const subData = subSnap.data() as { status?: unknown; planTier?: unknown };
        if (subData.status === "active" && subData.planTier === "premium") {
          return "premium";
        }
      }
    } catch {
      // Fail closed to free tier if subscription lookup fails
    }
  }
  return "free";
}

async function resolveRequestIdentity(
  req: express.Request,
  res: express.Response
): Promise<RequestIdentity> {
  const authHeader = req.get("authorization");
  if (typeof authHeader === "string" && authHeader.trim().length > 0) {
    const match = authHeader.match(/^Bearer\s+([^\s]+)$/i);
    if (!match) {
      return {
        ok: false,
        status: 401,
        code: "INVALID_AUTH_HEADER",
        error: "Malformed Authorization header. Expected Bearer token.",
      };
    }
    if (!adminAuth || !fbConfig.projectId) {
      return {
        ok: false,
        status: 503,
        code: "AUTH_UNAVAILABLE",
        error: "Authentication verification is currently unavailable on the server.",
      };
    }
    try {
      // Zero-IAM ID token verification (do not pass checkRevoked=true without IAM credentials)
      const decoded = await adminAuth.verifyIdToken(match[1]);
      if (
        !decoded.uid ||
        decoded.aud !== fbConfig.projectId ||
        decoded.iss !== `https://securetoken.google.com/${fbConfig.projectId}`
      ) {
        return {
          ok: false,
          status: 401,
          code: "INVALID_TOKEN",
          error: "Invalid authentication token. Please sign in again.",
        };
      }
      if (decoded.email_verified !== true) {
        return {
          ok: false,
          status: 403,
          code: "EMAIL_NOT_VERIFIED",
          error: "Please verify your email address before using authenticated AI quota.",
        };
      }
      const tier = await resolveUserTierServerSide(decoded.uid);
      return {
        ok: true,
        isGuest: false,
        uid: decoded.uid,
        authTime: typeof decoded.auth_time === "number" ? decoded.auth_time : 0,
        tier,
        keys: [`user:${decoded.uid}`],
        limit: tier === "premium" ? PREMIUM_DAILY_AI_LIMIT : FREE_DAILY_AI_LIMIT,
      };
    } catch {
      return {
        ok: false,
        status: 401,
        code: "INVALID_TOKEN",
        error: "Your session token is invalid or expired. Please sign in again.",
      };
    }
  }

  // Guest request: enforce quota across BOTH signed HttpOnly cookie AND hashed IP
  const cookies = parseCookies(req.headers.cookie);
  let gid =
    verifySignedGuestId(cookies[GUEST_COOKIE_NAME]) ||
    verifySignedGuestId(cookies[LEGACY_GUEST_COOKIE_NAME]);
  if (!gid) {
    gid = crypto.randomBytes(16).toString("hex");
    setGuestCookie(req, res, gid);
  }
  const clientIp = req.ip || req.socket.remoteAddress || "unknown";
  return {
    ok: true,
    isGuest: true,
    uid: null,
    authTime: 0,
    tier: "guest",
    keys: [`guest:cookie:${sha256Short(gid)}`, `guest:ip:${sha256Short(clientIp)}`],
    limit: GUEST_DAILY_AI_LIMIT,
  };
}

async function deleteCollectionInBatches(
  db: Firestore,
  collectionRef: FirebaseFirestore.CollectionReference,
  batchSize = 200
): Promise<number> {
  let deleted = 0;
  while (true) {
    const snap = await collectionRef.limit(batchSize).get();
    if (snap.empty) break;
    const batch = db.batch();
    for (const docSnap of snap.docs) {
      batch.delete(docSnap.ref);
    }
    await batch.commit();
    deleted += snap.size;
    if (snap.size < batchSize) break;
  }
  return deleted;
}

const TOOL_SLUGS = [
  "merge-pdf",
  "split-pdf",
  "compress-pdf",
  "images-to-pdf",
  "extract-pdf-pages",
  "compress-image",
  "resize-image",
  "convert-image",
  "crop-image",
  "ai-summarize",
  "ai-translate",
  "ai-rewrite",
  "ai-ocr",
  "word-counter",
  "character-counter",
  "case-converter",
  "text-formatter",
];

// Sliding-window burst rate limiters per IP + endpoint bucket
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 30;
const QUOTA_RATE_WINDOW_MS = 10 * 60 * 1000;
const QUOTA_RATE_MAX_REQUESTS = 120;
const ACCOUNT_RATE_WINDOW_MS = 15 * 60 * 1000;
const ACCOUNT_RATE_MAX_REQUESTS = 10;
const rateBuckets = new Map<string, number[]>();

function checkBucketRateLimit(
  bucketKey: string,
  windowMs: number,
  maxRequests: number
): { limited: boolean; remaining: number } {
  const now = Date.now();
  const existing = (rateBuckets.get(bucketKey) ?? []).filter((t) => now - t < windowMs);
  if (existing.length >= maxRequests) {
    rateBuckets.set(bucketKey, existing);
    return { limited: true, remaining: 0 };
  }
  existing.push(now);
  rateBuckets.set(bucketKey, existing);
  if (rateBuckets.size > 5000) {
    for (const [key, times] of rateBuckets.entries()) {
      const fresh = times.filter((t) => now - t < windowMs);
      if (fresh.length === 0) rateBuckets.delete(key);
      else rateBuckets.set(key, fresh);
    }
  }
  return { limited: false, remaining: Math.max(0, maxRequests - existing.length) };
}

function checkRateLimit(ip: string): { limited: boolean; remaining: number } {
  return checkBucketRateLimit(`ai:${ip}`, RATE_WINDOW_MS, RATE_MAX_REQUESTS);
}

const allowedCorsOrigins = new Set<string>();
if (appUrlRaw && isValidHttpUrl(appUrlRaw)) {
  try {
    allowedCorsOrigins.add(new URL(appUrlRaw).origin);
  } catch {
    // Ignore malformed APP_URL
  }
}
if (fbConfig.projectId) {
  allowedCorsOrigins.add(`https://${fbConfig.projectId}.web.app`);
  allowedCorsOrigins.add(`https://${fbConfig.projectId}.firebaseapp.com`);
}
if (!IS_PROD) {
  allowedCorsOrigins.add(`http://localhost:${PORT}`);
  allowedCorsOrigins.add(`http://127.0.0.1:${PORT}`);
  allowedCorsOrigins.add("http://localhost:3000");
  allowedCorsOrigins.add("http://127.0.0.1:3000");
}

const ALLOWED_IMAGE_MIME = new Set(["image/png", "image/jpeg", "image/webp"]);
const ALLOWED_TASKS = new Set(["summarize", "translate", "rewrite", "ocr"]);
const MAX_TEXT_LENGTH = 30000;
const MAX_BASE64_LENGTH = 10 * 1024 * 1024; // ~7.5MB binary image

function extractApiError(err: unknown): { status: number; code: string; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (lower.includes("resource_exhausted") || lower.includes("429") || lower.includes("quota")) {
    return {
      status: 429,
      code: "UPSTREAM_QUOTA_EXHAUSTED",
      message:
        "AI usage quota has been temporarily reached on the upstream provider. Please wait a moment and try again.",
    };
  }
  if (
    lower.includes("api_key_invalid") ||
    lower.includes("permission_denied") ||
    lower.includes("403") ||
    lower.includes("401")
  ) {
    return {
      status: 403,
      code: "API_KEY_ERROR",
      message:
        "The server AI key is invalid or lacks permission. Please verify GEMINI_API_KEY in server configuration.",
    };
  }
  if (lower.includes("not_found") || lower.includes("404")) {
    return {
      status: 404,
      code: "MODEL_NOT_FOUND",
      message: "The requested AI model endpoint is currently unavailable. Please try again later.",
    };
  }
  if (lower.includes("ai_timeout")) {
    return {
      status: 504,
      code: "TIMEOUT",
      message: "The AI request timed out. Please try with shorter text or retry in a moment.",
    };
  }
  return {
    status: 502,
    code: "UPSTREAM_ERROR",
    message: "The AI service encountered an error while processing your request. Please try again.",
  };
}

function isTransientError(err: unknown): boolean {
  const raw = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    raw.includes("503") ||
    raw.includes("unavailable") ||
    raw.includes("timeout") ||
    raw.includes("econnreset")
  );
}

function verifyImageMagicBytes(base64: string, declaredMime: string): boolean {
  try {
    const buf = Buffer.from(base64.slice(0, 32), "base64");
    if (buf.length < 12) return false;
    if (declaredMime === "image/png") {
      return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    }
    if (declaredMime === "image/jpeg") {
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    }
    if (declaredMime === "image/webp") {
      return buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP";
    }
    return false;
  } catch {
    return false;
  }
}

function getBaseUrl(req: express.Request): string {
  if (appUrlRaw && isValidHttpUrl(appUrlRaw)) {
    return appUrlRaw.replace(/\/+$/, "");
  }
  const rawProto = req.get("x-forwarded-proto") || req.protocol || "https";
  const proto = rawProto === "http" ? "http" : "https";
  const rawHost = req.get("x-forwarded-host") || req.get("host") || `localhost:${PORT}`;
  const safeHost = /^[a-zA-Z0-9.\-:]+$/.test(rawHost) ? rawHost : `localhost:${PORT}`;
  return `${proto}://${safeHost}`.replace(/\/+$/, "");
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

const GEMINI_TIMEOUT_MS = 25000;

async function runGeminiWithRetry(
  params: Parameters<GoogleGenAI["interactions"]["create"]>[0]
): Promise<{ output_text?: string }> {
  if (!ai) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }
  const runOnce = async () => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return (await Promise.race([
        ai.interactions.create({ ...params, stream: false }),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error("AI_TIMEOUT")), GEMINI_TIMEOUT_MS);
        }),
      ])) as { output_text?: string };
    } finally {
      if (timer) clearTimeout(timer);
    }
  };
  try {
    return await runOnce();
  } catch (err) {
    if (isTransientError(err) && !(err instanceof Error && err.message === "AI_TIMEOUT")) {
      await new Promise((resolve) => setTimeout(resolve, 650));
      return await runOnce();
    }
    throw err;
  }
}

async function startServer() {
  const app = express();
  app.set("trust proxy", 1);

  // Baseline security headers (no X-Frame-Options so preview iframe works cleanly)
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    next();
  });

  // Strict allowlist CORS for /api/* (never reflects untrusted origins, never uses "*")
  app.use("/api", (req, res, next) => {
    const origin = req.get("origin");
    if (origin && allowedCorsOrigins.has(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      if (req.method === "OPTIONS") {
        res.status(204).end();
        return;
      }
    } else if (req.method === "OPTIONS") {
      res.status(403).json({ error: "Origin not allowed." });
      return;
    }
    next();
  });

  app.use(express.json({ limit: "12mb" }));
  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err instanceof SyntaxError && "body" in err) {
      res.status(400).json({ error: "Malformed JSON request payload.", code: "INVALID_JSON" });
      return;
    }
    if (
      err &&
      typeof err === "object" &&
      "type" in err &&
      (err as { type?: string }).type === "entity.too.large"
    ) {
      res.status(413).json({
        error: "Request payload exceeds the maximum allowed size.",
        code: "PAYLOAD_TOO_LARGE",
      });
      return;
    }
    next(err);
  });

  // Health endpoint (booleans only — never exposes secrets or credential details)
  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(ai),
      authVerifierReady: Boolean(adminAuth),
      persistentQuotaReady: Boolean(adminDb),
      quotaStorage: adminDb ? "firestore" : "in-memory",
      firestoreDatabase: fbConfig.firestoreDatabaseId || "(default)",
      accountCleanupReady: Boolean(adminDb && adminAuth),
      cookieSecretConfigured: cookieSecretEnv.length >= MIN_COOKIE_SECRET_LENGTH,
      projectMismatch,
      model: "gemini-helium",
    });
  });

  // Authoritative server-side quota status endpoint
  app.get("/api/ai/quota", async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || "unknown";
    const rate = checkBucketRateLimit(`quota:${clientIp}`, QUOTA_RATE_WINDOW_MS, QUOTA_RATE_MAX_REQUESTS);
    if (rate.limited) {
      res.status(429).json({
        error: "Too many quota status requests. Please wait a moment.",
        code: "RATE_LIMITED",
      });
      return;
    }
    const identity = await resolveRequestIdentity(req, res);
    if (!identity.ok) {
      res.status(identity.status).json({ error: identity.error, code: identity.code });
      return;
    }
    try {
      const snapshot = await readQuotaSnapshot(identity);
      applyQuotaHeaders(res, snapshot);
      res.json(snapshot);
    } catch {
      res.status(503).json({
        error: "Quota service is temporarily unavailable.",
        code: "QUOTA_STORE_ERROR",
      });
    }
  });

  // Safe server-side account deletion & nested subcollection cleanup (strictly owner-scoped)
  app.delete("/api/account", async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || "unknown";
    const rate = checkBucketRateLimit(`acct:${clientIp}`, ACCOUNT_RATE_WINDOW_MS, ACCOUNT_RATE_MAX_REQUESTS);
    if (rate.limited) {
      res.status(429).json({
        error: "Too many account deletion attempts. Please wait before trying again.",
        code: "RATE_LIMITED",
      });
      return;
    }
    const authHeader = req.get("authorization");
    if (!authHeader || !authHeader.trim()) {
      res.status(401).json({
        error: "Authentication required to delete your account.",
        code: "AUTH_REQUIRED",
      });
      return;
    }

    const identity = await resolveRequestIdentity(req, res);
    if (!identity.ok) {
      res.status(identity.status).json({ error: identity.error, code: identity.code });
      return;
    }
    if (identity.isGuest || !identity.uid) {
      res.status(401).json({
        error: "Valid user authentication is required.",
        code: "AUTH_REQUIRED",
      });
      return;
    }

    // Require recent sign-in so an idle stolen token cannot delete an account
    const nowSec = Math.floor(Date.now() / 1000);
    if (!identity.authTime || nowSec - identity.authTime > REAUTH_MAX_AGE_SECONDS) {
      res.status(401).json({
        error: "Please sign out and sign in again to verify your identity before deleting your account.",
        code: "REAUTH_REQUIRED",
      });
      return;
    }

    if (!adminDb || !adminAuth) {
      res.status(503).json({
        error:
          "Server-side account cleanup is not yet configured because Firebase Admin service credentials are missing on the server.",
        code: "ACCOUNT_CLEANUP_UNAVAILABLE",
      });
      return;
    }

    // Never trust any uid supplied in body/query/params — strictly use verified token uid
    const uid = identity.uid;
    try {
      const userRef = adminDb.collection("users").doc(uid);
      const favoritesDeleted = await deleteCollectionInBatches(dbRefSafe(adminDb), userRef.collection("favorites"));
      const historyDeleted = await deleteCollectionInBatches(dbRefSafe(adminDb), userRef.collection("history"));
      const subscriptionsDeleted = await deleteCollectionInBatches(dbRefSafe(adminDb), userRef.collection("subscriptions"));
      await userRef.delete();

      // Remove today's server quota record for this uid (hashed)
      const todayKey = quotaDocId(`user:${uid}`, getUtcDateKey());
      await adminDb.collection(SERVER_QUOTA_COLLECTION).doc(todayKey).delete().catch(() => {});

      await adminAuth.deleteUser(uid);
      res.json({
        deleted: true,
        cleaned: {
          favorites: favoritesDeleted,
          history: historyDeleted,
          subscriptions: subscriptionsDeleted,
        },
      });
    } catch {
      res.status(500).json({
        error: "Account cleanup could not be completed. Please try again or contact support.",
        code: "DELETE_FAILED",
      });
    }
  });

  // Dynamic SEO sitemap.xml
  app.get("/sitemap.xml", (req, res) => {
    const base = getBaseUrl(req);
    const urls = [
      { loc: `${base}/`, priority: "1.0", freq: "weekly" },
      ...TOOL_SLUGS.map((slug) => ({
        loc: `${base}/tools/${slug}`,
        priority:
          slug.startsWith("ai-") || slug.includes("pdf") || slug.includes("image") ? "0.9" : "0.8",
        freq: "monthly",
      })),
      { loc: `${base}/pricing`, priority: "0.7", freq: "monthly" },
      { loc: `${base}/about`, priority: "0.5", freq: "yearly" },
      { loc: `${base}/contact`, priority: "0.6", freq: "yearly" },
      { loc: `${base}/privacy`, priority: "0.5", freq: "yearly" },
      { loc: `${base}/terms`, priority: "0.5", freq: "yearly" },
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        (u) =>
          `  <url><loc>${u.loc.replace(/&/g, "&amp;")}</loc><changefreq>${u.freq}</changefreq><priority>${u.priority}</priority></url>`
      )
      .join("\n")}\n</urlset>`;
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.send(xml);
  });

  // Dynamic robots.txt
  app.get("/robots.txt", (req, res) => {
    const base = getBaseUrl(req);
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.send(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`);
  });

  // Server-side AI processing route using Gemini Interactions API (store: false for privacy)
  app.post("/api/ai/process", async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || "unknown";
    const rate = checkRateLimit(clientIp);
    res.setHeader("X-RateLimit-Limit", String(RATE_MAX_REQUESTS));
    res.setHeader("X-RateLimit-Remaining", String(rate.remaining));
    if (rate.limited) {
      res.status(429).json({
        error: "Too many AI requests in a short period. Please wait a few minutes before trying again.",
        code: "RATE_LIMITED",
      });
      return;
    }

    const identity = await resolveRequestIdentity(req, res);
    if (!identity.ok) {
      res.status(identity.status).json({ error: identity.error, code: identity.code });
      return;
    }

    if (!ai) {
      res.status(503).json({
        error: "AI tools are currently unconfigured because GEMINI_API_KEY is missing on the server.",
        code: "KEY_MISSING",
      });
      return;
    }

    // Explicitly ignore any client-supplied planTier / tier / aiUsageCount / aiUsageDate / limit fields
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const task = sanitizeString(body.task, 20);
    if (!ALLOWED_TASKS.has(task)) {
      res.status(400).json({ error: "Invalid AI task requested.", code: "INVALID_TASK" });
      return;
    }

    const options = body.options && typeof body.options === "object" ? body.options : {};
    const uiLang = sanitizeString(options.uiLanguage, 10) || "en";

    let geminiParams: Parameters<GoogleGenAI["interactions"]["create"]>[0];

    if (task === "ocr") {
      const imageBase64 = sanitizeString(body.imageBase64, MAX_BASE64_LENGTH + 1);
      const imageMimeType = sanitizeString(body.imageMimeType, 32);
      const languageHint = sanitizeString(options.languageHint, 60) || "Auto-detect";

      if (!imageBase64) {
        res.status(400).json({ error: "Please upload an image to extract text.", code: "MISSING_IMAGE" });
        return;
      }
      if (imageBase64.length > MAX_BASE64_LENGTH) {
        res.status(413).json({
          error: "Image exceeds the maximum allowed size of 7 MB.",
          code: "IMAGE_TOO_LARGE",
        });
        return;
      }
      if (!ALLOWED_IMAGE_MIME.has(imageMimeType)) {
        res.status(400).json({ error: "Only PNG, JPG, and WEBP images are supported.", code: "INVALID_MIME" });
        return;
      }
      if (!verifyImageMagicBytes(imageBase64, imageMimeType)) {
        res.status(400).json({
          error: "Uploaded file content does not match the declared image format.",
          code: "INVALID_IMAGE_SIGNATURE",
        });
        return;
      }

      geminiParams = {
        model: "gemini-helium",
        system_instruction:
          "You are a precise optical character recognition (OCR) engine. Extract ALL visible text from the provided image verbatim, preserving reading order, line breaks, lists, and table structure where possible. Do not add commentary, greetings, or explanations. If no readable text is present in the image, respond with exactly: [No readable text detected]",
        input: [
          {
            type: "image",
            mime_type: imageMimeType,
            data: imageBase64,
          },
          {
            type: "text",
            text: `Extract all visible text accurately. Language hint: ${languageHint}.`,
          },
        ],
        generation_config: { thinking_level: "minimal" },
        store: false,
      };
    } else {
      const text = sanitizeString(body.text, MAX_TEXT_LENGTH);
      if (!text) {
        res.status(400).json({ error: "Please enter text before running this tool.", code: "MISSING_TEXT" });
        return;
      }

      let systemInstruction = "";
      if (task === "summarize") {
        const length = sanitizeString(options.length, 20) || "balanced";
        const format = sanitizeString(options.format, 20) || "bullets";
        const lengthGuide =
          length === "concise"
            ? "very concise (2-3 sentences or 3-4 short bullets)"
            : length === "detailed"
              ? "comprehensive while preserving key evidence, numbers, and nuances"
              : "clear and balanced (around 1-2 short paragraphs or 5-7 concise bullets)";
        const formatGuide =
          format === "paragraph"
            ? "Output as clean flowing paragraph(s) with no bullet symbols."
            : format === "takeaways"
              ? "Output a 1-sentence core thesis followed by clearly labeled Key Takeaways."
              : "Output as clean, scannable bullet points starting with '- '.";

        systemInstruction = `You are a professional editorial summarizer. Summarize the user's text strictly in the same language as the input (unless UI hints otherwise, default match input language). Target length: ${lengthGuide}. ${formatGuide} Be accurate, neutral, and never invent facts absent from the source text. Do not include meta-commentary like "Here is the summary".`;
      } else if (task === "translate") {
        const targetLanguage = sanitizeString(options.targetLanguage, 40) || "English";
        const sourceLanguage = sanitizeString(options.sourceLanguage, 40) || "Auto-detect";
        const tone = sanitizeString(options.tone, 24) || "natural";

        systemInstruction = `You are an expert literary and technical translator. Translate the user's text from ${sourceLanguage} into ${targetLanguage} using a ${tone} tone. Preserve paragraph breaks, formatting, names, numbers, and technical accuracy. Output ONLY the translated text without introductory remarks, quotes, or explanations.`;
      } else if (task === "rewrite") {
        const mode = sanitizeString(options.mode, 30) || "professional";
        const modeGuides: Record<string, string> = {
          professional: "polish into crisp, executive-ready professional prose while preserving exact meaning",
          concise: "tighten and remove filler words so every sentence carries maximum clarity and brevity",
          simple: "simplify vocabulary and sentence structure for effortless readability by a general audience",
          friendly: "rewrite in a warm, natural, conversational, and approachable tone",
          academic: "elevate into precise, objective, formal academic style",
          expand: "thoughtfully expand with clearer transitions and fuller explanation while staying faithful to the original facts",
        };
        const chosen = modeGuides[mode] ?? modeGuides.professional;
        systemInstruction = `You are a senior editor. Rewrite the user's text to ${chosen}. Keep the output in the same language as the input text (fallback ${uiLang}). Output ONLY the rewritten text with no preamble or commentary.`;
      }

      geminiParams = {
        model: "gemini-helium",
        system_instruction: systemInstruction,
        input: text,
        generation_config: { thinking_level: "minimal" },
        store: false,
      };
    }

    let reservation: Awaited<ReturnType<typeof reserveQuotaAtomic>>;
    try {
      reservation = await reserveQuotaAtomic(identity);
    } catch {
      res.status(503).json({
        error: "Quota service is temporarily unavailable. Please retry in a moment.",
        code: "QUOTA_STORE_ERROR",
      });
      return;
    }

    applyQuotaHeaders(res, reservation.snapshot);
    if (!reservation.allowed) {
      res.status(429).json({
        error: identity.isGuest
          ? `Guest daily AI limit reached (${identity.limit} requests/day). Sign in with Google for 15 free daily requests.`
          : `Daily AI usage limit reached (${identity.limit} requests/day). Your quota resets at ${reservation.snapshot.resetAt}.`,
        code: "QUOTA_EXHAUSTED",
        quota: reservation.snapshot,
      });
      return;
    }

    try {
      const interaction = await runGeminiWithRetry(geminiParams);
      const output = (interaction.output_text ?? "").trim();
      if (!output) {
        await reservation.release().catch(() => {});
        const refunded = await readQuotaSnapshot(identity).catch(() => reservation.snapshot);
        applyQuotaHeaders(res, refunded);
        res.status(502).json({
          error: "The AI returned an empty response. Please try adjusting your input.",
          code: "EMPTY_OUTPUT",
          quota: refunded,
        });
        return;
      }

      res.json({
        result: output,
        task,
        model: "gemini-helium",
        quota: reservation.snapshot,
      });
    } catch (err) {
      await reservation.release().catch(() => {});
      const refunded = await readQuotaSnapshot(identity).catch(() => reservation.snapshot);
      applyQuotaHeaders(res, refunded);
      const mapped = extractApiError(err);
      res.status(mapped.status).json({
        error: mapped.message,
        code: mapped.code,
        quota: refunded,
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(APP_ROOT, "dist");
    app.use(express.static(distDir, { index: false }));
    app.get("*", (req, res) => {
      if (req.path.startsWith("/api/")) {
        res.status(404).json({ error: "API route not found." });
        return;
      }
      const cleanPath = req.path.replace(/\/+$/, "") || "/";
      const knownStaticRoutes = new Set([
        "/",
        "/dashboard",
        "/pricing",
        "/about",
        "/contact",
        "/privacy",
        "/terms",
      ]);
      const isKnownTool =
        cleanPath.startsWith("/tools/") &&
        TOOL_SLUGS.includes(cleanPath.slice("/tools/".length));
      const isKnownRoute = knownStaticRoutes.has(cleanPath) || isKnownTool;
      const indexFile = path.resolve(distDir, "index.html");
      if (indexFile.startsWith(distDir + path.sep) && fs.existsSync(indexFile)) {
        res.status(isKnownRoute ? 200 : 404).sendFile(indexFile);
      } else {
        res.status(404).send("Build artifacts missing. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(
      `Toolora AI server running on http://0.0.0.0:${PORT} (${IS_PROD ? "prod" : "dev"}, quota=${adminDb ? "firestore" : "in-memory"})`
    );
  });
}

function dbRefSafe(db: Firestore): Firestore {
  return db;
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
