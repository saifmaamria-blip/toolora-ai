/**
 * Toolora AI — Firestore Security Rules Unit Tests
 *
 * Run locally with Java + Firebase Emulator installed:
 *   npm i -D @firebase/rules-unit-testing vitest
 *   firebase emulators:exec --only firestore "npx vitest run firestore.rules.test.ts"
 *
 * NOTE: Requires a JDK (Java 11+) for the Firestore Emulator.
 */

import fs from "node:fs";
import path from "node:path";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

const PROJECT_ID = "toolora-ai-rules-test";
const TODAY_UTC = new Date().toISOString().slice(0, 10);

let testEnv: RulesTestEnvironment;

function aliceCtx(emailVerified = true) {
  return testEnv.authenticatedContext("user_alice", {
    email: "alice@example.com",
    email_verified: emailVerified,
  });
}

function bobCtx() {
  return testEnv.authenticatedContext("user_bob", {
    email: "bob@example.com",
    email_verified: true,
  });
}

function validProfile(uid: string) {
  return {
    uid,
    displayName: "Alice",
    photoURL: "https://example.com/avatar.png",
    preferredLanguage: "en",
    planTier: "free",
    aiUsageCount: 0,
    aiUsageDate: TODAY_UTC,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

describe("Toolora AI firestore.rules", () => {
  beforeAll(async () => {
    const rules = fs.readFileSync(path.resolve(process.cwd(), "firestore.rules"), "utf8");
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: { rules },
    });
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      const now = new Date();
      await setDoc(doc(db, "users", "user_alice"), {
        uid: "user_alice",
        displayName: "Alice",
        photoURL: "https://example.com/alice.png",
        preferredLanguage: "en",
        planTier: "free",
        aiUsageCount: 2,
        aiUsageDate: TODAY_UTC,
        createdAt: now,
        updatedAt: now,
      });
      await setDoc(doc(db, "users", "user_alice", "favorites", "merge-pdf"), {
        toolSlug: "merge-pdf",
        category: "pdf",
        createdAt: now,
      });
      await setDoc(doc(db, "users", "user_alice", "history", "op_1"), {
        id: "op_1",
        toolSlug: "merge-pdf",
        category: "pdf",
        summary: "Merged 2 files",
        fileCount: 2,
        sizeBytes: 1024,
        createdAt: now,
      });
      await setDoc(doc(db, "users", "user_alice", "subscriptions", "active"), {
        planTier: "free",
        status: "active",
        provider: "none",
      });
      await setDoc(doc(db, "_server_ai_quotas", `${TODAY_UTC}_hash123`), {
        date: TODAY_UTC,
        count: 2,
        tier: "free",
        updatedAt: now,
        expiresAt: now,
      });
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  // 1. Unauthenticated access must be denied everywhere
  it("denies unauthenticated read/write across all collections", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(db, "users", "user_alice")));
    await assertFails(getDocs(collection(db, "users")));
    await assertFails(getDoc(doc(db, "users", "user_alice", "favorites", "merge-pdf")));
    await assertFails(getDoc(doc(db, "users", "user_alice", "history", "op_1")));
    await assertFails(getDoc(doc(db, "users", "user_alice", "subscriptions", "active")));
    await assertFails(getDoc(doc(db, "_server_ai_quotas", `${TODAY_UTC}_hash123`)));
    await assertFails(setDoc(doc(db, "users", "anon_user"), validProfile("anon_user")));
  });

  // 2. Owner access works as expected for Toolora AI flows
  it("allows verified owner to create profile, read own data, update language, and manage favorites/history", async () => {
    const db = aliceCtx().firestore();
    const charlieDb = testEnv
      .authenticatedContext("user_charlie", { email: "charlie@example.com", email_verified: true })
      .firestore();

    await assertSucceeds(setDoc(doc(charlieDb, "users", "user_charlie"), validProfile("user_charlie")));
    await assertSucceeds(getDoc(doc(db, "users", "user_alice")));
    await assertSucceeds(
      updateDoc(doc(db, "users", "user_alice"), {
        preferredLanguage: "ar",
        updatedAt: serverTimestamp(),
      })
    );
    await assertSucceeds(
      setDoc(doc(db, "users", "user_alice", "favorites", "ai-summarize"), {
        toolSlug: "ai-summarize",
        category: "ai",
        createdAt: serverTimestamp(),
      })
    );
    await assertSucceeds(getDocs(query(collection(db, "users", "user_alice", "favorites"), limit(50))));
    await assertSucceeds(deleteDoc(doc(db, "users", "user_alice", "favorites", "merge-pdf")));
    await assertSucceeds(
      setDoc(doc(db, "users", "user_alice", "history", "op_2"), {
        id: "op_2",
        toolSlug: "compress-image",
        category: "image",
        summary: "Compressed photo.png",
        fileCount: 1,
        sizeBytes: 20480,
        createdAt: serverTimestamp(),
      })
    );
    await assertSucceeds(
      getDocs(query(collection(db, "users", "user_alice", "history"), orderBy("createdAt", "desc"), limit(30)))
    );
    await assertSucceeds(deleteDoc(doc(db, "users", "user_alice", "history", "op_1")));
    await assertSucceeds(getDoc(doc(db, "users", "user_alice", "subscriptions", "active")));
  });

  // 3. Cross-user isolation (Bob cannot touch Alice's data)
  it("denies User B from reading, listing, writing, or deleting User A data", async () => {
    const bobDb = bobCtx().firestore();
    await assertFails(getDoc(doc(bobDb, "users", "user_alice")));
    await assertFails(getDocs(collection(bobDb, "users")));
    await assertFails(
      updateDoc(doc(bobDb, "users", "user_alice"), {
        preferredLanguage: "fr",
        updatedAt: serverTimestamp(),
      })
    );
    await assertFails(getDocs(collection(bobDb, "users", "user_alice", "favorites")));
    await assertFails(
      setDoc(doc(bobDb, "users", "user_alice", "favorites", "crop-image"), {
        toolSlug: "crop-image",
        category: "image",
        createdAt: serverTimestamp(),
      })
    );
    await assertFails(deleteDoc(doc(bobDb, "users", "user_alice", "favorites", "merge-pdf")));
    await assertFails(getDocs(collection(bobDb, "users", "user_alice", "history")));
    await assertFails(deleteDoc(doc(bobDb, "users", "user_alice", "history", "op_1")));
    await assertFails(getDoc(doc(bobDb, "users", "user_alice", "subscriptions", "active")));
  });

  // 4. Privilege escalation & AI quota tampering MUST fail
  it("prevents clients from escalating planTier, modifying AI quota, writing subscriptions, or deleting profile", async () => {
    const aliceDb = aliceCtx().firestore();
    const daveDb = testEnv
      .authenticatedContext("user_dave", { email: "dave@example.com", email_verified: true })
      .firestore();

    // Create profile with planTier: 'premium' or aiUsageCount > 0
    await assertFails(
      setDoc(doc(daveDb, "users", "user_dave"), {
        ...validProfile("user_dave"),
        planTier: "premium",
      })
    );
    await assertFails(
      setDoc(doc(daveDb, "users", "user_dave"), {
        ...validProfile("user_dave"),
        aiUsageCount: 0,
        aiUsageDate: "2099-01-01",
      })
    );

    // Update existing profile planTier, aiUsageCount, aiUsageDate, or shadow field
    await assertFails(
      updateDoc(doc(aliceDb, "users", "user_alice"), {
        planTier: "premium",
        updatedAt: serverTimestamp(),
      })
    );
    await assertFails(
      updateDoc(doc(aliceDb, "users", "user_alice"), {
        aiUsageCount: 0,
        updatedAt: serverTimestamp(),
      })
    );
    await assertFails(
      updateDoc(doc(aliceDb, "users", "user_alice"), {
        aiUsageCount: 3,
        aiUsageDate: TODAY_UTC,
        updatedAt: serverTimestamp(),
      })
    );
    await assertFails(
      updateDoc(doc(aliceDb, "users", "user_alice"), {
        preferredLanguage: "fr",
        isAdmin: true,
        updatedAt: serverTimestamp(),
      })
    );

    // Client delete of user profile doc denied (server DELETE /api/account only)
    await assertFails(deleteDoc(doc(aliceDb, "users", "user_alice")));

    // Client writes to subscriptions denied
    await assertFails(
      setDoc(doc(aliceDb, "users", "user_alice", "subscriptions", "active"), {
        planTier: "premium",
        status: "active",
        provider: "fake",
      })
    );

    // Client read/write to _server_ai_quotas denied
    await assertFails(getDoc(doc(aliceDb, "_server_ai_quotas", `${TODAY_UTC}_hash123`)));
    await assertFails(
      setDoc(doc(aliceDb, "_server_ai_quotas", `${TODAY_UTC}_hash123`), {
        date: TODAY_UTC,
        count: 0,
        tier: "premium",
      })
    );
  });

  // 5. Email verification, immutable subcollections, and payload integrity
  it("enforces verified email, blocks subcollection updates, and blocks malformed payloads", async () => {
    const unverifiedDb = aliceCtx(false).firestore();
    await assertFails(
      updateDoc(doc(unverifiedDb, "users", "user_alice"), {
        preferredLanguage: "fr",
        updatedAt: serverTimestamp(),
      })
    );

    const aliceDb = aliceCtx().firestore();
    // Subcollection updates denied
    await assertFails(
      updateDoc(doc(aliceDb, "users", "user_alice", "favorites", "merge-pdf"), {
        category: "ai",
      })
    );
    await assertFails(
      updateDoc(doc(aliceDb, "users", "user_alice", "history", "op_1"), {
        summary: "Tampered",
      })
    );
    // Forged history id mismatch & oversized summary
    await assertFails(
      setDoc(doc(aliceDb, "users", "user_alice", "history", "op_bad"), {
        id: "different_id",
        toolSlug: "merge-pdf",
        category: "pdf",
        summary: "ok",
        fileCount: 1,
        sizeBytes: 100,
        createdAt: serverTimestamp(),
      })
    );
    // Arbitrary unknown top-level collection denied
    await assertFails(setDoc(doc(aliceDb, "secrets", "doc1"), { foo: "bar" }));
  });
});
