# Raksha Atlas — Living Project Handoff

> **Last documentation update: 19 December 2026**  
> **Repository:** `anshsingh7755/Raksha-atlas`  
> **Active branch:** `feature/india-defence-intelligence-refresh`  
> **Latest confirmed code implementation commit:** `0080b6c30539d6acecb63a0e1dd235e078fd7700`  
> **Purpose of this file:** the authoritative restart point for a new ChatGPT conversation. Read this file, then inspect the actual Git branch/status before editing code.

## Current position — 29 November 2026

The project is in **Phase 0 product completion / visual refinement**, while Phases 1–10 remain the controlled longer-term migration and production roadmap. The current active application is still the root **React + TypeScript + Vite frontend** with the **Node.js API**. The Next.js and Spring Boot implementations are migration candidates/scaffolds; they have not replaced the active Vite/Node request path.

### Work completed in the latest UI / Theatre Atlas iteration

- Standardised the intended product visual direction around the supplied Raksha Atlas reference: dark navy/royal-blue surfaces, high-contrast light typography, restrained gold accents, glass-like panels and an aviation-led hero background.
- Updated the home/overview hero to use the supplied high-resolution Indian fighter-aircraft image as the background and refined the hero composition, headline, navigation and supporting sections.
- Added service-first equipment catalogue presentation for aircraft, naval platforms, armoured vehicles and missile systems, replacing generic database-counter messaging with meaningful capability-led descriptions in the design direction.
- Continued dark-blue styling across the catalogue, programme and command surfaces. Some earlier screenshots still showed white/light panels and low-contrast typography; treat those as defects to validate, not as accepted final design.
- Theatre Atlas: added interactive India state/UT selection and regional command-reference panel, hover/highlight behavior, map reset/zoom controls, and a public command-structure directory.
- Added simplified India state/UT GeoJSON geometry intended to show India's claimed extent in Jammu & Kashmir (including PoK/Gilgit-Baltistan) and Ladakh (including Aksai Chin); added source attribution and a visible caveat that the geometry is third-party and simplified.
- Added region-name aliases for Uttarakhand/Uttaranchal, Odisha/Orissa and Andaman & Nicobar naming variants.
- Added public organisational hierarchy descriptions for Army, Air Force, Navy and joint/tri-service structures. The map's state-to-command association is an informational reference only; state boundaries are not military command boundaries.
- Corrected a TypeScript syntax error in `src/components/TheatreAtlas.tsx` caused by a literal escaped newline. The fix is committed, but a successful full local Docker build after the fix has **not** been reported in this conversation.

### Latest map / command implementation commits

| Commit | Change |
|---|---|
| `3bfc5d4` | Add simplified India state boundaries including PoK and Aksai Chin reference geometry |
| `c3f44e1` | Correct Theatre Atlas India map extent and expand public command directory |
| `1891379` | Style India-first interactive map and command structure directory |
| `2fef099` | Add map data attribution and state-name aliases; latest confirmed branch HEAD |

The TypeScript newline correction was also committed as `1b8e46f` earlier in this conversation. Confirm the commit ancestry with Git rather than assuming abbreviated hashes are sufficient.

### Current validation status — do not overstate

- The branch HEAD and committed source files were inspected on GitHub.
- The user previously encountered a Docker frontend TypeScript build failure at `src/components/TheatreAtlas.tsx(52,56)`; the literal escaped newline was fixed and committed.
- No successful post-fix `docker compose up -d --build` output has yet been supplied.
- The map has been shown in browser screenshots, but its full India outline/PoK/Aksai Chin geometry still needs visual comparison against authoritative Survey of India boundary material.
- The command association dataset is partial. Do not imply every state/UT has a fully researched, official state-to-command mapping.
- Do not describe a GitHub commit as a verified local deployment. The local machine's current branch, uncommitted files, Docker state and rendered result must be checked separately.

### Immediate next steps (documentation handoff)

