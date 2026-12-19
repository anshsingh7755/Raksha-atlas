# Raksha Atlas

Raksha Atlas is a public-information project for exploring Indian defence equipment, programmes, procurement, timelines, news and related organizational references. It aims to make information easier to navigate while keeping sources, evidence quality and uncertainty visible.

> **Project handoff:** This README is a concise project overview. For detailed implementation status, validation gaps and next steps, read [README-HANDOFF.md](README-HANDOFF.md) and the [delivery roadmap](docs/roadmap/README.md). Check the current Git branch and worktree before relying on any status summary.

## Project at a glance

- **Current product:** React + TypeScript + Vite website with a Node.js API, maintained at the repository root.
- **Current priority:** finish and validate the website (Phase 0) before replacing its active frontend or API.
- **Migration work:** Next.js, Spring Boot, PostgreSQL, FastAPI and data-engineering components are staged as migration or supporting foundations. They are not automatically the live website request path.
- **Release status:** code, automated checks, local runtime, deployment and production cutover are separate milestones. Do not treat one as proof of another.

## Latest change note

- Added a service-wide equipment register with a compact service/domain-grouped table, list/card switch, source-aware dossier for each record, category-specific specification checklist, and named-platform side-profile drawings. The canonical source remains `server/inventory.json`; all 363 records load into the common dossier. See [equipment profile database standard](docs/data/EQUIPMENT-PROFILE-DATABASE.md).

## Equipment catalogue implementation note

- **Dataset snapshot:** 363 inventory records: Army 145, Navy 121, Air Force 86, and Joint/Space/Cyber/Intelligence 11. These are catalogue records, not active fleet totals.
- **Technical profile coverage:** 169 records contain non-empty technical profiles; 194 still need technical enrichment. 15 records currently carry 23 source-linked technical profile references. The populated records are not all complete engineering specification sheets.
- **Profile system:** every record opens the same dossier with category-specific specification fields for aircraft, helicopters, surface ships, submarines, armour, vehicles, artillery, missiles, torpedoes, uncrewed systems, radar and support equipment.
- **Visual families:** added separate 2D side profiles for tankers, AWACS, trainers and maritime-patrol aircraft; torpedoes are classified as naval weapons/ASW rather than submarines.
- **Visual coverage:** 14 exact-name photo references have attribution/licence links. Major named platforms have individual explanatory side-profile drawings; other records use category-specific not-to-scale profiles. This is not yet 363 individually sourced photographs or engineering drawings.
- **Local validation:** npm run build passed; npm test passed (49/49). npm run dev:full was started and the Inventory page plus Tejas dossier were opened in a local browser.
- **Latest code commit:** `6a9137cb252bb588c6fbabe297c07cff377a0b99` (category-specific technical schema and torpedo classification).
- **Theatre Atlas:** Theatre Atlas and radar/map implementation files were not changed.

## Website areas

The current product brings together these public-information areas:

- **Overview:** entry point to the main catalogue and research sections.
- **Defence catalogue:** equipment and platform records organized by service, type and other available attributes.
- **Programmes and procurement:** programme dossiers, acquisition context, milestones and related procurement records.
- **Timelines:** dated events connected to programmes and other public sources where the relationship is clear.
- **Theatre Atlas:** shared interactive map experience with map controls, state/UT interaction, public regional references and naval/space inventory layers.
- **Commands and organizational references:** public descriptions and command-related information, with proposals distinguished from established organizations.
- **News, briefs and documents:** source-led material and document research workflows.
- **Search and AI assistance:** ways to discover relevant records and ask questions across supported project content.

The presence of a feature does not mean every record is complete or independently verified. Check each page's sources and status labels.

## Current status and remaining work

### Implemented foundations

- The core website and Node API are present and remain the active application.
- The Theatre Atlas map systems are implemented, including interactive controls, state/UT selection, public command references and naval/space inventory displayed through the shared map.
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
Continue Raksha Atlas from README.md and README-HANDOFF.md. First inspect the current branch and git status, and preserve all existing local changes. The active product is the root Vite/React website with the Node.js API. Prioritize website content and Phase 0 validation. Theatre Atlas core map systems are implemented, but verify map data and behavior before calling them complete. Do not assume migrations, tests, deployment or cutover have passed. Make only the requested changes, run the relevant checks, and update the handoff with verified results.
```

## Project references

- [Detailed project handoff](README-HANDOFF.md)
- [Delivery roadmap and acceptance criteria](docs/roadmap/README.md)
- [Architecture overview](ARCHITECTURE.md)
- [Inventory data notes](INVENTORY-DATA.md)
- [News pipeline](NEWS-PIPELINE.md)
- [Telegram intelligence intake](apps/telegram-intel/README.md)
