import { addDays, daysBetween, parseDate } from "./dates";

export interface Visit {
  id: string;
  label: string;
  /** Offset from birth in days. */
  offsetDays: number;
  vaccines: { name: string; protects: string }[];
}

/**
 * Routine infant schedule, following the Nigeria National Programme on
 * Immunization (NPI) as commonly published. DRAFT: must be confirmed against
 * the current official NPI schedule by a clinician before launch. Some states
 * add vaccines (e.g. malaria) — the clinic will advise.
 */
export const IMMUNIZATION_SCHEDULE_STATUS = "draft-pending-clinical-review";

export const VISITS: Visit[] = [
  {
    id: "birth",
    label: "At birth",
    offsetDays: 0,
    vaccines: [
      { name: "BCG", protects: "Tuberculosis" },
      { name: "OPV 0 (oral polio)", protects: "Polio" },
      { name: "Hepatitis B (birth dose)", protects: "Hepatitis B" },
    ],
  },
  {
    id: "w6",
    label: "6 weeks",
    offsetDays: 42,
    vaccines: [
      { name: "Pentavalent 1", protects: "Diphtheria, tetanus, whooping cough, hepatitis B, Hib" },
      { name: "OPV 1", protects: "Polio" },
      { name: "PCV 1", protects: "Pneumococcal disease" },
      { name: "Rotavirus 1", protects: "Severe diarrhoea" },
    ],
  },
  {
    id: "w10",
    label: "10 weeks",
    offsetDays: 70,
    vaccines: [
      { name: "Pentavalent 2", protects: "Diphtheria, tetanus, whooping cough, hepatitis B, Hib" },
      { name: "OPV 2", protects: "Polio" },
      { name: "PCV 2", protects: "Pneumococcal disease" },
      { name: "Rotavirus 2", protects: "Severe diarrhoea" },
    ],
  },
  {
    id: "w14",
    label: "14 weeks",
    offsetDays: 98,
    vaccines: [
      { name: "Pentavalent 3", protects: "Diphtheria, tetanus, whooping cough, hepatitis B, Hib" },
      { name: "OPV 3", protects: "Polio" },
      { name: "PCV 3", protects: "Pneumococcal disease" },
      { name: "Rotavirus 3", protects: "Severe diarrhoea" },
      { name: "IPV (injected polio)", protects: "Polio" },
    ],
  },
  {
    id: "m9",
    label: "9 months",
    offsetDays: 274,
    vaccines: [
      { name: "Measles", protects: "Measles" },
      { name: "Yellow fever", protects: "Yellow fever" },
      { name: "Vitamin A", protects: "Supports immunity and vision" },
    ],
  },
];

export type VisitStatus = "done" | "overdue" | "due-soon" | "upcoming";

export interface VisitState {
  visit: Visit;
  due: Date;
  status: VisitStatus;
  doneOn?: string;
}

const GRACE_DAYS = 7; // after this many days past due we call it "overdue"
const SOON_DAYS = 14;

export function immunizationState(
  dob: string | undefined | null,
  done: Record<string, string> | undefined,
  now: Date = new Date(),
): VisitState[] {
  const birth = parseDate(dob);
  if (!birth) return [];
  return VISITS.map((visit) => {
    const due = addDays(birth, visit.offsetDays);
    const doneOn = done?.[`imm:${visit.id}`];
    let status: VisitStatus;
    if (doneOn) status = "done";
    else {
      const delta = daysBetween(now, due); // negative = past due
      if (delta < -GRACE_DAYS) status = "overdue";
      else if (delta <= SOON_DAYS) status = "due-soon";
      else status = "upcoming";
    }
    return { visit, due, status, doneOn };
  });
}
