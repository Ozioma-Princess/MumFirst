import type { Lang, Level } from "./types";

/**
 * MamaSOS rules engine — deterministic, no AI.
 *
 * PROTOTYPE STATUS: every rule below is a draft based on widely published
 * WHO/IMNCI-style danger signs. The final rules and thresholds MUST be
 * reviewed and approved by qualified clinicians before real-world use.
 */
export const TRIAGE_RULES_STATUS = "draft-pending-clinical-review";

export type Subject = "pregnant" | "postpartum" | "newborn" | "infant";

export interface FollowUp {
  id: string;
  q: string;
  /** Answering "yes" raises the level to at least this. */
  yes: Level;
}

export interface Symptom {
  id: string;
  subject: Subject;
  label: string;
  level: Level;
  help?: string;
  followUp?: FollowUp;
  /** Lowercase words/phrases used to pre-select this symptom from free text. */
  kw?: string[];
  link?: "well";
  /** Context-dependent level (e.g. gestational age). */
  contextLevel?: (ctx: TriageContext) => Level;
  selfHarm?: boolean;
}

export interface TriageContext {
  gestationWeeks?: number;
  ageDays?: number;
}

export const SUBJECTS: { id: Subject; label: string; sub: string }[] = [
  { id: "pregnant", label: "Me, while pregnant", sub: "Symptoms during pregnancy" },
  { id: "postpartum", label: "Me, after giving birth", sub: "Recovery and postpartum symptoms" },
  { id: "newborn", label: "My newborn", sub: "Baby under 2 months old" },
  { id: "infant", label: "My baby", sub: "Baby 2 to 12 months old" },
];

