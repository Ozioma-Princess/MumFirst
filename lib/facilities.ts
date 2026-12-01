/**
 * MamaConnect facility directory.
 *
 * IMPORTANT: these are well-known teaching hospitals included as STARTER
 * ENTRIES only. None of the details has been verified by MamaFirst yet:
 * `verified` is false and no phone numbers are listed. Before launch, each
 * facility must be verified (contact, services, hours) and kept up to date.
 */
export interface Facility {
  id: string;
  name: string;
  city: string;
  state: string;
  kind: "Teaching hospital" | "Federal medical centre" | "General hospital";
  services: string[];
  phone?: string;
  verified: boolean;
}

const SERVICES = ["Maternity / obstetrics", "Newborn and children's care", "Emergency department"];

export const FACILITIES: Facility[] = [
  { id: "nauth", name: "Nnamdi Azikiwe University Teaching Hospital (NAUTH)", city: "Nnewi", state: "Anambra", kind: "Teaching hospital", services: SERVICES, verified: false },
  { id: "coouth", name: "Chukwuemeka Odumegwu Ojukwu University Teaching Hospital (COOUTH)", city: "Awka", state: "Anambra", kind: "Teaching hospital", services: SERVICES, verified: false },
  { id: "luth", name: "Lagos University Teaching Hospital (LUTH)", city: "Idi-Araba, Lagos", state: "Lagos", kind: "Teaching hospital", services: SERVICES, verified: false },
  { id: "uch", name: "University College Hospital (UCH)", city: "Ibadan", state: "Oyo", kind: "Teaching hospital", services: SERVICES, verified: false },
  { id: "nhabuja", name: "National Hospital Abuja", city: "Abuja", state: "FCT", kind: "Federal medical centre", services: SERVICES, verified: false },
  { id: "akth", name: "Aminu Kano Teaching Hospital", city: "Kano", state: "Kano", kind: "Teaching hospital", services: SERVICES, verified: false },
  { id: "upth", name: "University of Port Harcourt Teaching Hospital (UPTH)", city: "Port Harcourt", state: "Rivers", kind: "Teaching hospital", services: SERVICES, verified: false },
  { id: "unth", name: "University of Nigeria Teaching Hospital (UNTH)", city: "Ituku-Ozalla, Enugu", state: "Enugu", kind: "Teaching hospital", services: SERVICES, verified: false },
];

export const NIGERIA_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta",
  "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi",
  "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto",
  "Taraba", "Yobe", "Zamfara",
];

export const EMERGENCY_NUMBER = "112";

export function mapsSearchUrl(f: Pick<Facility, "name" | "city" | "state">): string {
  const q = encodeURIComponent(`${f.name}, ${f.city}, ${f.state}, Nigeria`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}
