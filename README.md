# Raksha Atlas

- **Primary-source verification tranche (2026-12-22):** upgraded eight submarine/frigate commissioning records to official-source status using Ministry of Defence/PIB releases; operational readiness and availability remain explicitly unasserted.

- **Inventory quality audit (2026-12-22):** added a source-preserving audit of 365 inventory rows, identifying four exact-name groups, two duplicate contract records already marked for exclusion, and two unresolved platform/lifecycle or quantity conflicts.

- **Cross-service missiles & strategic systems register (2026-12-22):** added a source-driven directory for ballistic/cruise missiles, air-defence missiles, guided rockets, strategic delivery platforms and associated procurement records, with evidence and lifecycle dossiers.

- **Indian Army equipment dossier register (2026-12-22):** added a source-driven land-systems directory for armour, mechanised infantry, artillery, missiles, air defence, mobility, engineering, uncrewed ground systems and Army aviation, with lifecycle/evidence dossiers.

- **Indian Navy fleet dossier register (2026-12-22):** added a Navy inventory view for carriers, destroyers, frigates, corvettes, submarines, amphibious vessels, auxiliaries, naval missiles and aviation. It preserves source lifecycle and quantity distinctions and opens technical/evidence dossiers.

- **Aircraft register typography refinement (2026-12-22):** corrected the search-field font declaration in the new Air Force dossier panel.

- **Air Force aircraft dossier register (2026-12-22):** added a source-driven aircraft and aviation-systems directory to the Air Force inventory view. It filters aircraft-related inventory rows from `/api/inventory`, separates operational / ordered-production / pipeline stages, supports search, and opens a dossier with lifecycle, quantity, variant/technical profile, verification, limitations, source and image attribution. No quantities or source rows were changed.

- **Equipment taxonomy and register view (2026-12-22):** the catalogue now consolidates 140+ source category labels into a smaller canonical service taxonomy, separates procurement/development/upgrade rows from physical equipment groups, and opens in compact list mode. Original source category labels remain visible on each equipment row and in its profile; no inventory quantities or source records were rewritten.

> Active branch: `work/vercel-api-adaptation` · Latest implementation commit: `95e35d0bcb72632c00c907ce7045e5c1b3bb3b0c`

- **Installation API filter correction (2026-12-22):** service and type filters now include the explicit aviation/naval domain field, so `service=aviation`, `service=naval`, `type=aviation` and `type=naval` correctly filter source-register records even while their specific installation classifications remain unverified.

- **Installation directory filters (2026-12-22):** added independent Aviation / Naval / Public directory and Verified / Unverified filters. Directory and supplied-register requests now load independently, so one unavailable API does not blank the other dataset; visible totals and verification labels are preserved.

- **Installation profile interactions (2026-12-22):** each installation directory row now expands into a structured source profile showing designation, type, establishment, supplied runway/association values, verification state and limitations; public-directory entries retain their source links.

- **Installation directory UI (2026-12-22):** the existing Air & Naval Bases page now loads the 82 aviation and 15 naval source rows alongside the existing 18 public city-reference entries. It displays supplied runway/year/association fields, preserves unknowns, and labels source rows unverified; no unverified coordinates are mapped.

- **Military installation source register (2026-12-22):** imported all 82 supplied aviation-installation rows and 15 naval-installation rows into `server/installation-source-register.json`, preserving source values, unknowns and association suffixes. All remain explicitly unverified with null coordinates; no facility coordinates or missing aircraft names are inferred. Added read-only `GET /api/installations`, `GET /api/installations/:id`, and regression tests. Existing 18-record approximate-city Theatre Atlas register is unchanged.

- **Inventory taxonomy audit (2026-12-22):** added a read-only audit command to classify the existing 365 inventory rows into broad review groups, separate procurement/modernisation and capability records from physical holdings, and list categories requiring human decisions. No source inventory rows or quantities are changed. Run `npm run data:audit:inventory-taxonomy`; regression tests cover classification and read-only behavior.

