-- Flyway V5: normalized public defence intelligence model.
-- Additive only. Existing JSON/legacy inventory remains readable during controlled migration.
-- This migration stores public reference data; it intentionally has no exact installation coordinates,
-- unit dispositions, readiness fields or live operational deployment information.

CREATE TABLE IF NOT EXISTS defence_services (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  short_name TEXT NOT NULL UNIQUE,
  description TEXT
);

INSERT INTO defence_services(id,name,short_name,description) VALUES
 ('army','Indian Army','IA','Land systems and publicly documented Army capabilities.'),
 ('air-force','Indian Air Force','IAF','Aircraft, air defence and publicly documented Air Force capabilities.'),
 ('navy','Indian Navy','IN','Surface fleet, submarines and naval aviation.'),
 ('joint','Joint / Tri-service','JOINT','Joint-service and strategic capabilities.'),
 ('coast-guard','Indian Coast Guard','ICG','Publicly documented Coast Guard capabilities.'),
 ('space','Space / Strategic','SPACE','Publicly documented military and dual-use space capabilities.')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS equipment_categories (
  id TEXT PRIMARY KEY,
  service_id TEXT NOT NULL REFERENCES defence_services(id),
  parent_id TEXT REFERENCES equipment_categories(id),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  description TEXT,
  UNIQUE(service_id,name)
);

