import { addDays, addMonths, daysBetween, parseDate } from "./dates";
import { hasMalariaVaccine } from "./facilities";
import { getSource } from "./sources";

/**
 * Nigeria routine infant immunization schedule.
 *
 * Source: docs/Nigeria Immunization Research.docx §2.2 "Current summary and
 * diseases prevented", cross-checked with the NPHCDA Immunization FHIR
 * Implementation Guide (draft v0.9.0 — source register entry #9). This file is
 * the deterministic reference used by My Baby (PRD §4.3, FR08) and surfaced to
 * caregivers in reminders.
 *
 * STATUS: desk-sourced draft. Per the research doc, a clinician must approve:
 *   - final schedule (NPHCDA may publish revisions)
 *   - catch-up rules for interrupted series
 *   - wording of reminders and missed-dose escalation
 *
 * Covers the first-year scope for MamaFirst MVP. HPV (girls aged 9–14, single
 * dose per Oct-2023 change) is intentionally out of scope; the research doc
 * notes it falls outside the first-year window.
 *
 * Month-labeled visits (5, 6, 7, 9, 12, 15 mo) use calendar months, not 30-day
 * blocks — this matches the test cases in §5.3 of the research doc (e.g. baby
 * born 1 Dec 2026, Kebbi first malaria dose = 1 May 2027 = +5 calendar months).
 */

export const IMMUNIZATION_SCHEDULE_STATUS = "draft-pending-clinical-review";
/** Version pinned to the research doc revision. */
export const IMMUNIZATION_SCHEDULE_VERSION = "2026-12-research-v1";
export const IMMUNIZATION_SOURCE_ID = "nphcda-immunization-fhir-ig";

export interface Vaccine {
  name: string;
  protects: string;
  /** e.g. "0.5 ml IM, left anterolateral thigh". Reminder/receipt detail. */
  administration?: string;
  /**
   * If present, this dose is only recommended when the child's state offers it
   * (e.g. R21/Matrix-M malaria vaccine in Bauchi, Bayelsa, Kebbi, Ondo).
   */
  stateConditional?: (state: string | null | undefined) => boolean;
  stateReason?: string;
}

export type VisitOffset =
  | { kind: "weeks"; n: number }
  | { kind: "months"; n: number };

export interface Visit {
  id: string;
  label: string;
  offset: VisitOffset;
  vaccines: Vaccine[];
  /** Optional clinical timing note surfaced in reminders. */
  timingRule?: string;
}

/**
 * Timing rules per research doc §2.3 — surfaced on the visit card for
 * clinically relevant doses.
 */
const TIMING = {
  hepBBirth: "Give within 24 hours of delivery.",
  opv0: "Give before the child is two weeks old.",
  bcg: "Ideally within two weeks; can be given up to 11 months.",
} as const;

const w = (n: number): VisitOffset => ({ kind: "weeks", n });
const m = (n: number): VisitOffset => ({ kind: "months", n });

