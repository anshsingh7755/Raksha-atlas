# India Defence Intelligence — Low-Level Design

**Status:** Approved implementation blueprint; initial India country/service profile UI slice implemented, validation pending.
**Scope:** India-only country intelligence, service inventories, reusable equipment dossiers and the associated visual system.
**Reference:** User-supplied GlobalMilitary.net India screenshots and extracted page text. This is a feature/UX reference only; Raksha Atlas retains its own identity, content, code and data.

## 1. Product decisions

- Preserve the existing Raksha Atlas landing/overview hero, AMCA background image, radar visual and Atlas/score experience.
- Rebuild the information architecture around an India country file and three service workspaces: Army, Navy and Air Force.
- Keep existing Theatre Atlas, radar and Atlas index components; do not replace them with generic dashboard widgets.
- Keep articles/news secondary for this release. Do not remove existing article functionality or data.
- Use a compact, dense, professional military-reference interface: slate/charcoal page canvas, deep navy panels, thin blue-grey dividers, restrained cyan/steel-blue highlights, condensed display headings and mono metadata.
- Do not reproduce GlobalMilitary.net's logo, brand name, exact page copy, proprietary assets or source code. Use original Raksha Atlas styling and sourced/attributed public imagery.
- India is the initial supported country scope. Design data structures so country/service dimensions can be added later without creating separate hardcoded applications.

## 2. Navigation and page hierarchy

```text
RAKSHA ATLAS
├── Overview (preserve existing AMCA hero, radar and Atlas)
├── India
│   ├── Country profile
│   │   ├── National defence summary
│   │   ├── Personnel, budget and geography
│   │   ├── Armed-forces composition
│   │   ├── Strategic overview
│   │   └── Defence industry / indigenous systems
│   ├── Air Force
│   │   ├── Fleet overview and composition
│   │   ├── Combat / transport / training / rotary / UAV / enablers
│   │   ├── Full aircraft inventory
│   │   ├── Aircraft dossier
│   │   └── Public air-base directory (non-sensitive, approved public data)
│   ├── Navy
│   │   ├── Fleet overview and composition
│   │   ├── Carriers / destroyers / frigates / corvettes
│   │   ├── Submarines / amphibious / patrol / support vessels
│   │   ├── Full fleet inventory
│   │   ├── Ship or class dossier
│   │   └── Public naval-base directory (non-sensitive, approved public data)
│   └── Army
│       ├── Ground-force overview and composition
│       ├── MBTs / IFVs / APCs / artillery / air defence / engineering
│       ├── Missiles / rocket artillery / unmanned systems
│       ├── Full ground inventory
│       └── Vehicle or system dossier
├── Equipment
│   ├── Unified equipment register
│   ├── Equipment dossier
│   └── Compare (later slice)
├── Programmes & Procurement (retain existing feature)
├── Theatre Atlas (preserve existing)
├── Radar / Atlas (preserve existing)
└── Intelligence / Articles (existing feature; lower priority)
```

## 3. Country profile layout

1. Breadcrumb: Home / Countries / India.
2. Country masthead: India, region/capital, flag/emblem and concise sourced overview.
3. KPI strip: active personnel, reserve personnel, defence budget + fiscal year, share of GDP + year, population + year. Each metric carries a source/as-of reference.
4. Armed-forces summary: Army, Navy, Air Force, strategic forces and other separately attributable organisations. Counts must state their unit (people, aircraft, hulls, vehicles, warheads).
5. Country map and approved public geography. Reuse Theatre Atlas map infrastructure where appropriate; never expose sensitive deployment-level locations.
6. Atlas score and pillar breakdown: reuse the existing Raksha Atlas methodology; do not copy third-party index scores or imply comparability without an independently documented formula.
7. Defence statistics and budget history, with years and nominal/real currency basis explicit.
8. Strategic overview: posture, commands, doctrine and regional context; date-stamp and source claims.
9. Indigenous defence industry: aircraft, ships, land systems, missiles and manufacturers.
10. Latest events and data-update log, with news secondary and sourced.

## 4. Service overview and inventory pages

