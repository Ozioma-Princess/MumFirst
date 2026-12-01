export interface MilestoneBand {
  id: string;
  label: string;
  fromDays: number;
  toDays: number;
  care: string[];
  milestones: string[];
}

/**
 * General, hedged developmental information. Every baby grows at their own
 * pace — the app always tells mothers to ask a health worker if worried.
 */
export const MILESTONES: MilestoneBand[] = [
  {
    id: "0-1m",
    label: "Newborn (0–4 weeks)",
    fromDays: 0,
    toDays: 29,
    care: [
      "Breastfeed on demand, day and night.",
      "Keep the cord stump clean and dry.",
      "Lots of skin-to-skin cuddles.",
      "Always lay baby on their back to sleep.",
    ],
    milestones: [
      "Looks at faces and tiny movements near them",
      "Startles at loud sounds and quietens to your voice",
      "Turns head towards the breast (rooting)",
    ],
  },
  {
    id: "1-3m",
    label: "1–3 months",
    fromDays: 30,
    toDays: 104,
    care: [
      "Exclusive breastfeeding: no water, glucose water or herbal mixtures.",
      "Keep immunization visits at 6, 10 and 14 weeks.",
      "Give some awake “tummy time” while you watch.",
    ],
    milestones: [
      "Many babies smile at people from around 6–8 weeks",
      "Follows your face with their eyes",
      "Makes cooing sounds",
      "Starts to lift head briefly during tummy time",
    ],
  },
  {
    id: "3-6m",
    label: "3–6 months",
    fromDays: 105,
    toDays: 195,
    care: [
      "Keep breastfeeding exclusively until 6 months.",
      "Talk, sing and play with baby every day.",
      "Keep baby sleeping under a mosquito net.",
    ],
    milestones: [
      "Holds head steady when supported",
      "Laughs and reaches for toys",
      "Begins rolling over (often from tummy to back first)",
    ],
  },
  {
    id: "6-9m",
    label: "6–9 months",
    fromDays: 196,
    toDays: 273,
    care: [
      "From 6 months, add soft, mashed family foods while continuing to breastfeed.",
      "Wash your hands and baby’s hands before feeding.",
      "Baby-proof floors: small objects are a choking risk.",
    ],
    milestones: [
      "Sits with little or no support",
      "Passes objects between hands",
      "Babbles (“ba-ba”, “ma-ma”) and responds to their name",
    ],
  },
  {
    id: "9-12m",
    label: "9–12 months",
    fromDays: 274,
    toDays: 400,
    care: [
      "Measles and yellow fever vaccines are due at 9 months.",
      "Offer a variety of foods 3–4 times a day plus breastmilk.",
      "Keep a record of growth and talk to a nurse about next steps.",
    ],
    milestones: [
      "Crawls or pulls up to stand",
      "Waves bye-bye, plays peek-a-boo",
      "May say first words around 12 months",
    ],
  },
];

export function bandForAge(days: number): MilestoneBand {
  return MILESTONES.find((b) => days >= b.fromDays && days <= b.toDays) ?? MILESTONES[MILESTONES.length - 1];
}
