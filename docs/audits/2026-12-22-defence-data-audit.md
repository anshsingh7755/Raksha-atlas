# Raksha Atlas — Defence Data & Architecture Audit

**Audit date:** 22 December 2026  
**Repository:** `anshsingh7755/Raksha-atlas`  
**Branch inspected:** `work/vercel-api-adaptation`  
**Scope:** repository tree, active root application, API routes, defence JSON registers, SQL/Flyway history, Inventory catalogue, Programmes, bases directory and Theatre Atlas. This is a targeted implementation audit, not a line-by-line security or defence-fact certification.

## 1. Architecture confirmed

- The active website is the root React + TypeScript + Vite application in `src/`, served with the Node.js API in `server/`.
- `frontend/` (Next.js), `backend/` (Spring Boot), `ai/` (FastAPI) and `data-engineering/` are migration/supporting components. They have not replaced the active request path.
- The active API reads defence inventory, bases, programmes and related registers from JSON files. PostgreSQL currently backs selected news/application data; structured defence-domain import is not yet the active source of truth.
- `backend/src/main/resources/db/migration/` is the Spring Boot Flyway migration path. The older `database/migrations/` directory is historical/staged and is not the active Flyway sequence.
- The existing root import script is an idempotent upsert/dry-run importer for legacy `inventory_items`, `sources`, `programmes` and procurement rows. It does not yet populate the normalized platform/variant/evidence/lifecycle tables added by V5.

## 2. Current register inventory

Counts were read from the checked-in JSON files on the inspected branch. They are row counts, not totals of operational equipment or unique real-world platforms.

| Register | Rows | ID duplicates found | Notes |
|---|---:|---:|---|
| `server/inventory.json` | 365 | 0 | Mixed service/domain coverage; contains equipment and capability records, not a reconciled force-wide operational inventory. |
| `server/equipment-catalog.json` | 706 | 0 | Source-led reference rows; do not treat the row count as 706 unique platforms or active assets. |
| `server/platform-register.json` | 16 | Not applicable | Small display/profile register; several categories only, and imagery still requires a per-variant review. |
| `server/programmes.json` | 103 | 0 | Structured programme dossiers; status and stage confidence vary by record. |
| `server/sources.json` | 183 | 0 | Source registry. A registered source does not independently verify every claim that cites it. |
| `server/bases.json` | 18 | 0 | Selected publicly identified Air Force and Navy establishments; not the 82-record coverage suggested by the reference screenshot and not exhaustive. |

A new Node test (`server/defence-register-integrity.test.mjs`) checks unique stable IDs in the five row-based registers above, validates the base map's city-only coordinate contract, and guards the Theatre Atlas / Programmes separation.

## 3. Existing implementation strengths retained

- Inventory cards are already interactive and open detailed profile dialogs.
- The catalogue already supports service, category, status/lifecycle and text search filters.
- Inventory register summaries separate official/verified from reported quantities and exclude marked duplicate cohorts.
- Equipment source URLs, confidence, as-of dates, image attribution and data limitations are shown where present.
- Programmes already has dossier records, status/evidence filters, source links and a timeline panel.
- Theatre Atlas already has a shared Leaflet map, public location points, command references and interactive map tools.

The Inventory was therefore extended through its existing architecture rather than replaced with a parallel card system.

## 4. Quality gaps found

1. The 365-row inventory contains service labels such as Space, Cyber, Intelligence and Joint alongside Army, Navy and Air Force. Some records are not physical inventory items. A canonical taxonomy and review are required before reporting category totals.
2. The 706-row equipment catalogue is a secondary/reference dataset with mixed operators and source quality. It must not be merged directly into official inventory counts.
3. The 16-row platform register is too small for the requested platform coverage, and some existing image assignments need verification against the exact platform and variant. A generic category image is not an acceptable substitute for a sourced platform image.
4. The 103 programme dossiers do not all have equally strong sources or normalized stage evidence. Unverified stages, reported proposals, official approvals, contracts, construction and deliveries must stay distinct.
5. The base register contains only 18 selected public records. Its names and roles are source-linked, but the set is incomplete and the source classification differs by record.
6. The current base directory has no full facility-level geospatial dataset. City-level markers can support navigation, but cannot be used to infer runway, perimeter, unit or deployment locations.
7. The Theatre Atlas previously embedded static equipment profiles and a naval/space procurement strip. These belonged in Inventory and Programmes, not in the geographic atlas.
8. The media layer is not yet a complete rights-aware platform image library. Attribution and licence/reuse permission need to be recorded for each asset before broader image replacement.

## 5. Changes implemented in this pass

### Database contract

Added `backend/src/main/resources/db/migration/V5__defence_intelligence_model.sql` as an additive Flyway migration. It introduces:

