/**
 * MamaFirst approved clinical source register.
 *
 * Source: docs/MumFirst_Source_Register_and_Content_Coverage (1).docx
 *
 * PRD mapping:
 *   §4.2 MamaGuide — "Retrieve information from an approved clinical knowledge
 *                     base before generating medical information. Show references
 *                     or source labels where possible."
 *   §10 Clinical Knowledge entity — content, source, review date, version.
 *   §11.1 RAG rules — keep source, publication/review date and version metadata;
 *                     refer uncertain cases; refuse when the KB does not support.
 *   §14 acceptance — "Medical responses in the test set can be traced to approved
 *                     knowledge sources."
 *
 * Every KB entry in lib/kb.ts points to one of these source IDs so answers can
 * be traced to an authority rather than a free-text label.
 */

export type GuidanceModule = "MamaGuide" | "MamaSOS" | "MamaWell" | "MyBaby";

export interface SourceRef {
  /** Stable ID used by KbEntry.sourceId and audit logs. */
  id: string;
  /** Row number from the register (for operator-facing cross-reference). */
  no: number;
  authority: string;
  title: string;
  /** Short description of what topics this source covers. */
  topics: string;
  url: string;
  /** PRD modules this source feeds. */
  modules: GuidanceModule[];
  /**
   * Publication year as given in the register; the docx itself is the
   * review-date anchor until clinician review refreshes each row.
   */
  publishedYear?: number;
  /** ISO date the source register was last reviewed in this repo. */
  reviewDate: string;
  /** Register version this entry came from. */
  version: string;
}

export const SOURCE_REGISTER_VERSION = "2026-12-register-v1";
export const SOURCE_REGISTER_REVIEWED_AT = "2026-12-08";

