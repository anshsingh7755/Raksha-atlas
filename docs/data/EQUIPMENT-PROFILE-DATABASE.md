# Equipment profile database and dossier standard

## Purpose

Every equipment record in the Army, Navy and Air Force inventory can open the same detailed dossier. The dossier is generated from the canonical inventory record and its optional technical profile; it is not a manually duplicated catalogue.

## Canonical data source

- Current active data store: `server/inventory.json`.
- Current API: `GET /api/inventory`.
- Current frontend: `src/features/catalogue/DefenceCatalogue.tsx`.
- Dossier renderer: `src/features/catalogue/EquipmentProfile.tsx`.
- PostgreSQL migration: keep the same logical record contract when inventory persistence is migrated. Do not create a second competing equipment register.

One inventory row must represent a coherent operator + platform/class/variant + lifecycle cohort. Separate Army and Air Force allocations remain separate records even when the equipment model is the same.

## Profile sections

| Section | Data fields | Rule |
|---|---|---|
| Identity | `id`, `service`, `category`, `platform`, `variant` | Required; stable ID |
| Overview | `role`, `capabilitySummary`, `definition` | Plain-language role and description |
| Image | `imageUrl` | Exact platform/class image only; generic imagery must be labelled illustrative |
| Quantity and status | `quantity`, `quantityStatus`, `asOfDate` | Never treat ordered, programme-total or estimated quantity as in-service |
| Origin and industry | `originCountry`, `manufacturer` | Preserve joint production/licensing context |
| Lifecycle | `procurementYear`, `inductedYear` | Null when the date is not supported |
| Technical data | `technicalProfile` | Category-specific key/value facts, each traceable to a source |
| Evidence | `sourceId`, `sourceUrl`, `supportingSourceIds`, `verificationStatus`, `confidence` | Evidence quality is not operational readiness |
| Limitations | `dataLimitations` | Explicitly record uncertainty, scope and date caveats |

## Category-specific technical profile fields

Use only fields applicable to the platform. Do not force one universal specification table onto every class.

- **Aircraft / helicopters:** manufacturer, engine, engine count, length, wingspan/rotor diameter, height, maximum speed, range/ferry range, service ceiling, payload, hardpoints, crew, avionics/radar, variants.
- **Ships:** shipyard, displacement, length, beam, draught, propulsion, maximum speed, range, endurance, crew, aviation facilities, sensors, defensive/offensive systems, class members.
- **Submarines:** shipyard, displacement surfaced/submerged, length, propulsion, depth only where officially disclosed, endurance, crew, weapon types, class members. Do not publish sensitive or speculative operational limits.
- **Tanks / armoured vehicles:** manufacturer, combat weight, crew, main armament, secondary armament, engine, power, road speed, operational range, protection description, variants.
- **Artillery / rocket systems:** manufacturer, calibre, platform type, crew, mobility, public maximum range, ammunition family, rate of fire only where supported.
- **Missiles:** developer, role, propulsion family, launch platform, public range band, speed class, guidance family, status. Do not infer accuracy, seeker performance or classified capabilities.
- **Air defence / radar:** developer, role, radar type, public detection/engagement range where sourced, target classes, mobility, status.
- **UAVs / naval aviation / support platforms:** use the applicable airframe or vessel fields and record operator separately.

## Evidence and data rules

1. Prefer Ministry of Defence, PIB, Parliament, service releases, DRDO, HAL, shipyards and manufacturer publications.
2. Use reputable defence reporting only when primary public evidence is unavailable; label it as reported and retain its date.
3. Every numeric technical specification needs a source. If sources disagree, record the discrepancy rather than choosing the largest or most attractive figure.
4. Do not convert unknown values to zero. Use null / “Not publicly stated”.
5. Separate maximum speed, cruise speed, combat radius, ferry range and operational range. Never substitute one for another.
6. Distinguish prototype, development, trials, ordered, delivered, commissioned, in-service and retired.
7. A quantity is not readiness, availability or deployable strength.
8. An image is not proof of a variant. Match the image to the exact equipment where possible; otherwise label it as a category illustration.
9. Keep public-information scope. Do not add classified deployment, vulnerability, readiness or sensitive operating details.