- **Reconciliation review quality (2026-12-22):** distinguishes exact class/name matches from individual INS-to-class candidates; flags quantity and lifecycle disagreements without overwriting either source. Report remains read-only; regression tests cover each classification.

- **Reconciliation normalization QA:** corrected escaped regex handling for `INS` prefixes and trailing `class`; strict matching now recognizes 9 of 365 inventory rows against the 16-row register. Added regression coverage; this is a name-match count, not a verified completeness score.

- **Inventory reconciliation report (2026-12-22):** added `npm run db:reconcile:inventory` to compare the 365-row inventory with the 16-row platform register using exact normalized service/name keys. The report preserves quantities and evidence, flags unmatched/ambiguous rows, and performs no database writes.

- **Importer source-resolution QA (2026-12-22):** fixed article-to-publisher matching to accept a unique registered publisher homepage when the exact article URL is not stored; ambiguous same-host source entries remain blocked. Added regression coverage. No import executed.

- **Normalized platform importer (2026-12-22):** added `npm run db:import:platforms` for a conservative dry-run plan from `server/platform-register.json`; it maps platform/variant/category/source/lifecycle data, preserves unknown quantities as `NULL`, and blocks ambiguous source/category mappings. `--apply` is explicit, transactional, and requires preflight checks against existing database source IDs. No import has been applied.

- **Database migration CI gate (2026-12-22):** CI now runs the Spring Boot integration suite against disposable PostgreSQL via Testcontainers before the existing Node tests/build; added an integration assertion that Flyway V5 applies and creates all normalized defence tables plus the 62 seeded categories. Runtime CI result pending.

Raksha Atlas is a public-information project for exploring Indian defence equipment, programmes, procurement, timelines, news and related organizational references. It aims to make information easier to navigate while keeping sources, evidence quality and uncertainty visible.

> **Project handoff:** This README is a concise project overview. For detailed implementation status, validation gaps and next steps, read [README-HANDOFF.md](README-HANDOFF.md) and the [delivery roadmap](docs/roadmap/README.md). Check the current Git branch and worktree before relying on any status summary.


- **Defence data architecture pass (2026-12-22):** added Flyway V5 normalized platform/variant, source evidence, lifecycle-ledger, engine, programme-milestone and public-installation tables (not applied); added 62 service/category seeds; moved Naval/Space procurement into Programmes; integrated 18 current public base records as city-level Theatre Atlas layers; added integrity tests and the audit report. GitHub Actions `npm ci`, `npm test` and `npm run build` passed on the branch; PostgreSQL migration, normalized import, local browser tests and deployment remain pending. The handoff was refreshed in commit `25f282f9e8c0915e2f625f096f412de3db767da7`.
- **Inventory directory upgrade (2026-12-22):** platform cards open sourced profiles; service-wide official/reported totals now appear at the end of each filtered register; catalogue is phase-grouped with separate official/reported current and contract rollups; duplicate tranches are excluded; verified Tejas Mk1A (83 + 97 = 180: 141 fighters + 39 trainers) is kept separate from the reported 120-aircraft Tejas Mk2 planning baseline; Army/Navy platform imagery and source-backed Arjun, T-90, K9, Pinaka and base records were enriched. Added visible platform-register API errors, responsive CSS fix and GitHub Actions CI (`npm test` + production build); Flyway V5 adds a normalized defence data model but remains unapplied; no defence DB import or cutover was performed. Vercel's configured production branch is still `main`; the latest production release was explicitly deployed from `work/vercel-api-adaptation`, so future commits to the default branch need an explicit production deploy until Vercel's production branch is aligned.

- **Inventory UX and imagery quality pass (22 Dec 2026):** added card/list register layouts, collapsible category sections, resettable filters and clearer compact controls; removed ten known mismatched platform-register images rather than showing the wrong ship, aircraft or vehicle. Added regression tests for the layout controls and to prevent flagged mismatched images from being reintroduced. Latest implementation commit: `7451e0e73ea13a86ed8de86f0da1b718008aa2b4`; CI and live-browser validation are pending.