export const SOURCES: SourceRef[] = [
  {
    id: "who-pnc-2022",
    no: 1,
    authority: "World Health Organization",
    title: "WHO Recommendations on Maternal and Newborn Care for a Positive Postnatal Experience (2022)",
    topics:
      "Postnatal care for mothers and newborns, danger-sign counselling, exclusive breastfeeding, postnatal depression and anxiety screening.",
    url: "https://www.who.int/publications-detail-redirect/9789240045989",
    modules: ["MamaGuide", "MamaSOS", "MamaWell"],
    publishedYear: 2022,
    reviewDate: SOURCE_REGISTER_REVIEWED_AT,
    version: SOURCE_REGISTER_VERSION,
  },
  {
    id: "who-pnc-exec-2022",
    no: 2,
    authority: "World Health Organization",
    title: "Executive Summary of the 2022 WHO Postnatal Guideline",
    topics: "Summary of WHO recommendations on postnatal care for mothers and newborns.",
    url: "https://www.who.int/publications-detail-redirect/9789240044074",
    modules: ["MamaGuide"],
    publishedYear: 2022,
    reviewDate: SOURCE_REGISTER_REVIEWED_AT,
    version: SOURCE_REGISTER_VERSION,
  },
  {
    id: "who-pnc-2013",
    no: 3,
    authority: "World Health Organization",
    title: "WHO Recommendations on Postnatal Care of the Mother and Newborn (2013)",
    topics:
      "Newborn danger signs, including poor feeding, convulsions and fast breathing; umbilical cord care, breastfeeding and timing of postnatal contacts.",
    url: "https://www.ncbi.nlm.nih.gov/books/NBK190090/",
    modules: ["MamaGuide", "MamaSOS"],
    publishedYear: 2013,
    reviewDate: SOURCE_REGISTER_REVIEWED_AT,
    version: SOURCE_REGISTER_VERSION,
  },
  {
    id: "who-pcpnc-2015",
    no: 4,
    authority: "World Health Organization",
    title:
      "WHO Pregnancy, Childbirth, Postpartum and Newborn Care: A Guide for Essential Practice, 3rd Edition (2015)",
    topics:
      "Maternal danger signs, including vaginal bleeding, convulsions, severe abdominal pain, fever and signs associated with pre-eclampsia.",
    url: "https://www.ncbi.nlm.nih.gov/books/NBK326674/",
    modules: ["MamaGuide", "MamaSOS"],
    publishedYear: 2015,
    reviewDate: SOURCE_REGISTER_REVIEWED_AT,
    version: SOURCE_REGISTER_VERSION,
  },
  {
    id: "who-pph-2023",
    no: 5,
    authority: "World Health Organization",
    title: "WHO Consolidated Guidelines for Prevention, Diagnosis and Treatment of Postpartum Haemorrhage",
    topics: "Heavy postpartum bleeding, prevention, diagnosis and treatment of postpartum haemorrhage.",
    url: "https://www.who.int/publications/i/item/9789240115637",
    modules: ["MamaSOS"],
    publishedYear: 2023,
    reviewDate: SOURCE_REGISTER_REVIEWED_AT,
    version: SOURCE_REGISTER_VERSION,
  },
  {
    id: "who-pph-blood-loss-2023",
    no: 6,
    authority: "World Health Organization",
    title: "WHO Recommendations on Assessment of Postpartum Blood Loss and Use of a Treatment Bundle for PPH (2023)",
    topics: "Assessment and measurement of postpartum blood loss and the recommended treatment bundle.",
    url: "https://www.who.int/publications/i/item/9789240085398",
    modules: ["MamaSOS"],
    publishedYear: 2023,
    reviewDate: SOURCE_REGISTER_REVIEWED_AT,
    version: SOURCE_REGISTER_VERSION,
  },
  {
    id: "who-sbi-2024",
    no: 7,
    authority: "World Health Organization",
    title: "WHO Recommendations for Management of Serious Bacterial Infections in Infants Aged 0–59 Days (2024)",
    topics:
      "Identification of newborn danger signs, including poor feeding, movement only when stimulated, fever or low body temperature, breathing difficulties and convulsions.",
    url: "https://www.ncbi.nlm.nih.gov/books/NBK610598/",
    modules: ["MamaSOS", "MamaGuide"],
    publishedYear: 2024,
    reviewDate: SOURCE_REGISTER_REVIEWED_AT,
    version: SOURCE_REGISTER_VERSION,
  },
  {
    id: "who-sbi-referral-2015",
    no: 8,
    authority: "World Health Organization",
    title:
      "WHO Guideline: Managing Possible Serious Bacterial Infection in Young Infants When Referral Is Not Feasible (2015)",
    topics: "Management guidance and background information on possible serious bacterial infections in young infants.",
    url: "https://www.who.int/publications-detail-redirect/9789241509268",
    modules: ["MamaSOS"],
    publishedYear: 2015,
    reviewDate: SOURCE_REGISTER_REVIEWED_AT,
    version: SOURCE_REGISTER_VERSION,
  },
  {
    id: "nphcda-immunization-fhir-ig",
    no: 9,
    authority: "National Primary Health Care Development Agency (Nigeria)",
    title: "NPHCDA Immunization FHIR Implementation Guide (Draft Build, v0.9.0)",
    topics: "Nigerian routine immunization schedule, vaccine timing and reminder logic.",
    url: "https://build.fhir.org/ig/Nigeria-FHIR-Community/NPHCDA-ImmunizationIG/health-interventions-recommendations.html",
    modules: ["MyBaby"],
    reviewDate: SOURCE_REGISTER_REVIEWED_AT,
    version: SOURCE_REGISTER_VERSION,
  },
  {
    id: "unicef-ng-immunization-faq",
    no: 10,
    authority: "UNICEF Nigeria",
    title: "UNICEF Nigeria: Frequently Asked Questions on Immunization",
    topics: "Frequently asked immunization questions and plain-language information for mothers and caregivers.",
    url: "https://www.unicef.org/nigeria/frequently-asked-questions-immunization",
    modules: ["MyBaby", "MamaGuide"],
    reviewDate: SOURCE_REGISTER_REVIEWED_AT,
    version: SOURCE_REGISTER_VERSION,
  },
  {
    id: "epds-validation-north-central",
    no: 11,
    authority: "Taiwo & Olayinka (Journal of Medicine in the Tropics)",
    title: "Validation of the EPDS in North Central Nigeria",
    topics: "Local validation of the Edinburgh Postnatal Depression Scale (EPDS) and reported cut-off score.",
    url: "https://www.ajol.info/index.php/jmt/article/view/35209",
    modules: ["MamaWell"],
    reviewDate: SOURCE_REGISTER_REVIEWED_AT,
    version: SOURCE_REGISTER_VERSION,
  },
  {
    id: "epds-kaduna",
    no: 12,
    authority: "Highland Medical Research Journal",
    title: "Screening for Postpartum Depression in Selected Hospitals in Kaduna, Northern Nigeria",
    topics: "EPDS score bands and the significance of item 10, which addresses self-harm.",
    url: "https://ajol.info/index.php/hmrj/article/view/239631/226487",
    modules: ["MamaWell"],
    reviewDate: SOURCE_REGISTER_REVIEWED_AT,
    version: SOURCE_REGISTER_VERSION,
  },
  {
    id: "epds-enugu-2018",
    no: 13,
    authority: "Enugu-North postnatal women study (2018)",
    title: "Depressive and Anxiety Symptoms Among Postnatal Women in Enugu-North, South-East Nigeria (2018)",
    topics: "Postnatal depression and anxiety prevalence and reported EPDS cut-off score.",
    url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6327551/",
    modules: ["MamaWell"],
    publishedYear: 2018,
    reviewDate: SOURCE_REGISTER_REVIEWED_AT,
    version: SOURCE_REGISTER_VERSION,
  },
];

const SOURCE_BY_ID: Map<string, SourceRef> = new Map(SOURCES.map((s) => [s.id, s]));

export function getSource(id: string): SourceRef | undefined {
  return SOURCE_BY_ID.get(id);
}

export function sourcesForModule(mod: GuidanceModule): SourceRef[] {
  return SOURCES.filter((s) => s.modules.includes(mod));
}

/** Standing disclaimer from the source register footer. */
export const SOURCE_DISCLAIMER =
  "This is for informational purposes only. For medical advice or diagnosis, consult a professional. AI responses may include mistakes.";
