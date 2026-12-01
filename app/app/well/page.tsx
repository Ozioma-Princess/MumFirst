"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useProfile, useUid } from "@/lib/auth-context";
import { addLog, saveMood, watchLogs, watchMoods } from "@/lib/db";
import { formatLong } from "@/lib/dates";
import {
  BABY_HARM_QUESTION,
  BAND_COPY,
  MOOD_STATUS,
  PHQ9_OPTIONS,
  PHQ9_QUESTIONS,
  scoreMood,
  type MoodResult,
} from "@/lib/phq9";
import type { LogEntry, MoodRecord } from "@/lib/types";
import { useTabParam } from "@/lib/use-tab";
import { EmergencyCard, SafeguardingCard } from "@/components/Emergency";
import { AlertIcon, ArrowIcon, CheckIcon, ChatIcon, LockIcon, MapPinIcon } from "@/components/Icons";

const TABS = ["mood", "recovery"] as const;
const TOTAL = PHQ9_QUESTIONS.length + 1;

export default function WellPage() {
  const [tab, setTab] = useTabParam(TABS, "mood");
  return (
    <div>
      <div className="a-head">
        <div>
          <p className="a-eyebrow">Your wellbeing</p>
          <h1 className="a-h1">MamaWell</h1>
          <p className="a-sub">Looking after you matters as much as looking after baby.</p>
        </div>
      </div>
      <div className="a-tabs" role="tablist" aria-label="MamaWell sections">
        <button role="tab" aria-selected={tab === "mood"} onClick={() => setTab("mood")}>
          Mood check-in
        </button>
        <button role="tab" aria-selected={tab === "recovery"} onClick={() => setTab("recovery")}>
          Recovery
        </button>
      </div>
      {tab === "mood" ? <MoodTab /> : <RecoveryTab />}
    </div>
  );
}

/* ───────────────────────── mood ───────────────────────── */

