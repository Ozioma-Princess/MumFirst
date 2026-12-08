"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useAuth, useProfile } from "@/lib/auth-context";
import { ageInDays, gestation } from "@/lib/dates";
import { scanRedFlags, topCategory } from "@/lib/redflags";
import { canSpeak, speak, stopSpeaking, useVoiceInput } from "@/lib/speech";
import { KB_STATUS } from "@/lib/kb";
import { EmergencyCard, type FlagCategory } from "@/components/Emergency";
import { AlertIcon, MicIcon, SendIcon, VolumeIcon } from "@/components/Icons";

interface Source {
  n: number;
  id: string;
  title: string;
  source: string;
  authority?: string;
  url?: string;
  sourceId?: string;
}
interface Msg {
  id: string;
  role: "user" | "bot";
  text: string;
  kind?: "answer" | "unsupported" | "guarded" | "flag" | "error";
  category?: FlagCategory;
  sources?: Source[];
}

const STORAGE_KEY = "mf-guide-v1";
const uid = () => Math.random().toString(36).slice(2, 10);

function suggestionsFor(stage: "pregnant" | "postpartum", age: number | null, weeks: number | null): string[] {
  if (stage === "pregnant") {
    return [
      "What are the danger signs in pregnancy?",
      "How often should I go for antenatal visits?",
      "What should I eat and avoid while pregnant?",
      weeks !== null && weeks >= 34 ? "What are the signs of labour?" : "How do I know my baby is moving enough?",
    ];
  }
  if (age !== null && age >= 180) {
    return [
      "When and how do I start giving my baby food?",
      "What vaccines are due at 9 months?",
      "How do I know my baby is growing well?",
      "Is it safe to give my baby honey?",
    ];
  }
  return [
    "How often should I breastfeed my newborn?",
    "How do I care for the cord stump?",
    "How do I know my baby is getting enough milk?",
    "Which vaccines does my baby need and when?",
  ];
}

