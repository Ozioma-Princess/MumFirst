export type Lang = "en" | "pcm";
export type Stage = "pregnant" | "postpartum";
export type Level = "green" | "yellow" | "red";

export interface BabyInfo {
  name?: string;
  dob: string; // YYYY-MM-DD
  sex?: "girl" | "boy" | "";
  birthWeightKg?: number;
}

export interface Contact {
  name: string;
  phone: string;
}

export interface Profile {
  displayName: string;
  email: string;
  language: Lang;
  stage: Stage;
  dueDate?: string; // YYYY-MM-DD (expected delivery)
  deliveryDate?: string; // YYYY-MM-DD
  baby?: BabyInfo;
  state?: string;
  emergencyContact?: Contact;
  consentAt?: number;
  onboarded: boolean;
  immunDone?: Record<string, string>; // vaccine id -> date done
  // MamaPass
  bloodGroup?: string;
  allergies?: string;
  conditions?: string;
  deliveryFacility?: string;
  deliveryNotes?: string;
  createdAt?: number;
}

export type LogType = "feed" | "diaper" | "sleep" | "growth" | "recovery";

export interface LogEntry {
  id: string;
  type: LogType;
  at: number; // epoch ms
  // feed
  kind?: "breast" | "expressed" | "formula" | "other";
  minutes?: number;
  // diaper
  diaper?: "wet" | "dirty" | "both";
  // growth
  weightKg?: number;
  lengthCm?: number;
  headCm?: number;
  // recovery
  bleeding?: "none" | "light" | "moderate" | "heavy";
  pain?: number;
  breast?: boolean;
  wound?: boolean;
  headache?: boolean;
  fatigue?: number;
  sleepHours?: number;
  wellbeing?: number;
  note?: string;
}

export interface TriageRecord {
  id: string;
  at: number;
  subject: string;
  level: Level;
  triggered: string[];
}

export interface MoodRecord {
  id: string;
  at: number;
  score: number;
  band: string;
  item9: number;
  babyHarm: boolean;
}
