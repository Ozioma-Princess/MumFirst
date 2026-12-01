import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { getDb } from "./firebase";
import type { LogEntry, MoodRecord, Profile, TriageRecord } from "./types";

/** Firestore rejects `undefined`; strip it (and keep everything else). */
export function clean<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    if (v && typeof v === "object" && !Array.isArray(v)) out[k] = clean(v as Record<string, unknown>);
    else out[k] = v;
  }
  return out as T;
}

const userDoc = (uid: string) => doc(getDb(), "users", uid);
const sub = (uid: string, name: string) => collection(getDb(), "users", uid, name);

export function watchProfile(
  uid: string,
  cb: (p: Profile | null) => void,
  onError?: (e: Error) => void,
): Unsubscribe {
  return onSnapshot(
    userDoc(uid),
    (snap) => cb(snap.exists() ? (snap.data() as Profile) : null),
    (err) => onError?.(err),
  );
}

export async function getProfile(uid: string): Promise<Profile | null> {
  const snap = await getDoc(userDoc(uid));
  return snap.exists() ? (snap.data() as Profile) : null;
}

/** Merge-save profile fields. */
export async function saveProfile(uid: string, data: Partial<Profile>): Promise<void> {
  await setDoc(userDoc(uid), clean(data as Record<string, unknown>), { merge: true });
}

/** Replace the whole immunization/checkup map (merge can't delete keys). */
export async function setImmunDone(uid: string, map: Record<string, string>): Promise<void> {
  await updateDoc(userDoc(uid), { immunDone: map });
}

// ───────── logs (feeds, diapers, sleep, growth, recovery)

export function watchLogs(
  uid: string,
  cb: (logs: LogEntry[]) => void,
  max = 300,
  onError?: (e: Error) => void,
): Unsubscribe {
  const q = query(sub(uid, "logs"), orderBy("at", "desc"), limit(max));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => ({ ...(d.data() as Omit<LogEntry, "id">), id: d.id }))),
    (err) => onError?.(err),
  );
}

export async function addLog(uid: string, entry: Omit<LogEntry, "id">): Promise<void> {
  await addDoc(sub(uid, "logs"), clean(entry as unknown as Record<string, unknown>));
}

export async function deleteLog(uid: string, id: string): Promise<void> {
  await deleteDoc(doc(getDb(), "users", uid, "logs", id));
}

// ───────── daily checklist

export function watchChecklist(
  uid: string,
  dayKey: string,
  cb: (done: Record<string, boolean>) => void,
): Unsubscribe {
  return onSnapshot(doc(getDb(), "users", uid, "checklist", dayKey), (snap) => {
    const data = snap.data() as { done?: Record<string, boolean> } | undefined;
    cb(data?.done ?? {});
  });
}

export async function setChecklistItem(uid: string, dayKey: string, itemId: string, value: boolean): Promise<void> {
  await setDoc(doc(getDb(), "users", uid, "checklist", dayKey), { done: { [itemId]: value } }, { merge: true });
}

// ───────── triage + mood

export async function saveTriage(uid: string, rec: Omit<TriageRecord, "id">): Promise<void> {
  await addDoc(sub(uid, "triage"), clean(rec as unknown as Record<string, unknown>));
}

export function watchTriage(uid: string, cb: (r: TriageRecord[]) => void, max = 10): Unsubscribe {
  const q = query(sub(uid, "triage"), orderBy("at", "desc"), limit(max));
  return onSnapshot(q, (snap) =>
    cb(snap.docs.map((d) => ({ ...(d.data() as Omit<TriageRecord, "id">), id: d.id }))),
  );
}

export async function saveMood(uid: string, rec: Omit<MoodRecord, "id">): Promise<void> {
  await addDoc(sub(uid, "moods"), clean(rec as unknown as Record<string, unknown>));
}

export function watchMoods(uid: string, cb: (r: MoodRecord[]) => void, max = 12): Unsubscribe {
  const q = query(sub(uid, "moods"), orderBy("at", "desc"), limit(max));
  return onSnapshot(q, (snap) =>
    cb(snap.docs.map((d) => ({ ...(d.data() as Omit<MoodRecord, "id">), id: d.id }))),
  );
}

// ───────── export + delete

const SUBCOLLECTIONS = ["logs", "triage", "moods", "checklist"];

export async function exportAll(uid: string): Promise<Record<string, unknown>> {
  const out: Record<string, unknown> = { profile: (await getProfile(uid)) ?? null };
  for (const name of SUBCOLLECTIONS) {
    const snap = await getDocs(sub(uid, name));
    out[name] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return out;
}

export async function deleteAllData(uid: string): Promise<void> {
  for (const name of SUBCOLLECTIONS) {
    const snap = await getDocs(sub(uid, name));
    await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
  }
  await deleteDoc(userDoc(uid));
}