1. Pull the active branch safely and inspect `git status -sb`; preserve all untracked files and local changes.
2. Run `npm run build` and `npm test` from the repository root.
3. Run `docker compose config --quiet`, then `docker compose up -d --build` if the configuration passes.
4. Verify `docker compose ps`, `http://localhost:8080`, and the browser routes `/#overview`, `/#inventory`, `/#programmes`, and `/#atlas`.
5. Review the map's whole-India framing, state selection, boundary geometry, map labels, mobile behavior and attribution. Replace the simplified geometry with an authoritative, properly licensed vector boundary before calling it publication-grade.
6. Validate all text contrast and remove any remaining light-theme/white cards that conflict with the approved dark-blue-only theme.
7. Expand command references only from attributable public sources; clearly separate operational commands, training commands, joint commands, agencies and proposed structures.
8. Record exact validation output and update this handoff after each meaningful committed change.

## Repository and architecture reference

- Repository root contains the active `src/` Vite application, `server/` Node API, `api/` Vercel adapter, `ai/` FastAPI service, `backend/` Spring Boot candidate, `frontend/` Next.js migration scaffold, `database/`, `scripts/`, `data-engineering/`, `infrastructure/`, `deploy/` and `docs/`.
- Root `package.json` scripts include `dev`, `api`, `dev:full`, `build`, `preview`, `test`, `db:migrate`, `db:import`, `db:reconcile`, `sync:reference`, `rag:sync`, and Next.js scaffold commands.
- Active local browser path is the Docker web container at `http://localhost:8080`; root Vite dev server normally uses `http://localhost:5173`; Node API normally uses `http://localhost:8787`.
- Default Compose services are `db`, `api`, `ai`, and `web`. Optional profiles include migration, cache and monitoring.
- Vercel configuration currently runs `npm run build`, publishes `dist`, and includes `server/**/*` for `api/[...path].mjs`. Do not change build roots/output paths without reviewing `vercel.json`, `Dockerfile`, `docker-compose.yml` and Vite config together.
- Data stores: `defence_db` and `application_db` are the canonical migrated databases in the documented migration baseline; legacy `raksha_atlas` must remain preserved unless an explicit approved retirement plan exists. The current checked-in Compose configuration still declares a `raksha_atlas` service database, so reconcile this deployment configuration with the intended split-database architecture before changing database wiring.

## Phases and delivery status

The detailed phase plans and acceptance criteria live in [`docs/roadmap/README.md`](docs/roadmap/README.md). The following is the working index, not a claim that all production cutovers are complete.

| Phase | Scope | Status / exit condition |
|---|---|---|
| 0 | Complete and validate the current website: inventory, commands, programmes, news, Theatre Atlas, search, documents, AI assistant, accessibility and quality gate | **Active product-completion phase.** Core modules exist; some validation and UI refinement remain. Latest focus: dark-blue design system, overview, inventory presentation, India map and command directory. |
| 1 | One-time frontend migration to Next.js | Migration scaffold and documented sub-phases exist. Vite remains active until browser parity, build, route/API checks and explicit cutover approval. |
| 2 | Spring Boot backend and PostgreSQL | Candidate implementation and CI exist. Final local DB import/reconciliation, populated-data parity, identity-provider validation and rollback rehearsal remain gates. Keep Node API active until accepted. |
| 3 | FastAPI AI/RAG service | AI foundations exist. pgvector/provider configuration, reviewed corpus indexing, citation quality, gateway integration, comparative evaluation and rollback remain final acceptance gates. Node RAG remains fallback. |
| 4 | Python data engineering and ingestion pipelines | Pipeline foundation exists; orchestration/streaming/warehouse components are staged by workload need. Do not mark Kafka/Airflow/Spark production-ready unless deployed and measured. |
| 5 | Infrastructure and cloud foundation | Docker/Compose and Terraform foundations exist. AWS resources have not been confirmed applied; ECS is the initial target, EKS is deferred. |
| 6 | Security and identity | Spring Security/JWT/OIDC candidate controls and audit design exist. Production IdP, MFA, secrets lifecycle, audit retention and security review remain required. |
| 7 | Frontend/backend integration | Typed clients and opt-in Spring routing exist as candidate paths. Spring routing remains disabled by default until auth, data and feature parity gates pass. |
| 8 | Intelligence operations | Read-only operations summary and bounded article pagination exist. Hosted scheduling, alerts and laptop-independent monitoring are not active until deployed and tested. |
| 9 | End-to-end validation | CI and automated smoke/quality gates exist. Browser E2E, production-like PostgreSQL, external extraction, AI evaluation and full rollback evidence remain to be completed where applicable. |
| 10 | Deployment and single-user activation / controlled cutover | Deployment and activation runbook exists. Vercel-first/Neon portability and production activation require environment checks, secrets, backups, monitoring, security review and explicit release approval. |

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

