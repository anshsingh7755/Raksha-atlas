### Primary-source verification tranche — 22 December 2026

- Added three official Ministry of Defence / PIB entries to `server/sources.json`: Project 75 submarine commissioning milestones, INS Arighaat commissioning and INS Tushil commissioning.
- Updated eight inventory rows from `reported` to `official` with direct source links and high confidence for the narrow claims of platform identity and commissioning: INS Kalvari, INS Khanderi, INS Karanj, INS Vela, INS Vagir, INS Vagsheer, INS Arighaat and INS Tushil.
- The official Project 75 source confirms the six boats and their commissioning months/years. Separate PIB releases confirm Arighaat and Tushil commissioning.
- Did not promote INS Arihant, INS Aridhaman, Pinaka current launcher quantity or Tejas current fleet quantity because the sources inspected in this tranche did not establish those specific claims.
- No operational readiness, availability, patrol status, deployment, classified characteristics or inventory totals were inferred.
- Updated `server/inventory-quality-audit.json` with the tranche and counts; added static integrity coverage.
- Commits: `33cf2e2` (source register), `fe273ff` (inventory), `95b9f98` (audit), `e4f3dac` (coverage), plus README/handoff commits.
- No build, tests or browser validation run; validation remains deferred.

### Cross-service inventory reconciliation — 22 December 2026

- Added `server/inventory-quality-audit.json` as a source-preserving audit of the 365-row inventory snapshot.
- Audit found zero duplicate IDs and four exact platform-name groups (eight rows): Tata Kestrel, HAL HTT-40, MQ-9B contract and Su-30MKI additional contract.
- MQ-9B and Su-30MKI are duplicate contract rows. Existing roll-up exclusions are retained; the primary PIB-linked rows remain canonical for roll-ups, while provenance rows stay in the source register.
- Tata Kestrel remains an unresolved conflict: a low-confidence planned/development entry and a secondary-source 15-in-service claim. Neither is merged or promoted.
- HAL HTT-40 remains split between an official Ministry annual-report schedule and a secondary-source 70-aircraft order claim. The reported quantity is not copied into the official row without primary-source confirmation.
- Audit confirms all 365 rows in this snapshot have IDs, platform names, source references and as-of dates. 189 rows carry `reported` verification status and are prioritized for primary-source review.
- Preserved seven service domains: Army, Navy, Air Force, Joint, Cyber, Intelligence and Space.
- Added static regression coverage in `server/defence-register-integrity.test.mjs`.
- Commits: `3862279` (audit), `ccb5838` (coverage), plus README and handoff commits below.
- No inventory facts were overwritten, no records were deleted or automatically merged, and validation remains deferred at the user's request.

### Cross-service missiles and strategic systems register — 22 December 2026

- Added `src/features/strategic/StrategicSystemsRegister.tsx` and `src/features/strategic/strategic-systems-register.css`.
- Integrated into Catalogue → All → Inventory as a separate strategic-systems register, alongside the service-specific Army, Navy and Air Force registers.
- Uses the existing `GET /api/inventory` source. It identifies public records for ballistic/cruise missiles, hypersonic and strategic missile programmes, surface-to-surface and air-launched systems, anti-ship/anti-tank/air-defence missiles, guided rockets and ballistic-missile submarines.
- Dossiers retain source quantity, lifecycle, service, origin, procurement/induction dates, verification/confidence, source ID, technical-profile fields, limitations, roll-up notes, source links and image credits when available.
- Nuclear association is not treated as proof of nuclear armament, nuclear mission, deployed status or operational readiness. Official, reported, AoN, contract, trial, proposed and in-service states are kept separate; missing values remain unstated.
- Added static regression coverage. Existing inventory rows were reused; no speculative missile ranges, warhead data, stockpile totals, deployment locations or operational details were added.
- Commits: `22500ea` (register), `d9a274a` (selector fixes), `32eeaa1` (styles), `bed5331` (catalogue integration), `9a04429` (labels/caveat), `95cf5d3` (regression coverage).
- Validation intentionally deferred at the user's request. No build, test or browser result is claimed for this pass.

### Indian Army equipment dossier register — 22 December 2026

- Added `src/features/army/ArmyEquipmentRegister.tsx` with responsive styling in `src/features/army/army-equipment-register.css`.
- Uses the existing `GET /api/inventory?service=Army` endpoint and filters source records for tanks, armoured vehicles, IFVs/APCs, artillery, rocket systems, missiles, air defence, radars, counter-UAS/EW, mobility and logistics vehicles, engineering systems, UGVs, small arms/equipment and Army aviation.
- Search and lifecycle filters retain source states; counts represent matching source records, not consolidated equipment totals. Historical, in-service, ordered, planned, AoN/RFI and trial entries are not silently merged.
- Click-to-open dossier exposes quantity/status, category, role, origin, procurement/induction year, verification/confidence, source ID, technical-profile fields, data limitations, roll-up notes, source link and image attribution when present.
- Unknown values remain unstated; the register does not infer inventory quantities or technical specifications.
- Integrated into Catalogue → Army → Inventory and added static regression coverage.
- Commits: `6a51294` (register), `7b17cf3` (summary selector fix), `7049b06` (styles), `37cdc91` (catalogue integration), `f8e7986` (labels/accessibility), `8eadc90` (regression coverage).
- Validation intentionally deferred at the user's request. No build, test or browser result is claimed for this pass.

