/**
 * Deterministic danger-sign scan over free text.
 * This runs BEFORE any AI call (client and server). If it matches, the AI is
 * never asked: the mother gets the emergency screen instead. AI output can
 * never override this.
 *
 * PROTOTYPE: patterns must be reviewed and approved by qualified clinicians.
 */
export type RedFlagCategory = "self-harm" | "emergency" | "concern";

export interface RedFlagHit {
  category: RedFlagCategory;
  id: string;
}

interface Pattern {
  id: string;
  category: RedFlagCategory;
  re: RegExp;
  /** If any of these substrings is present the pattern is skipped. */
  unless?: string[];
}

const PATTERNS: Pattern[] = [
  // ── self-harm / harm to baby (highest priority)
  { id: "self-harm", category: "self-harm", re: /\b(kill|hurt|harm|end)\s+(myself|my\s+life|my\s+baby|the\s+baby|my\s+child|my\s+pikin)\b/ },
  { id: "suicide", category: "self-harm", re: /suicid|want(ed)?\s+to\s+die|better\s+off\s+dead|no\s+reason\s+to\s+live|don'?t\s+want\s+to\s+(live|be\s+alive)/ },

  // ── emergencies
  { id: "convulsion", category: "emergency", re: /convuls|seizure|\b(a|the|having|had|got|another)\s+fits?\b|jerking|body\s+(is\s+)?stiff/ },
  { id: "breathing", category: "emergency", re: /(not|stopped|stop|no longer|can'?t|cannot|struggl\w*|difficult\w*|hard(er)?)\s+(to\s+)?breath|(not|no)\s+breathing|no\s+dey\s+breathe|breath\s+no\s+dey|gasping|blue\s+(lips|face|skin)|turn(ed|ing)?\s+blue/ },
  { id: "heavy-bleeding", category: "emergency", re: /(heavy|severe|too\s+much|a\s+lot\s+of|lots\s+of|plenty|non-?stop)\s+(vaginal\s+)?(bleeding|blood)|bleeding\s+(a\s+lot|heavily|badly|non-?stop|too\s+much|won'?t\s+stop|plenty)|soaking\s+(through\s+)?(a\s+|my\s+|the\s+)?(pad|pads|clothes|wrapper|cloth)|blood\s+dey\s+commot\s+plenty|h(a)?emorrhag/ },
  { id: "pregnant-bleeding", category: "emergency", re: /(pregnan\w*|belle).{0,40}bleed|bleed\w*.{0,40}(pregnan\w*|belle)/ },
  { id: "unresponsive", category: "emergency", re: /unconscious|unresponsive|passed\s+out|(won'?t|will\s+not|can'?t|cannot|not)\s+(wake|waking)|hard\s+to\s+wake|collaps|faint(ed|ing)\b/ },
  { id: "floppy", category: "emergency", re: /\b(floppy|limp)\b/ },
  { id: "choking", category: "emergency", re: /\bchok(e|ed|ing)\b/ },
  { id: "chest-pain", category: "emergency", re: /chest\s+pain|pain\s+in\s+(my\s+)?chest/ },
  { id: "headache-vision", category: "emergency", re: /(headache.{0,60}(blur|vision|flashing|seeing\s+spots))|((blur|vision|flashing|seeing\s+spots).{0,60}headache)/ },
  { id: "fetal-movement", category: "emergency", re: /(baby|belle).{0,25}(not|no|stopped|less|reduced|don'?t|dey\s+no).{0,15}mov|(not|stopped|no)\s+(feeling|feel)\s+(the\s+)?(baby\s+)?mov|belle\s+no\s+dey\s+move/ },
  {
    id: "baby-not-feeding",
    category: "emergency",
    re: /(baby|newborn|infant|pikin|he|she).{0,30}(not|no|refus\w*|can'?t|cannot|unable)\s+(to\s+)?(feed\w*|suck\w*|breastfe\w*|eat\w*|drink\w*|chop|take\s+(the\s+)?breast)/,
  },

  // ── concerns that must go through MamaSOS questions rather than AI
  { id: "baby-hot", category: "concern", re: /(baby|newborn|infant|pikin).{0,40}(hot|fever|high\s+temperature|burning)/ },
  { id: "baby-cold", category: "concern", re: /(baby|newborn|infant).{0,30}(cold|low\s+temperature)/ },
  { id: "jaundice", category: "concern", re: /jaundice|yellow(ish)?\s+(skin|eyes|palms|soles|baby)|(baby|skin|eyes).{0,20}yellow/ },
  { id: "swollen-leg", category: "concern", re: /(swollen|swelling).{0,25}(leg|calf)|(leg|calf).{0,25}(swollen|swelling|red\s+and\s+painful)/ },
  { id: "postpartum-fever", category: "concern", re: /fever.{0,30}(after\s+(birth|delivery)|postpartum)|(after\s+(birth|delivery)|postpartum).{0,30}fever/ },
];

export function scanRedFlags(raw: string): RedFlagHit[] {
  const text = raw.toLowerCase().replace(/[’‘]/g, "'");
  const hits: RedFlagHit[] = [];
  for (const p of PATTERNS) {
    if (p.unless?.some((u) => text.includes(u))) continue;
    if (p.re.test(text)) hits.push({ category: p.category, id: p.id });
  }
  return hits;
}

export function topCategory(hits: RedFlagHit[]): RedFlagCategory | null {
  if (hits.some((h) => h.category === "self-harm")) return "self-harm";
  if (hits.some((h) => h.category === "emergency")) return "emergency";
  if (hits.some((h) => h.category === "concern")) return "concern";
  return null;
}