## Current position and next work
**Current focus:** finish repository restructuring and synchronize the verified local structure with GitHub without breaking Vercel.

Next:
1. Confirm local root contains exactly the intended folders and two root handbooks.
2. Confirm Vite frontend entry/build paths after moving source to `frontend/`.
3. Update and confirm Docker build contexts and Nginx paths.
4. Confirm Node schema paths and database/ingestion script paths.
5. Confirm Vercel configuration and deployment still work.
6. Commit and push the complete verified local restructure.
7. Then continue feature development; do not reopen the completed database migration.

## Git handoff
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

## India defence intelligence refresh — 19 December 2026

A new working branch, `feature/india-defence-intelligence-refresh`, was created from `work/vercel-api-adaptation` for the India-focused product refresh. The low-level design is `docs/architecture/INDIA-DEFENCE-INTELLIGENCE-LLD.md`.

### Implemented in this branch so far
- Added the India Defence Intelligence LLD covering country profile, Air Force, Navy, Army, equipment dossiers, lifecycle/data rules, visual system, component boundaries and delivery sequence.
- Added a compact inventory table/card layout switch to the existing `DefenceCatalogue`.
- Added filtered record summary metrics and expandable table-row dossier details using existing inventory API fields.
- Added deep-navy table styling and responsive summary layout.
- Reorganised primary navigation to surface India, Inventory, Equipment, Programmes, Theatre Atlas, Intelligence and Sources while retaining existing routes; added the Equipment register to direct hash-route restoration.
- Preserved the existing Overview, AMCA hero, radar, Atlas, Theatre Atlas, and existing news/article features.
- Updated root README with the work-in-progress handoff note.

### Not yet implemented / not verified
- Full India country profile and service-specific overview pages.
- Dedicated full equipment dossier route with image credits, technical specs, lifecycle history and append-only update log.
- Full fleet event/evolution data validation, service category coverage and base directory review.
- Navigation reorganisation and final visual harmonisation across every non-home module.
- Local build, automated tests, browser checks and deployment. GitHub file commits are not proof of successful runtime validation.

### Immediate continuation
1. Inspect this branch's current diff and run `npm run build` and `npm test` locally.
2. Fix any TypeScript/JSX or responsive regressions before adding more UI.
3. Continue with service overview summaries and equipment dossier routing, using only supported fields from `server/inventory.json` and existing APIs.
4. Validate every numeric total, source date, image attribution and lifecycle bucket before presenting it as fact.


## Latest handoff

- Service workspace inventory actions now open the shared catalogue pre-filtered to the selected Army, Navy or Air Force; no duplicate service data store was introduced.


## India country profile implementation — 19 December 2026

### Implemented in the working branch
- Added the India country/service profile view at `src/features/country/IndiaCountryProfile.tsx` with responsive styles in `india-country-profile.css`.
- Replaced the previous loose Forces page content with an India country file: service selector for Army, Navy and Air Force; catalogue coverage metrics; service category composition; service-filtered acquisition entries; and platform cards with expandable evidence/specification details.
- Connected each service's full-inventory action to the existing shared `DefenceCatalogue` with the selected service filter.
- Reused `/api/inventory` and `/api/future-procurement`; no new mock endpoint or duplicate data store was added.
- Added `equipment-images.ts` with exact platform-name mappings for an initial set of Tejas, Su-30MKI, INS Vikrant, Kalvari, T-90 Bhishma, Arjun and BMP-2 images. Image cards display creator/licence/source-page attribution. Unmatched platforms use an explicit placeholder; this is a starter image set, not complete coverage.
- Enabled `.github/workflows/validate.yml` for pushes to this feature branch and PRs targeting `work/vercel-api-adaptation`, so the branch can receive the repository validation suite.
- Existing Overview/AMCA hero, Radar, Theatre Atlas, programme and article features remain in place.

### Validation status
- User-provided local baseline before this slice: `npm test` reported 49 tests passed, 0 failed.
- The new India profile commits have not yet been run through local `npm run build`, `npm test` or browser testing. Do not claim this slice is validated or deployed until those checks complete.
- Local execution must be performed in the user's Windows checkout or via a successful CI workflow; the GitHub file-edit connector does not execute the app in the user's local environment.

