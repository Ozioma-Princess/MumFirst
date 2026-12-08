import { NextResponse } from "next/server";
import { scanRedFlags, topCategory } from "@/lib/redflags";
import { retrieve, isSupported } from "@/lib/retrieve";
import { getSource } from "@/lib/sources";
import {
  GUARD_EN,
  GUARD_PCM,
  UNSUPPORTED_EN,
  UNSUPPORTED_PCM,
  buildSystemPrompt,
  violatesGuard,
  type GuideContext,
} from "@/lib/guide-prompt";
import type { Audience } from "@/lib/kb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

const MAX_MESSAGES = 8;
const MAX_CHARS = 1200;

/* ───────── auth: verify Firebase ID token without the Admin SDK ───────── */

const tokenCache = new Map<string, { uid: string; exp: number }>();

async function verifyToken(idToken: string): Promise<string | null> {
  const cached = tokenCache.get(idToken);
  if (cached && cached.exp > Date.now()) return cached.uid;
  const key = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { users?: { localId?: string }[] };
    const uid = data.users?.[0]?.localId;
    if (!uid) return null;
    if (tokenCache.size > 500) tokenCache.clear();
    tokenCache.set(idToken, { uid, exp: Date.now() + 5 * 60_000 });
    return uid;
  } catch {
    return null;
  }
}

/* ───────── very small in-memory rate limit (per user) ───────── */

const hits = new Map<string, number[]>();
function rateLimited(uid: string): boolean {
  const now = Date.now();
  const windowMs = 60_000;
  const arr = (hits.get(uid) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= 12) {
    hits.set(uid, arr);
    return true;
  }
  arr.push(now);
  hits.set(uid, arr);
  return false;
}

/* ───────── Groq ───────── */

async function callGroq(system: string, messages: Msg[]): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("missing-groq-key");
  const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

  const base = {
    model,
    messages: [{ role: "system", content: system }, ...messages],
    temperature: 0.2,
    max_completion_tokens: 900,
  };

  const attempt = async (extra: Record<string, unknown>) => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25_000);
    try {
      return await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ ...base, ...extra }),
        signal: ctrl.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  };

  // gpt-oss models accept reasoning controls; fall back cleanly if rejected.
  let res = await attempt({ reasoning_effort: "low", include_reasoning: false });
  if (res.status === 400) res = await attempt({});
  if (!res.ok) throw new Error(`groq-${res.status}`);
  const data = (await res.json()) as { choices?: { message?: { content?: string | null } }[] };
  return (data.choices?.[0]?.message?.content ?? "").trim();
}

/* ───────── handler ───────── */

export async function POST(req: Request) {
  let body: { messages?: Msg[]; idToken?: string; context?: GuideContext };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad-request" }, { status: 400 });
  }

  const uid = body.idToken ? await verifyToken(body.idToken) : null;
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (rateLimited(uid)) return NextResponse.json({ error: "rate-limited" }, { status: 429 });

  const ctx: GuideContext = {
    stage: body.context?.stage === "pregnant" ? "pregnant" : "postpartum",
    ageDays: typeof body.context?.ageDays === "number" ? body.context.ageDays : null,
    weeks: typeof body.context?.weeks === "number" ? body.context.weeks : null,
    lang: body.context?.lang === "pcm" ? "pcm" : "en",
  };

  const messages: Msg[] = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));

  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  if (!lastUser || !lastUser.content.trim()) {
    return NextResponse.json({ error: "bad-request" }, { status: 400 });
  }

  // 1) Deterministic danger-sign scan — runs BEFORE any AI call and cannot be overridden.
  const category = topCategory(scanRedFlags(lastUser.content));
  if (category) return NextResponse.json({ kind: category });

  // 2) Retrieve from the approved knowledge base.
  const userMsgs = messages.filter((m) => m.role === "user");
  const prev = userMsgs.length > 1 ? userMsgs[userMsgs.length - 2].content : "";
  const wordCount = lastUser.content.trim().split(/\s+/).length;
  const query = wordCount < 6 && prev ? `${prev} ${lastUser.content}` : lastUser.content;
  const audience: Audience | undefined =
    ctx.stage === "pregnant"
      ? "pregnant"
      : ctx.ageDays != null
        ? ctx.ageDays <= 59
          ? "newborn"
          : "infant"
        : "postpartum";
  const found = retrieve(query, { audience, k: 4 });

  // 3) Nothing approved to answer from → refuse instead of inventing.
  if (!isSupported(found)) {
    return NextResponse.json({
      kind: "unsupported",
      answer: ctx.lang === "pcm" ? UNSUPPORTED_PCM : UNSUPPORTED_EN,
    });
  }

  const sources = found.map((h) => h.entry);

  // 4) Ask the model, grounded in the sources.
  let answer: string;
  try {
    answer = await callGroq(buildSystemPrompt(sources, ctx), messages);
  } catch {
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
  if (!answer) return NextResponse.json({ error: "upstream" }, { status: 502 });

  // 5) Output guard.
  if (violatesGuard(answer)) {
    return NextResponse.json({ kind: "guarded", answer: ctx.lang === "pcm" ? GUARD_PCM : GUARD_EN });
  }

  const cited = new Set<number>();
  for (const m of answer.matchAll(/\[S(\d)\]/g)) cited.add(Number(m[1]) - 1);
  const used = (cited.size ? [...cited] : [0]).filter((i) => sources[i]);
  return NextResponse.json({
    kind: "answer",
    answer,
    sources: used.map((i) => {
      const entry = sources[i];
      const register = entry.sourceId ? getSource(entry.sourceId) : undefined;
      return {
        n: i + 1,
        id: entry.id,
        title: entry.title,
        source: entry.source,
        authority: register?.authority,
        url: register?.url,
        sourceId: entry.sourceId,
      };
    }),
  });
}
