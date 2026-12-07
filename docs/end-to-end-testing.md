# End-to-End Testing and Stabilization

## Environment

During this run, the Express API and MongoDB were reachable at the local
development configuration. `/api/health` returned 200 and workflows below
completed against the running backend and database. Docker CLI inspection was
denied by the local Docker Engine socket permissions, but this did not block
the application or database tests. No environment values or credentials were
printed.

The backend waits for MongoDB before listening and uses a bounded connection
timeout. On connection failure it exits before listening and prints a safe
message without the database URI.

## Verified

### Live API workflows

Across two local API runs, **69 assertions passed**:

- Registered and logged in learner, mentor, and employer test accounts;
  restored sessions through `/auth/me`; rejected duplicate/malformed
  registrations, invalid credentials, and an invalid JWT.
- Read and updated a learner profile; rejected a malformed profile update.
- Read the active skills catalogue and learner skill list; added, updated,
  retrieved, and removed a learner skill.
- Read career paths and calculated a learner skill gap. One active learning
  resource was returned.
- Read published opportunities and public mentor profiles; created and read a
  mentor profile; loaded mentor matches.
- Created mentorship requests; verified they appeared for learner and mentor;
  accepted and rejected requests; retrieved their updated statuses; cancelled
  an accepted request; scheduled a session; retrieved it as both participants;
  rejected session scheduling by a learner.
- Created and retrieved employer organization/profile data.
- Created a draft opportunity; confirmed the owner could read it; confirmed an
  anonymous user and another employer could not read the draft; edited and
  published it; confirmed it became public; rejected edits by another employer
  and by a learner.
- Submitted an application; retrieved application history; denied access by a
  different learner; updated its status as the opportunity owner; verified the
  learner saw the new status; withdrew the application.
- Denied a mentor's attempt to write employer organization data.

### Automated checks

- `cd server && npm test` — **109 passed, 0 failed**, including new optional
  authentication middleware tests.
- `cd frontend && npm run lint` — passed.
- `cd frontend && npm run build` — passed.
- `git diff --check` — passed.

### Browser

The SkillBridge landing page loaded in Chrome at `localhost:5173`. Browser
automation access was unavailable, and the Chrome window became minimized, so
registration/login forms, role dashboards, browser console output, responsive
layouts, and failed network requests were not inspected through the browser.

## Bug found and fixed

`GET /api/opportunities/:id` handled both public published listings and
employer access to a private draft, but the route never attached an authenticated
user. As a result, an owner received 404 for their own draft. The route now uses
optional authentication: anonymous reads remain available for published
opportunities, valid owners can read their own drafts, other users still receive
404, and malformed supplied tokens are rejected. The middleware has regression
tests, and the behavior passed against the live API.

The employer dashboard now exposes an edit form for owned opportunities,
including draft/published/closed status changes, using the existing
`PATCH /opportunities/:id` contract. Employer create, edit, and publish API
operations were verified live; the new browser form itself was not exercised.

## Remaining limits

- Logout has no server endpoint or token revocation. The frontend removes the
  JWT from `sessionStorage`; a previously issued token remains usable until it
  expires. API-level logout invalidation is therefore not implemented.
- Browser-level login persistence, role dashboard navigation, visible loading/
  error/empty/success states, console errors, and mobile layouts remain
  unverified. The `/auth/me` API session restoration was verified.
- Live data creation was limited to timestamp-named E2E test accounts and
  associated profiles, opportunities, applications, mentorship records, and
  sessions. They remain in the development database; the application has no
  test-fixture cleanup endpoint.
- Admin-only creation and editing of catalogue skills, career paths, and
  learning resources was outside these role workflows. Read access, learner
  skill CRUD, career gap calculation, and resource listing were tested.

## Running the checks

1. Start MongoDB and set `MONGODB_URI` in `server/.env`.
2. Set a `JWT_SECRET` of at least 32 characters and the frontend origin in
   `CLIENT_URL`.
3. Run `cd server && npm run dev`.
4. Set `VITE_API_URL=http://localhost:5000/api` in `frontend/.env` and run
   `cd frontend && npm run dev`.
5. Run backend tests with `npm test` from `server`; run frontend validation with
   `npm run lint` and `npm run build` from `frontend`.

Keep credentials in ignored environment files and do not commit them.
