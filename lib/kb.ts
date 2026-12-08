/**
 * MamaGuide knowledge base (for retrieval-augmented answers).
 *
 * PROTOTYPE STATUS: these are plain-language summaries of widely published
 * maternal and newborn guidance (WHO, UNICEF, IMNCI-style danger signs,
 * Nigerian national programmes). They have NOT yet been reviewed or approved
 * by qualified clinicians. Before real-world use every entry needs clinical
 * review, a named reviewer, a review date and a version.
 *
 * Each entry carries a `sourceId` pointing into lib/sources.ts (the approved
 * source register). PRD §11.1 requires this grounding; §14 requires that
 * medical responses in the test set can be traced to approved sources.
 */
import { getSource } from "./sources";

export const KB_STATUS = "draft-pending-clinical-review";
export const KB_VERSION = "0.2-draft";

export type Audience = "pregnant" | "postpartum" | "newborn" | "infant" | "all";

export interface KbEntry {
  id: string;
  title: string;
  /** Human-readable attribution displayed in MamaGuide answers. */
  source: string;
  /** ID into the approved source register (lib/sources.ts). */
  sourceId?: string;
  audience: Audience[];
  keywords: string[];
  text: string;
}

/** Throws at import time if a KbEntry.sourceId does not resolve in the register. */
export function assertSourceRefs(entries: KbEntry[]): void {
  for (const e of entries) {
    if (e.sourceId && !getSource(e.sourceId)) {
      throw new Error(`KbEntry ${e.id} points at unknown sourceId ${e.sourceId}`);
    }
  }
}

