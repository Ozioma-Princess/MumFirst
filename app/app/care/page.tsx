"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useProfile } from "@/lib/auth-context";
import {
  EMERGENCY_NUMBER,
  FACILITIES,
  FACILITY_DATA_VERSION,
  NIGERIA_STATES,
  mapsSearchUrl,
  stateDisplayName,
} from "@/lib/facilities";
import { telHref } from "@/lib/phone";
import { AlertIcon, ArrowIcon, MapPinIcon, PhoneIcon } from "@/components/Icons";

export default function CarePage() {
  const profile = useProfile();
  const [state, setState] = useState(profile.state ?? "");
  const [purpose, setPurpose] = useState<"all" | "emergency" | "immunization">("all");
  const list = useMemo(
    () =>
      FACILITIES.filter(
        (f) => (!state || f.state === state) && (purpose === "all" || f.purpose === purpose),
      ),
    [state, purpose],
  );

  return (
    <div className="a-stack">
      <div className="a-head" style={{ marginBottom: 0 }}>
        <div>
          <p className="a-eyebrow">MumConnect</p>
          <h1 className="a-h1">Find care</h1>
          <p className="a-sub">Hospitals and clinics for mothers and babies.</p>
        </div>
      </div>

      <section className="a-sos">
        <span className="icon-chip">
          <AlertIcon />
        </span>
        <div>
          <strong>In an emergency, don’t search — call</strong>
          <span className="a-small a-muted">Nigeria’s national emergency number is {EMERGENCY_NUMBER}.</span>
        </div>
        <a className="btn btn-red btn-sm2" href={`tel:${EMERGENCY_NUMBER}`}>
          <PhoneIcon width={18} height={18} /> Call {EMERGENCY_NUMBER}
        </a>
      </section>

      {profile.emergencyContact ? (
        <section className="a-card">
          <div className="a-row" style={{ background: "transparent", border: 0, padding: 0 }}>
            <div className="a-row-main">
              <p className="a-row-title">Your emergency contact</p>
              <p className="a-row-sub">
                {profile.emergencyContact.name} · {profile.emergencyContact.phone}
              </p>
            </div>
            <a className="btn btn-primary btn-sm2" href={telHref(profile.emergencyContact.phone)}>
              <PhoneIcon width={18} height={18} /> Call
            </a>
          </div>
        </section>
      ) : null}

      <div className="notice" role="note">
        <AlertIcon width={18} height={18} />
        <span>
          <strong>NHFR baseline directory (desk-verified, {FACILITY_DATA_VERSION}).</strong> Covers all 36 states and FCT Abuja with emergency referral hospitals (MamaSOS) and primary health clinics (immunization &amp; ANC). Exact phone lines, 24/7 readiness and clinic hours are pending local facility confirmation before live rollout.
        </span>
      </div>

      <div className="row2" style={{ alignItems: "end" }}>
        <div className="field" style={{ marginTop: 0 }}>
          <label htmlFor="care-state">State</label>
          <select id="care-state" className="select" value={state} onChange={(e) => setState(e.target.value)}>
            <option value="">All states (37 jurisdictions)</option>
            {NIGERIA_STATES.map((s) => (
              <option key={s} value={s}>
                {stateDisplayName(s)}
              </option>
            ))}
          </select>
        </div>
        <div className="field" style={{ marginTop: 0 }}>
          <span className="lbl">Care need</span>
          <div className="pills" role="group" aria-label="Filter by care need">
            {(
              [
                ["all", "All"],
                ["emergency", "Emergency (MumSOS)"],
                ["immunization", "Immunization & ANC"],
              ] as const
            ).map(([val, label]) => (
              <button key={val} type="button" className="pill-btn" aria-pressed={purpose === val} onClick={() => setPurpose(val)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {list.length === 0 ? (
        <section className="a-card">
          <p className="empty">
            We don’t have a listing for {state} yet. Please ask your antenatal clinic or local health centre, or call {EMERGENCY_NUMBER} in an emergency.
          </p>
        </section>
      ) : (
        <div className="a-grid two">
          {list.map((f) => (
            <article className="fac" key={f.id}>
              <h2 style={{ fontSize: "1.08rem", fontWeight: 800, lineHeight: 1.25 }}>{f.name}</h2>
              <div className="fac-meta">
                <span className="a-badge brand">{f.kind}</span>
                <span className="a-badge">
                  {f.lga}, {stateDisplayName(f.state)}
                </span>
                <span className="a-badge">{f.ownership}</span>
                {f.emergency247 ? <span className="a-badge green">24/7 obstetric</span> : null}
                {f.malariaVaccineAvailable ? <span className="a-badge green">Malaria R21 active</span> : null}
                <span className="a-badge yellow">
                  {f.verificationStatus === "Field_Validated"
                    ? "Field validated"
                    : f.verificationStatus === "Desk_Verified"
                      ? "Desk verified (NHFR)"
                      : "Pending field check"}
                </span>
              </div>
              {f.note ? <p className="a-small" style={{ marginTop: 4 }}><em>{f.note}</em></p> : null}
              <p className="a-small a-muted">{f.services.join(" · ")}</p>
              <div className="fac-actions" style={{ marginTop: 14 }}>
                {f.phone ? (
                  <a className="btn btn-primary btn-sm2" href={telHref(f.phone)}>
                    <PhoneIcon width={18} height={18} /> Call
                  </a>
                ) : null}
                <a className="btn btn-soft btn-sm2" href={mapsSearchUrl(f)} target="_blank" rel="noopener noreferrer">
                  <MapPinIcon width={18} height={18} /> Directions
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      <section className="a-card">
        <h2 className="a-h2">Going to a clinic?</h2>
        <p className="a-muted" style={{ marginTop: 6 }}>
          Share your health summary with the nurse or doctor — only if you choose to.
        </p>
        <Link className="btn btn-soft" href="/app/pass" style={{ marginTop: 12 }}>
          Open MumPass <ArrowIcon width={18} height={18} />
        </Link>
      </section>
    </div>
  );
}