- Service and service-scoped equipment category tables, with 62 initial category rows covering the requested Air Force, Navy, Army and joint capability hierarchy.
- Canonical equipment platform and variant tables.
- Rights-aware equipment media metadata.
- Claim-level evidence/provenance with verification status, confidence, source publication date, collection date and last-verified date.
- Lifecycle-specific inventory ledger events. Operational, delivered, ordered, pending, production, development, proposed and retired quantities remain separate.
- Programme milestone, engine and public installation tables.
- Optional platform/variant links on the existing `inventory_items` table.

**Migration V5 is committed but not applied.** No live database connection, migration, import, backfill or production data write was performed. The migration depends on the existing Flyway `sources`, `programmes` and `inventory_items` tables created by earlier migrations. Validate this against the actual database migration history and a backup before applying.

### Inventory and Programme placement

- Preserved the existing Inventory service/category card structure, profile dialog, evidence labels and lifecycle-separated totals.
- Removed hardcoded `platformProfiles` from `src/components/TheatreAtlas.tsx`.
- Removed the embedded naval/space procurement panel and its procurement API requests from Theatre Atlas.
- Added the Navy and Space future-procurement records to `src/features/programmes/ProgrammeDossierExplorer.tsx`, preserving stage, stated quantities, delivery windows and source URLs.

### Public bases in Theatre Atlas

- Added approximate city-centre reference coordinates to the 18 current base records and documented the coordinate policy in `server/bases.json`.
- Added independent **Air Force bases** and **Naval bases** map layers, populated from the existing `/api/bases` endpoint.
- Records in the same city use one shared city marker; the side list selects the individual establishment profile.
- The base detail view shows service, city, command reference, confidence, review date, source and limitations.

**Coordinate policy:** all new markers are approximate city references, not coordinates of a station, runway, naval base, facility perimeter or military unit. No readiness, disposition or live deployment information is mapped.

## 6. Phase status after this pass

| Prompt phase | Status | Remaining work |
|---|---|---|
| 0 — Audit | **Targeted audit completed** | Exhaustive hardcoded-data scan and full route-by-route browser audit remain. |
| 1 — Database architecture | **V5 schema added; unapplied** | Review migration against a real DB, test Flyway up/down strategy, implement backfill/import and reconciliation. |
| 2 — Data research/population | **Not complete** | Curate canonical platform/variant records and claim-level evidence; expand bases; review images and specifications. |
| 3 — Inventory redesign | **Existing interactive catalogue retained** | Complete category normalization, platform coverage, variant profiles, image library and data-driven category summaries. |
| 4 — Theatre Atlas | **Base layers integrated for 18 current records** | Expand public records with evidence; add base search and richer profiles; validate mobile/browser map behavior. |
| 5 — Programmes/engines | **Naval/space pipeline moved to Programmes** | Build full Kaveri/engine records, programme category navigation and source-backed milestones. |
| 6 — News pipeline | **Not changed in this pass** | Deduplication and platform/programme links need further validation. |
| 7 — Visual enhancement | **Partial** | Variant-specific imagery, legal reuse metadata and full responsive QA remain. |
| 8 — QA | **Integrity tests added; CI pending** | Await workflow result; run full build, API tests, migrations and browser regression suite. |

## 7. Validation still required

- GitHub Actions `CI` executes `npm ci`, `npm test` and `npm run build`. The latest run for this change set must be checked before marking the branch green.
- The new integrity tests are committed, but their result is pending until the workflow completes.
- TypeScript build, local Vite/Node runtime, API integration, mobile browser behavior, map marker interaction and image loading have not been independently executed in a local browser during this pass.
- Flyway V5 syntax and table dependencies still need a disposable PostgreSQL integration test.
- Production deployment, DB migration, JSON-to-PostgreSQL cutover and Vercel production-branch alignment are unchanged and not approved by this audit.

## 8. Safe next execution order

1. Wait for and inspect the CI result; repair failures before adding more UI.
2. Validate V5 with a disposable PostgreSQL database using the existing V1–V4 migrations plus V5.
3. Build a curated canonical mapping from the 365 inventory rows to platforms, variants, service-scoped categories and source evidence. Do not infer quantities from the 706 reference rows.
4. Implement an idempotent dry-run importer for the normalized tables; only execute it against a verified non-production database with a backup.
5. Expand and source-check platform variants, programme dossiers, engines and base records.
6. Complete image provenance/licensing, base detail interactions and browser/mobile regression tests.
7. Only after data parity and rollback are demonstrated, propose production migration/cutover.

---
**Audit rule:** a record count, code commit or visually populated card is not proof of a verified military inventory figure. Keep every unknown quantity unknown, and preserve reported, verified and estimated claims separately.
