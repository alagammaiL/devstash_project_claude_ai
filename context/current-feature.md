# Current Feature: Auth Credentials - Email/Password Provider

## Status

In Progress

## Goals

- Add an email/password Credentials provider to the Auth.js configuration.
- Validate credentials against bcrypt-hashed passwords and the persisted user record.
- Add `POST /api/auth/register` with password confirmation, duplicate-email validation, password hashing, and user creation.
- Verify registration and email/password sign-in, and ensure GitHub OAuth continues to work.

## Notes

- Source spec: `context/features/auth-phase-2-spec.md`.
- Use `authorize: () => null` as the Credentials provider placeholder in `auth.config.ts`, then override it with bcrypt validation in `auth.ts`.
- `bcryptjs` is already installed, and `User.passwordHash` already exists in the Prisma schema; no schema migration is expected.
- Local smoke checks passed for provider discovery, registration validation, and dashboard redirection. Successful database registration/sign-in and the GitHub OAuth round-trip still need verification against the Development environment.

## History

<!--Keep this updated earliest to latest-->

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
