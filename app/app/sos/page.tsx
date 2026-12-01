"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useProfile, useUid } from "@/lib/auth-context";
import { ageInDays, gestation } from "@/lib/dates";
import { saveTriage, watchTriage } from "@/lib/db";
import { scanRedFlags, topCategory } from "@/lib/redflags";
import {
  SUBJECTS,
  TRIAGE_RULES_STATUS,
  defaultSubject,
  evaluate,
  outcomeCopy,
  suggestSymptoms,
  symptomsFor,
  type Subject,
  type TriageResult,
} from "@/lib/triage";
import { telHref } from "@/lib/phone";
import { EMERGENCY_NUMBER } from "@/lib/facilities";
import type { Level, TriageRecord } from "@/lib/types";
import { useVoiceInput } from "@/lib/speech";
import { EmergencyActions, SafeguardingCard } from "@/components/Emergency";
import { AlertIcon, ArrowIcon, CheckIcon, ChatIcon, LeafIcon, MapPinIcon, MicIcon, PhoneIcon } from "@/components/Icons";

type Step = "form" | "followups" | "result";

const LEVEL_LABEL: Record<Level, string> = {
  red: "Red — Emergency",
  yellow: "Yellow — Professional review",
  green: "Green — General guidance",
};

export default function SosPage() {
  const profile = useProfile();
  const uid = useUid();
  const lang = profile.language;

  const age = profile.stage === "postpartum" ? ageInDays(profile.baby?.dob) : null;
  const weeks = profile.stage === "pregnant" ? (gestation(profile.dueDate)?.weeks ?? undefined) : undefined;
  const ctx = useMemo(() => ({ gestationWeeks: weeks, ageDays: age ?? undefined }), [weeks, age]);

  const [step, setStep] = useState<Step>("form");
  const [subject, setSubject] = useState<Subject>(defaultSubject(profile.stage, age));
  const [text, setText] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<(TriageResult & { textFlag?: "emergency" | "self-harm" }) | null>(null);
  const [history, setHistory] = useState<TriageRecord[]>([]);
  const topRef = useRef<HTMLDivElement>(null);

  const voice = useVoiceInput((t) => setText((v) => (v ? `${v} ${t}` : t)));

  useEffect(() => watchTriage(uid, setHistory, 5), [uid]);

  const symptoms = useMemo(() => symptomsFor(subject), [subject]);
  const textCategory = useMemo(() => topCategory(scanRedFlags(text)), [text]);
  const live = useMemo(() => evaluate(subject, selected, {}, ctx), [subject, selected, ctx]);
  const followUps = useMemo(
    () => symptoms.filter((s) => selected.includes(s.id) && s.followUp),
    [symptoms, selected],
  );
  const dangerNow = live.level === "red" || textCategory === "emergency" || textCategory === "self-harm";

  function toggle(id: string) {
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  }

  function pickSubject(s: Subject) {
    setSubject(s);
    setSelected([]);
    setAnswers({});
  }

  function finish(withAnswers: Record<string, boolean>, sel = selected) {
    const r = evaluate(subject, sel, withAnswers, ctx) as TriageResult & { textFlag?: "emergency" | "self-harm" };
    if (textCategory === "self-harm") {
      r.selfHarm = true;
      r.level = "red";
      r.textFlag = "self-harm";
    } else if (textCategory === "emergency") {
      r.level = "red";
      r.textFlag = "emergency";
      r.triggers = [{ id: "text", label: "Danger words in what you wrote", level: "red" }, ...r.triggers];
    }
    setResult(r);
    setStep("result");
    topRef.current?.scrollIntoView({ block: "start" });
    void saveTriage(uid, {
      at: Date.now(),
      subject,
      level: r.level,
      triggered: r.triggers.map((t) => t.id),
    }).catch(() => undefined);
  }

  function next() {
    if (followUps.length > 0) {
      setStep("followups");
      topRef.current?.scrollIntoView({ block: "start" });
    } else {
      finish({});
    }
  }

  function reset() {
    setStep("form");
    setResult(null);
    setSelected([]);
    setAnswers({});
    setText("");
    topRef.current?.scrollIntoView({ block: "start" });
  }

  const copy = result ? outcomeCopy(result.level, subject, lang) : null;
  const baby = subject === "newborn" || subject === "infant";

  return (
    <div>
      <div ref={topRef} />
      <div className="a-head">
        <div>
          <p className="a-eyebrow" style={{ color: "var(--red)" }}>
            Emergency check
          </p>
          <h1 className="a-h1">MamaSOS</h1>
          <p className="a-sub">Tell us what’s happening. We’ll tell you what to do next.</p>
        </div>
        <a className="btn btn-red btn-sm2" href={`tel:${EMERGENCY_NUMBER}`}>
          <PhoneIcon width={18} height={18} /> Call {EMERGENCY_NUMBER}
        </a>
      </div>

      {step === "form" ? (
        <div className="a-stack">
          <section className="a-card">
            <h2 className="a-h2">Who is this about?</h2>
            <div className="pills" role="group" aria-label="Who is this about" style={{ marginTop: 12 }}>
              {SUBJECTS.map((s) => (
                <button key={s.id} className="pill-btn" aria-pressed={subject === s.id} onClick={() => pickSubject(s.id)}>
                  {s.label}
                </button>
              ))}
            </div>
            <p className="a-small a-muted" style={{ marginTop: 10 }}>
              {SUBJECTS.find((s) => s.id === subject)?.sub}
            </p>
          </section>

          <section className="a-card">
            <h2 className="a-h2">
              <label htmlFor="sos-text">In your own words (optional)</label>
            </h2>
            <div style={{ position: "relative", marginTop: 10 }}>
              <textarea
                id="sos-text"
                className="textarea"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="For example: my baby feels hot and is not feeding well"
                maxLength={600}
              />
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
              {voice.supported ? (
                <button className={voice.listening ? "btn btn-red btn-sm2" : "btn btn-soft btn-sm2"} onClick={voice.listening ? voice.stop : voice.start} aria-pressed={voice.listening}>
                  <MicIcon width={18} height={18} /> {voice.listening ? "Listening… tap to stop" : "Speak"}
                </button>
              ) : null}
              {text.trim() ? (
                <button
                  className="btn btn-ghost btn-sm2"
                  onClick={() => {
                    const ids = suggestSymptoms(subject, text);
                    setSelected((cur) => [...new Set([...cur, ...ids])]);
                  }}
                >
                  Select matching symptoms below
                </button>
              ) : null}
            </div>
            {voice.error ? <p className="field-error" role="alert" style={{ marginTop: 8 }}>{voice.error}</p> : null}
          </section>

          {dangerNow ? (
            <div className="sos-banner" role="alert">
              <AlertIcon width={22} height={22} />
              <span>{textCategory === "self-harm" ? "Please get help now." : "This sounds serious."}</span>
              <button className="btn btn-red btn-sm2" onClick={() => finish({})}>
                See what to do now <ArrowIcon width={18} height={18} />
              </button>
            </div>
          ) : null}

          <section className="a-card">
            <h2 className="a-h2">What are you noticing?</h2>
            <p className="a-sub a-small" style={{ marginBottom: 14 }}>
              Choose everything that applies.
            </p>
            <div className="choices" role="group" aria-label="Symptoms">
              {symptoms.map((s) => {
                const on = selected.includes(s.id);
                return (
                  <button key={s.id} className="choice" role="checkbox" aria-checked={on} onClick={() => toggle(s.id)}>
                    <span>
                      <span className="choice-title">{s.label}</span>
                      {s.help ? <span className="choice-sub">{s.help}</span> : null}
                    </span>
                    <span className="tick">{on ? <CheckIcon width={16} height={16} strokeWidth={3} /> : null}</span>
                  </button>
                );
              })}
            </div>
            <div className="actions row" style={{ marginTop: 18 }}>
              <button className="btn btn-primary" onClick={next} disabled={selected.length === 0 && !text.trim()}>
                {followUps.length ? "Continue" : "See result"} <ArrowIcon width={18} height={18} />
              </button>
              <button className="btn btn-ghost" onClick={() => finish({}, [])}>
                None of these apply
              </button>
            </div>
          </section>

          {history.length > 0 ? (
            <section className="a-card">
              <h2 className="a-h2" style={{ marginBottom: 12 }}>
                Recent checks
              </h2>
              <div className="a-list">
                {history.map((h) => (
                  <div className="a-row" key={h.id}>
                    <div className="a-row-main">
                      <p className="a-row-title">{SUBJECTS.find((s) => s.id === h.subject)?.label ?? h.subject}</p>
                      <p className="a-row-sub">{new Date(h.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>
                    </div>
                    <span className={`a-badge ${h.level}`}>{h.level.toUpperCase()}</span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      ) : null}

      {step === "followups" ? (
        <section className="a-card">
          <h2 className="a-h2">A few quick questions</h2>
          <p className="a-sub a-small" style={{ marginBottom: 14 }}>
            These help us understand how serious it is.
          </p>
          {followUps.map((s) => (
            <div className="fu" key={s.id}>
              <p style={{ fontWeight: 700 }}>{s.label}</p>
              <p style={{ marginTop: 6 }}>{s.followUp!.q}</p>
              <div className="yn" role="group" aria-label={s.followUp!.q}>
                <button className="pill-btn" aria-pressed={answers[s.followUp!.id] === true} onClick={() => setAnswers((a) => ({ ...a, [s.followUp!.id]: true }))}>
                  Yes
                </button>
                <button className="pill-btn" aria-pressed={answers[s.followUp!.id] === false} onClick={() => setAnswers((a) => ({ ...a, [s.followUp!.id]: false }))}>
                  No / not sure
                </button>
              </div>
            </div>
          ))}
          <div className="actions row" style={{ marginTop: 18 }}>
            <button className="btn btn-primary" onClick={() => finish(answers)}>
              See result <ArrowIcon width={18} height={18} />
            </button>
            <button className="btn btn-ghost" onClick={() => setStep("form")}>
              Back
            </button>
          </div>
        </section>
      ) : null}

      {step === "result" && result && copy ? (
        <div className="a-stack">
          {result.selfHarm ? (
            <SafeguardingCard lang={lang} contact={profile.emergencyContact} />
          ) : (
            <section className={`result ${result.level}`} aria-labelledby="res-title">
              <div className="result-head">
                <p className="lvl">{LEVEL_LABEL[result.level]}</p>
                <h2 id="res-title">{copy.title}</h2>
                <p className="summary">{copy.summary}</p>
              </div>
              <div className="result-body">
                <ol className="steps">
                  {copy.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>

                {result.level === "red" ? (
                  <EmergencyActions contact={profile.emergencyContact} />
                ) : result.level === "yellow" ? (
                  <div className="actions">
                    <Link className="btn btn-primary btn-block" href="/app/care">
                      <MapPinIcon width={20} height={20} /> Find a clinic or hospital
                    </Link>
                    {profile.emergencyContact ? (
                      <a className="btn btn-soft btn-block" href={telHref(profile.emergencyContact.phone)}>
                        <PhoneIcon width={20} height={20} /> Call {profile.emergencyContact.name}
                      </a>
                    ) : null}
                    <a className="btn btn-ghost btn-block" href={`tel:${EMERGENCY_NUMBER}`}>
                      <PhoneIcon width={20} height={20} /> Call {EMERGENCY_NUMBER} if it gets worse
                    </a>
                  </div>
                ) : (
                  <div className="actions">
                    <Link className="btn btn-primary btn-block" href="/app/guide">
                      <ChatIcon width={20} height={20} /> Ask Mama a question
                    </Link>
                    <Link className="btn btn-ghost btn-block" href="/app/care">
                      <MapPinIcon width={20} height={20} /> Find care
                    </Link>
                  </div>
                )}

                {result.wellLink ? (
                  <Link className="btn btn-soft btn-block" style={{ marginTop: 10 }} href="/app/well?tab=mood">
                    <LeafIcon width={20} height={20} /> Take a private mood check-in
                  </Link>
                ) : null}

                {result.triggers.length ? (
                  <div className="why">
                    <strong>Why we said this</strong>
                    <ul>
                      {result.triggers.map((t) => (
                        <li key={t.id}>
                          {t.label}
                          {t.reason ? ` — ${t.reason}` : ""}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {baby && result.level !== "green" ? (
                  <p className="a-small" style={{ marginTop: 12 }}>
                    Bring your baby’s child health card if you have it, but don’t delay leaving.
                  </p>
                ) : null}
              </div>
            </section>
          )}

          <div className="actions row">
            <button className="btn btn-ghost" onClick={reset}>
              Start a new check
            </button>
            <Link className="btn btn-soft" href="/app">
              Back to Today
            </Link>
          </div>
          <p className="a-small a-muted">
            This check uses fixed safety rules, not AI. The rules are a prototype ({TRIAGE_RULES_STATUS.replace(/-/g, " ")}) and must be approved by clinicians before real-world use. It is not a diagnosis.
          </p>
        </div>
      ) : null}
    </div>
  );
}
