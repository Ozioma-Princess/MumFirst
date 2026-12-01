import { KB, type Audience, type KbEntry } from "./kb";

const STOP = new Set(
  "a an and are as at be but by can could do does for from had has have how i if in is it its me my of on or our should so than that the their them then there these they this to was we were what when where which while who why will with would you your am im i'm dey na wey di dem una e go make fit".split(
    " ",
  ),
);

/** Everyday / Nigerian Pidgin terms mapped to the words used in the KB. */
const SYNONYMS: Record<string, string[]> = {
  pikin: ["baby", "child"],
  belle: ["pregnancy", "pregnant"],
  pregnant: ["pregnancy"],
  pregnancy: ["pregnant"],
  chop: ["eat", "feed"],
  breastmilk: ["breast", "milk"],
  nappies: ["diaper"],
  nappy: ["diaper"],
  poop: ["stool", "poo"],
  poo: ["stool"],
  newborns: ["newborn"],
  cesarean: ["caesarean"],
  csection: ["caesarean"],
  labor: ["labour"],
  vomits: ["vomit"],
  puking: ["vomit"],
  puke: ["vomit"],
  hot: ["fever", "temperature"],
  injection: ["vaccine"],
  jabs: ["vaccine"],
  shots: ["vaccine"],
  immunize: ["vaccine", "immunization"],
  immunise: ["vaccine", "immunization"],
  immunisation: ["immunization", "vaccine"],
  immunization: ["vaccine"],
  moving: ["move", "movement"],
  giving: ["give"],
  growing: ["growth"],
  grow: ["growth"],
  weaning: ["solid", "complementary"],
  porridge: ["pap", "complementary"],
  depressed: ["depression", "sad"],
  stressed: ["stress", "anxiety"],
  sleepless: ["sleep", "tired"],
};

function stem(w: string): string {
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 5 && w.endsWith("ing")) {
    const base = w.slice(0, -3);
    return /(.)\1$/.test(base) && base.length > 3 ? base.slice(0, -1) : base;
  }
  if (w.length > 4 && w.endsWith("ed") && !w.endsWith("eed")) return w.slice(0, -2);
  if (w.length > 4 && /(?:ss|x|z|ch|sh)es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

function splitWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’']/g, "")
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !STOP.has(w));
}

export function tokenize(text: string, expand = false): string[] {
  const out: string[] = [];
  for (const w of splitWords(text)) {
    const s = stem(w);
    out.push(s);
    if (expand) {
      const syns = SYNONYMS[w] ?? SYNONYMS[s];
      if (syns) for (const syn of syns) out.push(stem(syn));
    }
  }
  return out;
}

function queryGroups(query: string): string[][] {
  const seen = new Set<string>();
  const groups: string[][] = [];
  for (const w of splitWords(query)) {
    const primary = stem(w);
    if (seen.has(primary)) continue;
    seen.add(primary);
    const syns = SYNONYMS[w] ?? SYNONYMS[primary] ?? [];
    groups.push([...new Set([primary, ...syns.map(stem)])]);
  }
  return groups;
}

interface Indexed {
  entry: KbEntry;
  tf: Map<string, number>;
  len: number;
}

const index: Indexed[] = KB.map((entry) => {
  // Title and keywords weigh more than body text.
  const toks = [
    ...tokenize(entry.title),
    ...tokenize(entry.title),
    ...tokenize(entry.title),
    ...entry.keywords.flatMap((k) => tokenize(k)),
    ...entry.keywords.flatMap((k) => tokenize(k)),
    ...tokenize(entry.text),
  ];
  const tf = new Map<string, number>();
  for (const t of toks) tf.set(t, (tf.get(t) ?? 0) + 1);
  return { entry, tf, len: toks.length };
});

const N = index.length;
const AVG = index.reduce((s, d) => s + d.len, 0) / N;
const df = new Map<string, number>();
for (const d of index) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);

const K1 = 1.4;
const B = 0.75;

export interface Hit {
  entry: KbEntry;
  score: number;
  coverage: number;
}

export interface RetrieveOptions {
  audience?: Audience;
  k?: number;
}

/** BM25 over the approved knowledge base with a small audience boost. */
export function retrieve(query: string, opts: RetrieveOptions = {}): Hit[] {
  const groups = queryGroups(query);
  if (!groups.length) return [];
  const hits: Hit[] = [];
  for (const d of index) {
    let score = 0;
    let matched = 0;
    for (const group of groups) {
      let bestTermScore = 0;
      for (const t of group) {
        const f = d.tf.get(t);
        if (!f) continue;
        const n = df.get(t) ?? 0;
        const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
        const termScore = idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * d.len) / AVG)));
        if (termScore > bestTermScore) bestTermScore = termScore;
      }
      if (bestTermScore > 0) {
        matched++;
        score += bestTermScore;
      }
    }
    if (!score) continue;
    const a = opts.audience;
    if (a && (d.entry.audience.includes(a) || d.entry.audience.includes("all"))) score *= 1.15;
    hits.push({ entry: d.entry, score, coverage: matched / groups.length });
  }
  hits.sort((x, y) => y.score - x.score);
  return hits.slice(0, opts.k ?? 4);
}

/**
 * Is the best hit strong enough to answer from? If not, MamaGuide must NOT
 * invent an answer — it refers the mother to a professional instead.
 */
export function isSupported(hits: Hit[]): boolean {
  const top = hits[0];
  if (!top) return false;
  return top.score >= 4.5 && top.coverage >= 0.34;
}