export const SYMPTOMS: Symptom[] = [
  // ───────── pregnant
  { id: "p_bleed", subject: "pregnant", label: "Vaginal bleeding", level: "red", kw: ["bleed", "blood"] },
  { id: "p_fits", subject: "pregnant", label: "Fits or convulsions", level: "red", kw: ["fit", "convuls", "seiz"] },
  {
    id: "p_headache",
    subject: "pregnant",
    label: "Severe headache",
    level: "yellow",
    kw: ["headache", "head pain"],
    followUp: { id: "p_headache_f", q: "Do you also have blurred vision, flashing lights, or pain under your ribs?", yes: "red" },
  },
  { id: "p_swelling", subject: "pregnant", label: "Sudden swelling of the face or hands", level: "yellow", kw: ["swollen", "swelling"] },
  { id: "p_move", subject: "pregnant", label: "Baby moving less than usual, or not moving", level: "red", kw: ["movement", "not moving", "moving less", "no move"] },
  {
    id: "p_fluid",
    subject: "pregnant",
    label: "Fluid leaking from the vagina",
    level: "yellow",
    kw: ["leaking", "water broke", "fluid"],
    followUp: { id: "p_fluid_f", q: "Is it before 37 weeks, green or brown in colour, or foul-smelling?", yes: "red" },
  },
  { id: "p_pain", subject: "pregnant", label: "Severe belly pain", level: "red", kw: ["belly pain", "stomach pain", "abdominal pain"] },
  { id: "p_breath", subject: "pregnant", label: "Difficulty breathing or chest pain", level: "red", kw: ["breath", "chest pain"] },
  { id: "p_fever", subject: "pregnant", label: "Fever or shaking chills", level: "yellow", kw: ["fever", "chills", "hot body"] },
  {
    id: "p_contract",
    subject: "pregnant",
    label: "Regular tightening or contractions",
    level: "yellow",
    help: "Before 37 weeks this can mean early labour.",
    kw: ["contraction", "tightening", "labour", "labor"],
    contextLevel: (c) => (c.gestationWeeks !== undefined && c.gestationWeeks < 37 ? "red" : "yellow"),
  },
  { id: "p_vomit", subject: "pregnant", label: "Vomiting so much I can’t keep fluids down", level: "yellow", kw: ["vomit"] },
  { id: "p_urine", subject: "pregnant", label: "Burning when passing urine", level: "yellow", kw: ["burning", "urine"] },
  { id: "p_low", subject: "pregnant", label: "Feeling very sad, anxious or hopeless", level: "yellow", link: "well", kw: ["sad", "anxious", "hopeless", "depress"] },
  { id: "p_self", subject: "pregnant", label: "Thoughts of hurting myself", level: "red", selfHarm: true },
  { id: "p_mild", subject: "pregnant", label: "Tiredness, mild nausea, backache or heartburn", level: "green", kw: ["tired", "nausea", "backache", "heartburn"] },

  // ───────── postpartum
  { id: "m_bleed_heavy", subject: "postpartum", label: "Very heavy bleeding — soaking a pad in about an hour, or passing large clots", level: "red", kw: ["heavy bleeding", "soaking", "clots", "bleeding a lot"] },
  { id: "m_bleed_back", subject: "postpartum", label: "Bleeding that became heavier again, or smells bad", level: "yellow", kw: ["smell", "bleeding"] },
  { id: "m_fits", subject: "postpartum", label: "Fits or convulsions", level: "red", kw: ["fit", "convuls", "seiz"] },
  {
    id: "m_headache",
    subject: "postpartum",
    label: "Severe headache",
    level: "yellow",
    kw: ["headache"],
    followUp: { id: "m_headache_f", q: "Do you also have blurred vision, flashing lights, or swelling of your face or hands?", yes: "red" },
  },
  { id: "m_breath", subject: "postpartum", label: "Difficulty breathing or chest pain", level: "red", kw: ["breath", "chest pain"] },
  { id: "m_calf", subject: "postpartum", label: "One leg swollen, red or painful", level: "red", kw: ["leg", "calf"] },
  {
    id: "m_fever",
    subject: "postpartum",
    label: "Fever or shaking chills",
    level: "yellow",
    kw: ["fever", "chills", "hot body"],
    followUp: { id: "m_fever_f", q: "Do you feel very weak, confused, faint, or have a racing heartbeat?", yes: "red" },
  },
  { id: "m_pain", subject: "postpartum", label: "Severe belly pain", level: "red", kw: ["belly pain", "stomach pain", "abdominal pain"] },
  {
    id: "m_faint",
    subject: "postpartum",
    label: "Fainting, or feeling like I might faint",
    level: "yellow",
    kw: ["faint", "dizzy"],
    followUp: { id: "m_faint_f", q: "Did you faint more than once, or do you also have heavy bleeding or a racing heartbeat?", yes: "red" },
  },
  { id: "m_wound", subject: "postpartum", label: "Stitches or caesarean wound: pus, opening up, spreading redness or bad smell", level: "yellow", kw: ["stitch", "wound", "pus", "caesarean", "cs scar"] },
  { id: "m_breast", subject: "postpartum", label: "Breast red, hot and painful", level: "yellow", kw: ["breast", "mastitis", "engorg"] },
  { id: "m_low", subject: "postpartum", label: "Feeling very sad, anxious, hopeless or unable to cope", level: "yellow", link: "well", kw: ["sad", "anxious", "hopeless", "depress", "cope", "crying"] },
  { id: "m_self", subject: "postpartum", label: "Thoughts of hurting myself or my baby", level: "red", selfHarm: true },
  { id: "m_mild", subject: "postpartum", label: "Tiredness, mild after-pains, or sore stitches that are slowly improving", level: "green", kw: ["tired", "exhaust", "sore"] },

  // ───────── newborn (0–59 days)
  { id: "n_feed", subject: "newborn", label: "Not feeding well, or can’t suck or breastfeed", level: "red", kw: ["not feeding", "not sucking", "refus", "not breastfeeding", "no suck"] },
  { id: "n_hot", subject: "newborn", label: "Feels hot to touch, or has a fever (37.5 °C or above)", level: "red", kw: ["hot", "fever", "temperature"] },
  { id: "n_cold", subject: "newborn", label: "Feels cold, or low temperature (below 35.5 °C)", level: "red", kw: ["cold", "low temperature"] },
  { id: "n_breath", subject: "newborn", label: "Fast or difficult breathing, chest pulling in, grunting, or blue lips", level: "red", kw: ["breath", "grunt", "blue"] },
  { id: "n_fits", subject: "newborn", label: "Fits or convulsions (jerking, stiffening)", level: "red", kw: ["fit", "convuls", "seiz", "jerk"] },
  { id: "n_sleepy", subject: "newborn", label: "Very sleepy, floppy, hard to wake, or only moves when touched", level: "red", kw: ["sleepy", "floppy", "limp", "hard to wake", "lethargic"] },
  { id: "n_bleed", subject: "newborn", label: "Bleeding from the cord or anywhere that won’t stop", level: "red", kw: ["bleed"] },
  { id: "n_vomit_bad", subject: "newborn", label: "Green or bloody vomit", level: "red", kw: ["green vomit", "blood"] },
  {
    id: "n_yellow",
    subject: "newborn",
    label: "Yellow skin or eyes",
    level: "yellow",
    kw: ["yellow", "jaundice"],
    followUp: { id: "n_yellow_f", q: "Did the yellow start in the first 24 hours, reach the palms or soles, or is baby very sleepy or feeding poorly?", yes: "red" },
  },
  {
    id: "n_cord",
    subject: "newborn",
    label: "Cord stump red, oozing pus, or smelly",
    level: "yellow",
    kw: ["cord", "navel", "belly button"],
    followUp: { id: "n_cord_f", q: "Is the redness spreading onto the belly skin, or does baby seem unwell?", yes: "red" },
  },
  { id: "n_vomit", subject: "newborn", label: "Vomiting repeatedly", level: "yellow", kw: ["vomit"] },
  {
    id: "n_diarrhoea",
    subject: "newborn",
    label: "Watery stools more often than usual",
    level: "yellow",
    kw: ["diarr", "watery", "runny stool"],
    followUp: { id: "n_diarrhoea_f", q: "Are the eyes sunken, is baby very sleepy, or has there been no wet diaper in 8 hours?", yes: "red" },
  },
  { id: "n_wet", subject: "newborn", label: "Fewer wet diapers than expected (after day 5)", level: "yellow", kw: ["wet diaper", "diaper", "nappy"] },
  { id: "n_eye", subject: "newborn", label: "Sticky or pus-filled eyes", level: "yellow", kw: ["eye"] },
  { id: "n_cry", subject: "newborn", label: "Cry is weak or high-pitched, or can’t be soothed for a long time", level: "yellow", kw: ["weak cry", "high-pitched", "inconsolable"] },
  { id: "n_fuss", subject: "newborn", label: "Fussy or crying but settles with feeding, cuddles or a diaper change", level: "green", kw: ["fussy", "crying", "colic"] },
  { id: "n_normal", subject: "newborn", label: "Small spit-ups, hiccups, sneezing, or a blocked nose", level: "green", kw: ["spit", "hiccup", "sneez", "blocked nose"] },

  // ───────── infant (2–12 months)
  { id: "i_feed", subject: "infant", label: "Can’t breastfeed or drink anything", level: "red", kw: ["not feeding", "can't drink", "refus"] },
  { id: "i_fits", subject: "infant", label: "Fits or convulsions", level: "red", kw: ["fit", "convuls", "seiz"] },
  { id: "i_breath", subject: "infant", label: "Fast or difficult breathing, chest pulling in, or blue lips", level: "red", kw: ["breath", "blue"] },
  { id: "i_sleepy", subject: "infant", label: "Very sleepy, floppy, or hard to wake", level: "red", kw: ["sleepy", "floppy", "limp", "hard to wake"] },
  { id: "i_choke", subject: "infant", label: "Choking, or swallowed something that isn’t food", level: "red", kw: ["chok", "swallow"] },
  { id: "i_bleed", subject: "infant", label: "Bleeding that won’t stop", level: "red", kw: ["bleed"] },
  {
    id: "i_fever",
    subject: "infant",
    label: "Fever (38 °C or above) or hot body",
    level: "yellow",
    help: "In Nigeria, a baby with fever should be checked the same day — malaria and other infections need testing.",
    kw: ["fever", "hot", "temperature"],
    followUp: { id: "i_fever_f", q: "Is baby also very sleepy, having fits, has a stiff neck, breathing fast, or unable to feed?", yes: "red" },
  },
  {
    id: "i_diarrhoea",
    subject: "infant",
    label: "Diarrhoea (watery stools)",
    level: "yellow",
    kw: ["diarr", "watery"],
    followUp: { id: "i_diarrhoea_f", q: "Are the eyes sunken, is baby very sleepy or drinking poorly, is there blood in the stool, or no wet diaper in 8 hours?", yes: "red" },
  },
  {
    id: "i_vomit",
    subject: "infant",
    label: "Vomiting repeatedly",
    level: "yellow",
    kw: ["vomit"],
    followUp: { id: "i_vomit_f", q: "Is the vomit green or bloody, or can baby not keep anything down?", yes: "red" },
  },
  {
    id: "i_fall",
    subject: "infant",
    label: "Fell or hit their head",
    level: "yellow",
    kw: ["fell", "fall", "hit head", "head injury"],
    followUp: { id: "i_fall_f", q: "Did baby vomit, become drowsy, have a fit, or is there a swelling or bleeding?", yes: "red" },
  },
  { id: "i_eat", subject: "infant", label: "Eating or drinking less than usual", level: "yellow", kw: ["eating less", "not eating", "poor appetite"] },
  { id: "i_rash", subject: "infant", label: "New rash", level: "yellow", kw: ["rash", "spots"] },
  { id: "i_mild", subject: "infant", label: "Runny nose or mild cough, feeding and playing normally", level: "green", kw: ["runny nose", "cough", "cold"] },
  { id: "i_teeth", subject: "infant", label: "Teething: dribbling, chewing, mild fussiness", level: "green", kw: ["teeth", "teething", "dribbl"] },
];