## Current dataset audit (branch snapshot)

The canonical `server/inventory.json` contains **363 records**: Army 145, Navy 121 and Air Force 86 (352 across the three armed services), plus 11 records across Joint, Space, Cyber and Intelligence. **169 records contain non-empty technical profiles**; 194 still need technical enrichment. **15 records have 23 source-linked technical-profile references**. These are coverage metrics, not claims that the profiles are complete or that the quantity fields are active fleet totals.

## Visual profile coverage

- The catalogue is not a gallery detached from the register. Each profile is opened from its stable inventory record ID.
- Every record receives a family-specific visual. Named side-profile drawings are provided for major platforms (including Tejas, Su-30MKI, Rafale, Mirage 2000, Jaguar, C-17, C-130J, C-295, Chinook, Apache, Dhruv/Prachand, Arjun, T-72/T-90, BMP-2, K9, Pinaka, Vikrant, Arihant, Kalvari, destroyers and frigates). These are explanatory original vectors, not engineering-scale plans.
- Ten exact-name photo assets are registered with a direct file page, credit, and licence. A photograph is not attached to a different variant or whole category merely because the names are similar.
- Photo requests can be rate-limited by remote hosts. If the image fails, the renderer falls back to the matching vector silhouette. This does not alter the inventory record.
- The remaining catalogue uses the closest relevant class silhouette until a genuinely matching, licensed image is sourced.

## Source-backed profile enrichment

The current source-linked enrichment covers selected major records rather than claiming that all 363 specifications are complete. It currently includes Tejas Mk 1 and Mk1A, the Tejas trainer, Dhruv Mk III, INS Vikrant, BrahMos land/naval records, Akash, Pinaka, Arjun Mk1A, Astra Mk-II, Rafale, P-8I and Varunastra procurement records. Separate order/pipeline and in-service records remain separate. Numeric values retain the source's scope; for example, generic P-8 family specifications are labelled as such, and the Astra Mk-II record does not inherit Mk-I numeric performance figures.

## Visual family refinements

The visual renderer distinguishes tanker aircraft, AWACS/AEW&C aircraft, trainers and maritime-patrol aircraft from generic transports. Naval torpedoes are classified ahead of the word “submarine” in descriptions, so Varunastra is placed under naval weapons/ASW and receives the torpedo specification field set.

## Category field dictionary

The runtime field dictionary is in `src/features/catalogue/profile-schema.ts`. It supplies distinct field sets for combat aircraft, general aircraft, helicopters, surface vessels, submarines, tanks/armour, military vehicles, artillery, missiles, radar/sensors, uncrewed systems and specialist support systems.

Every dossier reports the number of category fields currently present in that specific record. Missing values are labelled **Not yet populated**, not zero and not “does not exist”. Existing raw fields that do not map to the standard dictionary remain visible as additional recorded fields.

## Current implementation status

- The shared dossier view is available for every record returned by the common inventory API.
- Identity, role, origin, manufacturer, quantity/status, procurement/induction dates, technical-profile key/value data, evidence and limitations are rendered when present.
- Missing values are shown explicitly; the dossier does not fabricate specifications.
- The existing inventory JSON is the canonical dataset. This change does not claim that every record already has a complete, independently verified engineering specification sheet.
- Next data-quality work: populate missing category-specific `technicalProfile` values and exact `imageUrl` references from attributable public sources, then review each record's source date and confidence.

## Acceptance checks

- All services use the same dossier component and field definitions.
- Army Aviation, Navy aviation and Air Force equipment remain attributed to the actual operator.
- A null quantity is displayed as unknown, never zero.
- Ordered / planned records are not described as in-service.
- Empty technical profiles display a clear missing-data note.
- Source links open separately from the dossier close control.
- The modal supports keyboard Escape, backdrop close and mobile viewport sizing.
