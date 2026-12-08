/**
 * MamaConnect facility directory — NHFR & SPHCB nationwide baseline.
 *
 * Source: docs/MumFirst Verified Facility Data — Multi-State Demo Areas (1).docx
 *         (dated 4 December 2026, GitHub Issue #13)
 *
 * The record shape mirrors the MumFirstFacility JSON Schema defined in §4 of
 * that document. Field-level data (hfr_code, ward, coordinates, phone,
 * emergency_24_7, exact cold-chain days) must be validated with local facility
 * leads before production rollout — the schema carries the fields so field
 * verification can fill them in without another migration.
 *
 * Related PRD sections: §4.7 MamaConnect, §6 MVP module 5, §10 Healthcare
 * Facilities entity, §14 acceptance target ("Facility information shown in the
 * demo has been verified"), §18 Unverified-facilities mitigation.
 */

export type GeopoliticalZone =
  | "North-Central"
  | "North-East"
  | "North-West"
  | "South-East"
  | "South-South"
  | "South-West";

export type CareLevel = "Primary" | "Secondary" | "Tertiary";
export type Ownership = "Public (Federal)" | "Public (State)" | "Public (LGA)" | "Private";
export type VerificationStatus = "Pending" | "Desk_Verified" | "Field_Validated" | "Deprecated";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Facility {
  id: string;
  hfrCode?: string;
  name: string;
  city: string;
  lga: string;
  ward?: string;
  state: string;
  geopoliticalZone: GeopoliticalZone;
  careLevel: CareLevel;
  ownership: Ownership;
  kind: "Tertiary / Secondary referral" | "Primary health care";
  purpose: "emergency" | "immunization";
  services: string[];
  malariaVaccineAvailable: boolean;
  emergency247?: boolean;
  phone?: string;
  coordinates?: Coordinates;
  verificationStatus: VerificationStatus;
  /** ISO 8601. Baseline rows carry the source doc date until field-validated. */
  lastVerified: string;
  /** Free-text note surfaced to end users (e.g. "Flagship maternal/newborn institute"). */
  note?: string;
  /** Kept for UI compatibility — true only once Field_Validated. */
  verified: boolean;
}

/**
 * Source doc §3: R21/Matrix-M malaria rollout. Confirmed active (October 2026)
 * in Kebbi, Bayelsa, Ondo, Bauchi. Schedule 5, 6, 7 and 15 months. For every
 * other state the attribute stays false and is toggled via admin dashboard as
 * phased NPHCDA expansion is approved.
 */
export const MALARIA_VACCINE_STATES = ["Bauchi", "Bayelsa", "Kebbi", "Ondo"] as const;

export function hasMalariaVaccine(state?: string | null): boolean {
  return Boolean(state && (MALARIA_VACCINE_STATES as readonly string[]).includes(state));
}

export const NIGERIA_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta",
  "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi",
  "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto",
  "Taraba", "Yobe", "Zamfara",
];

/** Display name helper — FCT is shown as "FCT Abuja" per source doc. */
export function stateDisplayName(state: string): string {
  return state === "FCT" ? "FCT Abuja" : state;
}

export const EMERGENCY_NUMBER = "112";

/** ISO date from the source doc header: "Date: 4 December 2026". */
export const FACILITY_DATA_VERSION = "2026-12-04";
export const LAST_VERIFIED_AT = "2026-12-04T00:00:00Z";

const REFERRAL_SERVICES = [
  "Emergency obstetrics (MamaSOS)",
  "Maternity / newborn care",
  "High-risk referral",
];
const PHC_SERVICES = [
  "Routine NPHCDA immunization",
  "Antenatal care (ANC)",
  "Child growth checks",
];

interface SeedFacility {
  name: string;
  note?: string;
}

type StateSeed = [
  state: string,
  zone: GeopoliticalZone,
  lga: string,
  referrals: SeedFacility[],
  phcs: SeedFacility[],
];