export const NONE_OF_THESE = "none";

export interface Combo {
  id: string;
  subject: Subject;
  all: string[];
  level: Level;
  reason: string;
}

/** Combinations of symptoms that are more serious together. */
export const COMBOS: Combo[] = [
  { id: "c_preeclampsia", subject: "pregnant", all: ["p_headache", "p_swelling"], level: "red", reason: "Severe headache with sudden swelling can be a sign of dangerously high blood pressure." },
  { id: "c_pp_infection", subject: "postpartum", all: ["m_fever", "m_wound"], level: "red", reason: "Fever with a wound problem can be a sign of infection that needs urgent care." },
  { id: "c_pp_breast_fever", subject: "postpartum", all: ["m_fever", "m_breast"], level: "yellow", reason: "Fever with a painful breast needs to be seen by a health worker today." },
];

export const symptomsFor = (s: Subject) => SYMPTOMS.filter((x) => x.subject === s);

const RANK: Record<Level, number> = { green: 0, yellow: 1, red: 2 };
export const maxLevel = (a: Level, b: Level): Level => (RANK[a] >= RANK[b] ? a : b);

export interface Trigger {
  id: string;
  label: string;
  level: Level;
  reason?: string;
}

export interface TriageResult {
  level: Level;
  triggers: Trigger[];
  selfHarm: boolean;
  wellLink: boolean;
}