export const KB: KbEntry[] = [
  {
    id: "bf-exclusive",
    title: "Exclusive breastfeeding for the first 6 months",
    source: "WHO / UNICEF infant feeding guidance",
    sourceId: "who-pnc-2022",
    audience: ["newborn", "infant", "postpartum"],
    keywords: ["breastfeeding", "breast milk", "exclusive", "water", "agbo", "herbal", "glucose water", "formula", "six months", "6 months"],
    text: "Put your baby to the breast within the first hour after birth and give only breastmilk for the first 6 months. That means no water, glucose water, herbal mixtures such as agbo, or other foods or drinks, even in hot weather. Breastmilk has all the fluid and nutrition a baby needs. After 6 months, add safe family foods and keep breastfeeding up to 2 years or longer.",
  },
  {
    id: "bf-frequency",
    title: "How often to feed a newborn",
    source: "WHO / UNICEF infant feeding guidance",
    sourceId: "who-pnc-2022",
    audience: ["newborn", "postpartum"],
    keywords: ["how often", "feed", "demand", "night", "hungry", "cues", "cluster feeding", "schedule", "wake baby"],
    text: "Feed your baby whenever they show hunger cues, day and night. Newborns usually feed at least 8 times in 24 hours. Early hunger cues are stirring, turning the head and opening the mouth, sucking on hands and lip-smacking. Crying is a late sign. Some babies feed very often for several hours (cluster feeding), which is normal. If a baby is too sleepy to feed or refuses feeds, that is a danger sign: get a health worker to see baby urgently.",
  },
  {
    id: "bf-latch",
    title: "Good breastfeeding attachment and sore nipples",
    source: "WHO / UNICEF breastfeeding counselling",
    sourceId: "who-pnc-2022",
    audience: ["postpartum", "newborn"],
    keywords: ["latch", "attachment", "sore nipples", "cracked", "painful", "position", "nipple"],
    text: "A good attachment looks like this: baby's mouth wide open, chin touching the breast, more of the dark area (areola) visible above the mouth than below, and lips turned outwards. Early tenderness can happen, but feeding should not stay painful. If nipples are cracked, bleeding or very painful, ask a nurse, midwife or breastfeeding counsellor to check the attachment and position.",
  },
  {
    id: "bf-enough",
    title: "Signs your baby is getting enough milk",
    source: "WHO / UNICEF infant feeding guidance",
    sourceId: "who-pnc-2022",
    audience: ["newborn", "postpartum"],
    keywords: ["enough milk", "wet diapers", "nappies", "weight", "gaining", "hungry", "milk supply", "low milk", "not enough"],
    text: "From about day 5, a baby who is getting enough milk usually has at least 6 wet diapers a day with pale urine, soft yellow stools, seems content after feeds and gains weight. Most babies lose a little weight in the first days and are back to birth weight by about 2 weeks. If baby has fewer wet diapers, is very sleepy, or is not feeding well, see a health worker.",
  },
  {
    id: "bf-breast-problems",
    title: "Engorged or painful breasts and mastitis",
    source: "WHO / UNICEF breastfeeding counselling",
    sourceId: "who-pnc-2022",
    audience: ["postpartum"],
    keywords: ["engorgement", "engorged", "mastitis", "breast pain", "hard breast", "red breast", "lump", "breast infection"],
    text: "Full, hard breasts are common when milk comes in. Keep feeding often and express a little milk by hand to soften the breast. If part of a breast is red, hot and painful, especially with fever or feeling like you have flu, see a health worker the same day. Usually you should keep breastfeeding from that breast unless the health worker advises otherwise.",
  },
  {
    id: "newborn-cord",
    title: "Caring for the umbilical cord",
    source: "WHO newborn care guidance",
    sourceId: "who-pnc-2013",
    audience: ["newborn"],
    keywords: ["cord", "umbilical", "navel", "belly button", "stump", "powder", "ash"],
    text: "Keep the cord stump clean and dry and fold the diaper below it. Do not put powders, ash, herbs or other substances on it. The stump usually dries and falls off within 1 to 2 weeks. If the cord is red, oozing pus or smells bad, see a health worker. If redness is spreading onto the skin of the belly, or baby seems unwell, go to hospital urgently.",
  },
  {
    id: "newborn-bath-warmth",
    title: "Keeping a newborn warm and bathing",
    source: "WHO newborn care guidance",
    sourceId: "who-pnc-2013",
    audience: ["newborn"],
    keywords: ["warm", "cold", "bath", "bathing", "temperature", "skin to skin", "blanket", "hat", "overheating"],
    text: "Keep your baby warm with skin-to-skin contact, a hat and light layers; do not overwrap or overheat. Wait at least 24 hours after birth before the first bath. Use warm water, wash quickly and dry baby straight away. A baby who feels cold, or very hot, to touch needs to be seen by a health worker.",
  },
  {
    id: "kmc",
    title: "Kangaroo mother care for small babies",
    source: "WHO kangaroo mother care guidance",
    sourceId: "who-pnc-2013",
    audience: ["newborn"],
    keywords: ["kangaroo", "premature", "preterm", "small baby", "low birth weight", "skin to skin"],
    text: "Small or early-born babies do best with kangaroo mother care: the baby, wearing only a diaper and hat, is held upright against the bare chest of the mother or another family member for as many hours as possible, day and night, with breastfeeding. Ask your health worker to show you how and how often baby should be checked.",
  },
  {
    id: "newborn-danger-signs",
    title: "Danger signs in a newborn (first 2 months)",
    source: "WHO IMNCI-style danger signs",
    sourceId: "who-sbi-2024",
    audience: ["newborn"],
    keywords: ["danger signs", "emergency", "newborn", "fever", "hot", "cold", "fits", "convulsions", "fast breathing", "not feeding", "sleepy", "floppy", "chest indrawing"],
    text: "Take a baby under 2 months to a hospital immediately if they: are not feeding well or cannot suck; have fits (convulsions); breathe fast or with the chest pulling in; feel hot (37.5 °C or above) or cold (below 35.5 °C); are very sleepy, floppy or only move when touched; have spreading redness around the cord; or have yellow palms and soles. Do not wait, and do not give home remedies instead. Use MumSOS to check symptoms.",
  },
  {
    id: "newborn-jaundice",
    title: "Yellow skin or eyes (jaundice) in newborns",
    source: "WHO newborn care guidance",
    sourceId: "who-pnc-2013",
    audience: ["newborn"],
    keywords: ["jaundice", "yellow", "yellow eyes", "yellow skin", "palms", "soles", "sunlight"],
    text: "Mild yellow colour on the face is common in the first week, but every baby with yellow skin or eyes should be checked by a health worker. Go to hospital urgently if the yellow appears in the first 24 hours, spreads to the palms and soles, or baby is very sleepy or feeding poorly. Do not rely on sunlight or herbal remedies; get baby checked.",
  },
  {
    id: "safe-sleep",
    title: "Safe sleep for babies",
    source: "WHO / UNICEF infant care guidance",
    sourceId: "who-pnc-2022",
    audience: ["newborn", "infant"],
    keywords: ["sleep", "sleeping", "back", "cot", "bed", "pillow", "suffocation", "sids", "mosquito net", "bed sharing"],
    text: "Always lay your baby on their back to sleep, on a firm, flat surface with no pillows, loose blankets or soft toys. Keep baby's head uncovered and avoid overheating. It is safest to have baby sleep in their own cot or basket close to your bed. Use an insecticide-treated mosquito net over the sleeping area. Never sleep with baby on a sofa or if you are very tired or have taken sedating drugs or alcohol.",
  },
  {
    id: "stool-diaper",
    title: "What baby's poo and diapers should look like",
    source: "WHO / UNICEF newborn care guidance",
    sourceId: "who-pnc-2013",
    audience: ["newborn", "infant"],
    keywords: ["poo", "stool", "poop", "diaper", "nappy", "meconium", "green", "loose", "constipation", "diarrhoea", "pale stool", "black stool"],
    text: "The first stools (meconium) are dark green-black and sticky. By about day 4 to 5 they turn yellow and soft. Soft, loose, seedy stools are normal for breastfed babies. See a health worker if stools are very watery and frequent, contain blood, are pale or white, or are black after the first few days. Watery stools with a sleepy baby, sunken eyes or no wet diaper in 8 hours is an emergency.",
  },
  {
    id: "baby-fever",
    title: "Fever in babies",
    source: "WHO IMNCI-style guidance",
    sourceId: "who-sbi-2024",
    audience: ["newborn", "infant"],
    keywords: ["fever", "hot", "temperature", "malaria", "paracetamol", "medicine", "febrile"],
    text: "A baby under 2 months with a fever (37.5 °C or above) needs to go to hospital immediately. For older babies, fever should be checked by a health worker the same day because malaria and other infections need testing. Do not give any medicine to a baby unless a health worker has told you the right type and dose. Go straight to hospital if baby is very sleepy, has fits, is breathing fast or cannot feed.",
  },
  {
    id: "crying-colic",
    title: "Crying and settling a baby",
    source: "WHO / UNICEF early childhood guidance",
    sourceId: "who-pnc-2022",
    audience: ["newborn", "infant"],
    keywords: ["crying", "colic", "fussy", "cry", "settle", "won't stop crying", "inconsolable", "shaking", "frustrated"],
    text: "Crying is how babies communicate and is normal, often peaking around 6 weeks. Check for hunger, a wet or dirty diaper, being too hot or cold, or tiredness. Holding baby skin-to-skin, gentle rocking and quiet can help. If you feel overwhelmed, put baby down safely on their back and take a few minutes to breathe, or ask someone to help. Never shake a baby. A cry that is weak, high-pitched or cannot be soothed, especially with fever or poor feeding, needs a health worker.",
  },
  {
    id: "immunization-why",
    title: "Baby vaccines and the routine immunization schedule",
    source: "NPHCDA Immunization Implementation Guide (draft v0.9.0)",
    sourceId: "nphcda-immunization-fhir-ig",
    audience: ["newborn", "infant", "postpartum"],
    keywords: ["vaccine", "vaccination", "immunization", "immunisation", "bcg", "polio", "penta", "pentavalent", "measles", "yellow fever", "rotavirus", "pcv", "schedule", "card", "missed"],
    text: "Vaccines protect babies from serious diseases. A routine schedule commonly used in Nigeria is: at birth (BCG, oral polio 0, hepatitis B); 6 weeks (pentavalent 1, polio 1, PCV 1, rotavirus 1); 10 weeks (second doses); 14 weeks (third doses plus injected polio); and 9 months (measles, yellow fever, vitamin A). Routine immunization is usually free at public health facilities. If you missed a visit, go to the clinic as soon as you can; your baby usually does not need to start again. Confirm the exact schedule with your clinic, as it can change. Keep the child health card safe.",
  },
  {
    id: "vaccine-reactions",
    title: "After a vaccine: what is normal",
    source: "UNICEF Nigeria immunization FAQ",
    sourceId: "unicef-ng-immunization-faq",
    audience: ["newborn", "infant"],
    keywords: ["vaccine reaction", "side effects", "swelling", "injection", "fever after vaccine", "fussy after vaccine", "allergic"],
    text: "A little redness or swelling where the injection was given, mild fever and extra fussiness for a day or two are common after vaccines. Feeding baby and keeping them comfortable helps. Go to hospital if baby has fits, breathing difficulty, swelling of the face or lips, a rash all over, a very high fever or will not wake or feed.",
  },
  {
    id: "complementary-feeding",
    title: "Starting solid foods at 6 months",
    source: "WHO / UNICEF complementary feeding guidance",
    sourceId: "who-pnc-2022",
    audience: ["infant"],
    keywords: ["solid foods", "weaning", "pap", "ogi", "akamu", "complementary", "start food", "porridge", "mashed", "honey", "6 months", "allergy"],
    text: "At 6 months start soft, mashed or pureed foods alongside breastmilk. Thick pap (ogi/akamu) enriched with groundnut, soya, egg, fish or crayfish, mashed beans, yam, vegetables and fruit are good local choices. Begin with a few spoonfuls 2 to 3 times a day and increase to 3 to 4 meals a day by 9 to 11 months. Keep breastfeeding. Do not add salt or sugar, and do not give honey before 12 months. Avoid whole nuts and hard foods that can cause choking. Wash hands and utensils first.",
  },
  {
    id: "hygiene-water",
    title: "Handwashing and safe water",
    source: "WHO / UNICEF hygiene guidance",
    sourceId: "who-pnc-2022",
    audience: ["all"],
    keywords: ["handwashing", "hygiene", "wash hands", "clean", "safe water", "boil", "infection", "bottle", "sterilise"],
    text: "Wash your hands with soap and clean water before feeding or handling baby, after changing diapers and after using the toilet. Use safe, boiled water for anything baby drinks or eats. If you cannot breastfeed and your health worker has advised formula, prepare it exactly as the instructions say with boiled water, and wash and sterilise bottles every time.",
  },
  {
    id: "postnatal-checks",
    title: "Postnatal check-ups for mother and baby",
    source: "WHO postnatal care guidance",
    sourceId: "who-pnc-2022",
    audience: ["postpartum", "newborn"],
    keywords: ["postnatal", "check up", "after birth", "clinic visit", "six weeks", "6 week check", "day 3", "follow up"],
    text: "Mothers and babies should be checked by a health worker within the first 24 hours after birth, then around day 3, between days 7 and 14, and at about 6 weeks. These checks look at the mother's bleeding, blood pressure, recovery and mood, and at the baby's feeding, weight and health. Do not wait for those dates if you are worried: any danger sign means going to hospital now.",
  },
  {
    id: "postpartum-danger-signs",
    title: "Danger signs for a mother after birth",
    source: "WHO postpartum danger signs",
    sourceId: "who-pph-2023",
    audience: ["postpartum"],
    keywords: ["danger signs", "postpartum", "bleeding", "heavy bleeding", "fever", "headache", "blurred vision", "fits", "chest pain", "breathing", "swollen leg", "smelly discharge", "emergency", "haemorrhage"],
    text: "Go to hospital immediately if after giving birth you have: very heavy bleeding (soaking a pad in about an hour or passing large clots); fits; severe headache with blurred vision; difficulty breathing or chest pain; severe belly pain; fever or shaking chills; foul-smelling vaginal discharge; one leg that is swollen, red or painful; or thoughts of harming yourself or your baby. Do not wait to see if it improves. Use MumSOS to check what you are feeling.",
  },
  {
    id: "lochia",
    title: "Normal bleeding after birth",
    source: "WHO postpartum care guidance",
    sourceId: "who-pnc-2022",
    audience: ["postpartum"],
    keywords: ["lochia", "bleeding after birth", "postpartum bleeding", "discharge", "clots", "period", "how long"],
    text: "Bleeding after birth is normal. It is red at first, then becomes pink or brown and then yellowish-white, and can last up to 4 to 6 weeks. It may increase a little when you are more active or breastfeeding. Small clots can be normal. Soaking a pad in about an hour, large clots, bleeding that becomes heavy again, or a foul smell are not normal: seek care immediately.",
  },
  {
    id: "perineal-care",
    title: "Caring for tears and stitches",
    source: "WHO postpartum care guidance",
    sourceId: "who-pcpnc-2015",
    audience: ["postpartum"],
    keywords: ["stitches", "tear", "perineum", "episiotomy", "sore", "healing", "wash", "sitz bath"],
    text: "Keep the area clean and dry. Wash with clean warm water after using the toilet, wiping front to back, change pads often and let the area air-dry when you can. Rest and avoid straining. Use pain relief only as advised by your health worker. See a health worker if pain is getting worse, the area is swollen, has pus or a bad smell, or you have a fever.",
  },
  {
    id: "caesarean-care",
    title: "Recovering after a caesarean section",
    source: "WHO postpartum care guidance",
    sourceId: "who-pcpnc-2015",
    audience: ["postpartum"],
    keywords: ["caesarean", "cesarean", "c-section", "cs", "scar", "wound", "lifting", "recovery"],
    text: "Keep the wound clean and dry, wear loose clothing and follow your surgeon's instructions. Avoid lifting anything heavier than your baby and take walks gently as advised. See a health worker if the wound opens, leaks pus, has spreading redness or a bad smell, or you have fever or worsening pain. Fever with a wound problem needs urgent care.",
  },
  {
    id: "postpartum-nutrition-rest",
    title: "Eating, drinking and resting after birth",
    source: "WHO / FMoH maternal nutrition guidance",
    sourceId: "who-pnc-2022",
    audience: ["postpartum"],
    keywords: ["eat", "food", "nutrition", "diet", "iron", "rest", "tired", "exhausted", "water", "anaemia", "breastfeeding diet", "tired mother"],
    text: "Eat a variety of foods: beans, green leafy vegetables, eggs, fish or meat, grains, fruit and groundnuts, and drink plenty of clean water. Breastfeeding mothers need extra food. Take iron and folic acid tablets if your health worker gave them. Rest whenever baby sleeps and accept help from family with cooking, washing and holding the baby. Being very pale, dizzy or breathless can mean anaemia: tell your health worker.",
  },
  {
    id: "postpartum-mood",
    title: "Baby blues and postpartum depression",
    source: "WHO maternal mental health guidance",
    sourceId: "who-pnc-2022",
    audience: ["postpartum", "pregnant"],
    keywords: ["sad", "depression", "baby blues", "anxious", "anxiety", "crying", "hopeless", "mood", "mental health", "stress", "cope", "bonding", "postpartum depression", "overwhelmed", "lonely"],
    text: "Many mothers feel tearful or moody in the first 2 weeks after birth (the baby blues) and this usually passes. Feeling very sad, anxious, empty or hopeless for longer than 2 weeks, losing interest in things, finding it hard to bond with baby, or being unable to cope may be postpartum depression. It is common, not your fault, and it can be treated. Talk to a health worker or someone you trust, and use the MumWell check-in. If you have thoughts of harming yourself or your baby, get help immediately: go to the nearest hospital, call 112, and tell someone near you now.",
  },
  {
    id: "family-planning",
    title: "Spacing pregnancies after birth",
    source: "WHO healthy birth spacing guidance",
    audience: ["postpartum"],
    keywords: ["family planning", "contraception", "pregnant again", "spacing", "lam", "periods", "next baby", "pregnancy again"],
    text: "WHO recommends waiting at least 24 months after a live birth before trying to become pregnant again, which is safer for mother and baby. You can become pregnant again before your periods return. Breastfeeding protects against pregnancy only if baby is under 6 months, you are breastfeeding fully day and night, and your periods have not returned. Talk to your clinic about methods that are safe while breastfeeding.",
  },
  {
    id: "pregnancy-danger-signs",
    title: "Danger signs in pregnancy",
    source: "WHO antenatal care guidance",
    sourceId: "who-pcpnc-2015",
    audience: ["pregnant"],
    keywords: ["danger signs", "pregnancy", "bleeding", "headache", "blurred vision", "fits", "swelling", "fluid", "water broke", "reduced movement", "pain", "fever", "emergency", "belle"],
    text: "Go to hospital immediately if you are pregnant and have: any vaginal bleeding; fits; a severe headache with blurred vision; severe belly pain; fever; difficulty breathing; fluid leaking from the vagina; sudden swelling of the face or hands; or your baby is moving less than usual or not at all. Do not wait to see if it improves. Use MumSOS to check what you are feeling.",
  },
  {
    id: "antenatal-care",
    title: "Antenatal care visits",
    source: "WHO antenatal care guidance",
    sourceId: "who-pcpnc-2015",
    audience: ["pregnant"],
    keywords: ["antenatal", "anc", "clinic", "visits", "checkup", "tests", "scan", "ultrasound", "booking", "malaria", "tetanus"],
    text: "WHO recommends at least 8 antenatal contacts, the first in the first 12 weeks of pregnancy. Visits check your blood pressure, urine, blood tests and baby's growth, and your health worker can give iron and folic acid, malaria preventive treatment and tetanus vaccine. Start as early as possible and attend every visit; tell the health worker about any worries.",
  },
  {
    id: "pregnancy-healthy",
    title: "Staying healthy in pregnancy",
    source: "WHO antenatal care guidance",
    sourceId: "who-pcpnc-2015",
    audience: ["pregnant"],
    keywords: ["nutrition", "eat", "supplements", "folic acid", "iron", "herbs", "alcohol", "smoking", "mosquito net", "malaria", "exercise", "sleep", "belle", "food"],
    text: "Eat a variety of healthy foods and take iron and folic acid tablets as your health worker advises. Sleep under an insecticide-treated mosquito net every night, because malaria in pregnancy is dangerous. Avoid alcohol and smoking. Do not take herbal mixtures or any medicine unless your health worker says it is safe. Gentle activity such as walking is good. Rest when you need to.",
  },
  {
    id: "fetal-movement",
    title: "Baby's movements in pregnancy",
    source: "WHO antenatal care guidance",
    sourceId: "who-pcpnc-2015",
    audience: ["pregnant"],
    keywords: ["fetal movement", "baby movement", "kicks", "not moving", "reduced movement", "movement", "kicking", "belle no dey move"],
    text: "Most women feel their baby move from about 18 to 20 weeks. Get to know your baby's usual pattern. If movements slow down, change, or stop, go to a health facility the same day; do not wait until the next day or rely on home devices.",
  },
  {
    id: "labour-delivery",
    title: "Signs of labour and where to deliver",
    source: "WHO intrapartum care guidance",
    sourceId: "who-pcpnc-2015",
    audience: ["pregnant"],
    keywords: ["labour", "labor", "contractions", "waters", "membranes", "when to go to hospital", "delivery", "birth plan", "bag", "transport", "show"],
    text: "Signs of labour include regular tightening that gets stronger and closer together, a 'show' of mucus with some blood, or your waters breaking. Plan where you will deliver with a skilled health worker, how you will get there and who will go with you, and pack your bag and health card ahead of time. Go straight away if your waters break, you bleed, baby moves less, you are before 37 weeks, or you feel something is wrong.",
  },
  {
    id: "emergency-plan",
    title: "Planning for an emergency",
    source: "Nigeria emergency services / WHO safe motherhood guidance",
    audience: ["all"],
    keywords: ["emergency", "112", "ambulance", "hospital", "transport", "contact", "plan", "nearest hospital", "call"],
    text: "In Nigeria you can call 112 for emergency help. Plan ahead: know your nearest hospital that handles births and newborns, save an emergency contact and a transport option, keep money and your health card ready, and tell family where you will go. In an emergency go immediately; do not wait for permission or for symptoms to settle.",
  },
  {
    id: "growth-checks",
    title: "Weighing and measuring your baby",
    source: "WHO child growth guidance",
    audience: ["newborn", "infant"],
    keywords: ["growth", "weight", "length", "head circumference", "weighing", "chart", "child health card", "underweight", "not gaining"],
    text: "Your baby's weight, length and head size are measured at clinic visits and marked on the child health card so the health worker can see the pattern over time. Every baby grows at their own pace. If baby is not gaining weight, is feeding poorly or you are worried, ask the health worker to review feeding and growth.",
  },
  {
    id: "development",
    title: "How babies develop",
    source: "WHO / UNICEF early childhood development guidance",
    audience: ["infant", "newborn"],
    keywords: ["milestones", "development", "smile", "sit", "crawl", "walk", "talk", "rolling", "delay", "hearing", "vision"],
    text: "Babies develop at their own pace. Many smile at people by about 2 months, hold their head steady by about 4 months, roll over around 4 to 6 months, sit by about 6 to 9 months and crawl or pull to stand by about 9 to 12 months. Talking, singing and playing with baby every day helps their brain grow. Tell a health worker if baby does not respond to sounds or faces, seems stiff or floppy, or loses a skill they had.",
  },
  {
    id: "reflux-spit",
    title: "Spit-up and vomiting in babies",
    source: "WHO newborn care guidance",
    sourceId: "who-pnc-2013",
    audience: ["newborn", "infant"],
    keywords: ["spit up", "vomit", "vomiting", "reflux", "bringing up milk", "burp", "green vomit"],
    text: "Small spit-ups after feeds are common and usually fine if baby is feeding well and gaining weight. Hold baby upright after feeding and burp gently. See a health worker the same day for repeated vomiting. Go to hospital urgently if vomit is green or bloody, is forceful and repeated, or baby is sleepy, will not feed or has a swollen belly.",
  },
  {
    id: "baby-skin",
    title: "Diaper rash and skin care",
    source: "WHO newborn care guidance",
    sourceId: "who-pnc-2013",
    audience: ["newborn", "infant"],
    keywords: ["rash", "diaper rash", "nappy rash", "skin", "heat rash", "prickly heat", "peeling", "cream"],
    text: "Change wet or dirty diapers promptly, clean gently with water, pat dry and let the skin air out. Dress baby in light cotton clothes in hot weather to prevent heat rash. A new rash with fever, blisters, pus, or a baby who seems unwell needs a health worker.",
  },
  {
    id: "family-support",
    title: "Family support and sharing care",
    source: "WHO / UNICEF family-centred care guidance",
    audience: ["postpartum", "newborn"],
    keywords: ["husband", "partner", "family", "omugwo", "mother in law", "help", "support", "visitors", "advice", "relatives"],
    text: "Husbands, partners and family can help by cooking, washing, carrying water, minding older children and holding baby so you can rest. Ask them to wash their hands before touching baby. Families can encourage exclusive breastfeeding and make sure the mother gets to the clinic quickly if there is a danger sign. You decide what personal health information to share with them.",
  },
];
