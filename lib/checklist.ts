import type { Profile } from "./types";
import { ageInDays, gestation } from "./dates";

export interface CheckItem {
  id: string;
  text: string;
  hint?: string;
  href?: string;
}

/** Daily care checklist, generated from the mother's stage and the baby's age. */
export function dailyChecklist(profile: Profile, now: Date = new Date()): CheckItem[] {
  if (profile.stage === "pregnant") {
    const g = gestation(profile.dueDate, now);
    const items: CheckItem[] = [
      { id: "preg-meds", text: "Take your supplements exactly as your health worker prescribed" },
      { id: "preg-food", text: "Eat balanced meals and drink enough clean water" },
      { id: "preg-rest", text: "Rest, and tell someone if you feel unwell" },
    ];
    if (g && g.weeks >= 28) {
      items.push({
        id: "preg-move",
        text: "Notice your baby’s movements today",
        hint: "If movements slow down or stop, go to a health facility the same day.",
        href: "/app/sos",
      });
    }
    if (g && g.weeks >= 34) {
      items.push({ id: "preg-bag", text: "Check your hospital bag and how you will get to the facility" });
    }
    items.push({ id: "preg-wellbeing", text: "Check in with how you are feeling", href: "/app/well" });
    return items;
  }

  const age = ageInDays(profile.baby?.dob, now) ?? 0;
  const items: CheckItem[] = [
    { id: "pp-feeds", text: "Feed baby on demand and log feeds", href: "/app/baby" },
    { id: "pp-diapers", text: "Check wet and dirty diapers", href: "/app/baby" },
    { id: "pp-hands", text: "Wash your hands before handling baby" },
    { id: "pp-sleep", text: "Lay baby on their back to sleep, on a firm surface" },
  ];
  if (age <= 28) {
    items.push({ id: "pp-cord", text: "Keep the cord stump clean and dry — don’t apply anything to it" });
    items.push({ id: "pp-skin", text: "Skin-to-skin cuddles" });
  }
  if (age >= 180) {
    items.push({ id: "pp-food", text: "Offer soft, mashed family foods alongside breastmilk" });
  }
  items.push({ id: "pp-self", text: "Eat, drink water and rest when baby rests" });
  items.push({ id: "pp-checkin", text: "Do your own check-in — how are you feeling?", href: "/app/well" });
  return items;
}
