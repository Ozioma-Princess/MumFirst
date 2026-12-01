"use client";

import Link from "next/link";
import { useProfile } from "@/lib/auth-context";
import { t } from "@/lib/i18n";
import { ChevronIcon, GearIcon, IdIcon, LeafIcon, MapPinIcon } from "@/components/Icons";

export default function MorePage() {
  const profile = useProfile();
  const lang = profile.language;
  const items = [
    { href: "/app/well", icon: <LeafIcon />, title: t(lang, "well"), sub: "Private mood check-ins and recovery" },
    { href: "/app/care", icon: <MapPinIcon />, title: t(lang, "care"), sub: "Hospitals, clinics and emergency contacts" },
    { href: "/app/pass", icon: <IdIcon />, title: t(lang, "pass"), sub: "Your health record and summary to share" },
    { href: "/app/settings", icon: <GearIcon />, title: t(lang, "settings"), sub: "Profile, language, your data" },
  ];
  return (
    <div>
      <div className="a-head">
        <h1 className="a-h1">{t(lang, "more")}</h1>
      </div>
      <nav className="more-list" aria-label="More">
        {items.map((i) => (
          <Link key={i.href} href={i.href}>
            <span className="icon-chip">{i.icon}</span>
            <span>
              {i.title}
              <span className="sub">{i.sub}</span>
            </span>
            <ChevronIcon className="chev" width={20} height={20} />
          </Link>
        ))}
      </nav>
    </div>
  );
}
