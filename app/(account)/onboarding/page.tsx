"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { addDays, dateKey, parseDate, startOfDay } from "@/lib/dates";
import { NIGERIA_STATES } from "@/lib/facilities";
import { validateNigerianPhone } from "@/lib/phone";
import type { Lang, Stage } from "@/lib/types";
import { CheckIcon } from "@/components/Icons";
import { Logo } from "@/components/Logo";

const STEPS = 5;

export default function OnboardingPage() {
  const router = useRouter();
  const { user, profile, loading, profileLoading, updateProfileData, signOut } = useAuth();
  const [step, setStep] = useState(0);
  const [lang, setLang] = useState<Lang>("en");
  const [stage, setStage] = useState<Stage | null>(null);
  const [name, setName] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [dob, setDob] = useState("");
  const [babyName, setBabyName] = useState("");
  const [sex, setSex] = useState<"girl" | "boy" | "">("");
  const [weight, setWeight] = useState("");
  const [state, setState] = useState("");
  const [ecName, setEcName] = useState("");
  const [ecPhone, setEcPhone] = useState("");
  const [c1, setC1] = useState(false);
  const [c2, setC2] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
    else if (!profileLoading && profile?.onboarded) router.replace("/app");
  }, [loading, user, profileLoading, profile, router]);

  useEffect(() => {
    if (profile?.displayName && !name) setName(profile.displayName);
    else if (user?.displayName && !name) setName(user.displayName);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, user]);

  const today = new Date();
  const maxDob = dateKey(today);
  const minDob = dateKey(addDays(today, -365));
  const minDue = dateKey(addDays(today, 1));
  const maxDue = dateKey(addDays(today, 290));

  function validateStep(): string | null {
    if (step === 1 && !stage) return "Please choose one.";
    if (step === 2) {
      if (name.trim().length < 2) return "Please enter your name.";
      if (stage === "pregnant") {
        const d = parseDate(dueDate);
        if (!d) return "Please enter your expected due date.";
        if (startOfDay(d) <= startOfDay(today) || dueDate > maxDue)
          return "Your due date should be within the next 40 weeks.";
      } else {
        const d = parseDate(dob);
        if (!d) return "Please enter your baby’s date of birth.";
        if (dob > maxDob || dob < minDob) return "Baby’s date of birth should be within the last year.";
        if (weight && (Number(weight) < 0.5 || Number(weight) > 7)) return "Birth weight should be between 0.5 and 7 kg.";
      }
    }
    if (step === 3) {
      const phoneError = validateNigerianPhone(ecPhone);
      if (phoneError) return phoneError;
    }
    if (step === 4 && !(c1 && c2)) return "Please tick both boxes to continue.";
    return null;
  }

  async function next() {
    const err = validateStep();
    setError(err);
    if (err) return;
    if (step < STEPS - 1) {
      setStep(step + 1);
      return;
    }
    setBusy(true);
    try {
      await updateProfileData({
        displayName: name.trim(),
        email: user?.email ?? "",
        language: lang,
        stage: stage ?? "postpartum",
        dueDate: stage === "pregnant" ? dueDate : undefined,
        deliveryDate: stage === "postpartum" ? dob : undefined,
        baby:
          stage === "postpartum"
            ? {
                name: babyName.trim() || undefined,
                dob,
                sex: sex || undefined,
                birthWeightKg: weight ? Number(weight) : undefined,
              }
            : undefined,
        state: state || undefined,
        emergencyContact: ecPhone.trim() ? { name: ecName.trim() || "Emergency contact", phone: ecPhone.trim() } : undefined,
        consentAt: Date.now(),
        onboarded: true,
        createdAt: profile?.createdAt ?? Date.now(),
      });
      router.replace("/app");
    } catch {
      setError("We couldn’t save your details. Check your connection and try again.");
      setBusy(false);
    }
  }

  if (loading || !user) {
    return (
      <main className="ob-wrap" aria-busy="true">
        <div className="ob-card">
          <div className="skel" style={{ height: 40, width: 180, marginBottom: 24 }} />
          <div className="skel" style={{ height: 320 }} />
        </div>
      </main>
    );
  }

  return (
    <main className="ob-wrap">
      <div className="ob-card">
        <div className="ob-top">
          <Logo />
          <button className="linkbtn" onClick={() => signOut().then(() => router.replace("/"))}>
            Sign out
          </button>
        </div>
        <div className="ob-steps" aria-label={`Step ${step + 1} of ${STEPS}`}>
          {Array.from({ length: STEPS }, (_, i) => (
            <span key={i} className={i <= step ? "on" : ""} />
          ))}
        </div>

        <div className="a-card">
          {step === 0 ? (
            <>
              <h1 className="a-h1">Choose your language</h1>
              <p className="a-sub">You can change this any time in Settings.</p>
              <div className="choices" role="radiogroup" aria-label="Language" style={{ marginTop: 20 }}>
                {(
                  [
                    ["en", "English", "Clear, simple English"],
                    ["pcm", "Nigerian Pidgin", "Navigation and answers in Pidgin"],
                  ] as const
                ).map(([v, label, sub]) => (
                  <button key={v} role="radio" aria-checked={lang === v} className="choice" onClick={() => setLang(v)}>
                    <span>
                      <span className="choice-title">{label}</span>
                      <span className="choice-sub">{sub}</span>
                    </span>
                    <span className="tick">{lang === v ? <CheckIcon width={16} height={16} strokeWidth={3} /> : null}</span>
                  </button>
                ))}
              </div>
              <p className="a-small a-muted" style={{ marginTop: 14 }}>
                Igbo, Yoruba and Hausa are coming soon.
              </p>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <h1 className="a-h1">Where are you in your journey?</h1>
              <p className="a-sub">This helps us show the right care for you.</p>
              <div className="choices" role="radiogroup" aria-label="Stage" style={{ marginTop: 20 }}>
                {(
                  [
                    ["pregnant", "I’m pregnant", "Get pregnancy guidance and prepare for birth"],
                    ["postpartum", "I’ve had my baby", "Care for you and your newborn"],
                  ] as const
                ).map(([v, label, sub]) => (
                  <button key={v} role="radio" aria-checked={stage === v} className="choice" onClick={() => setStage(v)}>
                    <span>
                      <span className="choice-title">{label}</span>
                      <span className="choice-sub">{sub}</span>
                    </span>
                    <span className="tick">{stage === v ? <CheckIcon width={16} height={16} strokeWidth={3} /> : null}</span>
                  </button>
                ))}
              </div>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <h1 className="a-h1">{stage === "pregnant" ? "About your pregnancy" : "About you and your baby"}</h1>
              <p className="a-sub">We use dates to work out your care plan and reminders.</p>
              <div style={{ marginTop: 20 }}>
                <div className="field">
                  <label htmlFor="ob-name">Your name</label>
                  <input id="ob-name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                </div>
                {stage === "pregnant" ? (
                  <div className="field">
                    <label htmlFor="ob-due">Expected due date</label>
                    <input id="ob-due" className="input" type="date" min={minDue} max={maxDue} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                    <span className="hint">Your antenatal clinic can confirm this date.</span>
                  </div>
                ) : (
                  <>
                    <div className="field">
                      <label htmlFor="ob-dob">Baby’s date of birth</label>
                      <input id="ob-dob" className="input" type="date" min={minDob} max={maxDob} value={dob} onChange={(e) => setDob(e.target.value)} />
                    </div>
                    <div className="row2">
                      <div className="field">
                        <label htmlFor="ob-baby">Baby’s name (optional)</label>
                        <input id="ob-baby" className="input" value={babyName} onChange={(e) => setBabyName(e.target.value)} />
                      </div>
                      <div className="field">
                        <label htmlFor="ob-weight">Birth weight, kg (optional)</label>
                        <input id="ob-weight" className="input" inputMode="decimal" type="number" step="0.01" min="0.5" max="7" value={weight} onChange={(e) => setWeight(e.target.value)} />
                      </div>
                    </div>
                    <div className="field">
                      <span className="lbl">Baby is (optional)</span>
                      <div className="pills">
                        {(
                          [
                            ["girl", "Girl"],
                            ["boy", "Boy"],
                            ["", "Prefer not to say"],
                          ] as const
                        ).map(([v, label]) => (
                          <button key={label} type="button" className="pill-btn" aria-pressed={sex === v} onClick={() => setSex(v)}>
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : null}

          {step === 3 ? (
            <>
              <h1 className="a-h1">In case of emergency</h1>
              <p className="a-sub">Add someone we can help you call quickly. You can skip this and add it later.</p>
              <div style={{ marginTop: 20 }}>
                <div className="field">
                  <label htmlFor="ob-state">Your state</label>
                  <select id="ob-state" className="select" value={state} onChange={(e) => setState(e.target.value)}>
                    <option value="">Choose a state (optional)</option>
                    {NIGERIA_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <span className="hint">Used to show clinics near you.</span>
                </div>
                <div className="row2">
                  <div className="field">
                    <label htmlFor="ob-ec-name">Contact’s name</label>
                    <input id="ob-ec-name" className="input" value={ecName} onChange={(e) => setEcName(e.target.value)} autoComplete="off" />
                  </div>
                  <div className="field">
                    <label htmlFor="ob-ec-phone">Phone number</label>
                    <input
                      id="ob-ec-phone"
                      className="input"
                      type="tel"
                      inputMode="numeric"
                      placeholder="08030000000"
                      value={ecPhone}
                      onChange={(e) => setEcPhone(e.target.value)}
                      aria-invalid={Boolean(error && step === 3 && validateNigerianPhone(ecPhone))}
                      autoComplete="off"
                    />
                    <span className="hint">11-digit Nigerian number, numbers only.</span>
                  </div>
                </div>
              </div>
            </>
          ) : null}

          {step === 4 ? (
            <>
              <h1 className="a-h1">Before we start</h1>
              <p className="a-sub">Two quick things we need you to agree to.</p>
              <div className="a-stack" style={{ marginTop: 20 }}>
                <label className="checkline">
                  <input type="checkbox" checked={c1} onChange={(e) => setC1(e.target.checked)} />
                  <span>
                    I understand MamaFirst gives health information and <strong>does not replace doctors, nurses or hospitals</strong>. In an emergency I will go to hospital or call 112.
                  </span>
                </label>
                <label className="checkline">
                  <input type="checkbox" checked={c2} onChange={(e) => setC2(e.target.checked)} />
                  <span>
                    I agree that MamaFirst stores my health information securely to personalise my care. It is private to me, and I can export or delete it any time in Settings. Location is only used when I choose to share it.
                  </span>
                </label>
              </div>
            </>
          ) : null}

          {error ? (
            <p className="form-error" role="alert" style={{ marginTop: 16 }}>
              {error}
            </p>
          ) : null}

          <div className="ob-actions">
            {step > 0 ? (
              <button className="btn btn-ghost" onClick={() => { setError(null); setStep(step - 1); }} disabled={busy}>
                Back
              </button>
            ) : null}
            <button className="btn btn-primary" onClick={next} disabled={busy} aria-busy={busy}>
              {step === STEPS - 1 ? (busy ? "Saving…" : "Finish") : "Continue"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
