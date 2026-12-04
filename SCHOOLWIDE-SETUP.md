# Schoolwide mode activation

The repository supports two deliberately separate modes:
- **Local (default):** current single-device voting, no shared database.
- **Schoolwide:** official votes, winner advancement, TV, bracket, lesson contenders, and anonymous Discovery Academy event totals use a Firebase backend. No offline official ballots. Keep local voting paused once switching; there is no automatic migration of local ballots.

## One-time setup (Firebase project owner or district IT)

1. Create or choose a school-approved Firebase project at https://console.firebase.google.com/. Enable Firestore in Native mode, Google sign-in under Authentication, and authorize `jasonhobbs-bot.github.io` as an authentication domain. Use the existing project if already authorized. Cloud Functions and Cloud Scheduler require billing (Blaze); review school approval, budget alerts and quotas before proceeding.
2. Register a Firebase Web App. Copy only the public web configuration values (apiKey, authDomain, projectId, appId). Never put private credentials or PINs in GitHub.
3. On an authorized computer with Node 22 and Firebase CLI installed, clone this repository and run:
   ```sh
   cd Gator-Quest-2027
   firebase login
   firebase use --add
   cd functions
   npm install
   npm test
   cd ..
   firebase functions:secrets:set GQ_STAFF_PIN
   firebase functions:secrets:set GQ_SESSION_KEY
   firebase deploy --only functions,firestore:rules
   ```
   Enter the private four-digit staff PIN at the secret prompt. For GQ_SESSION_KEY use a long randomly generated secret (for example generated locally with `openssl rand -hex 32`). At deploy prompts set GQ_STAFF_EMAIL to the authorized staff Google account and GQ_SITE_ORIGIN to `https://jasonhobbs-bot.github.io` (origin only, no repository path). Review the existing Firestore rules before deploying to a project used for other applications: the repository's default rules deny direct client access to all documents. Prefer a dedicated project. All access is through the server API.
4. Copy the deployed HTTPS URL for the `api` function. Update `config.js` with that URL and the public Firebase web configuration values. Once committed, GitHub Pages switches the homepage to schoolwide mode automatically. Until then the existing local station remains unchanged.
5. Open the schoolwide page at `schoolwide.html#staff`, sign in with the approved Google account, unlock with the PIN, and keep official voting paused until ready. Open a voting station and share its session link only to supervised voting devices; links expire after 8 hours. For activity reporting open a separate learning session and share its Discovery Academy link with iPads. The learning link does not grant voting or staff privileges.

## What synchronizes

All public pages poll the same status feed about every 30 seconds while visible. Server time controls voting from 7:30 AM to 2 PM Eastern on each matchup date. A scheduled Cloud Function runs at 2 PM Eastern daily, and public status requests also finalize due matches. Unique highest vote totals advance; ties need staff, and zero-vote matches remain pending. Only final aggregate scores appear publicly. Staff sees grade totals and can export CSV. Teacher presentation and the arcade use confirmed contenders; active student games are not restarted by a poll. Discovery Academy can preview any week, but confirmed contenders take priority.

The separate learning session sends only anonymous matchup, grade, activity category, difficulty and completion/retry counts. No student names, free-text responses, device identifiers or individual grades are sent. Typed reflections remain on the device, and the staff view aggregates events, not unique students. Failed anonymous reports queue for retry within the browser session; local evidence is still available if a session expires. Supervise voting to enforce one ballot per student: the station credential authorizes a device to submit ballots, not an identified student, and request IDs prevent duplicate submission retries but do not prove individual voter identity.

## Verification before switching

- Verify sign-in, unlock, and station creation in a dedicated test project.
- Test two distinct browsers and school iPads: bracket status, lesson contenders, TV, learning reports and staff export.
- Outside official voting hours, the server should reject ballots; do not change the real tournament clock or dates to force a test. Use an isolated emulator/test project with test fixtures for vote integration checks.
- Confirm that a closed, tied match remains pending, a unique winner advances, and a public status request contains only confirmed aggregate scores.
- If there are any existing official local ballots, export and retain a backup and plan a verified migration before activating. Do not run two official systems simultaneously.
- Keep the Firebase project and secrets private; review school data policies. Configure budget alerts and optionally TTL cleanup for receipt subcollections.

The code has been prepared in GitHub, but the shared backend is not deployed by this repository alone. Deployment requires project access, billing authorization, secret setup and a verified public configuration.
