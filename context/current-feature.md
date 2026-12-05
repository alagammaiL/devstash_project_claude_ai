# Current Feature: Rate Limiting for Auth

## Status

In Progress

## Goals

- Add reusable Upstash-based sliding-window rate limiting for authentication API routes.
- Protect login, registration, forgot-password, reset-password, and resend-verification endpoints with the specified limits.
- Return 429 responses with retry information and user-friendly frontend error messages.
- Fail open when Upstash Redis is unavailable.
- Preserve existing authentication behavior outside the configured rate limits.

## Notes

- Spec: `context/features/rate-limiting-spec.md`.
- Environment variables: `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
- Limits: login 5 per 15 minutes by IP + email; register and forgot-password 3 per hour by IP; reset-password 5 per 15 minutes by IP; resend-verification 3 per 15 minutes by IP + email.
- Use `x-forwarded-for` or the request IP for keying.
- API 429 responses should include JSON error text and `Retry-After`.
- Frontend interactions should display the server error as a toast notification.

## History

<!--Keep this updated earliest to latest-->

- 2026-12-04: Started the Rate Limiting for Auth feature on branch `feature/rate-limiting-auth`.
- 2026-12-04: Implemented the Upstash Redis sliding-window utility with IP-based and IP-plus-email keys, fail-open behavior, 429 JSON responses, and `Retry-After` headers.
- 2026-12-04: Applied limits to credentials login, registration, forgot-password, reset-password, and resend-verification routes; added sign-in handling for 429 attempts.
- 2026-12-04: Verified ESLint, TypeScript, and the production build; local auth route smoke checks passed for validation and credentials callback behavior.
- 2026-12-04: Loaded the Rate Limiting for Auth specification from `context/features/rate-limiting-spec.md`; documented Upstash sliding-window limits, protected auth endpoints, fail-open behavior, and 429 frontend handling as goals.
- 2026-11-18: Initialized the Next.js project with the App Router, TypeScript, Tailwind CSS, and npm. Set up the initial `devstash` app.
- 2026-11-18: Started Dashboard UI Phase 1 according to `context/features/dashboard-phase-1-spec.md`.
- 2026-11-18: Completed Dashboard UI Phase 1 with shadcn/ui setup, the `/dashboard` route, dark styling, and display-only top bar and placeholders.
- 2026-11-18: Added the DevStash DS brand mark with a green-to-blue gradient and display-only Add Item and Add Feature buttons above the sidebar/main split.
- 2026-11-18: Started Dashboard UI Phase 2 according to `context/features/dashboard-phase-2-spec.md`.
- 2026-11-18: Completed Dashboard UI Phase 2 with item-type navigation, a collapsible Favorites section, recent collections, a collapsible desktop sidebar, a mobile drawer, and the user avatar area.
- 2026-11-18: Started Dashboard UI Phase 3 according to `context/features/dashboard-phase-3-spec.md`.
- 2026-11-18: Completed Dashboard UI Phase 3 with dashboard statistics, collection cards, pinned items, and 10 recent mock items.
- 2026-11-25: Started the Prisma 7 and Neon PostgreSQL development database feature using `context/features/database-spec.md` and `context/project-overview.md`.
- 2026-11-25: Implemented Prisma 7.10 configuration, Neon adapter, schema, typed client singleton, migration workflow, and idempotent system item-type seed.
- 2026-11-25: Completed the development database setup: applied the initial migration, generated Prisma Client, seeded system item types, verified migration status, and tested the database connection.
- 2026-11-25: Started the development demo data seed feature according to `context/features/seed-spec.md`.
- 2026-11-25: Implemented the demo user, bcrypt password hashing, seven specified item types, five collections, and 18 tagged sample items with stable IDs and idempotent upserts.
- 2026-11-25: Applied the password-hash migration to development and successfully ran the seed script.
- 2026-11-25: Expanded the database test script to fetch and validate the demo account, system item types, collections, sample items, HTTPS links, and ownership relations.
- 2026-11-25: Completed the development demo data feature with idempotent seed data and read-only database verification.
- 2026-11-25: Started the dashboard collections database integration according to `context/features/dashboard-collections-spec.md`.
- 2026-11-25: Added persisted collection favorites and fetched database collections, content-type summaries, and favorite counts for the dashboard's main area.
- 2026-11-25: Applied the `Collection.isFavorite` migration to development, regenerated Prisma Client, and reran the seed and database checks.
- 2026-11-25: Completed the dashboard collections integration; database checks, lint, type-check, production build, and the live dashboard request all passed.
- 2026-11-25: Started the dashboard items database integration according to `context/features/dashboard-items-spec.md`.
- 2026-11-25: Replaced mock pinned and recent dashboard items with Prisma-backed records, including database item types, tags, favorites, and update times; the pinned section now stays hidden when empty.
- 2026-11-25: Updated dashboard item and collection statistics to use database results; lint, type-check, production build, and development database checks passed.
- 2026-11-25: Started the dashboard stats and sidebar integration according to `context/features/stats-sidebar-spec.md`.
- 2026-11-25: Connected sidebar item types, counts, and collections to Prisma; added the View all collections link and dominant-type color indicators for recent collections.
- 2026-11-25: Updated dashboard statistics to use full database counts while preserving the six-card layout; lint, type-check, production build, and 36 development database checks passed.
- 2026-11-28: Started the Pro side badge feature according to `context/features/pro-side-badge-spec.md`.
- 2026-11-28: Completed the Pro side badge feature with reusable shadcn badge and tooltip components for the Files and Images sidebar item types.
- 2026-11-29: Added the N+1 database query quick win to the feature tracker as not started.
- 2026-11-29: Started implementation of the N+1 database query improvements on branch `feature/n-plus-one-query-improvements`.
- 2026-11-29: Resolved the demo user once per dashboard request and passed the user ID through all dashboard database helpers.
- 2026-11-29: Bound collection joined-item loading and used `_count` for exact collection item totals.
- 2026-11-29: Made the development seed transaction-bounded and added bulk create operations for item types, collections, tags, and junction records.
- 2026-11-29: Verified with TypeScript, ESLint, a production build, a successful idempotent seed run, and 36 passing database checks; completed the feature.
- 2026-11-29: Completed the N+1 database query improvements; committed and merged into `master` with lint, type-check, production build, seed, and database checks passing.
- 2026-12-02: Loaded the Auth Setup - NextAuth + GitHub Provider spec from `context/features/auth-phase-1-spec.md`.
- 2026-12-02: Started the Auth Setup - NextAuth + GitHub Provider feature on branch `feature/auth-setup-nextauth-github`.
- 2026-12-02: Implemented the split Auth.js config, GitHub provider, Prisma adapter with JWT sessions, session user ID typing, and dashboard proxy redirect; build, type-check, lint, and the local redirect check passed.
- 2026-12-02: Completed the Auth Setup - NextAuth + GitHub Provider implementation and merged it into `master`; the live GitHub OAuth callback still requires provider credentials for verification.
- 2026-12-02: Loaded the Auth Credentials - Email/Password Provider spec from `context/features/auth-phase-2-spec.md`.
- 2026-12-02: Started the Auth Credentials - Email/Password Provider feature on branch `feature/auth-credentials-email-password-provider`.
- 2026-12-02: Implemented the Credentials provider and registration endpoint with bcrypt and Zod validation; build, type-check, lint, provider discovery, input rejection, and dashboard redirect checks passed.
- 2026-12-02: Completed the Auth Credentials - Email/Password Provider implementation and merged it into `master`; database-backed registration/sign-in and the live GitHub OAuth round-trip still require verification.
- 2026-12-02: Loaded the Auth UI - Sign In, Register & Sign Out spec from `context/features/auth-phase-3-spec.md`.
- 2026-12-02: Started the Auth UI - Sign In, Register & Sign Out feature implementation.
- 2026-12-02: Implemented custom sign-in and registration pages, GitHub and credentials actions, reusable avatar and user dropdown components, session-based dashboard user data, and `/profile`; lint, TypeScript, production build, route rendering, and dashboard redirect checks passed.
- 2026-12-02: Added a five-second success toast to `/sign-in` after account registration, asking the user to sign in.
- 2026-12-02: Completed the Auth UI - Sign In, Register & Sign Out feature and merged it into `master`; custom sign-in/registration, GitHub and credentials support, profile navigation, avatar fallback, sign-out dropdown, registration success toast, lint, type-check, and production build passed.
- 2026-12-03: Loaded the Email Verification feature; noted the existing Resend API key configuration without recording its value.
- 2026-12-03: Started implementation of Email Verification on branch `feature/email-verification`.
- 2026-12-03: Implemented hashed, expiring email-verification tokens, Resend delivery, verification and resend routes/UI, and credential sign-in gating; lint, type-check, production build, and invalid-input HTTP smoke checks passed. Actual email delivery still requires a Resend-verified `RESEND_FROM_EMAIL`.
- 2026-12-03: Completed Email Verification with Resend delivery, hashed single-use expiring links, manual confirmation, and credentials sign-in gating; lint, type-check, production build, and HTTP smoke checks passed. Configure a Resend-verified `RESEND_FROM_EMAIL` for production.
- 2026-12-03: Added `scripts/keep-demo-user.ts`, a guarded dry-run-first utility for retaining `demo@devstash.io` and removing other users with their related data.
- 2026-12-03: Loaded the Email Verification Send Toggle feature; documented the Resend test-sender restriction and the development bypass behavior.
- 2026-12-03: Reloaded the Email Verification Send Toggle feature specification.
- 2026-12-03: Started the Email Verification Send Toggle feature on branch `feature/email-verification-send-toggle`.
- 2026-12-03: Updated registration success redirect handling so bypass mode sends users to sign-in with an appropriate success notice.
- 2026-12-03: Completed and merged the Email Verification Send Toggle feature; `IS_EMAIL_SEND=false` bypasses delivery and verification, redirects newly registered users to sign-in, and displays a success notice. ESLint and production build passed.
- 2026-12-03: Loaded the Password Reset Link feature from the inline request; reuse the existing Resend mail configuration and verification-token storage where safe.
- 2026-12-03: Started implementation of Password Reset Link on branch `feature/password-reset-link`.
- 2026-12-03: Completed the Password Reset Link implementation with generic reset requests, Resend delivery, hashed single-use one-hour tokens, and a new-password flow. ESLint, TypeScript, production build, and local route smoke tests passed; the live email round-trip was not attempted.
- 2026-12-03: Fixed the password-reset account-enumeration review finding by scheduling email processing after the generic response; ESLint and production build passed.
- 2026-12-03: Completed and merged Password Reset Link with Resend-backed email delivery, hashed single-use reset tokens, and new-password flow; lint, TypeScript, production build, and local route smoke checks passed. Live email delivery was not tested.
- 2026-12-04: Loaded the Profile Page specification for review and implementation planning.
- 2026-12-04: Started the Profile Page feature implementation on a dedicated feature branch.
- 2026-12-04: Implemented the protected profile page with database-backed user data and usage statistics, credential-only password changes, and confirmed account deletion.
- 2026-12-04: Fixed profile and password account resolution by using the authenticated email as a fallback for stale or mismatched session IDs.
- 2026-12-04: Completed and merged the Profile Page with user details, usage statistics, account deletion, and password-change actions; fixed account resolution and success feedback. Browser rendering, ESLint, TypeScript, and production build passed.