Shared service page contract:
- Service masthead and concise scope statement.
- KPI row with total active, on order, categories/types and latest data date where supported.
- Fleet composition by mutually exclusive categories; totals must not double-count subcategories.
- Most-used / largest fleets module: only show ranked values when the dataset supports the ranking.
- Fleet evolution chart: show dated snapshots or event-replayed totals only when the underlying series is reproducible.
- Recent service events: delivery, induction, retirement, loss, contract and test; each event has date, status, platform, description and source.
- Full inventory table with filters for category, variant, lifecycle, origin and search.
- Separate active, stored/reserve, ordered, planned, prototype, retired and lost values. Never add orders to active totals.
- Explain unknown, mixed-source or conflicting counts rather than silently resolving them.

Air Force categories: combat aircraft, trainers, transport, helicopters (attack / utility / heavy-lift), AEW&C / AWACS, tankers, maritime patrol / reconnaissance, UAV / UCAV, other support aircraft.
Navy categories: aircraft carriers, destroyers, frigates, corvettes, submarines (SSK / SSN / SSBN), amphibious ships, mine countermeasure, patrol, survey / research, replenishment and support.
Army categories: main battle tanks, light tanks, IFVs, APCs, protected mobility, artillery (towed / self-propelled / rocket / mortar), air defence, anti-tank systems, engineering, logistics, radars, unmanned systems and small arms where supported.

## 5. Equipment dossier page

Every platform opens a consistent dossier. Sections render only when source data exists.

- Identity: name, class, variant, category, service/operator, manufacturer, origin and lifecycle status.
- Hero visual: representative image, caption, image source/licence and an explicit illustrative/representative label where relevant.
- Overview: original concise description and role.
- Key metrics: only available, comparable specifications; e.g. speed, range, displacement/mass, crew, dimensions, propulsion or engine.
- Technical specifications: label/value/unit/source per field; do not mix variant specs.
- Armament / sensors / mission systems: structured lists with source attribution and variant context.
- Inventory / operators: India-specific quantities split by lifecycle; international operators are optional and must not contaminate India's count.
- Programme and procurement history: linked milestones, contract scope, order quantity, delivered quantity and inducted quantity kept separate.
- Development / service history: dated events where supported.
- Sources and evidence: primary/secondary distinction, publication date, retrieval/as-of date, confidence, verification status and caveats.
- Latest data updates: append-only record of field changes with date, status, changed field and evidence.
- FAQ: optional, generated only from dossier fields and linked evidence; no unsupported answers.

## 6. Data model

Keep the current JSON-backed Node API and `server/inventory.json` as the active source during this slice. Do not migrate or bulk rewrite inventory records as part of the UI refresh.

Canonical conceptual entities:
- Country(id, name, region, capital, flagAsset, asOfDate)
- Service(id, countryId, name, shortCode, description)
- Equipment(id, countryId, serviceId, category, className, platform, variant, role, manufacturer, originCountry, lifecycleStatus)
- InventorySnapshot(id, equipmentId, quantity, quantityUnit, lifecycleBucket, asOfDate, scopeNote)
- Specification(id, equipmentId, variantId?, key, value, unit, sourceEvidenceId)
- Programme(id, name, serviceId, stage, status, scope)
- ProcurementMilestone(id, programmeId, type, date, quantity, quantityUnit, status)
- FleetEvent(id, equipmentId, eventType, date, quantityDelta, description, sourceEvidenceId)
- Location(id, countryId, locationType, name, publicCoordinates?, sourceEvidenceId, sensitivityClass)
- Source(id, publisher, title, url, sourceType, publicationDate, retrievedAt, licence)
- Evidence(id, sourceId, claim, verificationStatus, confidence, asOfDate, caveat)
- DataChange(id, entityType, entityId, field, oldValue, newValue, changedAt, evidenceId)

Current API compatibility:
- `GET /api/inventory` remains the shared service-neutral catalogue.
- `GET /api/future-procurement` remains the acquisition list.
- `GET /api/inventory/register` remains the platform-class register.
- New endpoints are not required for the first visual slice. Reuse current API data and progressively extend typed response contracts only when actual data supports them.
- Future candidate endpoints: `GET /api/countries/india`, `GET /api/countries/india/services/:service/summary`, `GET /api/equipment/:id`, `GET /api/equipment/:id/changes`. Do not implement as empty mock APIs.

## 7. Data integrity and editorial rules

