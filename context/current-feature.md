# Current Feature

## Status

Completed

## Goals

<!--List the goals as bullets-->

- [x] Replace repeated demo-user lookups with one resolved dashboard user ID.
- [x] Remove N+1-style behavior from the dashboard database query helpers.
- [x] Replace repeated seed writes with bulk or transaction-bounded operations.
- [x] Preserve existing dashboard and seed behavior after the query changes.
- [x] Run targeted database checks, tests, and the production build after implementation.

## Notes

<!--Add relevant notes/context-->

### N+1 database query quick win

- Scope is limited to N+1 and repeated-query improvements; no authentication, UI, route, identity, or unrelated code-quality changes are included.
- `getDashboardCollections()` in `src/lib/db/collections.ts` resolves the demo user separately, and `getDashboardItems()` plus `getDashboardItemTypes()` in `src/lib/db/items.ts` call the shared `getDashboardUserId()` helper. Resolve the demo user once in the dashboard server request and pass the user ID to all relevant helpers where practical.
- The dashboard collection query fetches complete joined item records to calculate item counts and recent activity. Prefer relation counts, bounded database-side aggregation, or one focused count/activity query instead of loading every collection item.
- The development seed in `prisma/seed.ts` performs repeated sequential writes for item types, collections, tags, and items. Replace per-record round trips with bulk operations or one transaction-bounded batch while retaining idempotent seed behavior.
- Verify that the final implementation does not change dashboard totals, pinned/recent item behavior, collection counts, item-type counts, or seed results.
- Implementation resolves the demo user once in the dashboard page and passes the user ID to collection, item, and item-type queries.
- The collection query uses `_count` for exact item totals and samples at most 100 joined items for item-type and activity summaries.
- The seed now uses bulk create operations and a 30-second interactive transaction for idempotent, atomic demo data updates.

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
