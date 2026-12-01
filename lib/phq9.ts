/**
 * Mood check-in using the PHQ-9 (Patient Health Questionnaire-9), which is in
 * the public domain and widely validated. It is a SCREENING tool, not a
 * diagnosis. It is not specific to the postpartum period; the guide's
 * preferred instrument (EPDS) requires authorisation, so for this prototype
 * the check-in is clearly labelled and must be reviewed by clinicians.
 */
export const MOOD_STATUS = "prototype-pending-clinical-review";

export const PHQ9_QUESTIONS = [
  "Little interest or pleasure in doing things",
  "Feeling down, depressed, or hopeless",
  "Trouble falling or staying asleep, or sleeping too much",
  "Feeling tired or having little energy",
  "Poor appetite or overeating",
  "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
  "Trouble concentrating on things, such as reading or listening",
  "Moving or speaking so slowly that other people could have noticed — or being so restless that you have been moving around a lot more than usual",
  "Thoughts that you would be better off dead, or of hurting yourself in some way",
];

export const PHQ9_OPTIONS = [
  { v: 0, label: "Not at all" },
  { v: 1, label: "Several days" },
  { v: 2, label: "More than half the days" },
  { v: 3, label: "Nearly every day" },
];

/** Extra safety question (custom, not part of the PHQ-9). */
export const BABY_HARM_QUESTION = "Have you had thoughts of harming your baby?";

export type MoodBand = "minimal" | "mild" | "moderate" | "moderately-severe" | "severe";

export interface MoodResult {
  score: number;
  band: MoodBand;
  item9: number;
  babyHarm: boolean;
  /** Immediate human safety escalation needed. */
  safeguarding: boolean;
}

export function bandFor(score: number): MoodBand {
  if (score <= 4) return "minimal";
  if (score <= 9) return "mild";
  if (score <= 14) return "moderate";
  if (score <= 19) return "moderately-severe";
  return "severe";
}

export function scoreMood(answers: number[], babyHarm: boolean): MoodResult {
  const clean = answers.map((a) => Math.max(0, Math.min(3, Math.round(a))));
  const score = clean.slice(0, 9).reduce((s, n) => s + n, 0);
  const item9 = clean[8] ?? 0;
  return {
    score,
    band: bandFor(score),
    item9,
    babyHarm,
    safeguarding: item9 > 0 || babyHarm,
  };
}

export const BAND_COPY: Record<MoodBand, { title: string; body: string; action: "selfcare" | "talk" | "seen" }> = {
  minimal: {
    title: "You seem to be coping well right now",
    body: "Keep looking after yourself — rest, eat, and accept help. Check in again next week, or sooner if things change.",
    action: "selfcare",
  },
  mild: {
    title: "You may be going through a hard time",
    body: "Many mothers feel this way. Talk to someone you trust, rest when you can and let family help. If it lasts more than two weeks, tell a health worker.",
    action: "talk",
  },
  moderate: {
    title: "It would help to talk to a health professional",
    body: "Your answers suggest you may be struggling. This is common and treatable. Please speak to a nurse, midwife or doctor in the next few days.",
    action: "seen",
  },
  "moderately-severe": {
    title: "Please see a health professional soon",
    body: "Your answers suggest you are having a really hard time. You deserve support. Please see a doctor, nurse or midwife this week.",
    action: "seen",
  },
  severe: {
    title: "Please see a health professional as soon as you can",
    body: "Your answers suggest you are having a very hard time. Please do not carry this alone — see a doctor, nurse or midwife in the next day or two, and tell someone close to you.",
    action: "seen",
  },
};
