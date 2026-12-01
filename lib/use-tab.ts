"use client";

import { useCallback, useEffect, useState } from "react";

/** Tab state mirrored to `?tab=` without needing a Suspense boundary. */
export function useTabParam<T extends string>(allowed: readonly T[], fallback: T): [T, (t: T) => void] {
  const [tab, setTab] = useState<T>(fallback);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("tab");
    if (q && (allowed as readonly string[]).includes(q)) setTab(q as T);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = useCallback((t: T) => {
    setTab(t);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", t);
    window.history.replaceState(null, "", url.toString());
  }, []);

  return [tab, set];
}