- **Aircraft showcase imagery and profiles (22 Dec 2026):** replaced the single repeated concept image with separate attributed Tejas Mk1A, Tejas Mk2 and early ADA AMCA model references; added image/programme source links, clearer development-vs-service labels and a responsive click-to-open aircraft dossier. Added a regression test for unique image references, attribution and modal behavior. Implementation commit: `7a0d368a0a28440bfc95d7ec6427855d74faf066`; test commit: `6be6d30e4f5727b0b11920485db062f1142be7a0`. GitHub Actions CI passed (`npm ci`, `npm test`, `npm run build`) in [run 50922495203](https://github.com/anshsingh7755/Raksha-atlas/actions/runs/50922495203); live-browser verification and external image-host checks remain pending.

## Project at a glance

- **Current product:** React + TypeScript + Vite website with a Node.js API, maintained at the repository root.
- **Current priority:** finish and validate the website (Phase 0) before replacing its active frontend or API.
- **Migration work:** Next.js, Spring Boot, PostgreSQL, FastAPI and data-engineering components are staged as migration or supporting foundations. They are not automatically the live website request path.
- **Release status:** code, automated checks, local runtime, deployment and production cutover are separate milestones. Do not treat one as proof of another.

## Website areas

The current product brings together these public-information areas:

- **Overview:** entry point to the main catalogue and research sections.
- **Defence catalogue:** equipment and platform records organized by service, type and other available attributes.
- **Programmes and procurement:** programme dossiers, acquisition context, milestones and related procurement records.
- **Timelines:** dated events connected to programmes and other public sources where the relationship is clear.
- **Theatre Atlas:** shared map with state/UT interaction, public command references and separate Air Force / Navy base layers using approximate city references; equipment range-placement tools remain. Procurement pipeline records now live in Programmes.
- **Commands and organizational references:** public descriptions and command-related information, with proposals distinguished from established organizations.
- **News, briefs and documents:** source-led material and document research workflows.
- **Search and AI assistance:** ways to discover relevant records and ask questions across supported project content.

The presence of a feature does not mean every record is complete or independently verified. Check each page's sources and status labels.

## Current status and remaining work

### Implemented foundations

- The core website and Node API are present and remain the active application.
- The Theatre Atlas retains interactive controls, state/UT selection, public command references, and API-backed Air Force / Navy base layers at city-level precision. Naval / space procurement is now shown in Programmes.
- Core catalogue, programme, timeline, search, news, document and assistant experiences are represented in the application and project roadmap.
- A longer-term migration and deployment roadmap is documented.

### Still needs verification or completion

- **Website content:** improve coverage, source quality, dates, attribution and consistency across inventory, programmes, procurement, timelines, commands and news.
- **Theatre Atlas:** verify geography and map data against suitable authoritative sources; check coverage, labels, attribution, mobile behavior and visual rendering. State-to-command associations are informational, not official jurisdiction boundaries.
- **Quality:** run the current build, tests, API checks and browser checks; record actual results instead of assuming they passed.
- **Operations:** confirm database, identity, security, backups, monitoring and rollback before any production activation.
- **Cutover:** keep the existing Vite/Node application active until replacement systems pass their acceptance criteria and cutover is explicitly approved.

The exact next steps and known validation gaps are maintained in [README-HANDOFF.md](README-HANDOFF.md). Phase-specific acceptance criteria are in the [delivery roadmap](docs/roadmap/README.md).

## Roadmap overview

| Phase | Goal                                                             | Current direction                                                                       |
| ----- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 0     | Finish the existing website                                      | **Active priority:** content, UX, accessibility, maps and quality validation            |
| 1     | Migrate the frontend to Next.js                                  | Candidate path; keep Vite until route, API and browser parity is accepted               |
| 2     | Move backend services and data toward Spring Boot and PostgreSQL | Foundations exist; data parity, identity and rollback checks remain gates               |
| 3     | Expand AI and retrieval services                                 | Supporting foundations; keep the existing Node assistant as fallback until acceptance   |
| 4     | Build data-ingestion and transformation pipelines                | Introduce production components only for demonstrated workload needs                    |
| 5     | Establish infrastructure and deployment                          | Docker and infrastructure foundations exist; do not assume cloud resources are deployed |
| 6     | Add production-grade security, identity and audit                | Candidate controls require real provider integration and operational verification       |
| 7     | Integrate the frontend with replacement services                 | Keep candidate routing disabled until authentication and feature/data parity pass       |
| 8     | Improve intelligence operations and data quality                 | Validate scheduling, source freshness and monitoring in the target environment          |
| 9     | Complete end-to-end validation                                   | Test integrated behavior, data integrity, security and rollback                         |
| 10    | Deploy and approve a controlled cutover                          | Release only after all required gates pass                                              |

These are delivery stages, not claims that each migration is deployed or complete. See the [full roadmap](docs/roadmap/README.md) for detailed status and acceptance criteria.

## Technology and architecture

### Active local application

- **Frontend:** React, TypeScript and Vite (`src/`)
- **API:** Node.js (`server/`)
- **Data:** JSON-backed records remain in use; PostgreSQL support and migration work are documented separately
- **Additional services:** document extraction, AI and migration components have their own directories and service boundaries

The root application is the working product. The `frontend/` Next.js app and `backend/` Spring Boot app are migration paths; do not assume they have replaced the root frontend/API.

### Run locally

**Docker Compose**

1. Start Docker Desktop.
2. From the repository root, run:

   ```powershell
   docker compose up -d --build
   ```

3. Open http://localhost:8080 and inspect service health with `docker compose ps`.
4. Stop with `docker compose down`.

Do not use `docker compose down -v` for a normal shutdown; it removes volumes.

**Node/Vite development**

```powershell
npm install
npm run dev:full
```

The local Vite frontend is typically available at http://localhost:5173 and the Node API at http://localhost:8787. To run the standard repository checks:

```powershell
npm run build
npm test
```

Check the current project handoff for environment-specific setup and validation instructions before running migrations or data imports.

## Data and map principles

- Prefer attributable public sources; retain source links and publication dates where available.
- Distinguish confirmed information from estimates, proposals, inferred classifications and unverified reports.
- Do not describe a proposed or under-study organization as operational.
- Treat map state/UT boundaries and command references as separate concepts.
- Keep operationally sensitive installation- or unit-level deployment locations out of public maps.
- Do not call simplified or third-party boundary data publication-grade without verifying its accuracy, license and attribution.

## Continuing work with ChatGPT

Copy this prompt into a new conversation and provide the current repository state:

```text
Continue Raksha Atlas from README.md and README-HANDOFF.md. First inspect the current branch and git status, and preserve all existing local changes. The active product is the root Vite/React website with the Node.js API. Prioritize website content and Phase 0 validation. Theatre Atlas map layers now include public Air Force / Navy base records at approximate city-level precision; verify browser behavior before calling the map complete. Flyway V5 is added but unapplied, and data imports, tests, deployment and cutover must not be assumed to have passed. Make only the requested changes, run the relevant checks, and update the handoff with verified results.
```

## Project references

- [Detailed project handoff](README-HANDOFF.md)
- [Delivery roadmap and acceptance criteria](docs/roadmap/README.md)
- [Architecture overview](ARCHITECTURE.md)
- [Inventory data notes](INVENTORY-DATA.md)
- [Defence data and architecture audit — 22 December 2026](docs/audits/2026-12-22-defence-data-audit.md)
- [News pipeline](NEWS-PIPELINE.md)
- [Telegram intelligence intake](apps/telegram-intel/README.md)
