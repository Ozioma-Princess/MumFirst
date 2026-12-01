"use client";

import { useState } from "react";
import Link from "next/link";
import type { Contact, Lang } from "@/lib/types";
import { EMERGENCY_NUMBER } from "@/lib/facilities";
import { telHref, toIntl } from "@/lib/phone";
import { AlertIcon, ArrowIcon, MapPinIcon, PhoneIcon, ShieldIcon } from "./Icons";

/** Location is only requested after explicit consent, and only used to build a message. */
export function ShareLocation({ contact }: { contact?: Contact }) {
  const [state, setState] = useState<"idle" | "consent" | "locating" | "ready" | "error">("idle");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  function locate() {
    if (!("geolocation" in navigator)) {
      setState("error");
      return;
    }
    setState("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setMessage(`I need urgent help. My location: https://www.google.com/maps?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`);
        setState("ready");
      },
      () => setState("error"),
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 30_000 },
    );
  }

  if (state === "idle") {
    return (
      <button className="btn btn-ghost btn-block" onClick={() => setState("consent")}>
        <MapPinIcon width={20} height={20} /> Share my location{contact ? ` with ${contact.name}` : ""}
      </button>
    );
  }
  if (state === "consent") {
    return (
      <div className="why" role="group" aria-label="Location sharing consent">
        <strong>Share your location?</strong>
        <p style={{ margin: "6px 0 12px" }}>
          We’ll use your phone’s location once to write a message with a map link. Nothing is sent until <em>you</em> tap send, and we don’t store it.
        </p>
        <div className="actions row">
          <button className="btn btn-primary btn-sm2" onClick={locate}>
            Allow once
          </button>
          <button className="btn btn-ghost btn-sm2" onClick={() => setState("idle")}>
            Cancel
          </button>
        </div>
      </div>
    );
  }
  if (state === "locating") return <p className="why" role="status">Finding your location…</p>;
  if (state === "error") {
    return (
      <p className="why" role="alert">
        We couldn’t get your location. You can still call 112 or your contact and tell them where you are.{" "}
        <button className="linkbtn" onClick={() => setState("idle")}>
          Try again
        </button>
      </p>
    );
  }
  const phone = contact ? toIntl(contact.phone) : "";
  const wa = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  const sms = `sms:${contact ? contact.phone.replace(/[^\d+]/g, "") : ""}?body=${encodeURIComponent(message)}`;
  return (
    <div className="why">
      <strong>Ready to send</strong>
      <p style={{ margin: "6px 0 12px", overflowWrap: "anywhere" }}>{message}</p>
      <div className="actions row">
        <a className="btn btn-primary btn-sm2" href={wa} target="_blank" rel="noopener noreferrer">
          WhatsApp
        </a>
        <a className="btn btn-soft btn-sm2" href={sms}>
          SMS
        </a>
        <button
          className="btn btn-ghost btn-sm2"
          onClick={() => navigator.clipboard?.writeText(message).then(() => setCopied(true))}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

export function EmergencyActions({ contact, showFind = true }: { contact?: Contact; showFind?: boolean }) {
  return (
    <div className="actions">
      <a className="btn btn-red btn-call btn-block" href={`tel:${EMERGENCY_NUMBER}`}>
        <PhoneIcon width={22} height={22} /> Call {EMERGENCY_NUMBER} now
      </a>
      {contact ? (
        <a className="btn btn-primary btn-block" href={telHref(contact.phone)}>
          <PhoneIcon width={20} height={20} /> Call {contact.name}
        </a>
      ) : (
        <Link className="btn btn-ghost btn-block" href="/app/settings">
          Add an emergency contact
        </Link>
      )}
      {showFind ? (
        <Link className="btn btn-soft btn-block" href="/app/care">
          <MapPinIcon width={20} height={20} /> Find the nearest hospital
        </Link>
      ) : null}
      <ShareLocation contact={contact} />
    </div>
  );
}

/** Immediate human-safety pathway when someone may harm themselves or their baby. */
export function SafeguardingCard({ lang, contact }: { lang: Lang; contact?: Contact }) {
  const pcm = lang === "pcm";
  return (
    <section className="result red" aria-labelledby="sg-title">
      <div className="result-head">
        <p className="lvl">You are not alone</p>
        <h2 id="sg-title">{pcm ? "Abeg get help now now" : "Please get help right now"}</h2>
        <p className="summary">
          {pcm
            ? "Wetin you dey feel get help. Make you no dey alone with am."
            : "What you are feeling matters, and help is available. Please don’t stay alone with this."}
        </p>
      </div>
      <div className="result-body">
        <ol className="steps">
          <li>{pcm ? "Tell person wey dey near you now, make dem stay with you." : "Tell someone near you right now, and ask them to stay with you."}</li>
          <li>
            {pcm
              ? "If you fear say you fit hurt your pikin, put di pikin for safe place like cot, comot from di place, and call person to come."
              : "If you are afraid you might hurt your baby, put baby down somewhere safe (a cot), step away, and call someone to come to you."}
          </li>
          <li>{pcm ? "Go di nearest hospital, or call 112 now." : "Go to the nearest hospital, or call 112 now."}</li>
        </ol>
        <EmergencyActions contact={contact} />
        <p className="why">
          <ShieldIcon width={18} height={18} style={{ verticalAlign: -3, marginRight: 6 }} />
          This is an automatic safety message from the app, not a person. A trained health professional should speak with you as soon as possible.
        </p>
      </div>
    </section>
  );
}

export type FlagCategory = "emergency" | "concern" | "self-harm";

/** Shown instead of an AI answer when the red-flag scan matches. */
export function EmergencyCard({ category, lang, contact }: { category: FlagCategory; lang: Lang; contact?: Contact }) {
  if (category === "self-harm") return <SafeguardingCard lang={lang} contact={contact} />;
  const pcm = lang === "pcm";
  if (category === "concern") {
    return (
      <section className="result yellow" aria-labelledby="ec-title">
        <div className="result-head">
          <p className="lvl">Needs a proper check</p>
          <h2 id="ec-title">{pcm ? "Make we check dis one with MamaSOS" : "Let’s check this with MamaSOS"}</h2>
          <p className="summary">
            {pcm
              ? "Wetin you talk fit be danger sign. Answer small questions make we know wetin to do."
              : "What you describe can be a warning sign. A few quick questions will tell us what to do next."}
          </p>
        </div>
        <div className="result-body">
          <div className="actions">
            <Link className="btn btn-primary btn-block" href="/app/sos">
              <AlertIcon width={20} height={20} /> {pcm ? "Open MamaSOS" : "Check symptoms with MamaSOS"} <ArrowIcon width={18} height={18} />
            </Link>
            <a className="btn btn-ghost btn-block" href={`tel:${EMERGENCY_NUMBER}`}>
              <PhoneIcon width={20} height={20} /> Call {EMERGENCY_NUMBER} if it is getting worse
            </a>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="result red" aria-labelledby="ec-title">
      <div className="result-head">
        <p className="lvl">Emergency</p>
        <h2 id="ec-title">{pcm ? "Dis one fit be emergency" : "This may be an emergency"}</h2>
        <p className="summary">
          {pcm ? "Go hospital now now. No wait to see if e go better." : "Go to the nearest hospital now. Do not wait to see if it gets better."}
        </p>
      </div>
      <div className="result-body">
        <ol className="steps">
          <li>{pcm ? "Go di nearest hospital now." : "Go to the nearest hospital now."}</li>
          <li>{pcm ? "Call 112 or your emergency contact make dem help you." : "Call 112 or your emergency contact so someone can help you get there."}</li>
          <li>{pcm ? "No take or give medicine or herb instead of going hospital." : "Do not take or give any medicine or home remedy instead of going to hospital."}</li>
        </ol>
        <EmergencyActions contact={contact} />
        <p className="why" style={{ marginTop: 14 }}>
          Want to describe what is happening? <Link className="linkbtn" href="/app/sos">Open MamaSOS</Link> — but don’t delay leaving for hospital.
        </p>
      </div>
    </section>
  );
}
