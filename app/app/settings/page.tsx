"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authErrorMessage, useAuth, useProfile, useUid } from "@/lib/auth-context";
import { exportAll } from "@/lib/db";
import { dateKey, addDays, parseDate } from "@/lib/dates";
import { NIGERIA_STATES } from "@/lib/facilities";
import { validateNigerianPhone } from "@/lib/phone";
import type { Lang, Stage } from "@/lib/types";
import { DownloadIcon, LogoutIcon, TrashIcon } from "@/components/Icons";

export default function SettingsPage() {
  const router = useRouter();
  const profile = useProfile();
  const uid = useUid();
  const { user, updateProfileData, signOut, deleteAccount } = useAuth();

  const [name, setName] = useState(profile.displayName);
  const [lang, setLang] = useState<Lang>(profile.language);
  const [stage, setStage] = useState<Stage>(profile.stage);
  const [due, setDue] = useState(profile.dueDate ?? "");
  const [dob, setDob] = useState(profile.baby?.dob ?? profile.deliveryDate ?? "");
  const [babyName, setBabyName] = useState(profile.baby?.name ?? "");
  const [weight, setWeight] = useState(profile.baby?.birthWeightKg ? String(profile.baby.birthWeightKg) : "");
  const [state, setState] = useState(profile.state ?? "");
  const [ecName, setEcName] = useState(profile.emergencyContact?.name ?? "");
  const [ecPhone, setEcPhone] = useState(profile.emergencyContact?.phone ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirm, setConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const today = new Date();

  async function save() {
    setMsg(null);
    if (name.trim().length < 2) return setMsg({ ok: false, text: "Please enter your name." });
    if (stage === "pregnant") {
      const d = parseDate(due);
      if (!d) return setMsg({ ok: false, text: "Please enter your expected due date." });
    } else {
      const d = parseDate(dob);
      if (!d) return setMsg({ ok: false, text: "Please enter your baby’s date of birth." });
      if (dob > dateKey(today)) return setMsg({ ok: false, text: "Baby’s date of birth can’t be in the future." });
    }
    const phoneError = validateNigerianPhone(ecPhone);
    if (phoneError) return setMsg({ ok: false, text: phoneError });
    if (weight && (Number(weight) < 0.5 || Number(weight) > 7)) return setMsg({ ok: false, text: "Birth weight should be between 0.5 and 7 kg." });
    setBusy(true);
    try {
      await updateProfileData({
        displayName: name.trim(),
        language: lang,
        stage,
        dueDate: stage === "pregnant" ? due : profile.dueDate,
        deliveryDate: stage === "postpartum" ? dob : profile.deliveryDate,
        baby: stage === "postpartum" ? { ...(profile.baby ?? {}), name: babyName.trim() || undefined, dob, birthWeightKg: weight ? Number(weight) : undefined } : profile.baby,
        state: state || undefined,
        emergencyContact: ecPhone.trim() ? { name: ecName.trim() || "Emergency contact", phone: ecPhone.trim() } : profile.emergencyContact,
      });
      setMsg({ ok: true, text: "Saved." });
    } catch {
      setMsg({ ok: false, text: "Couldn’t save. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  async function doExport() {
    setExporting(true);
    try {
      const data = await exportAll(uid);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "mamafirst-my-data.json";
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      setMsg({ ok: false, text: "Couldn’t export your data. Please try again when you have a connection." });
    } finally {
      setExporting(false);
    }
  }

  async function doDelete() {
    setDeleting(true);
    setMsg(null);
    try {
      await deleteAccount();
      router.replace("/");
    } catch (e) {
      const code = (e as { code?: string })?.code;
      setMsg({
        ok: false,
        text:
          code === "auth/requires-recent-login"
            ? "Your data has been deleted. To finish removing your login, please sign in again and press delete once more."
            : authErrorMessage(e),
      });
      setDeleting(false);
    }
  }

  return (
    <div className="a-stack">
      <div className="a-head" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="a-h1">Settings</h1>
          <p className="a-sub">{user?.email}</p>
        </div>
      </div>

      <section className="a-card">
        <h2 className="a-h2">Profile</h2>
        <div className="field" style={{ marginTop: 14 }}>
          <label htmlFor="s-name">Your name</label>
          <input id="s-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <span className="lbl">Language</span>
          <div className="pills" role="group" aria-label="Language">
            <button className="pill-btn" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
              English
            </button>
            <button className="pill-btn" aria-pressed={lang === "pcm"} onClick={() => setLang("pcm")}>
              Nigerian Pidgin
            </button>
          </div>
        </div>
        <div className="field">
          <span className="lbl">My stage</span>
          <div className="pills" role="group" aria-label="Stage">
            <button className="pill-btn" aria-pressed={stage === "pregnant"} onClick={() => setStage("pregnant")}>
              I’m pregnant
            </button>
            <button className="pill-btn" aria-pressed={stage === "postpartum"} onClick={() => setStage("postpartum")}>
              I’ve had my baby
            </button>
          </div>
        </div>
        {stage === "pregnant" ? (
          <div className="field">
            <label htmlFor="s-due">Expected due date</label>
            <input id="s-due" className="input" type="date" min={dateKey(addDays(today, -30))} max={dateKey(addDays(today, 300))} value={due} onChange={(e) => setDue(e.target.value)} />
          </div>
        ) : (
          <>
            <div className="field">
              <label htmlFor="s-dob">Baby’s date of birth</label>
              <input id="s-dob" className="input" type="date" max={dateKey(today)} value={dob} onChange={(e) => setDob(e.target.value)} />
            </div>
            <div className="row2">
              <div className="field">
                <label htmlFor="s-baby">Baby’s name</label>
                <input id="s-baby" className="input" value={babyName} onChange={(e) => setBabyName(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="s-weight">Birth weight (kg)</label>
                <input id="s-weight" className="input" type="number" step="0.01" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} />
              </div>
            </div>
          </>
        )}
        <div className="field">
          <label htmlFor="s-state">State</label>
          <select id="s-state" className="select" value={state} onChange={(e) => setState(e.target.value)}>
            <option value="">Not set</option>
            {NIGERIA_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="row2">
          <div className="field">
            <label htmlFor="s-ecn">Emergency contact name</label>
            <input id="s-ecn" className="input" value={ecName} onChange={(e) => setEcName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-ecp">Emergency contact phone</label>
            <input
              id="s-ecp"
              className="input"
              type="tel"
              inputMode="numeric"
              placeholder="08030000000"
              value={ecPhone}
              onChange={(e) => setEcPhone(e.target.value)}
              aria-invalid={Boolean(msg && !msg.ok && validateNigerianPhone(ecPhone))}
            />
            <span className="hint">11-digit Nigerian number, numbers only.</span>
          </div>
        </div>
        {msg ? (
          <p className={msg.ok ? "form-ok" : "form-error"} role={msg.ok ? "status" : "alert"} style={{ marginTop: 14 }}>
            {msg.text}
          </p>
        ) : null}
        <button className="btn btn-primary" style={{ marginTop: 18 }} onClick={save} disabled={busy} aria-busy={busy}>
          {busy ? "Saving…" : "Save changes"}
        </button>
      </section>

      <section className="a-card">
        <h2 className="a-h2">Your data</h2>
        <p className="a-muted" style={{ marginTop: 6 }}>
          Your information is private to your account. You can download a copy or delete everything at any time.
        </p>
        <div className="actions row" style={{ marginTop: 14 }}>
          <button className="btn btn-soft" onClick={doExport} disabled={exporting} aria-busy={exporting}>
            <DownloadIcon width={18} height={18} /> {exporting ? "Preparing…" : "Download my data"}
          </button>
          <button className="btn btn-ghost" onClick={() => signOut().then(() => router.replace("/"))}>
            <LogoutIcon width={18} height={18} /> Sign out
          </button>
        </div>
      </section>

      <section className="a-card" style={{ borderColor: "#e9b4af" }}>
        <h2 className="a-h2" style={{ color: "var(--red)" }}>
          Delete my account
        </h2>
        <p className="a-muted" style={{ marginTop: 6 }}>
          This permanently deletes your profile, logs, check-ins and login. It can’t be undone. Type <strong>DELETE</strong> to confirm.
        </p>
        <div className="row2" style={{ marginTop: 14, alignItems: "end" }}>
          <div className="field" style={{ marginTop: 0 }}>
            <label htmlFor="s-del">Type DELETE</label>
            <input id="s-del" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" />
          </div>
          <button className="btn btn-red" disabled={confirm !== "DELETE" || deleting} aria-busy={deleting} onClick={doDelete}>
            <TrashIcon width={18} height={18} /> {deleting ? "Deleting…" : "Delete everything"}
          </button>
        </div>
      </section>
    </div>
  );
}