### Next implementation
1. Run build and tests; fix any TypeScript/JSX issues.
2. Upgrade the shared catalogue into platform image cards and a full dossier view with precise per-platform image attribution.
3. Expand platform coverage and service categories without inventing counts.
4. Add source-backed country context, budget/economy, industry, fleet events/evolution and methodology panels.
5. Review the visual system on desktop and mobile; keep production untouched until approval.


### Equipment dossier implementation — 19 December 2026
- Added `src/features/catalogue/EquipmentDossier.tsx` and responsive dossier styles in `catalogue.css`.
- Inventory table rows and card titles now open a dossier view with identity, service/category, role, manufacturer, origin, lifecycle, quantity, procurement/induction year, technical profile, source confidence and data limitations.
- Dossier imagery uses the exact-match image manifest and displays image attribution; unsupported fields remain explicitly unavailable.
- This is an in-app detail view, not yet a shareable URL route. Dedicated deep links, update history and full image gallery remain follow-up work.
- Latest preview deployment and CI checks must be checked against the newest branch HEAD before declaring validation complete.


## Site-wide India-first redesign — 19 December 2026

### User's corrected requirement (supersedes the earlier separate-country-page approach)
The whole Raksha Atlas website must be India-specific. Do not add an India page alongside a global country website. India is the default and only country context across all primary modules.

### Primary navigation and content map
- Overview
- Inventory
- Equipment
- Programmes
- Theatre Atlas
- Articles
- Sources

### Implemented in the current feature branch
- Moved the India country/service profile into the existing Overview immediately after the preserved AMCA hero.
- Removed the separate India label from primary navigation. Legacy `#forces` links resolve to Overview for compatibility.
- Removed the three hardcoded headline aircraft / naval / personnel figures from Overview; they lacked an adequate data-definition and provenance contract.
- Changed the primary nav label from Intelligence to Articles while retaining the existing Signals/articles route and review workflow.
- Changed the Overview service cards to open the shared Inventory with the selected Army, Navy or Air Force filter.
- Preserved the AMCA hero and did not edit the Theatre Atlas component, map data, styles or route.
- Tightened Inventory masthead, service selectors, stat rows, platform cards and spacing for a denser reference-style layout; aligned its accent palette to blue steel/cyan.
- Rewrote the India LLD to define site-wide scope, Overview content, service-first inventory, equipment taxonomy, public base-directory requirements, strict data integrity and Theatre Atlas no-touch boundary.
- Updated root README and this handoff.

### Data and safety constraints
- Existing JSON data, database schemas, APIs, programme records, article records, source registry, evidence metadata and image attributions are retained.
- No schema migration, database normalization, bulk rewrite, record deletion or re-keying was performed.
- No unsupported force totals, rankings, personnel figures, budget figures, base locations or technical specifications may be invented.
- Inventory-record counts must not be described as national equipment totals.
- Active, stored/reserve, ordered/contracted, planned, prototype, retired and lost states must remain separate.
- Air-base and naval-base directories are planned as public, source-backed reference datasets only; exclude sensitive coordinates, deployment and readiness details.
- Theatre Atlas is a strict no-touch area for this redesign.

### Validation / preview
- The user reported a pre-change local baseline of 49 tests passing and 0 failing.
- The latest code changes have not yet been executed in a local runtime or fully validated by build, tests and browser review.
- The chat execution environment previously could not resolve GitHub, so local execution must be confirmed through the user's Windows checkout or a successful CI/preview run.
- PR #2 remains open and draft; production is not changed. Do not merge until the complete redesign slice passes build, tests, responsive review and the user approves.

### Next work, in order
1. Complete the Overview national military-power data model: sourced ranking methodology, active/reserve personnel, budget/GDP context, Army/Navy/Air Force strength, bases and defence industry. Each metric needs unit, definition, as-of date, source and confidence.
2. Expand the Inventory categories and validate platform coverage for all three services; add public air-base and naval-base directories with provenance.
3. Complete equipment image matching, dossier specifications, service/lifecycle history and shareable equipment routes.
4. Refine Programmes and procurement cross-links without duplicating data.
5. Relabel and organize Articles while retaining review/ingestion state; consolidate Sources and methodology.
6. Run build, tests, API checks, desktop/mobile browser review and verify that Theatre Atlas is unchanged.
7. Only after schema audit, propose any database optimization as a separate reversible migration with backup and data-parity checks.
