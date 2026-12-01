"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth, useProfile, useUid } from "@/lib/auth-context";
import { t } from "@/lib/i18n";
import { ageInDays, dateKey, formatAge, formatLong, formatShort, gestation, parseDate, relativeDays } from "@/lib/dates";
import { dailyChecklist } from "@/lib/checklist";
import { buildReminders } from "@/lib/reminders";
import { bandForAge } from "@/lib/milestones";
import { setChecklistItem, watchChecklist, watchLogs } from "@/lib/db";
import type { LogEntry } from "@/lib/types";
import {
  AlertIcon,
  ArrowIcon,
  BabyIcon,
  BottleIcon,
  CheckIcon,
  ChatIcon,
  ClockIcon,
  DropIcon,
  HeartIcon,
  LeafIcon,
  MapPinIcon,
  MoonIcon,
  SyringeIcon,
} from "@/components/Icons";

export default function TodayPage() {
  const profile = useProfile();
  const uid = useUid();
  const { updateProfileData } = useAuth();
  const lang = profile.language;
  const now = useMemo(() => new Date(), []);
  const day = dateKey(now);

  const [done, setDone] = useState<Record<string, boolean>>({});
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [busyReminder, setBusyReminder] = useState<string | null>(null);

  useEffect(() => watchChecklist(uid, day, setDone), [uid, day]);
  useEffect(() => (profile.stage === "postpartum" ? watchLogs(uid, setLogs, 200) : undefined), [uid, profile.stage]);

  const items = useMemo(() => dailyChecklist(profile, now), [profile, now]);
  const reminders = useMemo(() => buildReminders(profile, now), [profile, now]);
  const doneCount = items.filter((i) => done[i.id]).length;
  const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;

  const age = profile.stage === "postpartum" ? ageInDays(profile.baby?.dob, now) : null;
  const g = profile.stage === "pregnant" ? gestation(profile.dueDate, now) : null;
  const band = age !== null ? bandForAge(age) : null;
  const first = (profile.displayName || "").split(" ")[0];

  const todayLogs = logs.filter((l) => dateKey(new Date(l.at)) === day);
  const feeds = todayLogs.filter((l) => l.type === "feed").length;
  const diapers = todayLogs.filter((l) => l.type === "diaper").length;
  const sleepMin = todayLogs.filter((l) => l.type === "sleep").reduce((s, l) => s + (l.minutes ?? 0), 0);

  function toggle(id: string) {
    const next = !done[id];
    setDone((d) => ({ ...d, [id]: next }));
    setChecklistItem(uid, day, id, next).catch(() => setDone((d) => ({ ...d, [id]: !next })));
  }

  async function markDone(id: string) {
    setBusyReminder(id);
    try {
      await updateProfileData({ immunDone: { [id]: day } });
    } finally {
      setBusyReminder(null);
    }
  }

  return (
    <div className="a-stack">
      <div className="a-head" style={{ marginBottom: 4 }}>
        <div>
          <p className="a-eyebrow">{formatLong(now)}</p>
          <h1 className="a-h1">
            {t(lang, "hello")}
            {first ? `, ${first}` : ""}
          </h1>
        </div>
      </div>

      {/* stage */}
      <section className="a-stage" aria-label="Your stage">
        <span className="a-stage-icon">{profile.stage === "pregnant" ? <HeartIcon width={32} height={32} /> : <BabyIcon width={32} height={32} />}</span>
        <div>
          {profile.stage === "pregnant" ? (
            g ? (
              <>
                <p className="a-stage-label">You are</p>
                <p className="a-stage-value">
                  {g.weeks} weeks{g.days ? `, ${g.days} day${g.days === 1 ? "" : "s"}` : ""}
                </p>
                <p className="a-stage-sub">
                  Trimester {g.trimester} · due {parseDate(profile.dueDate) ? formatShort(parseDate(profile.dueDate)!) : ""}
                  {g.daysToDue > 0 ? ` (${g.daysToDue} days to go)` : ""}
                </p>
              </>
            ) : (
              <>
                <p className="a-stage-value">Pregnancy</p>
                <p className="a-stage-sub">
                  Add your due date in <Link href="/app/settings" style={{ textDecoration: "underline" }}>Settings</Link> to see your week.
                </p>
              </>
            )
          ) : age !== null ? (
            <>
              <p className="a-stage-label">{profile.baby?.name ? `${profile.baby.name} is` : "Your baby is"}</p>
              <p className="a-stage-value">{formatAge(age)}</p>
              <p className="a-stage-sub">{band?.label}</p>
            </>
          ) : (
            <>
              <p className="a-stage-value">Your baby</p>
              <p className="a-stage-sub">
                Add your baby’s date of birth in <Link href="/app/settings" style={{ textDecoration: "underline" }}>Settings</Link>.
              </p>
            </>
          )}
        </div>
      </section>

      {/* SOS */}
      <section className="a-sos" aria-label="Emergency check">
        <span className="icon-chip">
          <AlertIcon />
        </span>
        <div>
          <strong>{t(lang, "needHelp")}</strong>
          <span className="a-small a-muted">{t(lang, "needHelpSub")}</span>
        </div>
        <Link href="/app/sos" className="btn btn-red btn-sm2">
          MamaSOS <ArrowIcon width={18} height={18} />
        </Link>
      </section>

      {/* at a glance */}
      {profile.stage === "postpartum" ? (
        <section className="a-card" aria-label="Today at a glance">
          <div className="a-card-head">
            <h2 className="a-h2">Today at a glance</h2>
            <Link href="/app/baby" className="linkbtn a-small">
              Log
            </Link>
          </div>
          <div className="stat-grid">
            <div className="stat">
              <b>{feeds}</b>
              <span>Feeds</span>
            </div>
            <div className="stat">
              <b>{diapers}</b>
              <span>Diapers</span>
            </div>
            <div className="stat">
              <b>{sleepMin >= 60 ? `${Math.floor(sleepMin / 60)}h ${sleepMin % 60}m` : `${sleepMin}m`}</b>
              <span>Sleep logged</span>
            </div>
          </div>
        </section>
      ) : null}

      {/* checklist */}
      <section className="a-card" aria-labelledby="care-h">
        <div className="a-card-head">
          <h2 className="a-h2" id="care-h">
            {t(lang, "todayCare")}
          </h2>
          <span className="a-badge brand">
            {doneCount}/{items.length}
          </span>
        </div>
        <div className="a-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Today’s progress">
          <span style={{ width: `${pct}%` }} />
        </div>
        <div className="a-check">
          {items.map((i) => (
            <button key={i.id} className="a-check-item" role="checkbox" aria-checked={Boolean(done[i.id])} onClick={() => toggle(i.id)}>
              <span className="a-box">{done[i.id] ? <CheckIcon width={16} height={16} strokeWidth={3} /> : null}</span>
              <span className="a-check-text">
                {i.text}
                {i.hint ? <span className="a-check-hint">{i.hint}</span> : null}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* reminders */}
      <section className="a-card" aria-labelledby="rem-h">
        <div className="a-card-head">
          <h2 className="a-h2" id="rem-h">
            {t(lang, "reminders")}
          </h2>
        </div>
        {reminders.length === 0 ? (
          <p className="empty">{t(lang, "noReminders")}</p>
        ) : (
          <div className="a-list">
            {reminders.slice(0, 5).map((r) => (
              <div className="a-row" key={r.id}>
                <span className="icon-chip">{r.kind === "immunization" ? <SyringeIcon /> : r.kind === "antenatal" ? <HeartIcon /> : <ClockIcon />}</span>
                <div className="a-row-main">
                  <p className="a-row-title">{r.title}</p>
                  <p className="a-row-sub">
                    {r.detail} · {formatShort(r.due)} ({relativeDays(r.due, now)})
                  </p>
                </div>
                {r.urgency === "overdue" ? <span className="a-badge red">Overdue</span> : r.urgency === "soon" ? <span className="a-badge yellow">Soon</span> : null}
                {r.kind !== "antenatal" ? (
                  <button className="btn btn-soft btn-sm2" onClick={() => markDone(r.id)} disabled={busyReminder === r.id} aria-label={`Mark done: ${r.title}`}>
                    Done
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* quick actions */}
      <section aria-labelledby="quick-h">
        <h2 className="a-h2" id="quick-h" style={{ marginBottom: 12 }}>
          {t(lang, "quick")}
        </h2>
        <div className="a-quick">
          <Link href="/app/guide">
            <span className="icon-chip small">
              <ChatIcon />
            </span>
            <strong>{t(lang, "ask")}</strong>
            <span className="sub">{t(lang, "askSub")}</span>
          </Link>
          {profile.stage === "postpartum" ? (
            <>
              <Link href="/app/baby">
                <span className="icon-chip small">
                  <BottleIcon />
                </span>
                <strong>{t(lang, "logFeed")}</strong>
                <span className="sub">Feeds, diapers, sleep, growth</span>
              </Link>
              <Link href="/app/baby?tab=vaccines">
                <span className="icon-chip small">
                  <DropIcon />
                </span>
                <strong>Immunizations</strong>
                <span className="sub">See what’s due</span>
              </Link>
            </>
          ) : null}
          <Link href="/app/well">
            <span className="icon-chip small">
              <LeafIcon />
            </span>
            <strong>Check in on you</strong>
            <span className="sub">Private mood and recovery</span>
          </Link>
          <Link href="/app/care">
            <span className="icon-chip small">
              <MapPinIcon />
            </span>
            <strong>{t(lang, "care")}</strong>
            <span className="sub">Clinics and hospitals</span>
          </Link>
        </div>
      </section>
      <p className="a-small a-muted" style={{ paddingTop: 8 }}>
        <MoonIcon width={14} height={14} style={{ verticalAlign: -2, marginRight: 4 }} />
        MamaFirst gives health information. It does not replace your doctor, nurse or hospital.
      </p>
    </div>
  );
}