- A number is never displayed without its unit, lifecycle bucket, as-of date and scope when those are material.
- Distinguish active/in-service, stored, ordered/contracted, planned, under-development, prototype, retired and lost.
- Programme totals are not current active inventory.
- A class quantity is not automatically a platform count; avoid adding variants or sub-classes twice.
- Preserve null as “Not publicly stated” or “Not available”; do not invent zero.
- Source publisher identity is not proof that every claim is verified.
- Prefer official MoD, PIB, service, Parliament, CAG, DRDO, HAL, shipyard and manufacturer releases for primary claims; use secondary sources as clearly labelled context.
- Every image must have a usable source and licence/attribution record. Never hotlink a random image as if it were an official equipment render.
- Store a field-level as-of date and change log. A page update date is not proof every field was re-verified.
- Keep operationally sensitive unit deployment and installation detail out of public maps.

## 8. Visual system

- Page canvas: slate/charcoal (#343b43 family), consistent with the supplied reference.
- Content panels: deep navy (#142333 / #172839 family).
- Table headers and section bars: slightly lighter navy with compact uppercase labels.
- Dividers: thin blue-grey, not bright borders.
- Accent: restrained sky/cyan blue for links, active bars and selected rows; status colours only for meaningful lifecycle/evidence states.
- Typography: condensed display face for section headings; readable sans-serif for body; mono for metadata, dates, counts and labels.
- Density: compact dashboard cards, structured tables, consistent gutters and max-width; avoid oversized decorative hero sections on data pages.
- Images: object-contain for isolated aircraft/vehicle renders; object-cover for contextual photography. Keep transparent cutouts on dark panels where licensing/source permits.
- Responsive: desktop three-column cards and full tables; tablet two columns; mobile stacked cards with horizontally scrollable tables and preserved labels.
- Theme: apply consistently across all non-home pages. Keep the existing home hero/radar/Atlas visual identity intact.

## 9. Component boundaries

Proposed reusable components (extract only as implementation requires):
- CountryProfile / CountryMetricStrip / ArmedForcesSummary
- ServiceOverview / FleetComposition / FleetEvents / FleetEvolution
- InventoryToolbar / InventoryTable / InventoryCard / LifecycleBadge
- EquipmentDossier / EquipmentHero / SpecificationTable / ArmamentList
- EvidencePanel / SourceList / DataUpdateLog
- Shared page shell, breadcrumb and compact section header

Reuse existing `DefenceCatalogue`, `TheatreAtlas`, `AtlasNavigation`, `SectionTitle`, API client and current inventory response before introducing duplicate components.

## 10. Delivery sequence

1. [x] LLD and README update (this document).
2. [x] Initial compact India country/service profile shell; preserve Overview, radar and Theatre Atlas.
3. [ ] Reorganise navigation into a coherent India / Services / Equipment / Programmes / Atlas structure without removing existing destinations.
4. Upgrade service inventory overview and dense full-inventory table.
5. Add equipment dossier interactions using existing inventory records and typed fields.
6. Improve country profile and service summary only where source-backed datasets exist.
7. Add richer fleet events/evolution and data-update logs after validating the event data.
8. Expand India-specific coverage category by category (Air Force, Navy, Army); no fabricated records.
9. Build and test after the implementation sequence; report checks separately from deployment.

## 11. Acceptance criteria

- Existing Overview hero background, radar and Atlas remain visually and functionally present.
- Theatre Atlas remains reachable and unchanged in behavior.
- India-specific navigation is clear; existing routes/features remain accessible.
- Inventory is unified across Army, Navy and Air Force with service/category/lifecycle filters.
- Equipment cards open a detailed dossier; absent fields are not fabricated.
- Active, stored, ordered, planned, prototype, retired and lost are never conflated.
- Every quantitative display exposes unit and source/as-of context.
- No unsupported global rankings, fleet totals, score values or operational claims are introduced.
- Visual system is consistent, responsive and accessible.
- Root README and living handoff record the work; build/tests are reported with actual outcomes.


### Implementation progress
- [x] India country/service profile using existing inventory and procurement APIs.
- [x] Starter exact-match platform image manifest with attribution and licence links.
- [x] Dedicated in-app equipment dossier from inventory rows/cards, with available technical/evidence fields.
- [ ] Complete image coverage, shareable dossier URLs, update history, source-backed country context and service events/evolution.
- [ ] Run build, test suite and responsive browser review on the latest commit.