### Indian Navy fleet and submarine dossier register — 22 December 2026

- Added `src/features/navy/MaritimeFleetRegister.tsx` and responsive styling in `src/features/navy/maritime-fleet-register.css`.
- The register is powered by `GET /api/inventory?service=Navy` and filters existing source rows for aircraft carriers, destroyers, frigates, corvettes, submarines, missile systems, patrol/shallow-water craft, landing/amphibious vessels, survey and diving-support vessels, auxiliaries and naval aviation.
- Search and lifecycle filters separate in-service, ordered/production and planned/pipeline entries. Counts are source-record counts, not a consolidated fleet strength.
- Clicking a row opens a dossier with category, source quantity, lifecycle, origin, procurement/induction years, verification/confidence, source ID, technical-profile fields (including class, commissioning year and displacement where present), limitations, source link and image credit.
- Unknown values remain unstated. Class/programme totals and individual ship records are not silently combined; reported entries retain their source verification state.
- Integrated into the existing catalogue when Navy + inventory are selected. Added regression coverage for source endpoint, platform categories, evidence and catalogue integration.
- Commits: `2f0f81f` (register), `6137955` (catalogue integration), `a8bcbef` (styles), `ab531b2` and `6715e32` (register refinements), `a76ea48` (initial regression coverage), `7b836d7` and `dfe802a` (accessibility/test refinement).
- Validation intentionally deferred at the user's request. No build, test or browser result is claimed for this pass.

- Follow-up commit `526cc94`: corrected the aircraft register search input font declaration; no data changes.

### Air Force aircraft profile register — 22 December 2026

- Added `src/features/aircraft/AircraftFleetRegister.tsx`, a data-driven directory powered by the existing `GET /api/inventory?service=Air Force` endpoint.
- The directory includes aircraft, trainers, helicopters, tankers, AEW&C, reconnaissance and uncrewed-aircraft category records; it keeps the source inventory rows intact.
- Added search and lifecycle filters for operational, ordered/production and planned/pipeline records. Summary counts are source-record counts, not rolled-up aircraft totals.
- Clicking a row opens a dossier showing source record ID, lifecycle, quantity, category, origin, procurement/induction years, verification/confidence, as-of date, technical profile, data limitations, primary source and image credit.
- Unknown quantities remain “Not stated”; planned, contracted and in-service records are not merged. Potential duplicate or variant-level rows remain individually visible pending reconciliation.
- Integrated the register into the catalogue when the Air Force service and inventory mode are selected. Added responsive list and dossier styling.
- Added static regression coverage for API source, lifecycle, evidence and profile fields.
- Commits: `894b93f` (register component), `7bedc87` (styles), `eb19254` (catalogue integration), `6972b11` (regression coverage).
- Validation intentionally deferred at the user's request. No build, test or browser result is claimed for this pass.

### Canonical equipment catalogue and list-first view — 22 December 2026

- Replaced one-to-one category grouping with a canonical presentation taxonomy covering combat aircraft, support/surveillance aircraft, helicopters, uncrewed systems, naval combatants, submarines, naval auxiliaries, land armour, artillery, weapons, air defence/sensors/EW, space, support infrastructure, programmes/upgrades and other equipment.
- Procurement, development, upgrade and overhaul category rows are classified into a separate **Programmes & upgrades** group before platform-type matching. The source category label remains visible on each row; source JSON is not rewritten.
- Category filtering now operates on canonical groups, consolidating near-duplicate labels while retaining the original record category.
- Inventory now defaults to compact list view; grid remains available. List rows retain the existing click-to-open dossier, evidence, lifecycle and attribution interactions.
- Platform dossier now shows canonical + source category, procurement year, variant and source ID alongside the existing lifecycle, quantity, origin, manufacturer, role, technical profile and evidence fields.
- Inventory and procurement API requests load independently; a failed pipeline endpoint no longer prevents the inventory directory from rendering.
- Added static regression coverage for canonical taxonomy, procurement separation, list default and source ID display.
- Commits: `d9958ee` (taxonomy/list default), `f839b65` (compact list styling), `b3477ff` (independent loading), `8eb0426` (taxonomy tests), `d60eedd` (procurement classification priority).
- Validation intentionally deferred at the user's request. No build, test or browser result is claimed for this pass.

### Installation directory next pass — 22 December 2026