const STATE_SEEDS: StateSeed[] = [
  ["Abia", "South-East", "Umuahia North",
    [{ name: "Federal Medical Centre (FMC) Umuahia" }, { name: "Mother & Child Specialist Hospital, Bende Rd" }],
    [{ name: "Ngwu Health Clinic (Urban 4)" }, { name: "Ohokobe Mbaocha Primary Health Centre" }]],
  ["Adamawa", "North-East", "Yola North",
    [{ name: "Modibbo Adama University Teaching Hospital (MAUTH), Yola" }],
    [{ name: "Nassarawo Primary Health Centre, Yola North" }]],
  ["Akwa Ibom", "South-South", "Uyo",
    [{ name: "University of Uyo Teaching Hospital (UUTH)" }],
    [{ name: "Primary Health Centre, Wellington Bassey Way, Uyo" }]],
  ["Anambra", "South-East", "Awka South / Nnewi North",
    [{ name: "Chukwuemeka Odumegwu Ojukwu University Teaching Hospital (COOUTH), Amaku-Awka" }, { name: "Nnamdi Azikiwe University Teaching Hospital (NAUTH), Nnewi" }],
    [{ name: "Amawbia Primary Health Centre, Awka South" }]],
  ["Bauchi", "North-East", "Bauchi LGA",
    [{ name: "Abubakar Tafawa Balewa University Teaching Hospital (ATBUTH)" }],
    [{ name: "Tashan Babiye Primary Health Centre, Bauchi" }]],
  ["Bayelsa", "South-South", "Yenagoa",
    [{ name: "Federal Medical Centre (FMC) Yenagoa" }],
    [{ name: "Amarata Primary Health Centre, Yenagoa" }]],
  ["Benue", "North-Central", "Makurdi",
    [{ name: "Benue State University Teaching Hospital (BSUTH), Makurdi" }, { name: "Federal Medical Centre (FMC) Makurdi" }],
    [{ name: "North Bank Primary Health Centre, Makurdi" }]],
  ["Borno", "North-East", "Maiduguri",
    [{ name: "University of Maiduguri Teaching Hospital (UMTH)" }],
    [{ name: "Gwange Primary Health Centre, Maiduguri" }]],
  ["Cross River", "South-South", "Calabar Municipal",
    [{ name: "University of Calabar Teaching Hospital (UCTH)" }],
    [{ name: "Kasuk Primary Health Centre, Calabar Municipal" }]],
  ["Delta", "South-South", "Oshimili South (Asaba)",
    [{ name: "Federal Medical Centre (FMC) Asaba" }],
    [{ name: "West End Primary Health Centre, Asaba" }]],
  ["Ebonyi", "South-East", "Abakaliki",
    [{ name: "Alex Ekwueme Federal University Teaching Hospital (AE-FUTHA), Abakaliki" }],
    [{ name: "Azuiyiokwu Primary Health Centre, Abakaliki" }]],
  ["Edo", "South-South", "Egor / Oredo (Benin City)",
    [{ name: "University of Benin Teaching Hospital (UBTH)" }, { name: "Central Hospital Benin" }],
    [{ name: "Evbuotubu Primary Health Centre, Egor" }]],
  ["Ekiti", "South-West", "Ado-Ekiti",
    [{ name: "Ekiti State University Teaching Hospital (EKSUTH), Ado-Ekiti" }],
    [{ name: "Odo-Ado Primary Health Centre, Ado-Ekiti" }]],
  ["Enugu", "South-East", "Enugu North",
    [{ name: "ESUT Teaching Hospital Parklane, Enugu" }, { name: "University of Nigeria Teaching Hospital (UNTH), Ituku-Ozalla" }],
    [{ name: "Asata Primary Health Centre, Enugu North" }]],
  ["FCT", "North-Central", "Abuja Municipal (AMAC)",
    [{ name: "National Hospital Abuja" }, { name: "Wuse District Hospital" }],
    [{ name: "Garki Primary Health Centre, AMAC" }]],
  ["Gombe", "North-East", "Gombe LGA",
    [{ name: "Federal Teaching Hospital (FTH) Gombe" }],
    [{ name: "Tudun Wada Primary Health Centre, Gombe" }]],
  ["Imo", "South-East", "Owerri Municipal",
    [{ name: "Federal University Teaching Hospital (FUTH) Owerri" }],
    [{ name: "Ikenegbu Primary Health Centre, Owerri Municipal" }]],
  ["Jigawa", "North-West", "Dutse",
    [{ name: "Rasheed Shekoni Federal University Teaching Hospital, Dutse" }],
    [{ name: "Takur Primary Health Centre, Dutse" }]],
  ["Kaduna", "North-West", "Kaduna North",
    [{ name: "Barau Dikko Teaching Hospital (BDTH), Kaduna" }],
    [{ name: "Badarawa Primary Health Centre, Kaduna North" }]],
  ["Kano", "North-West", "Nassarawa / Tarauni",
    [{ name: "Aminu Kano Teaching Hospital (AKTH)" }, { name: "Murtala Mohammed Specialist Hospital, Kano" }],
    [{ name: "Nassarawa Primary Health Centre, Kano" }]],
  ["Katsina", "North-West", "Katsina LGA",
    [{ name: "Federal Teaching Hospital (FTH) Katsina" }],
    [{ name: "Kofar Kaura Primary Health Centre, Katsina" }]],
  ["Kebbi", "North-West", "Birnin Kebbi",
    [{ name: "Federal Medical Centre (FMC) Birnin Kebbi" }],
    [{ name: "Takalau Primary Health Centre, Birnin Kebbi" }]],
  ["Kogi", "North-Central", "Lokoja",
    [{ name: "Federal Teaching Hospital (FTH) Lokoja" }],
    [{ name: "Adankolo Primary Health Centre, Lokoja" }]],
  ["Kwara", "North-Central", "Ilorin South / East",
    [{ name: "University of Ilorin Teaching Hospital (UITH)" }],
    [{ name: "Okelele Primary Health Centre, Ilorin" }]],
  ["Lagos", "South-West", "Ikeja",
    [{ name: "Lagos State University Teaching Hospital (LASUTH) — Ayinke House", note: "Flagship maternal/newborn institute" }],
    [{ name: "Onilekere Primary Health Centre, Ikeja" }]],
  ["Nasarawa", "North-Central", "Lafia",
    [{ name: "Federal University of Lafia Teaching Hospital (FULTH)" }],
    [{ name: "Shabu Primary Health Centre, Lafia" }]],
  ["Niger", "North-Central", "Chanchaga (Minna)",
    [{ name: "General Hospital Minna" }, { name: "Federal Medical Centre (FMC) Bida" }],
    [{ name: "Tunga Primary Health Centre, Minna" }]],
  ["Ogun", "South-West", "Abeokuta South",
    [{ name: "Federal Medical Centre (FMC) Abeokuta" }, { name: "Olabisi Onabanjo University Teaching Hospital (OOUTH), Sagamu" }],
    [{ name: "Oke-Ilewo Primary Health Centre, Abeokuta South" }]],
  ["Ondo", "South-West", "Akure South",
    [{ name: "University of Medical Sciences Teaching Hospital (UNIMEDTH), Akure" }],
    [{ name: "Arakale Primary Health Centre, Akure South" }]],
  ["Osun", "South-West", "Osogbo",
    [{ name: "Osun State University Teaching Hospital (UNIOSUNTH), Osogbo" }],
    [{ name: "Isale-Osun Primary Health Centre, Osogbo" }]],
  ["Oyo", "South-West", "Ibadan North",
    [{ name: "University College Hospital (UCH), Ibadan" }, { name: "Adeoyo Maternity Teaching Hospital, Ibadan" }],
    [{ name: "Bodija Primary Health Centre, Ibadan North" }, { name: "Yemetu Primary Health Centre, Ibadan North" }]],
  ["Plateau", "North-Central", "Jos North",
    [{ name: "Jos University Teaching Hospital (JUTH)" }],
    [{ name: "Tudun Wada Primary Health Centre, Jos North" }]],
  ["Rivers", "South-South", "Port Harcourt",
    [{ name: "Rivers State University Teaching Hospital (RSUTH)" }],
    [{ name: "Churchill Primary Health Centre, Port Harcourt" }]],
  ["Sokoto", "North-West", "Sokoto North",
    [{ name: "Usmanu Danfodiyo University Teaching Hospital (UDUTH)" }],
    [{ name: "Kofar Rini Primary Health Centre, Sokoto North" }]],
  ["Taraba", "North-East", "Jalingo",
    [{ name: "Federal Medical Centre (FMC) Jalingo" }],
    [{ name: "Sintali Primary Health Centre, Jalingo" }]],
  ["Yobe", "North-East", "Damaturu",
    [{ name: "Yobe State University Teaching Hospital (YSUTH), Damaturu" }],
    [{ name: "Nayinawa Primary Health Centre, Damaturu" }]],
  ["Zamfara", "North-West", "Gusau",
    [{ name: "Federal Medical Centre (FMC) Gusau" }],
    [{ name: "Tudun Wada Primary Health Centre, Gusau" }]],
];

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function inferCareLevel(name: string, purpose: "emergency" | "immunization"): CareLevel {
  if (purpose === "immunization") return "Primary";
  if (/general hospital|district hospital|specialist hospital|mother & child|central hospital/i.test(name)) {
    return "Secondary";
  }
  return "Tertiary";
}

