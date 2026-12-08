"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useProfile, useUid } from "@/lib/auth-context";
import { addLog, deleteLog, setImmunDone, watchLogs } from "@/lib/db";
import { ageInDays, dateKey, formatAge, formatLong, formatShort, formatTime, relativeDays } from "@/lib/dates";
import { IMMUNIZATION_SCHEDULE_STATUS, IMMUNIZATION_SCHEDULE_VERSION, immunizationSource, immunizationState } from "@/lib/immunization";
import { MILESTONES, bandForAge } from "@/lib/milestones";
import type { LogEntry } from "@/lib/types";
import { useTabParam } from "@/lib/use-tab";
import { BottleIcon, CheckIcon, DropIcon, MoonIcon, RulerIcon, TrashIcon, AlertIcon } from "@/components/Icons";

const TABS = ["log", "growth", "vaccines", "milestones"] as const;
const TAB_LABEL = { log: "Daily log", growth: "Growth", vaccines: "Vaccines", milestones: "Milestones" } as const;

export default function BabyPage() {
  const profile = useProfile();
  const [tab, setTab] = useTabParam(TABS, "log");

  if (profile.stage === "pregnant" || !profile.baby?.dob) {
    return (
      <div>
        <div className="a-head">
          <div>
            <p className="a-eyebrow">My Baby</p>
            <h1 className="a-h1">Baby tracker</h1>
          </div>
        </div>
        <section className="a-card">
          <h2 className="a-h2">Unlocks after your baby is born</h2>
          <p className="a-muted" style={{ marginTop: 8 }}>
            Once your baby arrives, you can log feeds, diapers and sleep, record growth and keep track of immunizations here.
          </p>
          <Link href="/app/settings" className="btn btn-primary" style={{ marginTop: 16 }}>
            My baby has been born
          </Link>
        </section>
      </div>
    );
  }

  const age = ageInDays(profile.baby.dob) ?? 0;

  return (
    <div>
      <div className="a-head">
        <div>
          <p className="a-eyebrow">My Baby</p>
          <h1 className="a-h1">{profile.baby.name || "Your baby"}</h1>
          <p className="a-sub">{formatAge(age)}</p>
        </div>
      </div>
      <div className="a-tabs" role="tablist" aria-label="My Baby sections">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
            {TAB_LABEL[t]}
          </button>
        ))}
      </div>
      {tab === "log" ? <LogTab /> : null}
      {tab === "growth" ? <GrowthTab /> : null}
      {tab === "vaccines" ? <VaccineTab /> : null}
      {tab === "milestones" ? <MilestoneTab age={age} /> : null}
    </div>
  );
}

/* ───────────────────────── log ───────────────────────── */

const SLEEP_QUICK = [
  { m: 15, l: "15 min" },
  { m: 30, l: "30 min" },
  { m: 60, l: "1 hour" },
  { m: 120, l: "2 hours" },
  { m: 180, l: "3 hours" },
];