INSERT INTO equipment_categories(id,service_id,name,slug,sort_order) VALUES
  ('air-force-fighter-aircraft','air-force','Fighter Aircraft','air-force-fighter-aircraft',1),
  ('air-force-multirole-combat-aircraft','air-force','Multirole Combat Aircraft','air-force-multirole-combat-aircraft',2),
  ('air-force-light-combat-aircraft','air-force','Light Combat Aircraft','air-force-light-combat-aircraft',3),
  ('air-force-heavy-combat-aircraft','air-force','Heavy Combat Aircraft','air-force-heavy-combat-aircraft',4),
  ('air-force-awacs-and-aew-c','air-force','AWACS and AEW&C','air-force-awacs-and-aew-c',5),
  ('air-force-airborne-surveillance-and-reconnaissance','air-force','Airborne Surveillance and Reconnaissance','air-force-airborne-surveillance-and-reconnaissance',6),
  ('air-force-transport-aircraft','air-force','Transport Aircraft','air-force-transport-aircraft',7),
  ('air-force-tanker-aircraft','air-force','Tanker Aircraft','air-force-tanker-aircraft',8),
  ('air-force-military-helicopters','air-force','Military Helicopters','air-force-military-helicopters',9),
  ('air-force-attack-helicopters','air-force','Attack Helicopters','air-force-attack-helicopters',10),
  ('air-force-utility-helicopters','air-force','Utility Helicopters','air-force-utility-helicopters',11),
  ('air-force-trainer-aircraft','air-force','Trainer Aircraft','air-force-trainer-aircraft',12),
  ('air-force-unmanned-aerial-vehicles','air-force','Unmanned Aerial Vehicles','air-force-unmanned-aerial-vehicles',13),
  ('air-force-combat-drones','air-force','Combat Drones','air-force-combat-drones',14),
  ('air-force-electronic-warfare-platforms','air-force','Electronic Warfare Platforms','air-force-electronic-warfare-platforms',15),
  ('air-force-air-defence-systems','air-force','Air Defence Systems','air-force-air-defence-systems',16),
  ('air-force-radars','air-force','Radars','air-force-radars',17),
  ('air-force-aircraft-engines-and-propulsion','air-force','Aircraft Engines and Propulsion','air-force-aircraft-engines-and-propulsion',18),
  ('navy-aircraft-carriers','navy','Aircraft Carriers','navy-aircraft-carriers',1),
  ('navy-destroyers','navy','Destroyers','navy-destroyers',2),
  ('navy-frigates','navy','Frigates','navy-frigates',3),
  ('navy-corvettes','navy','Corvettes','navy-corvettes',4),
  ('navy-nuclear-powered-submarines','navy','Nuclear-Powered Submarines','navy-nuclear-powered-submarines',5),
  ('navy-conventional-submarines','navy','Conventional Submarines','navy-conventional-submarines',6),
  ('navy-amphibious-warfare-vessels','navy','Amphibious Warfare Vessels','navy-amphibious-warfare-vessels',7),
  ('navy-fleet-tankers','navy','Fleet Tankers','navy-fleet-tankers',8),
  ('navy-offshore-patrol-vessels','navy','Offshore Patrol Vessels','navy-offshore-patrol-vessels',9),
  ('navy-naval-aviation','navy','Naval Aviation','navy-naval-aviation',10),
  ('navy-maritime-patrol-aircraft','navy','Maritime Patrol Aircraft','navy-maritime-patrol-aircraft',11),
  ('navy-naval-helicopters','navy','Naval Helicopters','navy-naval-helicopters',12),
  ('navy-naval-uavs','navy','Naval UAVs','navy-naval-uavs',13),
  ('navy-naval-missile-systems','navy','Naval Missile Systems','navy-naval-missile-systems',14),
  ('navy-naval-sensors-and-radars','navy','Naval Sensors and Radars','navy-naval-sensors-and-radars',15),
  ('navy-naval-weapon-systems','navy','Naval Weapon Systems','navy-naval-weapon-systems',16),
  ('army-main-battle-tanks','army','Main Battle Tanks','army-main-battle-tanks',1),
  ('army-light-tanks','army','Light Tanks','army-light-tanks',2),
  ('army-infantry-combat-vehicles','army','Infantry Combat Vehicles','army-infantry-combat-vehicles',3),
  ('army-armoured-personnel-carriers','army','Armoured Personnel Carriers','army-armoured-personnel-carriers',4),
  ('army-artillery-systems','army','Artillery Systems','army-artillery-systems',5),
  ('army-self-propelled-artillery','army','Self-Propelled Artillery','army-self-propelled-artillery',6),
  ('army-rocket-artillery','army','Rocket Artillery','army-rocket-artillery',7),
  ('army-multiple-launch-rocket-systems','army','Multiple Launch Rocket Systems','army-multiple-launch-rocket-systems',8),
  ('army-tactical-missile-systems','army','Tactical Missile Systems','army-tactical-missile-systems',9),
  ('army-air-defence-systems','army','Air Defence Systems','army-air-defence-systems',10),
  ('army-anti-tank-guided-missiles','army','Anti-Tank Guided Missiles','army-anti-tank-guided-missiles',11),
  ('army-small-arms-and-infantry-weapons','army','Small Arms and Infantry Weapons','army-small-arms-and-infantry-weapons',12),
  ('army-unmanned-ground-systems','army','Unmanned Ground Systems','army-unmanned-ground-systems',13),
  ('army-surveillance-and-reconnaissance-systems','army','Surveillance and Reconnaissance Systems','army-surveillance-and-reconnaissance-systems',14),
  ('army-military-logistics-vehicles','army','Military Logistics Vehicles','army-military-logistics-vehicles',15),
  ('army-engineering-equipment','army','Engineering Equipment','army-engineering-equipment',16),
  ('army-communication-and-electronic-warfare-systems','army','Communication and Electronic Warfare Systems','army-communication-and-electronic-warfare-systems',17),
  ('joint-ballistic-missiles','joint','Ballistic Missiles','joint-ballistic-missiles',1),
  ('joint-cruise-missiles','joint','Cruise Missiles','joint-cruise-missiles',2),
  ('joint-hypersonic-weapons','joint','Hypersonic Weapons','joint-hypersonic-weapons',3),
  ('joint-anti-satellite-capabilities','joint','Anti-Satellite Capabilities','joint-anti-satellite-capabilities',4),
  ('joint-strategic-nuclear-delivery-systems','joint','Strategic Nuclear Delivery Systems','joint-strategic-nuclear-delivery-systems',5),
  ('joint-integrated-air-defence','joint','Integrated Air Defence','joint-integrated-air-defence',6),
  ('joint-ballistic-missile-defence','joint','Ballistic Missile Defence','joint-ballistic-missile-defence',7),
  ('joint-space-based-surveillance','joint','Space-Based Surveillance','joint-space-based-surveillance',8),
  ('joint-military-satellites','joint','Military Satellites','joint-military-satellites',9),
  ('joint-electronic-intelligence','joint','Electronic Intelligence','joint-electronic-intelligence',10),
  ('joint-cyber-and-network-centric-capabilities','joint','Cyber and Network-Centric Capabilities','joint-cyber-and-network-centric-capabilities',11)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS equipment_platforms (
  id TEXT PRIMARY KEY,
  canonical_name TEXT NOT NULL,
  manufacturer TEXT,
  origin_country TEXT,
  platform_class TEXT NOT NULL,
  development_agency TEXT,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS equipment_variants (
  id TEXT PRIMARY KEY,
  platform_id TEXT NOT NULL REFERENCES equipment_platforms(id) ON DELETE CASCADE,
  variant_name TEXT NOT NULL,
  category_id TEXT REFERENCES equipment_categories(id),
  service_id TEXT NOT NULL REFERENCES defence_services(id),
  lifecycle_status TEXT NOT NULL CHECK (lifecycle_status IN (
    'in_service','ordered','under_induction','under_production','under_development',
    'proposed','retired','unknown'
  )),
  first_induction_or_commissioned DATE,
  specifications JSONB NOT NULL DEFAULT '{}'::jsonb,
  capability_profile JSONB NOT NULL DEFAULT '{}'::jsonb,
  data_limitations TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(platform_id,variant_name,service_id)
);

CREATE TABLE IF NOT EXISTS equipment_media (
  id TEXT PRIMARY KEY,
  platform_id TEXT REFERENCES equipment_platforms(id) ON DELETE CASCADE,
  variant_id TEXT REFERENCES equipment_variants(id) ON DELETE CASCADE,
  media_type TEXT NOT NULL CHECK (media_type IN (
    'primary_photo','side_view','front_view','top_view','technical_illustration','silhouette','configuration'
  )),
  media_url TEXT NOT NULL,
  source_name TEXT,
  source_url TEXT,
  attribution TEXT,
  licence TEXT NOT NULL DEFAULT 'unknown',
  reuse_permitted BOOLEAN NOT NULL DEFAULT FALSE,
  alt_text TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  CHECK (platform_id IS NOT NULL OR variant_id IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS defence_evidence (
  id BIGSERIAL PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES sources(id),
  record_type TEXT NOT NULL,
  record_id TEXT NOT NULL,
  claim_key TEXT NOT NULL,
  claim_signature TEXT NOT NULL,
  claim_value JSONB NOT NULL,
  verification_status TEXT NOT NULL CHECK (verification_status IN (
    'verified','reported','estimated','disputed','unverified','withdrawn'
  )),
  confidence TEXT NOT NULL DEFAULT 'unknown' CHECK (confidence IN ('high','medium','low','unknown')),
  source_published_at DATE,
  collected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_verified_at DATE,
  analyst_note TEXT,
  UNIQUE(source_id,record_type,record_id,claim_key,claim_signature)
);

CREATE TABLE IF NOT EXISTS inventory_ledger_events (
  id TEXT PRIMARY KEY,
  variant_id TEXT NOT NULL REFERENCES equipment_variants(id),
  service_id TEXT NOT NULL REFERENCES defence_services(id),
  event_type TEXT NOT NULL CHECK (event_type IN (
    'active_operational','delivered','ordered','pending_delivery','under_production',
    'under_development','proposed','retired','loss','transfer_in','transfer_out'
  )),
  quantity INTEGER CHECK (quantity IS NULL OR quantity >= 0),
  quantity_is_lower_bound BOOLEAN NOT NULL DEFAULT FALSE,
  as_of_date DATE,
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN (
    'verified','reported','estimated','disputed','unverified'
  )),
  source_evidence_id BIGINT REFERENCES defence_evidence(id),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- The old row-oriented inventory remains intact; these optional keys enable gradual linking.
ALTER TABLE inventory_items
  ADD COLUMN IF NOT EXISTS platform_id TEXT REFERENCES equipment_platforms(id),
  ADD COLUMN IF NOT EXISTS variant_id TEXT REFERENCES equipment_variants(id);

CREATE TABLE IF NOT EXISTS programme_milestones (
  id TEXT PRIMARY KEY,
  programme_id TEXT NOT NULL REFERENCES programmes(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  milestone_date DATE,
  date_type TEXT NOT NULL DEFAULT 'actual' CHECK (date_type IN (
    'actual','official_target','reported_target','estimate'
  )),
  status TEXT NOT NULL DEFAULT 'reported',
  evidence_id BIGINT REFERENCES defence_evidence(id),
  notes TEXT
);

CREATE TABLE IF NOT EXISTS defence_engines (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  developer TEXT,
  engine_class TEXT,
  lifecycle_status TEXT NOT NULL DEFAULT 'unknown',
  dry_thrust TEXT,
  afterburning_thrust TEXT,
  intended_applications JSONB NOT NULL DEFAULT '[]'::jsonb,
  technical_profile JSONB NOT NULL DEFAULT '{}'::jsonb,
  data_limitations TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS defence_installations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  service_id TEXT NOT NULL REFERENCES defence_services(id),
  installation_type TEXT NOT NULL,
  city TEXT,
  region TEXT,
  country TEXT NOT NULL DEFAULT 'India',
  command_reference TEXT,
  public_role TEXT,
  verification_status TEXT NOT NULL DEFAULT 'unverified',
  confidence TEXT NOT NULL DEFAULT 'unknown' CHECK (confidence IN ('high','medium','low','unknown')),
  public_location_precision TEXT NOT NULL DEFAULT 'city_only' CHECK (
    public_location_precision IN ('city_only','region_only','not_mapped')
  ),
  data_limitations TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS defence_installation_sources (
  installation_id TEXT NOT NULL REFERENCES defence_installations(id) ON DELETE CASCADE,
  source_id TEXT NOT NULL REFERENCES sources(id),
  source_url TEXT NOT NULL,
  PRIMARY KEY (installation_id,source_id,source_url)
);

CREATE INDEX IF NOT EXISTS equipment_categories_service_order_idx
  ON equipment_categories(service_id,sort_order,name);
CREATE INDEX IF NOT EXISTS equipment_variants_service_category_idx
  ON equipment_variants(service_id,category_id,lifecycle_status);
CREATE INDEX IF NOT EXISTS inventory_ledger_variant_event_date_idx
  ON inventory_ledger_events(variant_id,event_type,as_of_date DESC);
CREATE INDEX IF NOT EXISTS defence_evidence_record_idx
  ON defence_evidence(record_type,record_id,verification_status);
CREATE INDEX IF NOT EXISTS programme_milestones_programme_date_idx
  ON programme_milestones(programme_id,milestone_date);
CREATE INDEX IF NOT EXISTS defence_installations_service_type_idx
  ON defence_installations(service_id,installation_type);

-- Accounting contract:
-- * Active totals use active_operational events only.
-- * Delivered, ordered, pending, production, development and proposed remain separate.
-- * Do not sum overlapping categories or source rows as force totals.
-- * Competing source claims remain separate evidence rows; never overwrite a disagreement.
-- * Unknown quantity is NULL, not zero.
