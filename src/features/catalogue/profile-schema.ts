export type EquipmentTechnicalProfile = Record<string, string | number>;
export type EquipmentProfileRecord = {
  platform: string;
  category: string;
  role?: string;
  originCountry?: string;
  manufacturer?: string;
  procurementYear?: number | null;
  inductedYear?: number | null;
  technicalProfile?: EquipmentTechnicalProfile;
};

type FieldDefinition = {
  label: string;
  aliases: string[];
  group: "Identity" | "Dimensions" | "Propulsion" | "Performance" | "Weapons & payload" | "Sensors & systems" | "Service";
  unit?: string;
};

type FamilyDefinition = {
  label: string;
  summary: string;
  fields: FieldDefinition[];
};

const field = (
  label: string,
  aliases: string[],
  group: FieldDefinition["group"],
  unit?: string,
): FieldDefinition => ({ label, aliases, group, unit });

const schemas: Record<string, FamilyDefinition> = {
  fighter: {
    label: "Combat aircraft",
    summary: "Aircraft design, propulsion, flight performance, payload and mission systems.",
    fields: [
      field("Airframe / variant", ["platformType", "variant"], "Identity"),
      field("Manufacturer / developer", ["manufacturer"], "Identity"),
      field("Engine", ["engine", "engineConfiguration", "powerplant"], "Propulsion"),
      field("Crew", ["crew"], "Identity"),
      field("Length", ["length"], "Dimensions", "m"),
      field("Wingspan", ["wingspan"], "Dimensions", "m"),
      field("Height", ["height"], "Dimensions", "m"),
      field("Maximum speed", ["maxSpeed", "maximumSpeed", "topSpeed"], "Performance"),
      field("Range / ferry range", ["range", "ferryRange"], "Performance", "km"),
      field("Combat radius", ["combatRadius"], "Performance", "km"),
      field("Service ceiling", ["serviceCeiling", "ceiling"], "Performance", "m"),
      field("Payload / external load", ["payload", "maximumPayload"], "Weapons & payload", "kg"),
      field("Maximum take-off weight", ["maxTakeOffWeight", "maximumTakeOffWeight", "mtow"], "Dimensions", "kg"),
      field("Hardpoints", ["hardpoints"], "Weapons & payload"),
      field("Armament", ["mainArmament", "armament", "weapons"], "Weapons & payload"),
      field("Radar / avionics", ["radar", "avionics", "sensors"], "Sensors & systems"),
    ],
  },
  aircraft: {
    label: "Aircraft",
    summary: "Airframe, engines, capacity, flight envelope and mission equipment.",
    fields: [
      field("Airframe / variant", ["platformType", "variant"], "Identity"),
      field("Manufacturer / developer", ["manufacturer"], "Identity"),
      field("Engine", ["engine", "engineConfiguration", "powerplant"], "Propulsion"),
      field("Crew", ["crew"], "Identity"),
      field("Length", ["length"], "Dimensions", "m"),
      field("Wingspan", ["wingspan"], "Dimensions", "m"),
      field("Height", ["height"], "Dimensions", "m"),
      field("Maximum speed", ["maxSpeed", "maximumSpeed", "topSpeed"], "Performance"),
      field("Range", ["range", "ferryRange"], "Performance", "km"),
      field("Service ceiling", ["serviceCeiling", "ceiling"], "Performance", "m"),
      field("Payload / capacity", ["payload", "maximumPayload", "capacity"], "Weapons & payload"),
      field("Mission systems", ["missionSystems", "sensors", "avionics", "radar"], "Sensors & systems"),
      field("Maximum take-off weight", ["maxTakeOffWeight", "maximumTakeOffWeight", "mtow"], "Dimensions", "kg"),
    ],
  },
  helicopter: {
    label: "Helicopter",
    summary: "Rotorcraft design, propulsion, lift capability, range and mission equipment.",
    fields: [
      field("Airframe / variant", ["platformType", "variant"], "Identity"),
      field("Manufacturer / developer", ["manufacturer"], "Identity"),
      field("Engine", ["engine", "engineConfiguration", "powerplant"], "Propulsion"),
      field("Crew", ["crew"], "Identity"),
      field("Length", ["length"], "Dimensions", "m"),
      field("Rotor diameter", ["rotorDiameter"], "Dimensions", "m"),
      field("Height", ["height"], "Dimensions", "m"),
      field("Maximum speed", ["maxSpeed", "maximumSpeed", "topSpeed"], "Performance"),
      field("Range", ["range"], "Performance", "km"),
      field("Service ceiling", ["serviceCeiling", "ceiling"], "Performance", "m"),
      field("Payload / lift", ["payload", "usefulLoad", "liftCapacity"], "Weapons & payload", "kg"),
      field("Maximum take-off weight", ["maxTakeOffWeight", "maximumTakeOffWeight", "mtow"], "Dimensions", "kg"),
      field("Never-exceed speed", ["neverExceedSpeed", "vne"], "Performance"),
      field("Armament / mission equipment", ["mainArmament", "armament", "missionSystems"], "Weapons & payload"),
    ],
  },
  submarine: {
    label: "Submarine",
    summary: "Submerged platform design, propulsion, endurance and publicly disclosed systems.",
    fields: [
      field("Class / variant", ["class", "platformType", "variant"], "Identity"),
      field("Shipyard / manufacturer", ["shipyard", "manufacturer"], "Identity"),
      field("Propulsion", ["propulsion", "engineConfiguration"], "Propulsion"),
      field("Displacement surfaced", ["displacementSurfacedTonnes", "surfacedDisplacementTonnes"], "Dimensions", "tonnes"),
      field("Displacement submerged", ["displacementSubmergedTonnes", "submergedDisplacementTonnes", "displacementTonnes"], "Dimensions", "tonnes"),
      field("Length", ["length"], "Dimensions", "m"),
      field("Crew", ["crew"], "Identity"),
      field("Endurance", ["endurance"], "Performance"),
      field("Publicly disclosed operating depth", ["publicOperatingDepth", "maxDepth"], "Performance"),
      field("Weapon systems", ["mainArmament", "armament", "weapons"], "Weapons & payload"),
      field("Combat / sensor systems", ["sensors", "combatSystem"], "Sensors & systems"),
    ],
  },
  surface: {
    label: "Surface vessel",
    summary: "Vessel design, propulsion, seakeeping and publicly documented ship systems.",
    fields: [
      field("Class / variant", ["class", "platformType", "variant"], "Identity"),
      field("Shipyard / manufacturer", ["shipyard", "manufacturer"], "Identity"),
      field("Displacement", ["displacementTonnes", "displacement"], "Dimensions", "tonnes"),
      field("Length", ["length"], "Dimensions", "m"),
      field("Beam", ["beam"], "Dimensions", "m"),
      field("Draught", ["draught", "draft"], "Dimensions", "m"),
      field("Propulsion", ["propulsion", "engineConfiguration"], "Propulsion"),
      field("Maximum speed", ["maxSpeed", "maximumSpeed", "topSpeed"], "Performance"),
      field("Range", ["range"], "Performance", "nautical miles"),
      field("Endurance", ["endurance"], "Performance"),
      field("Crew", ["crew"], "Identity"),
      field("Armament", ["mainArmament", "armament", "weapons"], "Weapons & payload"),
      field("Sensors / combat systems", ["sensors", "combatSystem", "radar"], "Sensors & systems"),
      field("Aviation facilities", ["aviationFacilities", "flightDeck", "hangar"], "Sensors & systems"),
    ],
  },
  tank: {
    label: "Main battle tank / armoured vehicle",
    summary: "Vehicle protection, mobility, crew arrangement and armament.",
    fields: [
      field("Variant / vehicle type", ["platformType", "variant"], "Identity"),
      field("Manufacturer / developer", ["manufacturer"], "Identity"),
      field("Combat weight", ["combatWeight", "weight", "mass"], "Dimensions", "tonnes"),
      field("Crew", ["crew"], "Identity"),
      field("Main armament", ["mainArmament"], "Weapons & payload"),
      field("Secondary armament", ["secondaryArmament"], "Weapons & payload"),
      field("Engine / powerpack", ["engine", "engineConfiguration", "powerpack"], "Propulsion"),
      field("Engine power", ["enginePower", "power"], "Propulsion"),
      field("Maximum road speed", ["maxSpeed", "maximumSpeed", "roadSpeed"], "Performance", "km/h"),
      field("Operational range", ["range", "operationalRange"], "Performance", "km"),
      field("Protection description", ["protection", "armourProtection", "armorProtection"], "Sensors & systems"),
      field("Fire-control / sights", ["fireControl", "sights", "sensors"], "Sensors & systems"),
    ],
  },
  vehicle: {
    label: "Military vehicle",
    summary: "Vehicle role, mobility, load capacity, protection and powertrain.",
    fields: [
      field("Vehicle type / variant", ["platformType", "variant"], "Identity"),
      field("Manufacturer", ["manufacturer"], "Identity"),
      field("Vehicle weight", ["weight", "mass", "combatWeight"], "Dimensions", "tonnes"),
      field("Crew / passenger capacity", ["crew", "capacity", "troopCapacity"], "Identity"),
      field("Engine / powertrain", ["engine", "engineConfiguration", "powerpack"], "Propulsion"),
      field("Engine power", ["enginePower", "power"], "Propulsion"),
      field("Maximum speed", ["maxSpeed", "maximumSpeed", "roadSpeed"], "Performance", "km/h"),
      field("Range", ["range", "operationalRange"], "Performance", "km"),
      field("Protection", ["protection", "armourProtection"], "Sensors & systems"),
      field("Mobility / terrain", ["mobility", "terrain"], "Performance"),
    ],
  },
  artillery: {
    label: "Artillery & fires system",
    summary: "Weapon calibre, carriage, ammunition family and public firing characteristics.",
    fields: [
      field("System / variant", ["platformType", "variant"], "Identity"),
      field("Manufacturer / developer", ["manufacturer"], "Identity"),
      field("Calibre", ["calibre"], "Weapons & payload"),
      field("Barrel length", ["barrelLength"], "Dimensions", "calibres"),
      field("Maximum published range", ["maxRange", "maximumRange", "range"], "Performance", "km"),
      field("Rate of fire", ["rateOfFire"], "Performance"),
      field("Crew", ["crew"], "Identity"),
      field("Mobility / platform", ["mobility", "platform"], "Performance"),
      field("Ammunition family", ["ammunition", "ammunitionFamily"], "Weapons & payload"),
      field("Fire-control system", ["fireControl", "sensors"], "Sensors & systems"),
    ],
  },
  torpedo: {
    label: "Torpedo / underwater weapon",
    summary: "Underwater weapon mass, propulsion, guidance, speed and publicly disclosed launch integration.",
    fields: [
      field("Weapon / variant", ["platformType", "variant"], "Identity"),
      field("Developer / manufacturer", ["developer", "manufacturer"], "Identity"),
      field("Weight", ["weight", "mass"], "Dimensions", "kg"),
      field("Length", ["length"], "Dimensions", "m"),
      field("Diameter", ["diameter"], "Dimensions", "mm"),
      field("Propulsion", ["propulsion", "engineConfiguration"], "Propulsion"),
      field("Maximum speed", ["maxSpeed", "speed"], "Performance"),
      field("Published range", ["range", "operationalRange"], "Performance", "km"),
      field("Maximum operating depth", ["maxDepth", "operatingDepth"], "Performance", "m"),
      field("Guidance / homing", ["guidance", "guidanceSystem"], "Sensors & systems"),
      field("Warhead", ["warhead", "warheadWeight"], "Weapons & payload"),
      field("Launch platform", ["launchPlatform"], "Service"),
    ],
  },
  missile: {
    label: "Missile / guided weapon",
    summary: "Publicly documented missile role, launch integration and broad system characteristics.",
    fields: [
      field("Missile / variant", ["platformType", "variant"], "Identity"),
      field("Developer / manufacturer", ["developer", "manufacturer"], "Identity"),
      field("Role", ["role"], "Identity"),
      field("Launch platform", ["launchPlatform"], "Weapons & payload"),
      field("Propulsion family", ["propulsion", "engineConfiguration"], "Propulsion"),
      field("Warhead", ["warhead"], "Weapons & payload"),
      field("Cruise / terminal altitude", ["cruisingAltitude", "terminalAltitude", "altitude"], "Performance"),
      field("Publicly stated range", ["range", "maxRange"], "Performance", "km"),
      field("Speed class", ["speed", "maxSpeed"], "Performance"),
      field("Guidance family", ["guidance", "guidanceSystem"], "Sensors & systems"),
      field("Status", ["status", "lifecycleStatus"], "Service"),
    ],
  },
  radar: {
    label: "Radar / sensor / electronic system",
    summary: "System role, sensor type, integration and public performance information.",
    fields: [
      field("System type / variant", ["platformType", "variant"], "Identity"),
      field("Developer / manufacturer", ["developer", "manufacturer"], "Identity"),
      field("Role", ["role"], "Identity"),
      field("Sensor / radar type", ["radarType", "sensorType"], "Sensors & systems"),
      field("Frequency band", ["frequencyBand"], "Sensors & systems"),
      field("Publicly stated range", ["range", "detectionRange"], "Performance", "km"),
      field("Target classes", ["targetClasses"], "Sensors & systems"),
      field("Mobility / deployment class", ["mobility", "deployment"], "Service"),
      field("Integration / network", ["integration", "network"], "Sensors & systems"),
    ],
  },
  unmanned: {
    label: "Uncrewed system",
    summary: "Air, surface or ground uncrewed platform and publicly documented payload/endurance.",
    fields: [
      field("System / variant", ["platformType", "variant"], "Identity"),
      field("Developer / manufacturer", ["developer", "manufacturer"], "Identity"),
      field("Propulsion", ["propulsion", "engineConfiguration"], "Propulsion"),
      field("Endurance", ["endurance"], "Performance"),
      field("Range", ["range"], "Performance", "km"),
      field("Service ceiling", ["serviceCeiling", "ceiling"], "Performance", "m"),
      field("Payload", ["payload"], "Weapons & payload", "kg"),
      field("Sensors / mission payload", ["sensors", "missionPayload"], "Sensors & systems"),
      field("Control / communications", ["controlSystem", "communications"], "Sensors & systems"),
    ],
  },
  support: {
    label: "Support / specialist system",
    summary: "System purpose, operator integration, developer and published technical details.",
    fields: [
      field("System type / variant", ["platformType", "variant"], "Identity"),
      field("Developer / manufacturer", ["developer", "manufacturer"], "Identity"),
      field("Role / application", ["role", "capability"], "Identity"),
      field("Primary subsystem", ["subsystem", "systemType"], "Sensors & systems"),
      field("Platform integration", ["platformIntegration", "integration", "platform"], "Service"),
      field("Public technical notes", ["technicalNotes", "notes"], "Service"),
      field("Lifecycle / programme status", ["status", "lifecycleStatus"], "Service"),
    ],
  },
};

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