const VISIT_SEEDS: Visit[] = [
  {
    id: "birth",
    label: "At birth",
    offset: w(0),
    timingRule: `${TIMING.hepBBirth} ${TIMING.opv0} ${TIMING.bcg}`,
    vaccines: [
      { name: "BCG", protects: "Tuberculosis", administration: "0.05 ml intradermal, left upper arm" },
      { name: "OPV 0 (oral polio)", protects: "Polio", administration: "2 drops, oral" },
      { name: "Hepatitis B (birth dose)", protects: "Hepatitis B", administration: "0.5 ml IM, right anterolateral thigh" },
    ],
  },
  {
    id: "w6",
    label: "6 weeks",
    offset: w(6),
    vaccines: [
      { name: "Pentavalent 1", protects: "Diphtheria, pertussis, tetanus, hepatitis B, Hib", administration: "0.5 ml IM, left anterolateral thigh" },
      { name: "PCV 1", protects: "Pneumococcal disease (pneumonia, meningitis)", administration: "0.5 ml IM, right anterolateral thigh" },
      { name: "OPV 1", protects: "Polio", administration: "2 drops, oral" },
      { name: "Rotavirus 1", protects: "Rotavirus diarrhoea", administration: "5 drops, oral" },
      { name: "IPV 1", protects: "Polio (injected)", administration: "0.5 ml IM, right anterolateral thigh, 2.5 cm from PCV" },
    ],
  },
  {
    id: "w10",
    label: "10 weeks",
    offset: w(10),
    vaccines: [
      { name: "Pentavalent 2", protects: "Diphtheria, pertussis, tetanus, hepatitis B, Hib", administration: "0.5 ml IM, left anterolateral thigh" },
      { name: "PCV 2", protects: "Pneumococcal disease", administration: "0.5 ml IM, right anterolateral thigh" },
      { name: "OPV 2", protects: "Polio", administration: "2 drops, oral" },
      { name: "Rotavirus 2", protects: "Rotavirus diarrhoea", administration: "5 drops, oral" },
    ],
  },
  {
    id: "w14",
    label: "14 weeks",
    offset: w(14),
    vaccines: [
      { name: "Pentavalent 3", protects: "Diphtheria, pertussis, tetanus, hepatitis B, Hib", administration: "0.5 ml IM, left anterolateral thigh" },
      { name: "PCV 3", protects: "Pneumococcal disease", administration: "0.5 ml IM, right anterolateral thigh" },
      { name: "OPV 3", protects: "Polio", administration: "2 drops, oral" },
      { name: "Rotavirus 3", protects: "Rotavirus diarrhoea", administration: "5 drops, oral" },
      { name: "IPV 2", protects: "Polio (injected)", administration: "0.5 ml IM, right anterolateral thigh, 2.5 cm from PCV" },
    ],
  },
  {
    id: "m5",
    label: "5 months",
    offset: m(5),
    vaccines: [
      {
        name: "Malaria R21 (dose 1)",
        protects: "Malaria",
        administration: "0.5 ml IM, deltoid",
        stateConditional: hasMalariaVaccine,
        stateReason: "Rollout confirmed in Bauchi, Bayelsa, Kebbi and Ondo (Oct 2026).",
      },
    ],
  },
  {
    id: "m6",
    label: "6 months",
    offset: m(6),
    vaccines: [
      { name: "Vitamin A (1st dose)", protects: "Vitamin A deficiency", administration: "100,000 IU oral" },
      {
        name: "Malaria R21 (dose 2)",
        protects: "Malaria",
        administration: "0.5 ml IM, deltoid",
        stateConditional: hasMalariaVaccine,
        stateReason: "Rollout confirmed in Bauchi, Bayelsa, Kebbi and Ondo (Oct 2026).",
      },
    ],
  },
  {
    id: "m7",
    label: "7 months",
    offset: m(7),
    vaccines: [
      {
        name: "Malaria R21 (dose 3)",
        protects: "Malaria",
        administration: "0.5 ml IM, deltoid",
        stateConditional: hasMalariaVaccine,
        stateReason: "Rollout confirmed in Bauchi, Bayelsa, Kebbi and Ondo (Oct 2026).",
      },
    ],
  },
  {
    id: "m9",
    label: "9 months",
    offset: m(9),
    vaccines: [
      { name: "Measles-containing vaccine 1 (MR where available)", protects: "Measles (and rubella where MR is given)", administration: "0.5 ml subcutaneous, left upper arm" },
      { name: "Yellow fever", protects: "Yellow fever", administration: "0.5 ml subcutaneous, right upper arm" },
      { name: "Meningitis vaccine", protects: "Meningococcal meningitis", administration: "0.5 ml IM, left anterolateral thigh" },
    ],
  },
  {
    id: "m12",
    label: "12 months",
    offset: m(12),
    vaccines: [
      { name: "Vitamin A (2nd dose)", protects: "Vitamin A deficiency", administration: "200,000 IU oral" },
    ],
  },
  {
    id: "m15",
    label: "15 months",
    offset: m(15),
    vaccines: [
      { name: "Measles-containing vaccine 2 (MR where available)", protects: "Measles (and rubella where MR is given)", administration: "0.5 ml subcutaneous, left upper arm" },
      {
        name: "Malaria R21 (dose 4)",
        protects: "Malaria",
        administration: "0.5 ml IM, deltoid",
        stateConditional: hasMalariaVaccine,
        stateReason: "Rollout confirmed in Bauchi, Bayelsa, Kebbi and Ondo (Oct 2026).",
      },
    ],
  },
];

/** Full schedule including state-conditional entries. */
export const VISITS: Visit[] = VISIT_SEEDS;

export function visitDue(visit: Visit, dob: Date): Date {
  return visit.offset.kind === "weeks"
    ? addDays(dob, visit.offset.n * 7)
    : addMonths(dob, visit.offset.n);
}

/**
 * Filter a visit's vaccines to just those recommended for the given state.
 * If the state is unknown (null/undefined), state-conditional doses are hidden
 * so the baseline is the universally recommended core.
 */
export function visitVaccinesFor(visit: Visit, state: string | null | undefined): Vaccine[] {
  return visit.vaccines.filter((v) => !v.stateConditional || v.stateConditional(state));
}

/** Visits that have at least one vaccine applicable to the given state. */
export function visitsFor(state: string | null | undefined): Visit[] {
  return VISITS.filter((v) => visitVaccinesFor(v, state).length > 0);
}

export type VisitStatus = "done" | "overdue" | "due-soon" | "upcoming";

export interface VisitState {
  visit: Visit;
  vaccines: Vaccine[];
  due: Date;
  status: VisitStatus;
  doneOn?: string;
}

/** Overdue grace — a dose unmarked more than this many days past due is overdue. */
const GRACE_DAYS = 7;
/** Reminder window — doses due within this many days show as due-soon. */
const SOON_DAYS = 14;

export function immunizationState(
  dob: string | undefined | null,
  done: Record<string, string> | undefined,
  now: Date = new Date(),
  state?: string | null,
): VisitState[] {
  const birth = parseDate(dob);
  if (!birth) return [];
  const visits = visitsFor(state);
  return visits.map((visit) => {
    const vaccines = visitVaccinesFor(visit, state);
    const due = visitDue(visit, birth);
    const doneOn = done?.[`imm:${visit.id}`];
    let status: VisitStatus;
    if (doneOn) status = "done";
    else {
      const delta = daysBetween(now, due); // negative = past due
      if (delta < -GRACE_DAYS) status = "overdue";
      else if (delta <= SOON_DAYS) status = "due-soon";
      else status = "upcoming";
    }
    return { visit, vaccines, due, status, doneOn };
  });
}

/** Citation object for UI — ties the schedule to its approved source. */
export function immunizationSource() {
  const s = getSource(IMMUNIZATION_SOURCE_ID);
  return s
    ? { id: s.id, title: s.title, authority: s.authority, url: s.url, version: IMMUNIZATION_SCHEDULE_VERSION }
    : null;
}
