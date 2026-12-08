import { test } from "node:test";
import assert from "node:assert/strict";
import {
  IMMUNIZATION_SCHEDULE_VERSION,
  IMMUNIZATION_SOURCE_ID,
  VISITS,
  immunizationSource,
  immunizationState,
  visitDue,
  visitVaccinesFor,
  visitsFor,
} from "./immunization";
import { dateKey } from "./dates";

const DOB = "2026-12-01"; // research doc §5.3 reference baby

function dueFor(id: string, state?: string | null) {
  const s = immunizationState(DOB, {}, new Date(2027, 11, 1), state ?? null);
  const found = s.find((v) => v.visit.id === id);
  if (!found) throw new Error(`visit ${id} not in schedule for state ${state}`);
  return dateKey(found.due);
}

test("research doc §5.3 — birth doses on DOB", () => {
  assert.equal(dueFor("birth"), "2026-12-01");
});

test("research doc §5.3 — 6-week doses on 12 Jan 2027", () => {
  assert.equal(dueFor("w6"), "2027-01-12");
});

test("research doc §5.3 — 10-week doses on 9 Feb 2027", () => {
  assert.equal(dueFor("w10"), "2027-02-09");
});

test("research doc §5.3 — 14-week doses on 9 Mar 2027", () => {
  assert.equal(dueFor("w14"), "2027-03-09");
});

test("research doc §5.3 — 9-month doses on 1 Sep 2027", () => {
  assert.equal(dueFor("m9"), "2027-09-01");
});

test("research doc §5.3 — 15-month doses on 1 Mar 2028", () => {
  assert.equal(dueFor("m15"), "2028-03-01");
});

test("research doc §5.3 — Anambra baby has NO malaria visits", () => {
  const states = immunizationState(DOB, {}, new Date(2027, 11, 1), "Anambra");
  for (const v of states) {
    for (const vax of v.vaccines) {
      assert.ok(!/Malaria/i.test(vax.name), `unexpected malaria dose at ${v.visit.id} for Anambra`);
    }
  }
  assert.ok(!states.find((v) => v.visit.id === "m5"), "5-month visit should be hidden for Anambra");
  assert.ok(!states.find((v) => v.visit.id === "m7"), "7-month visit should be hidden for Anambra");
});

test("research doc §5.3 — Kebbi baby, first malaria dose on 1 May 2027", () => {
  assert.equal(dueFor("m5", "Kebbi"), "2027-05-01");
  const states = immunizationState(DOB, {}, new Date(2027, 11, 1), "Kebbi");
  const m5 = states.find((v) => v.visit.id === "m5");
  assert.ok(m5);
  assert.ok(m5!.vaccines.some((v) => /Malaria R21.*dose 1/.test(v.name)));
});

test("Kebbi baby gets all four malaria doses at 5, 6, 7, 15 months", () => {
  const states = immunizationState(DOB, {}, new Date(2027, 11, 1), "Kebbi");
  const malariaVisits = states.flatMap((s) =>
    s.vaccines.filter((v) => /Malaria R21/.test(v.name)).map(() => s.visit.id),
  );
  assert.deepEqual(malariaVisits.sort(), ["m15", "m5", "m6", "m7"]);
});

test("Bauchi baby: 6-month visit also has Vitamin A (not just malaria)", () => {
  const states = immunizationState(DOB, {}, new Date(2027, 11, 1), "Bauchi");
  const m6 = states.find((v) => v.visit.id === "m6");
  assert.ok(m6);
  assert.ok(m6!.vaccines.some((v) => /Vitamin A/.test(v.name)));
  assert.ok(m6!.vaccines.some((v) => /Malaria/.test(v.name)));
});

test("IPV is given at BOTH 6 and 14 weeks (per NPHCDA schedule)", () => {
  const w6 = VISITS.find((v) => v.id === "w6")!;
  const w14 = VISITS.find((v) => v.id === "w14")!;
  assert.ok(w6.vaccines.some((v) => /IPV/.test(v.name)));
  assert.ok(w14.vaccines.some((v) => /IPV/.test(v.name)));
});

test("Timing rules are present on the birth visit", () => {
  const birth = VISITS.find((v) => v.id === "birth")!;
  assert.match(birth.timingRule ?? "", /within 24 hours/);
  assert.match(birth.timingRule ?? "", /two weeks/);
  assert.match(birth.timingRule ?? "", /11 months/);
});

test("visitDue and visitVaccinesFor are pure functions", () => {
  const birth = VISITS[0];
  assert.deepEqual(
    visitDue(birth, new Date(2026, 11, 1)),
    new Date(2026, 11, 1),
  );
  assert.equal(visitVaccinesFor(birth, "Anambra").length, birth.vaccines.length); // birth visit is not state-conditional
});

test("visitsFor(Anambra) excludes malaria-only visits", () => {
  const list = visitsFor("Anambra").map((v) => v.id);
  assert.ok(!list.includes("m5"));
  assert.ok(!list.includes("m7"));
  assert.ok(list.includes("m6")); // still present because of Vitamin A
});

test("immunizationState is empty if DOB missing", () => {
  assert.deepEqual(immunizationState(null, {}), []);
  assert.deepEqual(immunizationState(undefined, {}), []);
  assert.deepEqual(immunizationState("", {}), []);
});

test("immunizationSource binds to the NPHCDA FHIR IG register entry", () => {
  const src = immunizationSource();
  assert.ok(src);
  assert.equal(src!.id, IMMUNIZATION_SOURCE_ID);
  assert.equal(src!.version, IMMUNIZATION_SCHEDULE_VERSION);
  assert.match(src!.url, /NPHCDA/);
});
