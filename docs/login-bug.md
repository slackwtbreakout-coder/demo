# Login Feature Reference

Internal notes for the demo Slack thread about the login regression spotted in Cursor.

## Product Context

- Service: `AcmeAuth`, a minimal Express + React SPA used in demos.
- Authentication mode: email + password, backed by a PostgreSQL table `end_users`.
- Sessions: HTTP-only cookie named `aa_session`, issued after `POST /api/login`.
- Frontend entry points:
  - `/login`: renders `LoginForm` component.
  - `/dashboard`: requires a valid session cookie and fetches `/api/me`.

## Stack Snapshot

```
app/
  client/
    src/
      components/LoginForm.tsx
      hooks/useLogin.ts
      services/http.ts
  server/
    src/
      routes/login.ts
      services/auth.ts
      db/users.ts
```

Both client and server share a common validation util `shared/validators.ts`.

## Reported Bug

The Slack thread described a regression where users cannot sign in with emails that include uppercase characters. QA reproduction highlighted:

1. Navigate to `/login`.
2. Enter `Jane.Doe@Example.com` with a valid password (confirmed in DB).
3. Submit.
4. API responds `200 OK` and sets `aa_session` cookie, but frontend immediately shows `"Invalid credentials"` toast and stays on `/login`.
5. Browser devtools reveal `/api/me` request right after `/api/login` returns `401` with body `{ "error": "session_not_found" }`.

Additional observations:

- Backend `auth.ts` stores normalized (lowercased) emails in the session payload, but `routes/login.ts` echoes the original user input when responding.
- `useLogin` hook expects the `user.email` in the response to match the email passed to the form, otherwise it dispatches the `LOGIN_MISMATCH` error and clears the cookie.
- Automated test coverage is missing for mixed-case emails.

## Root Cause

`LoginForm` leverages `useLogin`, which guards against session fixation by comparing the submitted email to the email returned from the server. Because the server recently started lowercasing emails before querying the DB (good), the DB returns the canonical, lowercased email. However, the HTTP response still returns the raw request email. When the user typed uppercase letters, the hook sees a mismatch and assumes tampering.

```
client/src/hooks/useLogin.ts
- const sameEmail = formEmail === data.user.email;
```

Meanwhile, the session cookie contains the normalized email, so `/api/me` looks it up with lowercase and succeeds, but the frontend already rejected the login and cleared the cookie, explaining the observed 401.

## Acceptance Criteria

- Submitting a valid email/password pair, regardless of casing, results in successful navigation to `/dashboard`.
- `useLogin` should compare normalized emails.
- `/api/login` response should include the normalized email so the UI can render consistent data.
- Add regression test covering uppercase email input on both client (hook/component test) and server (integration test for `/api/login`).

## Proposed Fix

1. **Server (`server/src/routes/login.ts` & `server/src/services/auth.ts`):**
   - Normalize incoming email via `toLowerCase()` before passing to auth service.
   - Ensure the JSON response uses the normalized email from the persisted user record (`dbUser.email`).
2. **Client (`client/src/hooks/useLogin.ts` & `client/src/components/LoginForm.tsx`):**
   - Compare lowercased strings when validating the response.
   - Surface the normalized email in state so downstream components show consistent casing.
3. **Shared Validation (`shared/validators.ts`):**
   - Expose `normalizeEmail` helper to avoid duplicating logic.
4. **Tests:**
   - Server: add supertest spec asserting that uppercase input returns the lowercase email and sets cookie.
   - Client: add unit test for `useLogin` ensuring uppercase submission resolves without mismatch error.

## Open Questions (Resolved in Thread)

- **Should we preserve original casing anywhere?** No. Product wants to display canonical lowercase emails everywhere.
- **Any other form factors affected?** Mobile uses the same API; once server responds with canonical email, mobile is fine.

This document provides everything needed to implement and validate the fix within the demo repository.
