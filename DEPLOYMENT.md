# Optima Deployment — real admin, real AI backend

Optima is one Docker service: Express serves the built React frontend from
`dist/` and the AI API under `/api/ai/*`. Firebase provides Auth + Firestore.
The Gemini key lives **only** on the server.

## 1. Create the Gemini API key (only you can do this)

1. Open Google AI Studio: https://aistudio.google.com/apikey
2. Sign in with your Google account and click **Create API key**.
3. Copy the key straight into your host's environment settings (step 3).
   **Never paste it in chat, never commit it, never put it in frontend code
   or in any `VITE_` variable** — `VITE_` values are shipped to every browser.

## 2. Prepare environment values

From Firebase console > Project settings > General > Your apps (web app),
collect the `VITE_FIREBASE_*` values (see `.env.example`). These identify
the project; they are public by design. Security comes from
`firestore.rules` and API-key HTTP-referrer restrictions.

Server values:

| Variable | Value |
|---|---|
| `GEMINI_API_KEY` | Key from step 1 (secret, server only) |
| `FIREBASE_PROJECT_ID` | Same project id as `VITE_FIREBASE_PROJECT_ID` |
| `CORS_ORIGIN` | Empty for same-origin Docker/Render; or your frontend origin(s), comma-separated |
| `PORT` | Set by the host (Render does it); locally `3000` |
| `REQUIRE_AUTH` | Leave unset/`true`. `false` is local-dev only — never deploy it |

## 3. Deploy (Render example; any Docker host works)

1. Push this project to a GitHub repo (`.env` is git-ignored — check it is
   not in the repo before pushing).
2. Render dashboard > **New > Blueprint** > connect the repo. `render.yaml`
   creates the `optima` Docker web service.
3. Fill every environment variable Render asks for (`sync: false` ones):
   all `VITE_FIREBASE_*`, `GEMINI_API_KEY`, `FIREBASE_PROJECT_ID`,
   `CORS_ORIGIN` (can stay empty).
4. Deploy. Render builds the Dockerfile: `VITE_*` are inlined at build time,
   `GEMINI_API_KEY` is read at runtime only.
5. Add your Render URL to Firebase console > Authentication > Settings >
   Authorized domains, or Google sign-in will be blocked.

Plain Docker alternative:

```bash
docker build -t optima \
  --build-arg VITE_FIREBASE_API_KEY=... \
  --build-arg VITE_FIREBASE_AUTH_DOMAIN=... \
  --build-arg VITE_FIREBASE_PROJECT_ID=... \
  --build-arg VITE_FIREBASE_APP_ID=... .
docker run -p 3000:3000 \
  -e GEMINI_API_KEY=... -e FIREBASE_PROJECT_ID=... optima
```

Firebase Hosting note: `firebase.json` can host the static `dist/` and the
Firestore rules, but Hosting alone cannot run the Express AI backend. Either
use the Docker service for everything (recommended), or host the frontend on
Firebase Hosting and the Docker service separately, setting `CORS_ORIGIN` to
the Hosting origin and pointing `/api` calls at the backend origin.

## 4. Deploy the Firestore rules

Either:

- Firebase console > Firestore Database > **Rules** tab > paste the contents
  of `firestore.rules` > **Publish**, or
- CLI: `firebase deploy --only firestore:rules` (needs `firebase login`).

Until these rules are published, the old open rules still apply.

## 5. Bootstrap yourself as super admin (only you can do this)

Nobody can self-promote in the app — that is deliberate. Roles are
`student` < `admin` < `super_admin`:

- **admin** — view account records, set authenticity status, delete any
  post/comment/message. Cannot change roles or suspend accounts.
- **super_admin** — everything admin can do, plus promote/demote admins
  and super admins, suspend/reactivate accounts, delete account records.
  A super admin cannot change their own role or suspend themselves.

1. Open the deployed Optima and sign in once with your account. This creates
   your `users/{uid}` profile document with `role: "student"` and claims
   your unique Optima ID (`OPT-XXXXXX`).
