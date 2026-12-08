import type { Profile } from "./types";
import { addDays, ageInDays, daysBetween, gestation, parseDate } from "./dates";
import { immunizationState } from "./immunization";

export interface Reminder {
  id: string;
  title: string;
  detail: string;
  due: Date;
  kind: "immunization" | "postnatal" | "antenatal";
  urgency: "overdue" | "soon" | "later";
  href?: string;
}

/** WHO-recommended contacts: at least 8 antenatal contacts (weeks). */
const ANTENATAL_WEEKS = [12, 20, 26, 30, 34, 36, 38, 40];
/** WHO postnatal checks for mother and baby: 24h, day 3, days 7–14, week 6. */
const POSTNATAL = [
  { id: "pnc:1", day: 1, label: "First postnatal check (within 24 hours of birth)" },
  { id: "pnc:3", day: 3, label: "Postnatal check (day 3)" },
  { id: "pnc:7", day: 7, label: "Postnatal check (day 7–14)" },
  { id: "pnc:42", day: 42, label: "6-week postnatal check for mother and baby" },
];

export function buildReminders(profile: Profile, now: Date = new Date()): Reminder[] {
  const out: Reminder[] = [];
  const done = profile.immunDone ?? {};

  if (profile.stage === "pregnant") {
    const g = gestation(profile.dueDate, now);
    if (g) {
      const next = ANTENATAL_WEEKS.find((w) => w >= g.weeks);
      const due = parseDate(profile.dueDate);
      if (next !== undefined && due) {
        const target = addDays(due, -(40 - next) * 7);
        const delta = daysBetween(now, target);
        out.push({
          id: `anc:${next}`,
          title: `Antenatal visit around week ${next}`,
          detail: "Attend your antenatal clinic — ask them for the exact date.",
          due: target < now ? now : target,
          kind: "antenatal",
          urgency: delta <= 7 ? "soon" : "later",
        });
      }
    }
    return out;
  }

  const dob = profile.baby?.dob ?? profile.deliveryDate;
  const birth = parseDate(dob);
  if (!birth) return out;
  const age = ageInDays(dob, now) ?? 0;

  for (const p of POSTNATAL) {
    if (done[p.id]) continue;
    const due = addDays(birth, p.day);
    const delta = daysBetween(now, due);
    if (delta < -14) continue; // too old to nag about
    out.push({
      id: p.id,
      title: p.label,
      detail: "Ask your clinic or midwife. Mark it done when you have been.",
      due,
      kind: "postnatal",
      urgency: delta < 0 ? "overdue" : delta <= 3 ? "soon" : "later",
    });
  }

  for (const s of immunizationState(dob, done, now, profile.state)) {
    if (s.status === "done") continue;
    if (s.status === "upcoming" && daysBetween(now, s.due) > 60) continue;
    out.push({
      id: `imm:${s.visit.id}`,
      title: `Immunization: ${s.visit.label}`,
      detail: s.vaccines.map((v) => v.name).join(", "),
      due: s.due,
      kind: "immunization",
      urgency: s.status === "overdue" ? "overdue" : s.status === "due-soon" ? "soon" : "later",
      href: "/app/baby?tab=vaccines",
    });
  }
  void age;
  const rank = { overdue: 0, soon: 1, later: 2 } as const;
  return out.sort((a, b) => rank[a.urgency] - rank[b.urgency] || a.due.getTime() - b.due.getTime());
}