export function evaluate(
  subject: Subject,
  selected: string[],
  answers: Record<string, boolean>,
  ctx: TriageContext = {},
): TriageResult {
  const chosen = symptomsFor(subject).filter((s) => selected.includes(s.id));
  let level: Level = "green";
  const triggers: Trigger[] = [];
  let selfHarm = false;
  let wellLink = false;

  for (const s of chosen) {
    let lv: Level = s.contextLevel ? s.contextLevel(ctx) : s.level;
    let reason: string | undefined;
    if (s.followUp && answers[s.followUp.id] === true) {
      lv = maxLevel(lv, s.followUp.yes);
      reason = s.followUp.q;
    }
    if (s.selfHarm) selfHarm = true;
    if (s.link === "well") wellLink = true;
    level = maxLevel(level, lv);
    triggers.push({ id: s.id, label: s.label, level: lv, reason });
  }

  for (const c of COMBOS) {
    if (c.subject !== subject) continue;
    if (c.all.every((id) => selected.includes(id))) {
      level = maxLevel(level, c.level);
      triggers.push({ id: c.id, label: "Combination of symptoms", level: c.level, reason: c.reason });
    }
  }

  triggers.sort((a, b) => RANK[b.level] - RANK[a.level]);
  return { level, triggers, selfHarm, wellLink };
}