- Added independent Aviation / Naval / Public directory and Verified / Unverified filters.
- Public directory and supplied source-register endpoints now load independently. One endpoint failure no longer suppresses records from the other endpoint.
- Corrected `GET /api/installations` service/type filtering to include explicit aviation/naval domain values.
- Commits: `fe67bae` (resilient loading and filters), `f0774cf` (filter styling), `d964f0f` (API filter correction).
- Validation intentionally deferred at the user's request. Do not claim build, test or browser validation for this pass.


### Aircraft showcase imagery and profile pass — 22 December 2026

- Replaced the one-image-for-three-programmes showcase with separate Tejas Mk1A, Tejas Mk2 and ADA AMCA model references. The AMCA asset is explicitly identified as an early programme model, not an aircraft in service or a final configuration.
- Added visible image attribution, linked programme references, separate programme status labels and a responsive click-to-open dossier modal with aircraft-specific summary/specification fields.
- Added an integrity test for distinct source-image references, attribution links and modal accessibility hooks.
- Commits: `3adc7c1` (profile data and modal), `7a0d368` (responsive styles), `6be6d30` (regression test).
- **Validation passed:** GitHub Actions run [50922495203](https://github.com/anshsingh7755/Raksha-atlas/actions/runs/50922495203) completed `npm ci`, `npm test` and `npm run build` successfully for the aircraft showcase commits. No local browser session was run; verify external image host availability and modal behavior in a live browser before release.

### Reconciliation review classification — 22 December 2026

- Updated the read-only inventory/register reconciliation report to separate exact class/name matches from individual INS vessel-to-class candidates.
- Individual ship rows retain a candidate register reference but are not counted as confirmed matches. Quantity and lifecycle disagreements are surfaced as review issues; neither source value is overwritten.
- Added regression tests for individual-to-class review, quantity conflict and lifecycle conflict. No database writes or imports were performed.
- Latest validation: GitHub Actions run pending for the reconciliation code and tests; verify its final result before treating this milestone as passed.

### Inventory taxonomy audit — 22 December 2026

- Added `scripts/audit-inventory-taxonomy.mjs` and `npm run data:audit:inventory-taxonomy` as a read-only classification report over `server/inventory.json`.
- The report separates aviation/uncrewed systems, naval platforms, land platforms/vehicles, weapon/missile systems, sensors/electronics, space assets, support equipment, procurement/modernisation and capability/non-platform records. Unmapped records remain explicit review items.
- Added tests for category classification, record preservation and human-review flags. No quantities, lifecycle values, source evidence, or inventory rows were rewritten; this is an audit aid, not source verification.
- Validation is pending in GitHub Actions; do not treat the taxonomy as migrated or the report as authoritative until reviewed.

### Installation source register and API — 22 December 2026

- Added `server/installation-source-register.json` with all 82 aviation installation rows and 15 naval installation rows transcribed from the user-provided master specification.
- Source aircraft/vessel associations and unknown values are preserved. These are source-supplied records, not independently verified facility facts; all coordinates remain null and all verification states are unverified.
- Added read-only `GET /api/installations` with basic query/type/service filters and `GET /api/installations/:id` for an individual source record.
- Added `server/installation-source-register.test.mjs` for 82/15 counts, source order, null preservation and association suffixes.
- Existing `server/bases.json` and its 18 approximate-city Theatre Atlas markers are unchanged. Do not map the 97 source rows until locations and installation identities are independently verified.

### Installation directory UI — 22 December 2026

- Updated `src/features/bases/BasesDirectory.tsx` to load both `/api/bases` and `/api/installations`.
- The directory now displays supplied aviation and naval source rows alongside the existing public city-reference records, with supplied runway counts, establishment years and aircraft/vessel association strings.
- Source rows are explicitly labelled unverified and show location as awaiting verification. They are not plotted on Theatre Atlas because their coordinates remain null.
- No existing city-reference markers were modified.

### Installation source profiles — 22 December 2026

- Added expandable structured profiles to the Air & Naval Bases directory. Supplied rows expose the source designation, installation type, establishment year, runway count where applicable, aircraft/vessel association strings, verification state and data limitations.
- Existing public-source records retain their source links. The source register remains separate from the mapped city-reference dataset; no unverified coordinates are plotted.

### Installation directory filtering and resilience — 22 December 2026

- Added independent filters for Aviation, Naval and Public directory records, plus Verified / Unverified status.
- The public directory and supplied source register now load with independent settled results. If one endpoint fails, the other dataset still renders and the error identifies the unavailable source.
- Summary totals now distinguish supplied rows from public-directory records and count verified public records separately. Search remains across names, places, roles, commands, types and source association fields.

### Installation API filter correction — 22 December 2026

- Corrected `GET /api/installations` so service and type filters search the explicit `installationDomain` (aviation/naval) as well as source classification/type fields. This avoids empty results when the specific installation type is still unverified.

# Raksha Atlas — Living Project Handoff

> **Last documentation update: 22 December 2026**  
> **Repository:** `anshsingh7755/Raksha-atlas`  
> **Active branch:** `work/vercel-api-adaptation`  
> **Latest confirmed branch HEAD before this handoff edit:** `186409f937633e78a3612611acd4c3eb2a50ff7d`  
> **Status:** GitHub Actions CI passed on this branch after the code, tests and roadmap updates. The latest run is recorded below.  
> **Purpose:** restart from this status, but always inspect the checked-out branch and local worktree before editing.

## Current position — 22 December 2026

### Importer source-resolution QA — 22 December 2026

- Inspected all 16 platform-register source links against the 183 registered source records. Exact article URLs are not consistently stored; the previous resolver rejected article URLs when several sources shared a publisher host, including PIB.
- Updated `resolveSource`: exact URL match remains preferred; otherwise a same-host registered homepage is accepted only when it is unique. Multiple non-root source records on the same host remain blocked; no arbitrary first-match fallback.
- Added regression tests for unique publisher-root matching and ambiguous same-host rejection.
- Commits: `f000393` (resolver), `bb8c2bc` (tests). CI result pending.
- This is a source-mapping correctness fix only. It does not assert that every source claim is independently verified, and no database writes or production changes were made.


### Next milestone — normalized platform import planner — 22 December 2026

- Added `scripts/import-normalized-platform-register.mjs` and `npm run db:import:platforms`.
- Default execution is read-only dry-run. It maps the 16-row platform register to normalized platform and variant IDs, service/category IDs, registered sources, lifecycle events and evidence payloads.
- Unknown quantities remain `NULL`; a lifecycle ledger event is planned only when a source register supplies an integer quantity. Year-only induction values remain year-only in the capability profile (no fabricated 1 January dates), and the ledger does not invent an as-of date. No readiness or deployment inference is made.
- Ambiguous/unregistered sources, unknown categories, unsupported lifecycle states and duplicate normalized keys block `--apply`. Apply mode additionally verifies referenced source IDs exist in the database, then writes within one transaction.
- Added unit tests for successful mappings, null quantities, blocked ambiguous mappings and duplicate normalized keys in `scripts/import-normalized-platform-register.test.mjs`. CI initially exposed a duplicate-key check bug; the key now detects repeated canonical platform IDs, and the follow-up run is pending.
- Commits: `b2eb182` (planner/importer), `dcec0fb` (tests), `bd97d8b` (database source preflight), `18781df` (canonical duplicate detection), `9bc17a3` (database source existence check), `f3eb97d` (date precision), plus package/docs updates.
- **No database writes were executed.** The next gate is CI plus a real dry-run report against the checked-in JSON registers and a disposable migrated PostgreSQL database. Review blocked mappings before considering `--apply`.


### Next milestone — PostgreSQL migration validation — 22 December 2026

- Extended the active `.github/workflows/ci.yml` with Java 21 / Maven integration tests before Node tests and production build.
- Extended `BackendIntegrationTest` to assert Flyway V5 succeeds on a fresh disposable PostgreSQL 17 Testcontainers database, all 11 normalized defence tables exist, and all 62 initial equipment categories are seeded.
- This validates migrations V1–V5 in a clean database during CI. It does **not** apply migrations to the user's local or production database, nor does it import or reconcile platform records.
- Commits: `78cbaf1` (CI job), `30bae72` (migration integration assertion). Await the resulting GitHub Actions run before treating the gate as passed.
- Next after CI: inspect and repair the normalized importer; implement dry-run reporting for platform / variant / source-evidence mapping; keep all inserts disabled unless an explicit `--apply` is supplied and duplicate/ambiguous rows are reported.


Raksha Atlas is still running on the root **React + TypeScript + Vite frontend** and **Node.js API**. The Next.js, Spring Boot and FastAPI directories remain migration/support components; they have not replaced the active website request path.

The work in this pass is a **targeted audit and partial implementation**, not completion of the entire master prompt. Detailed evidence and gaps are in [the 22 December defence data audit](docs/audits/2026-12-22-defence-data-audit.md).

### Latest follow-on changes — 22 December 2026

- Inventory directory now supports a compact list layout alongside the card grid, per-category collapse/expand controls, and a one-click reset for search/category/lifecycle filters.
- Platform imagery quality: removed ten known mismatched images from the platform register (including wrong aircraft, ship-class and vehicle photos). Where an exact image could not be confidently matched, the catalogue falls back to its platform-specific reference or neutral placeholder rather than presenting an incorrect vehicle as fact.
- Added regression tests for the new layout controls and for the rule that an image flagged as mismatched must remain blank. Latest implementation commit: `7451e0e73ea13a86ed8de86f0da1b718008aa2b4`. These tests are committed but have **not yet been confirmed by CI**. The UI has not been exercised in a live browser session.

### Changes committed in this pass

| Area | Change |
|---|---|
| Database contract | Added additive Flyway `V5__defence_intelligence_model.sql`: normalized services/categories (62 initial category seeds), platforms, variants, evidence, media rights metadata, lifecycle ledger, programme milestones, engines and public installations. Added optional platform/variant references to `inventory_items`. **V5 is not applied.** |
| Inventory / data | Preserved the current interactive catalogue, profiles, filters and evidence-separated rollups. Did not create unverified quantity or platform records. |
| Theatre Atlas | Removed static platform profiles and the naval/space procurement strip. Added API-backed Air Force and Navy base layers using the existing `/api/bases` route. |
| Public base data | Added city-centre reference coordinates to the current 18 public base records. Multiple establishments in one city share one marker. These are **not** station, runway, perimeter, unit or deployment coordinates. |
| Programmes | Moved Navy and Space procurement records into the Programmes page; source links, stage labels, quantities as stated and delivery windows remain separate. |
| QA / documentation | Added `server/defence-register-integrity.test.mjs`, a dated audit report, and updated README / roadmap / handoff. |

Key commits in this pass:
- `b49836f` — initial normalized schema staged in the historical path (subsequently relocated).
- `be685c9` — removed the misplaced schema draft after relocation.
- `1de32b6` — added Flyway V5 in the active Spring Boot migration path.
- `076ac51` — removed misplaced platform and procurement panels from Theatre Atlas.
- `dfff3f0` — moved Navy / Space procurement into Programmes.
- `187c159` — added public city-level base map references.
- `5a6bd55` — integrated Air Force / Navy base map layers and detail panels.
- `fc984b2` — styled base detail metadata.
- `3d2207d` — added four register / Atlas integrity tests.
- `d383b9b` — added the data and architecture audit.
- `ce5f928` — updated the root README.
- `186409f` — updated the delivery roadmap.

### Register counts found during the audit

These are **source-row counts**, not equipment totals or verified operational strengths:

| Checked-in register | Rows |
|---|---:|
| `server/inventory.json` | 365 |
| `server/equipment-catalog.json` | 706 |
| `server/platform-register.json` | 16 |
| `server/programmes.json` | 103 |
| `server/sources.json` | 183 |
| `server/bases.json` | 18 |

The 365-row inventory and 706-row reference catalogue have different purposes and must not be summed together. The platform register remains too small for the full requested coverage. The base list is selected and non-exhaustive; it is not the 82-record example shown in a reference screenshot. Exact operational quantities remain source-dependent.

### Validation state

- **GitHub Actions:** push run [50914300631](https://github.com/anshsingh7755/Raksha-atlas/actions/runs/50914300631) and PR run [50914309427](https://github.com/anshsingh7755/Raksha-atlas/actions/runs/50914309427) completed successfully for the 22 December branch state. The workflow ran `npm ci`, `npm test` and `npm run build`; all steps passed.
- The CI run covers the committed Vite TypeScript build and Node tests. It is not a live browser test or a database migration test.
- No PostgreSQL migration, normalized-data backfill, or importer execution was performed. Flyway V5 has not been applied.
- No local Docker/browser validation or production deployment was performed during this pass.
- Existing source imagery and variant/profile coverage still need a complete rights-aware, platform-by-platform review.
- The 18 base records are approximate city references only. No sensitive unit or installation-level mapping has been introduced.

### Immediate next steps

1. Inspect the local branch and `git status -sb`; preserve uncommitted files and environment configuration.
2. Validate Flyway V1–V5 on a disposable PostgreSQL database first. Confirm the actual migration history and backups before considering any real database.
3. Build an idempotent **dry-run** importer for normalized platform/variant/evidence/lifecycle records; do not infer data or quantities from the 706-row reference catalogue.
4. Canonicalize and verify platform variants across Air Force, Navy, Army and strategic systems, preserving evidence and disputed values.
5. Expand public installation records from attributable sources, keeping map precision city-level or coarser.
6. Complete Kaveri/engine profiles, programme milestones, platform-specific imagery/licences and news-to-platform/programme links.
7. Run browser/mobile checks for Inventory, Programmes and all Theatre Atlas layers before any production release.

## Repository and architecture reference

- Repository root contains the active `src/` Vite application, `server/` Node API, `api/` Vercel adapter, `ai/` FastAPI service, `backend/` Spring Boot candidate, `frontend/` Next.js migration scaffold, `database/`, `scripts/`, `data-engineering/`, `infrastructure/`, `deploy/` and `docs/`.
- Root `package.json` scripts include `dev`, `api`, `dev:full`, `build`, `preview`, `test`, `db:migrate`, `db:import`, `db:reconcile`, `sync:reference`, `rag:sync`, and Next.js scaffold commands.
- Active local browser path is the Docker web container at `http://localhost:8080`; root Vite dev server normally uses `http://localhost:5173`; Node API normally uses `http://localhost:8787`.
- Default Compose services are `db`, `api`, `ai`, and `web`. Optional profiles include migration, cache and monitoring.
- Vercel configuration currently runs `npm run build`, publishes `dist`, and includes `server/**/*` for `api/[...path].mjs`. Do not change build roots/output paths without reviewing `vercel.json`, `Dockerfile`, `docker-compose.yml` and Vite config together.
- Data stores: `defence_db` and `application_db` are the canonical migrated databases in the documented migration baseline; legacy `raksha_atlas` must remain preserved unless an explicit approved retirement plan exists. The current checked-in Compose configuration still declares a `raksha_atlas` service database, so reconcile this deployment configuration with the intended split-database architecture before changing database wiring.

## Phases and delivery status

The full criteria remain in [docs/roadmap/README.md](docs/roadmap/README.md). Current status after the 22 December pass:

| Phase | Scope | Status / exit condition |
|---|---|---|
| 0 | Audit and active website completion | **Targeted audit completed.** Full route-by-route, hardcoding and visual audit is still outstanding. |
| 1 | Database architecture | **Flyway V5 added, not applied.** Requires disposable-PostgreSQL validation, review and migration-history check. |
| 2 | Data research / population | **Not complete.** Canonical platform/variant/evidence mapping and normalized import remain outstanding. |
| 3 | Inventory | Existing cards, filters, profile dialog and sourced rollups retained. Full category/variant coverage and media review remain. |
| 4 | Theatre Atlas | Air Force / Navy layers now use the current 18 public records with city-level markers. Coverage and browser validation remain. |
| 5 | Programmes / engines | Naval / space pipeline moved into Programmes. Engine profiles and richer sourced milestones remain. |
| 6 | News pipeline | Not changed in this pass; deduplication and platform/programme relationship checks remain. |
| 7 | Visual enhancement | Partial; rights-aware variant imagery and responsive review remain. |
| 8–9 | QA / integration | GitHub CI passed (tests + build). Database, browser, map interaction and runtime checks remain. |
| 10 | Deployment / cutover | No deployment or cutover performed or approved. |

### Phase execution rules

- A phase may have code committed while runtime validation, production deployment or cutover is still pending.
- Use four separate labels: **implemented**, **automated tests passed**, **deployed**, **cutover approved**.
- A phase is complete only when its documented acceptance criteria have evidence.
- Phase 0 website completion and validation precede retiring or replacing the active Vite/Node stack.
- Phases 1–10 are a controlled migration sequence, not parallel replacement products.
- Do not introduce Kafka, Spark, Kubernetes/EKS or other infrastructure just because they appear in the target architecture; require a workload and operational justification.

## Database migration baseline (25 November 2026)

Canonical databases in the migration record: `defence_db` and `application_db`. Legacy `raksha_atlas` remains preserved.

| Defence dataset | Rows |
|---|---:|
| Sources | 184 |
| Inventory | 363 |
| Programmes | 103 |
| Procurement | 28 |
| Articles | 1,176 |
| Timelines | 22 |
| History | 20 |
| Reference data | 758 |
| **Total** | **2,654** |

Application baseline: 6 documents and 4 components. These are historical reconciliation figures from 25 November 2026, not a live count. Do not rerun importers or clean data without first inspecting current database state and backups.

## Safety and collaboration rules for future sessions

1. Start by reading this file and checking the actual repository branch/status.
2. Use the latest commit on `work/vercel-api-adaptation` as the GitHub baseline; do not assume the local working tree matches it.
3. Never run `git reset --hard`, `git clean`, `docker compose down -v`, destructive SQL or database import/cleanup commands as routine troubleshooting.
4. Preserve `.env`, untracked files, uploaded images, source JSON, migration backups and database volumes.
5. Never print or commit secrets.
6. For code changes, inspect the relevant source and its callers before editing; make focused changes; run build/tests; report exact outcomes.
7. For defence data, retain source URLs, dates, confidence and lifecycle distinctions. Separate official releases, attributed reporting, estimates and proposals.
8. For maps, show only public, non-sensitive geography. Do not plot installation-level or unit deployment locations. Distinguish state boundaries from command jurisdictions.
9. When a new ChatGPT chat starts, paste this file and say: **"Continue Raksha Atlas from the Current position in README-HANDOFF.md. First inspect Git status and the latest branch; do not redo completed work."**

---

## Purpose
Raksha Atlas is a public-source defence intelligence platform covering inventory, programmes, procurement, articles, sources, documents, timelines and history. Use public, attributable information; preserve provenance and distinguish reported plans from confirmed contracts or deliveries.

## Start after laptop shutdown
1. Start Docker Desktop.
2. Open the repository root in PowerShell.
3. Run `docker compose up -d --build`.
4. Open http://localhost:8080.
5. Check with `docker compose ps`.
6. Stop safely with `docker compose down`; never use `down -v` for routine shutdown.

## Intended project structure
- `frontend/` — React, TypeScript and Vite website.
- `server/` — Node.js API, data services and compatibility datasets.
- `api/` — Vercel API adapter.
- `ai/` — FastAPI document extraction and AI support.
- `database/defence/` — defence schema, imports and migrations.
- `database/application/` — application schema, migrations and metadata.
- `infrastructure/` — Docker, deployment, monitoring and security.
- `scripts/` — database, ingestion and maintenance operations.
- `data-engineering/` — optional data pipelines.
- `docs/` — architecture, development and operational documentation.
- `archive/` — preserved inactive implementations.
- `backup-db-migration/` — migration backup material.

Root configuration includes `.env`, `.env.example`, `.gitignore`, `package.json`, `Dockerfile`, `docker-compose.yml`, `vite.config.ts`, `vercel.json` and TypeScript configuration.

**Compatibility caution:** the GitHub branch's previously committed code still documented the original root `src/` Vite layout. The local workspace was subsequently reorganized to `frontend/`. Confirm the actual checked-out tree and Vercel build settings before treating that move as synchronized or changing deployment paths.

## Architecture and request flow
Browser → React/Vite frontend → Node.js API → PostgreSQL.

The API uses:
- `defence_db` for defence-domain records.
- `application_db` for application documents and component metadata.

FastAPI is a supporting service for AI/document extraction, not a required dependency for ordinary website requests. Vercel uses the root deployment adapter/configuration; preserve its compatibility.

## Development history: Phase 0–10
The project roadmap evolved through these broad stages:
- Phase 0 — repository foundation and development environment.
- Phase 1 — initial website and core application foundation.
- Phases 2–5 — domain/backend contracts, data services, AI/document extraction, ingestion and RAG capabilities.
- Phases 6–9 — security/identity, data engineering, search, infrastructure and delivery work.
- Phase 10 — deployment architecture and controlled migration planning.

This is a compact historical map, not proof that every planned feature in every phase is complete. Consult the retained phase plans and historical notes in `docs/` and `docs/miscellaneous/` for exact scope and acceptance status. Mark work complete only when its implementation and checks are evidenced.

## PostgreSQL migration — reconciled baseline (25 Nov 2026)
Canonical databases:
- `defence_db`
- `application_db`

Legacy `raksha_atlas` is retained.

| Defence dataset | Rows |
|---|---:|
| Sources | 184 |
| Inventory | 363 |
| Programmes | 103 |
| Procurement | 28 |
| Articles | 1,176 |
| Timelines | 22 |
| History | 20 |
| Reference data | 758 |
| **Total** | **2,654** |

Application database baseline: 6 documents and 4 components.

The importer `scripts/import-defence-database.mjs` was updated for duplicate IDs in the source article data. The import/reconciliation work completed and exact duplicate rows were reconciled. Do not rerun imports or delete source JSON, backups or PostgreSQL volumes without a specific reason.

## Significant implementation changes recorded in the local project work
- 29 Nov 2026 — Replaced the raw inventory/reference-table view with a service-first Army, Navy and Air Force equipment catalogue; added card-based inventory and procurement views with filters, source links and lifecycle distinctions. Articles remain separate. UI change committed as `f5775251fb289b3f684fd2d6ed05ab03dbf63e4f`.

- `server/db/store.mjs`: separate Defence and Application PostgreSQL pools; application schema loading and status support.
- `scripts/import-defence-database.mjs`: deterministic handling of duplicate article IDs.
- `docker-compose.yml`: PostgreSQL, API, AI and web services; optional migration/monitoring/cache profiles; canonical database connection configuration.
- `Dockerfile`: API and Vite web build stages.
- `package.json`: development, build, database and ingestion commands.
- `database/`: defence/application schemas, imports, migrations and initialization resources organized separately.
- `infrastructure/deployment/`: consolidated deployment/Nginx configuration.
- `archive/`: Next.js and Spring Boot migration implementations preserved rather than deleted.
- Root documentation consolidated into exactly two root handbooks: `README.md` (quick start) and `README-HANDOFF.md` (living project state). The former docs index is preserved as `docs/miscellaneous/documentation-index.md`.

These notes summarize work performed in the local workspace/conversation. They do not assert that every listed local modification has already been pushed to this GitHub branch.

## Last confirmed runtime state
On 25 Nov 2026, local Docker output showed:
- PostgreSQL healthy.
- FastAPI AI healthy.
- Node API started and listening on port 8787.
- Web container started on port 8080.
- `http://localhost:8080` returned HTTP 200.
- `defence_db`, `application_db` and legacy `raksha_atlas` existed.

That successful check preceded the latest frontend and documentation restructuring. Reconfirm runtime after path changes before declaring the new layout fully validated.



### Inventory-to-platform reconciliation report (22 December 2026)

- **Reconciliation normalization QA:** corrected escaped regex handling for `INS` prefixes and trailing `class`; strict matching now recognizes 9 of 365 inventory rows against the 16-row register. Added regression coverage; this is a name-match count, not a verified completeness score.


- Added `scripts/reconcile-inventory-register.mjs` and tests; run with `npm run db:reconcile:inventory`.
- Input snapshot: 365 inventory rows across Army, Navy, Air Force and other public-data groupings; 16 platform-register rows. These are source-record counts, not equipment totals.
- Matching is deliberately strict: normalized service + platform/class name only. Unmatched and duplicate-key candidates remain review items; no fuzzy matching, quantity aggregation, confidence upgrades or database writes occur.
- Report retains quantity, lifecycle/status, confidence, verification, source ID and as-of date per inventory row.
- Next: inspect the report output and prepare a curated alias/evidence reconciliation queue; do not expand the canonical register by copying ambiguous reference-catalogue rows.

## Current position and next work

**Current focus (22 December 2026):** complete the normalized defence data backfill and browser verification without interrupting the active Vite / Node application. The earlier repository-restructuring note below is historical and must not override the current structure confirmed in the audit.

Next work is listed in the current-position section above. Do not treat the V5 schema as a completed database migration, and do not rerun legacy imports without checking target DB state and backups.

## Git handoff

- Latest source commit after reconciliation-key normalization fix: `afdee16ee605542c14418dd8a99444d2066e3314` (CI pending at handoff).

- Repository: `anshsingh7755/Raksha-atlas`
- Branch updated by this documentation change: `work/vercel-api-adaptation`
- Previous code baseline before these handbook commits: `1499cdd7f7c6a6b7add460836dc9b91580e4776d`
- Latest synchronized documentation commit before this handoff update: `7f8066022862b255e580bd462cf65397e82b110c` (removed the extra `docs/README.md`; preserved its index as `docs/miscellaneous/documentation-index.md`).
- The intended two root handbooks are `README.md` (quick start) and `README-HANDOFF.md` (living project state).

## Rules for the next ChatGPT session
1. Read this file first.
2. Treat the checked-out repository and Git status as the source of truth.
3. Continue from **Current position and next work**.
4. Do not repeat completed migration/import work.
5. Preserve `.env`, source JSON, backups and PostgreSQL volumes.
6. Whenever code, configuration or structure changes, add one concise dated line here and commit the updated handoff.
7. Record only tests actually run and their real results.


## Telegram intelligence intake — status update (30 November 2026)

**Purpose:** Telegram is an input channel for user-submitted defence intelligence, not a conversational assistant.

### Intended workflow
1. Receive a text claim, URL, X post, screenshot or document from the owner's Telegram account.
2. Preserve the original submission, received timestamp, message metadata and attachment.
3. Extract candidate facts and identify affected equipment, programmes, organisations, events and dates.
4. Match candidates against existing Raksha Atlas records and prepare proposed news, programme and timeline changes.
5. Preserve source URLs, publication dates, attribution and confidence. Claims without corroboration remain explicitly unverified.
6. Require owner approval before changing canonical website records or publishing updates.
7. Apply approved changes through a controlled database/API or GitHub change path, with an audit trail.

### Current implementation evidence
- A local Telegram intake bot exists under `apps/telegram-intel/`; its local files have not yet been confirmed committed to this branch.
- A test text submission was saved to `apps/telegram-intel/data/inbox/` as an individual JSON record.
- The saved test record shows `processing_status: analysed`, model `openai/gpt-oss-120b`, `analysis_error: null`, and `source_status: unverified`.
- The current local bot sent an AI analysis reply, which is **not the required product behavior**. Reconfigure it as a silent/background intake service; do not send analysis reports to Telegram.
- The Telegram polling log reported `Conflict: terminated by other getUpdates request`. This indicates another instance is polling with the same bot token. Run only one polling instance at a time.
- FastAPI/Groq model routing was previously tested successfully on local port 8001. This does not prove that approved updates are connected to the live website database.

### Not yet implemented / not yet verified
- Silent intake behavior (no AI analysis reply to Telegram).
- Robust source/article extraction and OCR for screenshots/documents.
- Structured entity matching against the canonical defence database.
- Draft generation for news, programme records and timelines.
- Owner approval/rejection workflow and immutable approval-to-draft binding.
- Safe application of approved changes to the website database, including audit history and rollback.
- Hosted 24/7 deployment and single-instance polling/worker orchestration.
- End-to-end validation that an approved Telegram submission changes the intended website records.

### Next implementation sequence
1. Stop duplicate bot processes and confirm only one poller is active.
2. Inspect the actual database schema, API write paths and local Telegram bot code before changing integration behavior.
3. Change Telegram handling to persist submissions silently; process them in a background worker.
4. Generate structured, source-attributed proposals linked to existing programme/equipment IDs; never treat an unsupported claim as confirmed.
5. Add owner approval/rejection, then apply approved changes through the existing canonical API/database path with audit logging.
6. Test one sample end-to-end: intake → stored source → proposed news/programme/timeline updates → approval → database verification → website verification.
7. Only then deploy the service for laptop-independent operation.

**Safety rule:** a Telegram message is an intelligence lead, not proof. Preserve the original wording and provenance; distinguish official confirmation, attributed reporting, estimates and unverified claims. Never silently replace existing canonical facts.