2. Firebase console > Firestore Database > Data > `users` > your document.
3. Edit the `role` field to `super_admin` (add the field if it is missing).
4. Reload Optima. The **Admin** tab now appears with a Super Admin badge.
   From there you can search account records by name/email/Optima ID,
   grant/remove admin, suspend accounts, and delete posts/comments/
   messages. Firestore rules enforce the same boundaries server-side.

## 6. Verify checklist

- [ ] `GET /api/health` returns `status: "ok"`, `hasGeminiKey: true`,
      `authRequired: true`.
- [ ] Signed out, an AI action fails with a sign-in error (backend returns
      401 without a Firebase ID token).
- [ ] Signed in as a student: no Admin tab; AI answers work and responses
      show `isAiGenerated: true` (real Gemini, not fallback).
- [ ] Signed in as admin: Admin tab visible; users list loads; changing a
      status/role asks for confirmation and persists after reload.
- [ ] A second student account cannot edit another student's profile or
      resource (rules deny it).
- [ ] Google sign-in works on the deployed domain (authorized domain added).

## Local development

```bash
cp .env.example .env   # fill in Firebase web config; GEMINI_API_KEY optional
npm ci
npm run dev            # AI calls need sign-in; or REQUIRE_AUTH=false npm run dev
```

Without `GEMINI_API_KEY`, AI endpoints return their built-in fallback
answers (`isAiGenerated: false`) — useful offline, not real AI.


## Student posting, followers and low data (added 22 Dec 2026)

Phone posting needs Firebase Storage switched on once:

1. Firebase console -> Build -> Storage -> Get started (choose the same
   project/region as Firestore). This creates the storage bucket.
2. Publish `storage.rules` (Storage -> Rules, paste the file, Publish) and
   re-publish `firestore.rules` (Firestore Database -> Rules). The new
   Firestore rules add the `follows` collection and require posts to be
   made as yourself.
3. Make sure `VITE_FIREBASE_STORAGE_BUCKET` is set in Render env vars
   (value looks like `your_project.firebasestorage.app`), then redeploy.

Until Storage is enabled, students can still post text material; file
posts show a clear message instead of failing silently. Limits: documents
and photos 20 MB, videos 50 MB, warning above 10 MB video. Feed loads 10
posts at a time, videos play only on tap, Data Saver turns on automatically
on slow/metered connections.


## Comments, unique IDs, account records, super admin (added 22 Dec 2026)

Re-publish `firestore.rules` after deploying this version (Firestore
Database -> Rules -> paste -> Publish). No new console collections to
create by hand; the app creates them:

- `resources/{id}/comments` — comments under each post. They load only
  when tapped (10 at a time). Students delete their own comments, post
  owners delete comments on their post, admins delete any comment.
- `optimaIds/{OPT-XXXXXX}` — registry for unique public IDs. Every user
  is assigned one automatically on sign-in (existing users included);
  it shows on their profile, posts and comments and can be copied.
  IDs cannot be changed or taken by another account.
- Account records in the Admin tab show Optima ID, email, university/
  department, role, joined/last-active dates, and post/follower counts
  on tap. Lists load 20 at a time; Search ID finds an exact Optima ID.
- Suspension (super admin only) blocks posting, commenting, following
  and messaging through Firestore rules. It does not delete the
  Firebase Auth sign-in; deleting an account record removes the profile
  document only.

Verify after publishing rules: a student cannot set their own role or
Optima ID, an admin cannot promote anyone, a super admin can, and a
suspended account's comment/post is denied.


## Editing profile, posts and comments (added 22 Dec 2026)

Re-publish `firestore.rules` after deploying this version. Students can
edit their own name and registration details (university, faculty,
department, major, academic year, bio, skills, topics, contact email,
portfolio, matric number, photo link), edit their own post title/text/
department/course/category, and edit their own comments; edited posts
and comments show an "Edited" date. Protected and not self-editable:
sign-in email/phone, Optima ID, role, suspension, reputation points,
authenticity verdict and counters. Attached files cannot be replaced
yet — delete and re-post to change a file. A name change refreshes the
author name on the student's 50 most recent posts and 50 most recent
comments (collection-group query on comments.authorId; if Firestore
asks for a collection-group index exemption, allow it). Older items
keep the name they were posted under.
