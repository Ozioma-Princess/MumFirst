import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, addMonths, daysBetween, parseDate } from "./dates";

test("addMonths: +5 calendar months from 1 Dec 2026 is 1 May 2027", () => {
  const dob = new Date(2026, 11, 1); // Dec 1 2026
  const due = addMonths(dob, 5);
  assert.equal(due.getFullYear(), 2027);
  assert.equal(due.getMonth(), 4); // May
  assert.equal(due.getDate(), 1);
});

test("addMonths: +9 calendar months from 1 Dec 2026 is 1 Sep 2027", () => {
  const dob = new Date(2026, 11, 1);
  const due = addMonths(dob, 9);
  assert.equal(due.getFullYear(), 2027);
  assert.equal(due.getMonth(), 8); // September
  assert.equal(due.getDate(), 1);
});

test("addMonths: +15 calendar months crosses the year boundary correctly", () => {
  const dob = new Date(2026, 11, 1);
  const due = addMonths(dob, 15);
  assert.equal(due.getFullYear(), 2028);
  assert.equal(due.getMonth(), 2); // March
  assert.equal(due.getDate(), 1);
});

test("addMonths: day-of-month clamps to last day of shorter target month", () => {
  const d = new Date(2027, 0, 31); // Jan 31
  const feb = addMonths(d, 1);
  assert.equal(feb.getMonth(), 1); // February
  assert.equal(feb.getDate(), 28); // 2027 is not a leap year
});

test("addDays: +42 days from 1 Dec 2026 is 12 Jan 2027", () => {
  const dob = new Date(2026, 11, 1);
  const six = addDays(dob, 42);
  assert.equal(six.getFullYear(), 2027);
  assert.equal(six.getMonth(), 0); // January
  assert.equal(six.getDate(), 12);
});

test("parseDate accepts YYYY-MM-DD and rejects garbage", () => {
  assert.ok(parseDate("2026-12-01"));
  assert.equal(parseDate(""), null);
  assert.equal(parseDate("not-a-date"), null);
  assert.equal(parseDate(null), null);
});

test("daysBetween is signed and symmetric", () => {
  const a = new Date(2026, 0, 1);
  const b = new Date(2026, 0, 11);
  assert.equal(daysBetween(a, b), 10);
  assert.equal(daysBetween(b, a), -10);
});
