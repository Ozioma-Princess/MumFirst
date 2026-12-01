"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { t, type StringKey } from "@/lib/i18n";
import { EMERGENCY_NUMBER } from "@/lib/facilities";
import {
  AlertIcon,
  BabyIcon,
  ChatIcon,
  DotsIcon,
  GearIcon,
  HeartIcon,
  IdIcon,
  LeafIcon,
  LogoutIcon,
  MapPinIcon,
  PhoneIcon,
} from "./Icons";
import { Logo } from "./Logo";

type IconC = (p: React.SVGProps<SVGSVGElement>) => React.ReactElement;

const NAV: { href: string; key: StringKey; icon: IconC; exact?: boolean; sos?: boolean }[] = [
  { href: "/app", key: "today", icon: HeartIcon, exact: true },
  { href: "/app/guide", key: "ask", icon: ChatIcon },
  { href: "/app/sos", key: "sos", icon: AlertIcon, sos: true },
  { href: "/app/baby", key: "baby", icon: BabyIcon },
  { href: "/app/well", key: "well", icon: LeafIcon },
  { href: "/app/care", key: "care", icon: MapPinIcon },
  { href: "/app/pass", key: "pass", icon: IdIcon },
  { href: "/app/settings", key: "settings", icon: GearIcon },
];

const MORE_PATHS = ["/app/more", "/app/well", "/app/care", "/app/pass", "/app/settings"];

function isActive(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
}

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, profile, loading, profileLoading, configured, signOut } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (profileLoading) return;
    if (!profile || !profile.onboarded) router.replace("/onboarding");
  }, [loading, user, profileLoading, profile, router]);

  if (!configured) {
    return (
      <main className="ob-wrap">
        <div className="ob-card a-card">
          <h1 className="a-h1">Setup needed</h1>
          <p className="a-sub">
            Firebase keys are missing. Add them to <code>.env.local</code> (see <code>.env.example</code>) and restart the dev server.
          </p>
        </div>
      </main>
    );
  }

  if (loading || !user || profileLoading || !profile || !profile.onboarded) {
    return (
      <main className="ob-wrap" aria-busy="true" aria-live="polite">
        <div className="ob-card">
          <div className="ob-top">
            <Logo />
          </div>
          <div className="skel" style={{ height: 120, marginBottom: 16 }} />
          <div className="skel" style={{ height: 220 }} />
          <span className="sr-only" style={{ position: "absolute", left: -9999 }}>
            Loading your care space…
          </span>
        </div>
      </main>
    );
  }

  const lang = profile.language;
  const initial = (profile.displayName || user.email || "M").trim().charAt(0).toUpperCase();
  const firstName = (profile.displayName || "").split(" ")[0];

  const bottom = [NAV[0], NAV[1], NAV[2], NAV[3]];
  const moreActive = MORE_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));

  return (
    <div className="a-shell a-body">
      <aside className="a-side">
        <Logo href="/app" />
        <nav className="a-nav" aria-label="Main">
          {NAV.map((n) => {
            const Icon = n.icon;
            const active = isActive(pathname, n.href, n.exact);
            return (
              <Link key={n.href} href={n.href} className={n.sos ? "is-sos" : undefined} aria-current={active ? "page" : undefined}>
                <Icon width={22} height={22} />
                {n.key === "sos" ? "MamaSOS" : t(lang, n.key)}
              </Link>
            );
          })}
        </nav>
        <div className="a-side-foot">
          <a className="a-call" href={`tel:${EMERGENCY_NUMBER}`}>
            <PhoneIcon width={20} height={20} /> {t(lang, "emergency112")}
          </a>
          <div className="a-user">
            <span className="a-avatar" aria-hidden="true">
              {initial}
            </span>
            <span className="a-user-name">{firstName || user.email}</span>
            <button className="icon-btn" style={{ marginLeft: "auto", width: 38, height: 38 }} onClick={() => signOut().then(() => router.replace("/"))} aria-label={t(lang, "signOut")} title={t(lang, "signOut")}>
              <LogoutIcon width={18} height={18} />
            </button>
          </div>
        </div>
      </aside>

      <div>
        <header className="a-top">
          <Logo href="/app" size={32} />
          <a className="a-call" href={`tel:${EMERGENCY_NUMBER}`} aria-label="Call emergency number 112">
            <PhoneIcon width={18} height={18} /> 112
          </a>
        </header>
        <main className="a-main" id="main">
          <div className="a-page">{children}</div>
        </main>
      </div>

      <nav className="a-bottom" aria-label="Main">
        {bottom.map((n) => {
          const Icon = n.icon;
          const active = isActive(pathname, n.href, n.exact);
          if (n.sos) {
            return (
              <Link key={n.href} href={n.href} className="is-sos" aria-current={active ? "page" : undefined} aria-label="MamaSOS emergency check">
                <span className="sos-disc">
                  <Icon width={28} height={28} />
                </span>
                <span className="lbl">SOS</span>
              </Link>
            );
          }
          return (
            <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined}>
              <Icon width={24} height={24} />
              {t(lang, n.key)}
            </Link>
          );
        })}
        <Link href="/app/more" aria-current={moreActive ? "page" : undefined}>
          <DotsIcon width={24} height={24} />
          {t(lang, "more")}
        </Link>
      </nav>
    </div>
  );
}
