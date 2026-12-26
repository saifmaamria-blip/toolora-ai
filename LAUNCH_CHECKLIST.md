# Toolora AI — Zero-Billing Free Deployment Checklist ($0, No Credit Card)

> **Hosting Architecture**: **Render Free Web Service** (`render.yaml`, React/Vite `dist/` + Express API `/api/*` in one free service) + **Firebase Spark Plan** (`toolora-ai-91f97`, Auth + Firestore + Rules — no billing / no credit card) + **Google AI Studio Gemini Free Tier** (server-side only).
> **Removed Paid Dependencies**: Cloud Run, Cloud Build, Artifact Registry, and Secret Manager configs were removed (`cloudbuild.yaml` deleted, `firebase.json` stripped of Cloud Run rewrites).

---

## Free-Tier Limits & Honest Trade-Offs
- **Render Free Web Service**: $0, no credit card, 750 instance hrs/month, 512 MB RAM. **Limitation**: sleeps after 15 min idle (~30–60s cold start).
- **Firebase Spark Plan**: $0, no credit card. Auth: 50,000 MAUs (Google Sign-In). Firestore: 1 GiB storage, 50k reads/day, 20k writes/day, 20k deletes/day, 10 GiB/month egress. Stops temporarily if exceeded (no surprise bill).
- **Gemini API Free Tier**: $0, server-side key only (`GEMINI_API_KEY`). Subject to Google AI Studio free-tier RPM/RPD caps (returns HTTP `429` gracefully).
- **Zero-Credential Mode (Optional Admin Key Omitted)**:
  - Google Sign-In + ID token verification (`verifyIdToken`) works with `FIREBASE_PROJECT_ID` alone (zero credentials, zero IAM, zero billing).
  - **Limitation**: AI daily quotas run **in-memory** (reset on Render sleep/restart) and server-side full account deletion (`DELETE /api/account`) returns HTTP `503` (users can still delete their own `favorites` and `history` directly in the Dashboard).
  - Optional future upgrade without billing: a service account key JSON generated in Firebase Console for Spark Firestore stays free inside Spark limits if added later as `FIREBASE_SERVICE_ACCOUNT_KEY` in Render env vars.

---

## Required External Items Before Public Launch
- [ ] **Render Free Deployment**: Connect repository to Render using `/render.yaml`, set `APP_URL`, `GEMINI_API_KEY`, and `VITE_FIREBASE_API_KEY` (from `toolora-ai-91f97`). `QUOTA_COOKIE_SECRET` is auto-generated for free by Render (`generateValue: true`).
- [ ] **Firebase `toolora-ai-91f97` Console**: Enable Google Sign-In, confirm Firestore database exists (Spark plan), deploy `firestore.rules`, and add the Render domain (`https://<service>.onrender.com`) to **Authentication → Settings → Authorized domains**.
- [ ] **Support Email**: Replace `support@your-domain.example` in `/src/components/InfoPages.tsx` with a real support address.
- [ ] **Manual Tests**: Run `npm run test:rules` (needs local Java/JDK), real-browser testing across desktop/tablet/mobile for all 17 tools + EN/AR(RTL)/FR, and two-account Google Sign-In isolation check.
