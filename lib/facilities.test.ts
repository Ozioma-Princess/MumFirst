import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FACILITIES,
  FACILITY_DATA_VERSION,
  LAST_VERIFIED_AT,
  MALARIA_VACCINE_STATES,
  NIGERIA_STATES,
  emergencyFacilitiesFor,
  facilitiesFor,
  hasMalariaVaccine,
  immunizationFacilitiesFor,
  mapsSearchUrl,
  stateDisplayName,
} from "./facilities";

const ZONES = new Set([
  "North-Central",
  "North-East",
  "North-West",
  "South-East",
  "South-South",
  "South-West",
]);

test("every one of the 37 Nigerian jurisdictions is represented", () => {
  assert.equal(NIGERIA_STATES.length, 37);
  const states = new Set(FACILITIES.map((f) => f.state));
  for (const s of NIGERIA_STATES) assert.ok(states.has(s), `missing state: ${s}`);
});

test("every state has at least one emergency and one immunization facility", () => {
  for (const s of NIGERIA_STATES) {
    const em = emergencyFacilitiesFor(s);
    const im = immunizationFacilitiesFor(s);
    assert.ok(em.length > 0, `${s}: no emergency facility`);
    assert.ok(im.length > 0, `${s}: no immunization facility`);
  }
});

test("facility ids are unique and non-empty", () => {
  const seen = new Set<string>();
  for (const f of FACILITIES) {
    assert.ok(f.id, `empty id: ${f.name}`);
    assert.ok(!seen.has(f.id), `duplicate id: ${f.id}`);
    seen.add(f.id);
  }
});

test("every facility carries required MumFirstFacility schema fields", () => {
  for (const f of FACILITIES) {
    assert.ok(f.name, "name");
    assert.ok(f.state, "state");
    assert.ok(f.lga, "lga");
    assert.ok(ZONES.has(f.geopoliticalZone), `zone: ${f.geopoliticalZone}`);
    assert.ok(["Primary", "Secondary", "Tertiary"].includes(f.careLevel));
    assert.ok(["Public (Federal)", "Public (State)", "Public (LGA)", "Private"].includes(f.ownership));
    assert.ok(Array.isArray(f.services) && f.services.length > 0);
    assert.equal(typeof f.malariaVaccineAvailable, "boolean");
    assert.ok(["Pending", "Desk_Verified", "Field_Validated", "Deprecated"].includes(f.verificationStatus));
    assert.equal(f.lastVerified, LAST_VERIFIED_AT);
  }
});

test("malaria R21 rollout is exactly the 4 states from the source doc", () => {
  assert.deepEqual([...MALARIA_VACCINE_STATES].sort(), ["Bauchi", "Bayelsa", "Kebbi", "Ondo"]);
  for (const f of FACILITIES) {
    const expected = (MALARIA_VACCINE_STATES as readonly string[]).includes(f.state);
    assert.equal(f.malariaVaccineAvailable, expected, `${f.state} / ${f.name}`);
  }
});

test("hasMalariaVaccine matches the register for every state", () => {
  for (const s of NIGERIA_STATES) {
    const expected = (MALARIA_VACCINE_STATES as readonly string[]).includes(s);
    assert.equal(hasMalariaVaccine(s), expected, s);
  }
  assert.equal(hasMalariaVaccine(null), false);
  assert.equal(hasMalariaVaccine(undefined), false);
});

test("PHC services include malaria vaccine only for rollout states", () => {
  for (const f of FACILITIES.filter((x) => x.purpose === "immunization")) {
    const mentions = f.services.some((s) => /Malaria R21/.test(s));
    const expected = (MALARIA_VACCINE_STATES as readonly string[]).includes(f.state);
    assert.equal(mentions, expected, `${f.state}: ${f.name}`);
  }
});

test("Federal teaching hospitals and FMCs infer as Public (Federal)", () => {
  const fed = FACILITIES.filter((f) =>
    /Federal Medical Centre|Federal Teaching Hospital|University.*Teaching Hospital|National Hospital/.test(f.name),
  );
  assert.ok(fed.length > 10);
  for (const f of fed) assert.equal(f.ownership, "Public (Federal)", f.name);
});

test("PHCs always infer as Public (LGA)", () => {
  for (const f of FACILITIES.filter((f) => f.purpose === "immunization")) {
    assert.equal(f.ownership, "Public (LGA)", f.name);
  }
});

test("stateDisplayName renders FCT as 'FCT Abuja' and other states as themselves", () => {
  assert.equal(stateDisplayName("FCT"), "FCT Abuja");
  assert.equal(stateDisplayName("Lagos"), "Lagos");
});

test("Lagos LASUTH retains the flagship note", () => {
  const lasuth = FACILITIES.find((f) => /LASUTH/.test(f.name));
  assert.ok(lasuth);
  assert.match(lasuth!.note ?? "", /Flagship/);
});

test("facilitiesFor filters by state/purpose/zone compositely", () => {
  const anambraEmergency = facilitiesFor({ state: "Anambra", purpose: "emergency" });
  assert.ok(anambraEmergency.every((f) => f.state === "Anambra" && f.purpose === "emergency"));
  assert.ok(anambraEmergency.length >= 2); // COOUTH + NAUTH

  const southSouthImm = facilitiesFor({ zone: "South-South", purpose: "immunization" });
  assert.ok(southSouthImm.every((f) => f.geopoliticalZone === "South-South" && f.purpose === "immunization"));
});

test("mapsSearchUrl uses the display name for FCT", () => {
  const f = FACILITIES.find((x) => x.state === "FCT")!;
  const url = mapsSearchUrl(f);
  assert.match(url, /FCT%20Abuja/);
  assert.match(url, /Nigeria/);
});

test("data version reflects the source doc date", () => {
  assert.equal(FACILITY_DATA_VERSION, "2026-12-04");
});