function LogTab() {
  const uid = useUid();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [kind, setKind] = useState<"breast" | "expressed" | "formula">("breast");
  const [minutes, setMinutes] = useState("");
  const [customSleep, setCustomSleep] = useState("");

  useEffect(() => watchLogs(uid, (l) => setLogs(l.filter((x) => ["feed", "diaper", "sleep"].includes(x.type))), 300), [uid]);

  const today = dateKey();
  const todays = logs.filter((l) => dateKey(new Date(l.at)) === today);
  const feeds = todays.filter((l) => l.type === "feed").length;
  const wet = todays.filter((l) => l.type === "diaper" && l.diaper !== "dirty").length;
  const dirty = todays.filter((l) => l.type === "diaper" && l.diaper !== "wet").length;
  const sleepMin = todays.filter((l) => l.type === "sleep").reduce((s, l) => s + (l.minutes ?? 0), 0);

  async function add(entry: Omit<LogEntry, "id">, label: string) {
    setMsg(null);
    try {
      await addLog(uid, entry);
      setMsg(`${label} logged`);
    } catch {
      setMsg("Couldn’t save. Please try again.");
    }
  }

  return (
    <div className="a-stack">
      <section className="stat-grid" aria-label="Today">
        <div className="stat">
          <b>{feeds}</b>
          <span>Feeds today</span>
        </div>
        <div className="stat">
          <b>{wet}</b>
          <span>Wet diapers</span>
        </div>
        <div className="stat">
          <b>{dirty}</b>
          <span>Dirty diapers</span>
        </div>
        <div className="stat">
          <b>{sleepMin >= 60 ? `${Math.floor(sleepMin / 60)}h ${sleepMin % 60}m` : `${sleepMin}m`}</b>
          <span>Sleep logged</span>
        </div>
      </section>

      <p role="status" aria-live="polite" className={msg ? "form-ok" : undefined} style={msg ? undefined : { display: "none" }}>
        {msg}
      </p>

      <section className="a-card">
        <div className="a-card-head">
          <h2 className="a-h2">
            <BottleIcon width={20} height={20} style={{ verticalAlign: -4, marginRight: 8 }} />
            Feed
          </h2>
        </div>
        <div className="pills" role="group" aria-label="Feed type">
          {(
            [
              ["breast", "Breast"],
              ["expressed", "Expressed milk"],
              ["formula", "Formula"],
            ] as const
          ).map(([v, l]) => (
            <button key={v} className="pill-btn" aria-pressed={kind === v} onClick={() => setKind(v)}>
              {l}
            </button>
          ))}
        </div>
        <div className="row2" style={{ marginTop: 14, alignItems: "end" }}>
          <div className="field" style={{ marginTop: 0 }}>
            <label htmlFor="feed-min">Minutes (optional)</label>
            <input id="feed-min" className="input" type="number" inputMode="numeric" min={1} max={120} value={minutes} onChange={(e) => setMinutes(e.target.value)} />
          </div>
          <button
            className="btn btn-primary"
            onClick={() => {
              void add({ type: "feed", at: Date.now(), kind, minutes: minutes ? Number(minutes) : undefined }, "Feed");
              setMinutes("");
            }}
          >
            Log feed now
          </button>
        </div>
        <p className="a-small a-muted" style={{ marginTop: 10 }}>
          Exclusive breastfeeding is recommended for the first 6 months.
        </p>
      </section>

      <section className="a-card">
        <div className="a-card-head">
          <h2 className="a-h2">
            <DropIcon width={20} height={20} style={{ verticalAlign: -4, marginRight: 8 }} />
            Diaper
          </h2>
        </div>
        <div className="actions row">
          {(
            [
              ["wet", "Wet"],
              ["dirty", "Dirty"],
              ["both", "Wet + dirty"],
            ] as const
          ).map(([v, l]) => (
            <button key={v} className="btn btn-soft" onClick={() => add({ type: "diaper", at: Date.now(), diaper: v }, "Diaper")}>
              {l}
            </button>
          ))}
        </div>
      </section>

      <section className="a-card">
        <div className="a-card-head">
          <h2 className="a-h2">
            <MoonIcon width={20} height={20} style={{ verticalAlign: -4, marginRight: 8 }} />
            Sleep
          </h2>
        </div>
        <p className="a-small a-muted" style={{ marginBottom: 10 }}>
          How long did baby just sleep?
        </p>
        <div className="pills">
          {SLEEP_QUICK.map((s) => (
            <button key={s.m} className="pill-btn" onClick={() => add({ type: "sleep", at: Date.now(), minutes: s.m }, "Sleep")}>
              {s.l}
            </button>
          ))}
        </div>
        <div className="row2" style={{ marginTop: 14, alignItems: "end" }}>
          <div className="field" style={{ marginTop: 0 }}>
            <label htmlFor="sleep-min">Other (minutes)</label>
            <input id="sleep-min" className="input" type="number" inputMode="numeric" min={1} max={720} value={customSleep} onChange={(e) => setCustomSleep(e.target.value)} />
          </div>
          <button
            className="btn btn-ghost"
            disabled={!customSleep || Number(customSleep) < 1}
            onClick={() => {
              void add({ type: "sleep", at: Date.now(), minutes: Number(customSleep) }, "Sleep");
              setCustomSleep("");
            }}
          >
            Log sleep
          </button>
        </div>
      </section>

      <section className="a-card">
        <h2 className="a-h2" style={{ marginBottom: 12 }}>
          Recent
        </h2>
        {logs.length === 0 ? (
          <p className="empty">Nothing logged yet. Your entries will appear here.</p>
        ) : (
          <div className="a-list">
            {logs.slice(0, 20).map((l) => (
              <div className="a-row" key={l.id}>
                <span className="icon-chip">{l.type === "feed" ? <BottleIcon /> : l.type === "diaper" ? <DropIcon /> : <MoonIcon />}</span>
                <div className="a-row-main">
                  <p className="a-row-title">
                    {l.type === "feed"
                      ? `Feed · ${l.kind === "breast" ? "breast" : l.kind === "expressed" ? "expressed milk" : "formula"}${l.minutes ? ` · ${l.minutes} min` : ""}`
                      : l.type === "diaper"
                        ? `Diaper · ${l.diaper === "both" ? "wet + dirty" : l.diaper}`
                        : `Sleep · ${l.minutes} min`}
                  </p>
                  <p className="a-row-sub">
                    {dateKey(new Date(l.at)) === today ? "Today" : formatShort(new Date(l.at))}, {formatTime(l.at)}
                  </p>
                </div>
                <button className="icon-btn" style={{ width: 40, height: 40 }} aria-label="Delete this entry" onClick={() => deleteLog(uid, l.id).catch(() => setMsg("Couldn’t delete."))}>
                  <TrashIcon width={18} height={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ───────────────────────── growth ───────────────────────── */

function Sparkline({ points, unit }: { points: { x: number; y: number }[]; unit: string }) {
  if (points.length < 2) return <p className="empty">Add at least two weights to see a chart.</p>;
  const W = 600;
  const H = 140;
  const pad = 14;
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys) * 0.95;
  const maxY = Math.max(...ys) * 1.05;
  const sx = (x: number) => pad + ((x - minX) / (maxX - minX || 1)) * (W - pad * 2);
  const sy = (y: number) => H - pad - ((y - minY) / (maxY - minY || 1)) * (H - pad * 2);
  const d = points.map((p, i) => `${i ? "L" : "M"}${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`).join(" ");
  return (
    <svg className="spark" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Weight over time, from ${points[0].y} to ${points[points.length - 1].y} ${unit}`} preserveAspectRatio="none">
      <path d={d} fill="none" stroke="#8a2a5c" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {points.map((p, i) => (
        <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r="5" fill="#f2b134" stroke="#8a2a5c" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

function GrowthTab() {
  const uid = useUid();
  const profile = useProfile();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [w, setW] = useState("");
  const [len, setLen] = useState("");
  const [head, setHead] = useState("");
  const [date, setDate] = useState(dateKey());
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => watchLogs(uid, (l) => setLogs(l.filter((x) => x.type === "growth")), 300), [uid]);

  const entries = useMemo(() => [...logs].sort((a, b) => a.at - b.at), [logs]);
  const weights = entries.filter((e) => e.weightKg).map((e) => ({ x: e.at, y: e.weightKg! }));

  async function save() {
    setError(null);
    const wk = w ? Number(w) : undefined;
    const lc = len ? Number(len) : undefined;
    const hc = head ? Number(head) : undefined;
    if (wk === undefined && lc === undefined && hc === undefined) return setError("Enter at least one measurement.");
    if (wk !== undefined && (wk < 0.5 || wk > 25)) return setError("Weight should be between 0.5 and 25 kg.");
    if (lc !== undefined && (lc < 30 || lc > 120)) return setError("Length should be between 30 and 120 cm.");
    if (hc !== undefined && (hc < 25 || hc > 55)) return setError("Head size should be between 25 and 55 cm.");
    const at = new Date(`${date}T12:00:00`).getTime();
    if (!Number.isFinite(at) || at > Date.now() + 86_400_000) return setError("Please choose a valid date.");
    setBusy(true);
    try {
      await addLog(uid, { type: "growth", at, weightKg: wk, lengthCm: lc, headCm: hc });
      setW("");
      setLen("");
      setHead("");
    } catch {
      setError("Couldn’t save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="a-stack">
      <section className="a-card">
        <h2 className="a-h2">
          <RulerIcon width={20} height={20} style={{ verticalAlign: -4, marginRight: 8 }} />
          Add a measurement
        </h2>
        <div className="row2" style={{ marginTop: 14 }}>
          <div className="field" style={{ marginTop: 0 }}>
            <label htmlFor="g-date">Date</label>
            <input id="g-date" className="input" type="date" value={date} max={dateKey()} min={profile.baby?.dob} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="field" style={{ marginTop: 0 }}>
            <label htmlFor="g-w">Weight (kg)</label>
            <input id="g-w" className="input" type="number" inputMode="decimal" step="0.01" value={w} onChange={(e) => setW(e.target.value)} />
          </div>
        </div>
        <div className="row2" style={{ marginTop: 14 }}>
          <div className="field" style={{ marginTop: 0 }}>
            <label htmlFor="g-l">Length (cm)</label>
            <input id="g-l" className="input" type="number" inputMode="decimal" step="0.1" value={len} onChange={(e) => setLen(e.target.value)} />
          </div>
          <div className="field" style={{ marginTop: 0 }}>
            <label htmlFor="g-h">Head size (cm)</label>
            <input id="g-h" className="input" type="number" inputMode="decimal" step="0.1" value={head} onChange={(e) => setHead(e.target.value)} />
          </div>
        </div>
        {error ? <p className="form-error" role="alert" style={{ marginTop: 14 }}>{error}</p> : null}
        <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={save} disabled={busy} aria-busy={busy}>
          {busy ? "Saving…" : "Save measurement"}
        </button>
        <p className="a-small a-muted" style={{ marginTop: 12 }}>
          Every baby grows at their own pace. Your health worker will compare these with growth charts at clinic visits.
        </p>
      </section>

      <section className="a-card">
        <h2 className="a-h2" style={{ marginBottom: 8 }}>
          Weight over time
        </h2>
        <Sparkline points={weights} unit="kg" />
      </section>

      <section className="a-card">
        <h2 className="a-h2" style={{ marginBottom: 12 }}>
          History
        </h2>
        {entries.length === 0 ? (
          <p className="empty">No measurements yet.</p>
        ) : (
          <div className="a-list">
            {[...entries].reverse().map((e) => (
              <div className="a-row" key={e.id}>
                <div className="a-row-main">
                  <p className="a-row-title">{formatLong(new Date(e.at))}</p>
                  <p className="a-row-sub">
                    {[e.weightKg ? `${e.weightKg} kg` : null, e.lengthCm ? `${e.lengthCm} cm long` : null, e.headCm ? `head ${e.headCm} cm` : null].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <button className="icon-btn" style={{ width: 40, height: 40 }} aria-label="Delete this measurement" onClick={() => deleteLog(uid, e.id).catch(() => undefined)}>
                  <TrashIcon width={18} height={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ───────────────────────── vaccines ───────────────────────── */

function VaccineTab() {
  const profile = useProfile();
  const uid = useUid();
  const [busy, setBusy] = useState<string | null>(null);
  const now = useMemo(() => new Date(), []);
  const states = immunizationState(profile.baby?.dob, profile.immunDone, now, profile.state);
  const source = immunizationSource();

  async function setDone(id: string, done: boolean) {
    setBusy(id);
    try {
      const map = { ...(profile.immunDone ?? {}) };
      if (done) map[`imm:${id}`] = dateKey();
      else delete map[`imm:${id}`];
      await setImmunDone(uid, map);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <div className="notice" role="note" style={{ marginBottom: 16 }}>
        <AlertIcon width={18} height={18} />
        <span>
          Schedule from the {source ? source.authority : "NPHCDA"} routine immunization programme ({IMMUNIZATION_SCHEDULE_STATUS.replace(/-/g, " ")}, version {IMMUNIZATION_SCHEDULE_VERSION}). Always confirm dates with your clinic and keep your child health card safe.
          {profile.state ? <> Showing doses for <strong>{profile.state}</strong>.</> : null}
        </span>
      </div>
      {states.map((s) => (
        <article className="vacc" key={s.visit.id}>
          <div className="vacc-head">
            <h2 className="a-h2">{s.visit.label}</h2>
            {s.status === "done" ? (
              <span className="a-badge green">
                <CheckIcon width={14} height={14} strokeWidth={3} /> Done {s.doneOn ? `· ${formatShort(new Date(`${s.doneOn}T12:00:00`))}` : ""}
              </span>
            ) : s.status === "overdue" ? (
              <span className="a-badge red">Overdue</span>
            ) : s.status === "due-soon" ? (
              <span className="a-badge yellow">Due {relativeDays(s.due, now)}</span>
            ) : (
              <span className="a-badge">Upcoming</span>
            )}
            <span className="a-small a-muted" style={{ marginLeft: "auto" }}>
              {formatLong(s.due)}
            </span>
          </div>
          <ul>
            {s.vaccines.map((v) => (
              <li key={v.name}>
                <strong>{v.name}</strong> — {v.protects}
              </li>
            ))}
          </ul>
          {s.visit.timingRule ? (
            <p className="a-small a-muted" style={{ marginTop: 6 }}>{s.visit.timingRule}</p>
          ) : null}
          {s.status === "done" ? (
            <button className="btn btn-ghost btn-sm2" onClick={() => setDone(s.visit.id, false)} disabled={busy === s.visit.id}>
              Undo
            </button>
          ) : (
            <button className="btn btn-soft btn-sm2" onClick={() => setDone(s.visit.id, true)} disabled={busy === s.visit.id}>
              Mark as done
            </button>
          )}
        </article>
      ))}
      <p className="a-small a-muted" style={{ marginTop: 14 }}>
        Missed a visit? Go to the clinic as soon as you can — your baby usually doesn’t need to start over. Some states offer extra vaccines (for example malaria); your clinic will advise.
      </p>
    </div>
  );
}

/* ───────────────────────── milestones ───────────────────────── */

function MilestoneTab({ age }: { age: number }) {
  const band = bandForAge(age);
  const idx = MILESTONES.findIndex((b) => b.id === band.id);
  const nextBand = MILESTONES[idx + 1];
  return (
    <div className="a-stack">
      <section className="a-card">
        <p className="a-eyebrow">Right now</p>
        <h2 className="a-h1" style={{ fontSize: "1.5rem", marginTop: 4 }}>
          {band.label}
        </h2>
        <h3 className="a-h2" style={{ marginTop: 18 }}>
          Care this stage
        </h3>
        <ul style={{ margin: "8px 0 0 18px", padding: 0, listStyle: "disc" }}>
          {band.care.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <h3 className="a-h2" style={{ marginTop: 18 }}>
          What many babies do
        </h3>
        <ul style={{ margin: "8px 0 0 18px", padding: 0, listStyle: "disc" }}>
          {band.milestones.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </section>
      {nextBand ? (
        <section className="a-card">
          <p className="a-eyebrow">Coming next</p>
          <h2 className="a-h2" style={{ marginTop: 4 }}>
            {nextBand.label}
          </h2>
          <ul style={{ margin: "8px 0 0 18px", padding: 0, listStyle: "disc" }}>
            {nextBand.milestones.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      ) : null}
      <div className="notice info" role="note">
        <AlertIcon width={18} height={18} />
        <span>Every baby develops at their own pace. If you are worried, or baby loses a skill they had, talk to a health worker.</span>
      </div>
    </div>
  );
}