/**
 * Infer ownership from facility name. Teaching hospitals, FMCs, FTHs, FUTHs,
 * National Hospital Abuja are Federal. State University teaching hospitals and
 * state-run specialist hospitals are State. PHCs are LGA-managed under the
 * SPHCB framework.
 */
function inferOwnership(name: string, purpose: "emergency" | "immunization"): Ownership {
  if (purpose === "immunization") return "Public (LGA)";
  if (/national hospital|federal|FMC|FTH|FUTH|FULTH|AE-FUTHA|MAUTH|BDTH|UNIMEDTH|UITH|UNTH|UCTH|UBTH|UUTH|UMTH|AKTH|UDUTH|BSUTH|RSUTH|ATBUTH|COOUTH|NAUTH|ESUT|JUTH|University of|University Teaching/i.test(name)) {
    return "Public (Federal)";
  }
  return "Public (State)";
}

export const FACILITIES: Facility[] = STATE_SEEDS.flatMap(([state, geopoliticalZone, lga, referrals, phcs]) => {
  const malaria = hasMalariaVaccine(state);
  const mk = (seed: SeedFacility, purpose: "emergency" | "immunization", idx: number): Facility => {
    const ownership = inferOwnership(seed.name, purpose);
    return {
      id: `${slug(state)}-${purpose}-${idx + 1}`,
      name: seed.name,
      city: lga,
      lga,
      state,
      geopoliticalZone,
      careLevel: inferCareLevel(seed.name, purpose),
      ownership,
      kind: purpose === "emergency" ? "Tertiary / Secondary referral" : "Primary health care",
      purpose,
      services:
        purpose === "emergency"
          ? REFERRAL_SERVICES
          : malaria
            ? [...PHC_SERVICES, "Malaria R21 vaccine (5, 6, 7, 15 mos)"]
            : PHC_SERVICES,
      malariaVaccineAvailable: malaria,
      verificationStatus: "Desk_Verified",
      lastVerified: LAST_VERIFIED_AT,
      note: seed.note,
      verified: false,
    };
  };
  return [
    ...referrals.map((seed, idx) => mk(seed, "emergency", idx)),
    ...phcs.map((seed, idx) => mk(seed, "immunization", idx)),
  ];
});

export function mapsSearchUrl(f: Pick<Facility, "name" | "city" | "state">): string {
  const q = encodeURIComponent(`${f.name}, ${f.city}, ${stateDisplayName(f.state)}, Nigeria`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export function facilitiesFor(
  opts: { state?: string; purpose?: "emergency" | "immunization"; zone?: GeopoliticalZone } = {},
): Facility[] {
  return FACILITIES.filter((f) => {
    if (opts.state && f.state !== opts.state) return false;
    if (opts.purpose && f.purpose !== opts.purpose) return false;
    if (opts.zone && f.geopoliticalZone !== opts.zone) return false;
    return true;
  });
}

export function emergencyFacilitiesFor(state?: string | null): Facility[] {
  return facilitiesFor({ state: state ?? undefined, purpose: "emergency" });
}

export function immunizationFacilitiesFor(state?: string | null): Facility[] {
  return facilitiesFor({ state: state ?? undefined, purpose: "immunization" });
}
