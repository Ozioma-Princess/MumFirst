"use client";

import { useState, type FormEvent } from "react";
import { ArrowIcon, CheckIcon } from "./Icons";

type Status = "idle" | "error" | "done";

/**
 * Front-end only. Wire `onSubmit` to your backend (e.g. a Supabase insert)
 * when you're ready — nothing is sent anywhere right now.
 */
export function Waitlist({ id = "waitlist" }: { id?: string }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    setStatus(ok ? "done" : "error");
  }

  if (status === "done") {
    return (
      <div className="waitlist-done" role="status">
        <span className="waitlist-done-icon">
          <CheckIcon />
        </span>
        <div>
          <strong>You&rsquo;re on the list.</strong>
          <p>We&rsquo;ll let you know as soon as MamaFirst opens for early users.</p>
        </div>
      </div>
    );
  }

  return (
    <form className="waitlist" onSubmit={onSubmit} noValidate>
      <label htmlFor={`${id}-email`} className="waitlist-label">
        Email address
      </label>
      <div className="waitlist-row">
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") setStatus("idle");
          }}
          aria-invalid={status === "error"}
          aria-describedby={`${id}-help`}
          required
        />
        <button type="submit" className="btn btn-primary">
          Get early access <ArrowIcon width={18} height={18} />
        </button>
      </div>
      <p
        id={`${id}-help`}
        className={status === "error" ? "waitlist-help is-error" : "waitlist-help"}
        role={status === "error" ? "alert" : undefined}
      >
        {status === "error"
          ? "Please enter a valid email address, like name@example.com."
          : "No spam. We’ll only write about launch updates."}
      </p>
    </form>
  );
}