/** Pre-select symptoms from free text (a convenience — mother can edit). */
export function suggestSymptoms(subject: Subject, text: string): string[] {
  const t = text.toLowerCase();
  if (!t.trim()) return [];
  return symptomsFor(subject)
    .filter((s) => s.kw?.some((k) => t.includes(k)))
    .map((s) => s.id);
}

export function defaultSubject(stage: "pregnant" | "postpartum", ageDays: number | null): Subject {
  if (stage === "pregnant") return "pregnant";
  if (ageDays !== null && ageDays <= 59) return "newborn";
  return "postpartum";
}

export interface OutcomeCopy {
  title: string;
  summary: string;
  steps: string[];
}

export function outcomeCopy(level: Level, subject: Subject, lang: Lang): OutcomeCopy {
  const baby = subject === "newborn" || subject === "infant";
  if (lang === "pcm") {
    if (level === "red")
      return {
        title: "Dis one fit be emergency",
        summary: "Make you go hospital now now.",
        steps: [
          "Go di nearest hospital now now. No wait to see if e go better.",
          "Call 112, or call di person wey you put as your emergency contact, make dem help you.",
          "No take or give any medicine or herb instead of going hospital.",
          ...(baby ? ["Hold di baby for your body, skin to skin, so e go warm as una dey go."] : []),
        ],
      };
    if (level === "yellow")
      return {
        title: "Make health worker see you today",
        summary: "Dis one need proper check from doctor, nurse or midwife.",
        steps: [
          "Go clinic or hospital today, di same day.",
          "If e worse, or any red sign show, go hospital sharp sharp.",
          "Use Find Care to see where to go.",
        ],
      };
    return {
      title: "E fit be normal, but keep dey watch",
      summary: "Wetin you tell us no show any danger sign for now.",
      steps: [
        "Keep dey watch, and rest well.",
        "If anything change or e dey worry you, use MamaSOS again or go clinic.",
        "You fit ask Mama Guide for more information.",
      ],
    };
  }

  if (level === "red")
    return {
      title: "This may be an emergency",
      summary: baby
        ? "Take your baby to the nearest hospital now."
        : "Go to the nearest hospital now.",
      steps: [
        "Go to the nearest hospital now. Do not wait to see if it gets better.",
        "Call 112, or your emergency contact, so someone can help you get there.",
        "Do not take or give any medicine or home remedy instead of going to hospital.",
        ...(baby ? ["Keep your baby warm against your skin while you travel."] : []),
      ],
    };
  if (level === "yellow")
    return {
      title: "Get seen by a health worker today",
      summary: "This needs an assessment by a doctor, nurse or midwife.",
      steps: [
        "Go to a clinic or hospital today — within 24 hours.",
        "If it gets worse, or any danger sign appears, go to hospital straight away.",
        "Use Find Care to see where you can go.",
      ],
    };
  return {
    title: "This is often normal — keep watching",
    summary: "What you told us does not show a danger sign right now.",
    steps: [
      "Rest, and keep watching for changes.",
      "If anything changes or you are worried, use MamaSOS again or go to a clinic.",
      "You can ask Mama Guide for more information.",
    ],
  };
}