const TABLE_SEP_RE = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/;

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((c) => c.trim());
}

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[S\d+\])/g);
  return parts.map((part, i) => {
    const cite = /^\[S(\d+)\]$/.exec(part);
    if (cite) {
      return (
        <sup key={i} className="cite" aria-label={`Source ${cite[1]}`}>
          {cite[1]}
        </sup>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={i}>{renderInline(part.slice(2, -2))}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={i}>{renderInline(part.slice(1, -1))}</em>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return <code key={i}>{part.slice(1, -1)}</code>;
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function renderAnswer(text: string): ReactNode {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }

    // Markdown table: header row with "|" followed by separator row "|---|---|"
    if (line.includes("|") && i + 1 < lines.length && TABLE_SEP_RE.test(lines[i + 1])) {
      const headers = splitTableRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push(
        <div key={blocks.length} className="md-table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                {headers.map((h, hi) => (
                  <th key={hi}>{renderInline(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri}>
                  {headers.map((_, ci) => (
                    <td key={ci}>{renderInline(row[ci] ?? "")}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Heading
    const heading = /^#{1,4}\s+(.+)$/.exec(line.trim());
    if (heading) {
      blocks.push(<h3 key={blocks.length}>{renderInline(heading[1])}</h3>);
      i++;
      continue;
    }

    // Bullet list
    if (/^\s*[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*•]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={blocks.length}>
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    // Numbered list
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+[.)]\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={blocks.length}>
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    // Paragraph (stop before blank lines, headings, lists, or tables)
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{1,4}\s+/.test(lines[i].trim()) &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+[.)]\s+/.test(lines[i]) &&
      !(lines[i].includes("|") && i + 1 < lines.length && TABLE_SEP_RE.test(lines[i + 1]))
    ) {
      para.push(lines[i].trim());
      i++;
    }
    blocks.push(<p key={blocks.length}>{renderInline(para.join(" "))}</p>);
  }

  return <div className="md-body">{blocks}</div>;
}

export default function GuidePage() {
  const profile = useProfile();
  const { getIdToken } = useAuth();
  const lang = profile.language;
  const age = profile.stage === "postpartum" ? ageInDays(profile.baby?.dob) : null;
  const weeks = profile.stage === "pregnant" ? (gestation(profile.dueDate)?.weeks ?? null) : null;
  const suggestions = useMemo(() => suggestionsFor(profile.stage, age, weeks), [profile.stage, age, weeks]);

  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const [ttsOk, setTtsOk] = useState(false);

  const voice = useVoiceInput((text) => setInput((v) => (v ? `${v} ${text}` : text)));

  useEffect(() => {
    setTtsOk(canSpeak());
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) setMessages(JSON.parse(raw) as Msg[]);
    } catch {
      /* storage unavailable */
    }
    return () => stopSpeaking();
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      /* ignore */
    }
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, loading]);

  async function send(raw: string) {
    const text = raw.trim();
    if (!text || loading) return;
    stopSpeaking();
    setSpeakingId(null);
    setInput("");
    const userMsg: Msg = { id: uid(), role: "user", text };
    const next = [...messages, userMsg];
    setMessages(next);

    // Deterministic danger-sign scan runs first, on the device, with no network.
    const cat = topCategory(scanRedFlags(text));
    if (cat) {
      setMessages([...next, { id: uid(), role: "bot", text: "", kind: "flag", category: cat }]);
      return;
    }

    setLoading(true);
    try {
      const idToken = await getIdToken();
      const history = next
        .filter((m) => m.kind !== "flag" && m.kind !== "error")
        .slice(-8)
        .map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.text }));
      const res = await fetch("/api/guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idToken,
          messages: history,
          context: { stage: profile.stage, ageDays: age, weeks, lang },
        }),
      });
      if (res.status === 429) throw new Error("rate");
      if (!res.ok) throw new Error("fail");
      const data = (await res.json()) as {
        kind: "answer" | "unsupported" | "guarded" | "emergency" | "concern" | "self-harm";
        answer?: string;
        sources?: Source[];
      };
      if (data.kind === "emergency" || data.kind === "concern" || data.kind === "self-harm") {
        setMessages([...next, { id: uid(), role: "bot", text: "", kind: "flag", category: data.kind }]);
      } else {
        setMessages([
          ...next,
          { id: uid(), role: "bot", text: data.answer ?? "", kind: data.kind, sources: data.sources },
        ]);
      }
    } catch (e) {
      const rate = e instanceof Error && e.message === "rate";
      setMessages([
        ...next,
        {
          id: uid(),
          role: "bot",
          kind: "error",
          text: rate
            ? "You’re asking very quickly — please wait a moment and try again."
            : "I can’t reach Mum Guide right now. Check your connection and try again. If something feels urgent, use MumSOS — it works without internet.",
        },
      ]);
    } finally {
      setLoading(false);
      taRef.current?.focus();
    }
  }

  function onKey(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send(input);
    }
  }

  function toggleSpeak(m: Msg) {
    if (speakingId === m.id) {
      stopSpeaking();
      setSpeakingId(null);
    } else {
      setSpeakingId(m.id);
      speak(m.text, () => setSpeakingId(null));
    }
  }

  return (
    <div>
      <div className="a-head">
        <div>
          <p className="a-eyebrow">Ask Mum</p>
          <h1 className="a-h1">Mum Guide</h1>
          <p className="a-sub">Plain-language answers from approved health sources.</p>
        </div>
        {messages.length > 0 ? (
          <button className="btn btn-ghost btn-sm2" onClick={() => { stopSpeaking(); setMessages([]); }}>
            New chat
          </button>
        ) : null}
      </div>

      <div className="notice info" role="note">
        <AlertIcon width={18} height={18} />
        <span>
          Mum Guide shares health information — it can’t diagnose or prescribe. Sources are a <strong>prototype knowledge base</strong> ({KB_STATUS.replace(/-/g, " ")}).
        </span>
      </div>

      <div className="chat" style={{ marginTop: 18 }} aria-live="polite">
        {messages.length === 0 ? (
          <section className="a-card">
            <h2 className="a-h2">Try asking</h2>
            <div className="suggest" style={{ marginTop: 12 }}>
              {suggestions.map((s) => (
                <button key={s} onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {messages.map((m) => {
          if (m.role === "user") {
            return (
              <div key={m.id} className="bubble user">
                {m.text}
              </div>
            );
          }
          if (m.kind === "flag" && m.category) {
            return (
              <div key={m.id} style={{ width: "100%" }}>
                <EmergencyCard category={m.category} lang={lang} contact={profile.emergencyContact} />
              </div>
            );
          }
          return (
            <div key={m.id} className="bubble bot">
              {m.kind === "answer" ? renderAnswer(m.text) : m.text}
              {m.kind === "answer" && m.sources?.length ? (
                <div className="sources">
                  <b>Sources</b>
                  {m.sources.map((s) => (
                    <span key={s.id}>
                      <span className="cite">{s.n}</span> {s.title} —{" "}
                      {s.url ? (
                        <a href={s.url} target="_blank" rel="noopener noreferrer">
                          {s.authority ?? s.source}
                        </a>
                      ) : (
                        s.source
                      )}
                    </span>
                  ))}
                </div>
              ) : null}
              {m.kind === "answer" && ttsOk ? (
                <div className="bot-tools">
                  <button className="tool-btn" onClick={() => toggleSpeak(m)} aria-pressed={speakingId === m.id}>
                    <VolumeIcon width={16} height={16} /> {speakingId === m.id ? "Stop" : "Listen"}
                  </button>
                </div>
              ) : null}
            </div>
          );
        })}

        {loading ? (
          <div className="bubble bot" role="status" aria-label="Mum Guide is typing">
            <span className="typing">
              <i />
              <i />
              <i />
            </span>
          </div>
        ) : null}
        <div ref={endRef} />
      </div>

      <div className="chat-compose">
        {voice.error ? (
          <p className="field-error" role="alert" style={{ marginBottom: 6 }}>
            {voice.error}
          </p>
        ) : null}
        <div className="compose-row">
          <textarea
            ref={taRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            placeholder={lang === "pcm" ? "Ask Mum anything…" : "Ask a question…"}
            aria-label="Your question"
            maxLength={1000}
          />
          {voice.supported ? (
            <button
              className={voice.listening ? "icon-btn on" : "icon-btn"}
              onClick={voice.listening ? voice.stop : voice.start}
              aria-label={voice.listening ? "Stop listening" : "Speak your question"}
              aria-pressed={voice.listening}
            >
              <MicIcon width={22} height={22} />
            </button>
          ) : null}
          <button className="icon-btn send" onClick={() => send(input)} disabled={loading || !input.trim()} aria-label="Send question">
            <SendIcon width={22} height={22} />
          </button>
        </div>
      </div>
    </div>
  );
}