export function getEquipmentProfileSchema(item: EquipmentProfileRecord) {
  const value = `${item.platform} ${item.category} ${item.role ?? ""}`.toLowerCase();
  let family: string;
  if (/submarine|submersible/.test(value)) family = "submarine";
  else if (/aircraft carrier|frigate|destroyer|corvette|warship|surface vessel|landing ship|landing craft|patrol vessel|survey vessel|harbour tug|naval mine|shipborne/.test(value)) family = /landing craft|interceptor craft|fast attack craft|shallow water|harbour tug/.test(value) ? "surface" : "surface";
  else if (/helicopter|rotary/.test(value)) family = "helicopter";
  else if (/fighter|combat aircraft|multirole fighter|strike aircraft|tejas|rafale|su-30|mig-|mirage|jaguar|amca/.test(value)) family = "fighter";
  else if (/aircraft|aerial refuelling|refueller|tanker|awacs|ae\\s*&\\s*c|light transport|strategic transport|tactical transport/.test(value)) family = "aircraft";
  else if (/drone|uav|ucav|uncrewed aerial|unmanned aerial|remotely piloted|rpas|pseudo-satellite|uncrewed surface|unmanned surface/.test(value)) family = "unmanned";
  else if (/torpedo/.test(value)) family = "torpedo";
  else if (/artillery|howitzer|rocket artillery|multiple rocket|mortar|gun system|naval gun/.test(value)) family = "artillery";
  else if (/missile|air defence|anti-tank guided|loitering munition|munition|counter-uas|mine|rocket/.test(value)) family = "missile";
  else if (/radar|sensor|electronic warfare|communications|satellite|space|surveillance|elint|fire-control|acoustic/.test(value)) family = "radar";
  else if (/tank|mbt|tracked ifv|infantry fighting vehicle|armoured personnel|apc|tracked vehicle|recovery vehicle|mine-laying|mine-clearing|bridging vehicle/.test(value)) family = "tank";
  else if (/vehicle|mobility|all-terrain|atv|truck|pickup|motorcycle|ambulance|logistics|protected mobility/.test(value)) family = "vehicle";
  else family = "support";

  // Keep special combat-aircraft handling distinct from general transport aircraft.
  if (family === "fighter" && /fighter|combat|tejas|rafale|su-30|mig-|mirage|jaguar|amca/.test(value)) family = "fighter";
  const definition = schemas[family] ?? schemas.support;
  const technical = item.technicalProfile ?? {};
  const technicalEntries = Object.entries(technical);
  const fields = definition.fields.map((spec) => {
    let value: string | number | undefined;
    let matchedKey: string | undefined;
    const accepted = new Set(spec.aliases.map(normalize));
    for (const [key, entry] of technicalEntries) {
      if (accepted.has(normalize(key)) && entry !== "" && entry !== null && entry !== undefined) {
        value = entry;
        matchedKey = key;
        break;
      }
    }
    if (value === undefined) {
      for (const alias of spec.aliases) {
        const direct = (item as unknown as Record<string, unknown>)[alias];
        if (typeof direct === "string" || typeof direct === "number") {
          value = direct;
          matchedKey = alias;
          break;
        }
      }
    }
    return { ...spec, value, matchedKey, present: value !== undefined };
  });
  const covered = fields.filter((x) => x.present).length;
  return {
    family,
    label: definition.label,
    summary: definition.summary,
    fields,
    covered,
    total: fields.length,
    coverageText: `${covered} of ${fields.length} category fields recorded`,
  };
}