function MoodTab() {
  const profile = useProfile();
  const uid = useUid();
  const [history, setHistory] = useState<MoodRecord[]>([]);
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [babyHarm, setBabyHarm] = useState<boolean | null>(null);
  const [result, setResult] = useState<MoodResult | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => watchMoods(uid, setHistory, 8), [uid]);

  function restart() {
    setStarted(true);
    setI(0);
    setAnswers([]);
    setBabyHarm(null);
    setResult(null);
  }

  async function finish(harm: boolean) {
    const r = scoreMood(answers, harm);
    setResult(r);
    setSaving(true);
    try {
      await saveMood(uid, { at: Date.now(), score: r.score, band: r.band, item9: r.item9, babyHarm: r.babyHarm });
    } catch {
      /* local cache keeps it; nothing to show */
    } finally {
      setSaving(false);
    }
  }

  function choose(v: number) {
    const next = [...answers];
    next[i] = v;
    setAnswers(next);
  }

  const last = history[0];

  if (result) {
    const copy = BAND_COPY[result.band];
    return (
      <div className="a-stack">
        {result.safeguarding ? (
          <SafeguardingCard lang={profile.language} contact={profile.emergencyContact} />
        ) : (
          <section className="a-card">
            <p className="a-eyebrow">Your check-in</p>
            <h2 className="a-h1" style={{ fontSize: "1.6rem", marginTop: 6 }}>
              {copy.title}
            </h2>
            <p style={{ marginTop: 10 }}>{copy.body}</p>
            <div className="actions row" style={{ marginTop: 18 }}>
              {copy.action !== "selfcare" ? (
                <Link className="btn btn-primary" href="/app/care">
                  <MapPinIcon width={20} height={20} /> Find a health professional
                </Link>
              ) : null}
              <Link className="btn btn-soft" href="/app/guide">
                <ChatIcon width={20} height={20} /> Ask Mama about how I feel
              </Link>
            </div>
          </section>
        )}
        <div className="notice info" role="note">
          <AlertIcon width={18} height={18} />
          <span>
            <strong>Screening is not a diagnosis.</strong> Only a qualified health professional can assess how you are really doing. {saving ? "Saving…" : "Saved privately to your account."}
          </span>
        </div>
        <button className="btn btn-ghost" onClick={() => { setResult(null); setStarted(false); }}>
          Done
        </button>
      </div>
    );
  }

  if (started) {
    const isBaby = i === PHQ9_QUESTIONS.length;
    const pct = Math.round((i / TOTAL) * 100);
    return (
      <section className="a-card" aria-live="polite">
        <div className="a-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Check-in progress">
          <span style={{ width: `${pct}%` }} />
        </div>
        <div className="q-card">
          <p className="q-num">
            Question {i + 1} of {TOTAL}
          </p>
          {!isBaby ? (
            <>
              <p className="a-small a-muted">Over the last 2 weeks, how often have you been bothered by…</p>
              <h2 className="q-text">{PHQ9_QUESTIONS[i]}</h2>
              <div className="choices" role="radiogroup" aria-label={PHQ9_QUESTIONS[i]}>
                {PHQ9_OPTIONS.map((o) => (
                  <button key={o.v} className="choice" role="radio" aria-checked={answers[i] === o.v} onClick={() => choose(o.v)}>
                    <span className="choice-title">{o.label}</span>
                    <span className="tick">{answers[i] === o.v ? <CheckIcon width={16} height={16} strokeWidth={3} /> : null}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <h2 className="q-text">{BABY_HARM_QUESTION}</h2>
              <div className="choices" role="radiogroup" aria-label={BABY_HARM_QUESTION}>
                {[
                  { v: false, label: "No" },
                  { v: true, label: "Yes, or I’m not sure" },
                ].map((o) => (
                  <button key={o.label} className="choice" role="radio" aria-checked={babyHarm === o.v} onClick={() => setBabyHarm(o.v)}>
                    <span className="choice-title">{o.label}</span>
                    <span className="tick">{babyHarm === o.v ? <CheckIcon width={16} height={16} strokeWidth={3} /> : null}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="ob-actions">
          <button className="btn btn-ghost" onClick={() => (i === 0 ? setStarted(false) : setI(i - 1))}>
            Back
          </button>
          {isBaby ? (
            <button className="btn btn-primary" disabled={babyHarm === null} onClick={() => finish(babyHarm === true)}>
              See my result
            </button>
          ) : (
            <button className="btn btn-primary" disabled={answers[i] === undefined} onClick={() => setI(i + 1)}>
              Next <ArrowIcon width={18} height={18} />
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <div className="a-stack">
      <section className="a-card">
        <span className="icon-chip" style={{ marginBottom: 14 }}>
          <LockIcon />
        </span>
        <h2 className="a-h2">A private check-in, just for you</h2>
        <p className="a-muted" style={{ marginTop: 8 }}>
          Ten short questions about how you’ve felt over the last two weeks. Your answers stay private to your account — family and caregivers can’t see them. Try to check in about once a week.
        </p>
        {last ? (
          <p className="a-small a-muted" style={{ marginTop: 10 }}>
            Last check-in: {formatLong(new Date(last.at))}
          </p>
        ) : null}
        <button className="btn btn-primary" style={{ marginTop: 18 }} onClick={restart}>
          Start check-in <ArrowIcon width={18} height={18} />
        </button>
      </section>

      <div className="notice" role="note">
        <AlertIcon width={18} height={18} />
        <span>
          This is a screening questionnaire (PHQ-9) — a prototype ({MOOD_STATUS.replace(/-/g, " ")}). It isn’t a diagnosis, and it isn’t made specially for the weeks after birth. If you ever think about harming yourself or your baby, go to the nearest hospital or call 112 now.
        </span>
      </div>

      {history.length > 0 ? (
        <section className="a-card">
          <h2 className="a-h2" style={{ marginBottom: 12 }}>
            Your past check-ins
          </h2>
          <div className="a-list">
            {history.map((h) => (
              <div className="a-row" key={h.id}>
                <div className="a-row-main">
                  <p className="a-row-title">{formatLong(new Date(h.at))}</p>
                  <p className="a-row-sub">{BAND_COPY[h.band as keyof typeof BAND_COPY]?.title ?? h.band}</p>
                </div>
                <span className={`a-badge ${h.score >= 10 ? "yellow" : h.score >= 5 ? "brand" : "green"}`}>{h.score}/27</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

/* ───────────────────────── recovery ───────────────────────── */

const BLEEDING = [
  { v: "none", label: "None" },
  { v: "light", label: "Light" },
  { v: "moderate", label: "Moderate" },
  { v: "heavy", label: "Very heavy" },
] as const;

function YesNo({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="field">
      <span className="lbl">{label}</span>
      <div className="pills" role="group" aria-label={label}>
        <button type="button" className="pill-btn" aria-pressed={!value} onClick={() => onChange(false)}>
          No
        </button>
        <button type="button" className="pill-btn" aria-pressed={value} onClick={() => onChange(true)}>
          Yes
        </button>
      </div>
    </div>
  );
}

function RecoveryTab() {
  const profile = useProfile();
  const uid = useUid();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [bleeding, setBleeding] = useState<"none" | "light" | "moderate" | "heavy">("light");
  const [pain, setPain] = useState(2);
  const [headache, setHeadache] = useState(false);
  const [breast, setBreast] = useState(false);
  const [wound, setWound] = useState(false);
  const [sleep, setSleep] = useState("");
  const [wellbeing, setWellbeing] = useState(3);
  const [saved, setSaved] = useState<null | { concern: boolean; heavy: boolean }>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => watchLogs(uid, (all) => setLogs(all.filter((l) => l.type === "recovery").slice(0, 7)), 200), [uid]);

  if (profile.stage === "pregnant") {
    return (
      <section className="a-card">
        <h2 className="a-h2">Recovery tracking starts after birth</h2>
        <p className="a-muted" style={{ marginTop: 8 }}>
          For now, use the <Link className="linkbtn" href="/app/well?tab=mood">mood check-in</Link> and MamaSOS if anything worries you during pregnancy.
        </p>
      </section>
    );
  }

  async function save() {
    setBusy(true);
    setError(null);
    try {
      await addLog(uid, {
        type: "recovery",
        at: Date.now(),
        bleeding,
        pain,
        headache,
        breast,
        wound,
        sleepHours: sleep ? Number(sleep) : undefined,
        wellbeing,
      });
      setSaved({ concern: headache || breast || wound || pain >= 8 || bleeding === "moderate", heavy: bleeding === "heavy" });
    } catch {
      setError("Couldn’t save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (saved) {
    return (
      <div className="a-stack">
        {saved.heavy ? <EmergencyCard category="emergency" lang={profile.language} contact={profile.emergencyContact} /> : null}
        {!saved.heavy && saved.concern ? (
          <section className="result yellow">
            <div className="result-head">
              <p className="lvl">Worth checking</p>
              <h2>Some of what you logged needs a closer look</h2>
              <p className="summary">Use MamaSOS to find out what to do next.</p>
            </div>
            <div className="result-body">
              <Link className="btn btn-primary btn-block" href="/app/sos">
                <AlertIcon width={20} height={20} /> Check symptoms with MamaSOS
              </Link>
            </div>
          </section>
        ) : null}
        {!saved.heavy && !saved.concern ? (
          <section className="a-card">
            <h2 className="a-h2">Saved</h2>
            <p className="a-muted" style={{ marginTop: 6 }}>
              Thank you for checking in on yourself. Keep resting and accepting help.
            </p>
          </section>
        ) : null}
        <button className="btn btn-ghost" onClick={() => setSaved(null)}>
          Done
        </button>
      </div>
    );
  }

  return (
    <div className="a-stack">
      <section className="a-card">
        <h2 className="a-h2">How is your body today?</h2>
        <div className="field" style={{ marginTop: 14 }}>
          <span className="lbl">Bleeding</span>
          <div className="pills" role="group" aria-label="Bleeding">
            {BLEEDING.map((b) => (
              <button key={b.v} type="button" className="pill-btn" aria-pressed={bleeding === b.v} onClick={() => setBleeding(b.v)}>
                {b.label}
              </button>
            ))}
          </div>
          {bleeding === "heavy" ? (
            <p className="form-error" role="alert">
              Very heavy bleeding can be an emergency. Save this entry to see what to do — or call 112 now.
            </p>
          ) : (
            <span className="hint">Very heavy = soaking a pad in about an hour, or large clots.</span>
          )}
        </div>
        <div className="field">
          <label htmlFor="pain">Pain level: {pain} / 10</label>
          <input id="pain" className="range" type="range" min={0} max={10} value={pain} onChange={(e) => setPain(Number(e.target.value))} />
        </div>
        <YesNo label="Headache?" value={headache} onChange={setHeadache} />
        <YesNo label="Breast pain, redness or hardness?" value={breast} onChange={setBreast} />
        <YesNo label="Stitches or caesarean wound worrying you?" value={wound} onChange={setWound} />
        <div className="row2" style={{ marginTop: 14 }}>
          <div className="field" style={{ marginTop: 0 }}>
            <label htmlFor="sleep">Hours slept in last 24 h</label>
            <input id="sleep" className="input" type="number" inputMode="decimal" min={0} max={24} step="0.5" value={sleep} onChange={(e) => setSleep(e.target.value)} />
          </div>
          <div className="field" style={{ marginTop: 0 }}>
            <span className="lbl">Overall, I feel</span>
            <div className="pills" role="group" aria-label="Overall wellbeing">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" className="pill-btn" style={{ minWidth: 44, padding: 0 }} aria-pressed={wellbeing === n} onClick={() => setWellbeing(n)} aria-label={`${n} out of 5`}>
                  {n}
                </button>
              ))}
            </div>
            <span className="hint">1 = very low, 5 = very good</span>
          </div>
        </div>
        {error ? <p className="form-error" role="alert" style={{ marginTop: 14 }}>{error}</p> : null}
        <button className="btn btn-primary btn-block" style={{ marginTop: 20 }} onClick={save} disabled={busy} aria-busy={busy}>
          {busy ? "Saving…" : "Save today’s check"}
        </button>
      </section>

      {logs.length > 0 ? (
        <section className="a-card">
          <h2 className="a-h2" style={{ marginBottom: 12 }}>
            Recent entries
          </h2>
          <div className="a-list">
            {logs.map((l) => (
              <div className="a-row" key={l.id}>
                <div className="a-row-main">
                  <p className="a-row-title">{new Date(l.at).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</p>
                  <p className="a-row-sub">
                    Bleeding: {l.bleeding} · Pain {l.pain}/10 · Feeling {l.wellbeing}/5
                  </p>
                </div>
                {l.bleeding === "heavy" ? <span className="a-badge red">Heavy</span> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
