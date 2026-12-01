"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth, useProfile, useUid } from "@/lib/auth-context";
import { watchLogs } from "@/lib/db";
import { ageInDays, formatAge, formatLong, gestation, parseDate } from "@/lib/dates";
import { VISITS } from "@/lib/immunization";
import type { LogEntry } from "@/lib/types";
import { AlertIcon, LockIcon, ShareIcon } from "@/components/Icons";

const BLOOD = ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Don’t know"];

export default function PassPage() {
  const profile = useProfile();
  const uid = useUid();
  const { updateProfileData } = useAuth();

  const [blood, setBlood] = useState(profile.bloodGroup ?? "");
  const [allergies, setAllergies] = useState(profile.allergies ?? "");
  const [conditions, setConditions] = useState(profile.conditions ?? "");
  const [facility, setFacility] = useState(profile.deliveryFacility ?? "");
  const [notes, setNotes] = useState(profile.deliveryNotes ?? "");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [consent, setConsent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [growth, setGrowth] = useState<LogEntry[]>([]);

  useEffect(() => watchLogs(uid, (l) => setGrowth(l.filter((x) => x.type === "growth")), 100), [uid]);

  async function save() {
    setBusy(true);
    setSaved(false);
    try {
      await updateProfileData({
        bloodGroup: blood,
        allergies: allergies.trim(),
        conditions: conditions.trim(),
        deliveryFacility: facility.trim(),
        deliveryNotes: notes.trim(),
      });
      setSaved(true);
    } finally {
      setBusy(false);
    }
  }

  const summary = useMemo(() => {
    const L: string[] = ["MamaFirst health summary (shared by the mother)", ""];
    L.push(`Name: ${profile.displayName || "—"}`);
    if (profile.stage === "pregnant") {
      const g = gestation(profile.dueDate);
      L.push(`Pregnant${g ? `: ${g.weeks} weeks` : ""}${profile.dueDate ? `, due ${formatLong(parseDate(profile.dueDate)!)}` : ""}`);
    } else if (profile.deliveryDate) {
      L.push(`Delivered: ${formatLong(parseDate(profile.deliveryDate)!)}`);
    }
    L.push(`Blood group: ${blood || "not recorded"}`);
    L.push(`Allergies: ${allergies.trim() || "none recorded"}`);
    L.push(`Medical history: ${conditions.trim() || "none recorded"}`);
    if (facility.trim()) L.push(`Delivery facility: ${facility.trim()}`);
    if (notes.trim()) L.push(`Delivery notes: ${notes.trim()}`);
    if (profile.emergencyContact) L.push(`Emergency contact: ${profile.emergencyContact.name}, ${profile.emergencyContact.phone}`);
    if (profile.baby?.dob) {
      const a = ageInDays(profile.baby.dob);
      L.push("", "Baby");
      L.push(`Date of birth: ${formatLong(parseDate(profile.baby.dob)!)}${a !== null ? ` (${formatAge(a)})` : ""}`);
      if (profile.baby.birthWeightKg) L.push(`Birth weight: ${profile.baby.birthWeightKg} kg`);
      const lastW = [...growth].sort((x, y) => y.at - x.at).find((g) => g.weightKg);
      if (lastW) L.push(`Latest weight: ${lastW.weightKg} kg (${formatLong(new Date(lastW.at))})`);
      const done = VISITS.filter((v) => profile.immunDone?.[`imm:${v.id}`]).map((v) => v.label);
      L.push(`Immunization visits marked done: ${done.length ? done.join(", ") : "none recorded"}`);
    }
    L.push("", "Prepared by the mother using MamaFirst. Not a medical record; please verify with her health card.");
    return L.join("\n");
  }, [profile, blood, allergies, conditions, facility, notes, growth]);

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "My health summary", text: summary });
        return;
      } catch {
        /* cancelled — fall through to copy */
      }
    }
    await navigator.clipboard?.writeText(summary);
    setCopied(true);
  }

  return (
    <div className="a-stack">
      <div className="a-head" style={{ marginBottom: 0 }}>
        <div>
          <p className="a-eyebrow">MamaPass</p>
          <h1 className="a-h1">My health record</h1>
          <p className="a-sub">Everything a nurse may need, in one place — shared only when you choose.</p>
        </div>
      </div>

      <section className="a-card">
        <h2 className="a-h2">Mother’s record</h2>
        <div className="row2" style={{ marginTop: 14 }}>
          <div className="field" style={{ marginTop: 0 }}>
            <label htmlFor="blood">Blood group</label>
            <select id="blood" className="select" value={blood} onChange={(e) => setBlood(e.target.value)}>
              {BLOOD.map((b) => (
                <option key={b} value={b}>
                  {b || "Choose…"}
                </option>
              ))}
            </select>
          </div>
          <div className="field" style={{ marginTop: 0 }}>
            <label htmlFor="facility">Delivery / antenatal facility</label>
            <input id="facility" className="input" value={facility} onChange={(e) => setFacility(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="allergies">Allergies</label>
          <input id="allergies" className="input" value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="For example: penicillin" />
        </div>
        <div className="field">
          <label htmlFor="conditions">Medical history</label>
          <textarea id="conditions" className="textarea" value={conditions} onChange={(e) => setConditions(e.target.value)} placeholder="Long-term conditions, past surgeries, complications in pregnancy…" />
        </div>
        <div className="field">
          <label htmlFor="notes">Pregnancy and delivery notes</label>
          <textarea id="notes" className="textarea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Type of delivery, any complications…" />
        </div>
        <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={save} disabled={busy} aria-busy={busy}>
          {busy ? "Saving…" : "Save record"}
        </button>
        {saved ? (
          <p className="form-ok" role="status" style={{ marginTop: 12 }}>
            Saved.
          </p>
        ) : null}
      </section>

      <section className="a-card">
        <div className="a-card-head">
          <h2 className="a-h2">Share a summary</h2>
          <span className="icon-chip small">
            <LockIcon />
          </span>
        </div>
        <p className="a-muted">
          This creates a short text summary you can show or send to a nurse or doctor. It never includes your mood check-ins or private notes.
        </p>
        <label className="checkline" style={{ marginTop: 14 }}>
          <input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setCopied(false); }} />
          <span>I choose to share this summary with a health professional.</span>
        </label>
        {consent ? (
          <>
            <pre className="why" style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", marginTop: 14 }}>
              {summary}
            </pre>
            <div className="actions row no-print" style={{ marginTop: 14 }}>
              <button className="btn btn-primary" onClick={share}>
                <ShareIcon width={18} height={18} /> {copied ? "Copied to clipboard" : "Share or copy"}
              </button>
              <button className="btn btn-ghost" onClick={() => window.print()}>
                Print
              </button>
            </div>
          </>
        ) : null}
      </section>

      <div className="notice info" role="note">
        <AlertIcon width={18} height={18} />
        <span>MamaPass is a personal record you maintain. It isn’t a hospital record, and a clinic may still need to see your original health card.</span>
      </div>
    </div>
  );
}
