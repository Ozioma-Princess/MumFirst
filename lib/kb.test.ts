import { test } from "node:test";
import assert from "node:assert/strict";
import { KB, assertSourceRefs } from "./kb";
import { getSource } from "./sources";

test("every KbEntry id is unique and non-empty", () => {
  const ids = new Set<string>();
  for (const e of KB) {
    assert.ok(e.id);
    assert.ok(!ids.has(e.id), `duplicate id: ${e.id}`);
    ids.add(e.id);
  }
});

test("assertSourceRefs passes — all sourceIds resolve in the register", () => {
  assert.doesNotThrow(() => assertSourceRefs(KB));
});

test("KB entries with sourceId reference real register rows", () => {
  for (const e of KB) {
    if (!e.sourceId) continue;
    const src = getSource(e.sourceId);
    assert.ok(src, `${e.id} points at unknown ${e.sourceId}`);
  }
});

test("assertSourceRefs throws on an unresolved sourceId", () => {
  assert.throws(() =>
    assertSourceRefs([
      {
        id: "x",
        title: "x",
        source: "x",
        sourceId: "no-such-source",
        audience: ["all"],
        keywords: [],
        text: "",
      },
    ]),
  );
});

test("every KB entry has at least one audience and one keyword", () => {
  for (const e of KB) {
    assert.ok(e.audience.length > 0, `${e.id}: no audience`);
    assert.ok(e.keywords.length > 0, `${e.id}: no keywords`);
    assert.ok(e.text.length > 50, `${e.id}: text too short`);
  }
});

test("newborn danger-sign entry is backed by the WHO SBI 2024 guideline", () => {
  const entry = KB.find((e) => e.id === "newborn-danger-signs");
  assert.equal(entry?.sourceId, "who-sbi-2024");
});

test("immunization-why entry is backed by the NPHCDA FHIR IG", () => {
  const entry = KB.find((e) => e.id === "immunization-why");
  assert.equal(entry?.sourceId, "nphcda-immunization-fhir-ig");
});

test("postpartum danger-signs is backed by WHO PPH consolidated guideline", () => {
  const entry = KB.find((e) => e.id === "postpartum-danger-signs");
  assert.equal(entry?.sourceId, "who-pph-2023");
});
