import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SOURCES,
  SOURCE_REGISTER_VERSION,
  SOURCE_REGISTER_REVIEWED_AT,
  getSource,
  sourcesForModule,
} from "./sources";

test("register has all 13 rows from the source doc", () => {
  assert.equal(SOURCES.length, 13);
  const numbers = SOURCES.map((s) => s.no).sort((a, b) => a - b);
  assert.deepEqual(numbers, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
});

test("every source has a non-empty id, title, url, authority, modules", () => {
  const ids = new Set<string>();
  for (const s of SOURCES) {
    assert.ok(s.id, `empty id for row ${s.no}`);
    assert.ok(!ids.has(s.id), `duplicate id: ${s.id}`);
    ids.add(s.id);
    assert.ok(s.title);
    assert.ok(s.authority);
    assert.ok(s.url && /^https?:\/\//.test(s.url), `bad url: ${s.id}`);
    assert.ok(s.modules.length > 0, `no module for ${s.id}`);
    assert.equal(s.version, SOURCE_REGISTER_VERSION);
    assert.equal(s.reviewDate, SOURCE_REGISTER_REVIEWED_AT);
  }
});

test("getSource lookup returns the matching row", () => {
  assert.equal(getSource("who-pnc-2022")?.no, 1);
  assert.equal(getSource("nphcda-immunization-fhir-ig")?.no, 9);
  assert.equal(getSource("epds-enugu-2018")?.no, 13);
  assert.equal(getSource("does-not-exist"), undefined);
});

test("MamaSOS has PPH and newborn SBI sources", () => {
  const sos = sourcesForModule("MamaSOS").map((s) => s.id);
  assert.ok(sos.includes("who-pph-2023"));
  assert.ok(sos.includes("who-pph-blood-loss-2023"));
  assert.ok(sos.includes("who-sbi-2024"));
});

test("MamaWell is backed by the three Nigerian EPDS validation studies", () => {
  const well = sourcesForModule("MamaWell").map((s) => s.id);
  assert.ok(well.includes("epds-validation-north-central"));
  assert.ok(well.includes("epds-kaduna"));
  assert.ok(well.includes("epds-enugu-2018"));
});

test("MyBaby is backed by the NPHCDA FHIR IG and UNICEF FAQ", () => {
  const baby = sourcesForModule("MyBaby").map((s) => s.id);
  assert.ok(baby.includes("nphcda-immunization-fhir-ig"));
  assert.ok(baby.includes("unicef-ng-immunization-faq"));
});
