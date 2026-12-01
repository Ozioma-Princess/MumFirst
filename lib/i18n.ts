import type { Lang } from "./types";

/**
 * UI strings in English and Nigerian Pidgin. Pidgin wording is a first draft
 * and should be reviewed by native speakers before launch.
 */
const dict = {
  en: {
    today: "Today",
    ask: "Ask Mama",
    sos: "SOS",
    baby: "My Baby",
    well: "MamaWell",
    care: "Find Care",
    pass: "MamaPass",
    more: "More",
    settings: "Settings",
    hello: "Good day",
    todayCare: "Today’s care",
    reminders: "Coming up",
    noReminders: "Nothing due right now. Nice.",
    quick: "Quick actions",
    needHelp: "Something feels wrong?",
    needHelpSub: "Check symptoms with MamaSOS",
    askSub: "Ask a question about you or your baby",
    logFeed: "Log a feed",
    logDiaper: "Log a diaper",
    signOut: "Sign out",
    emergency112: "Call 112",
  },
  pcm: {
    today: "Today",
    ask: "Ask Mama",
    sos: "SOS",
    baby: "My Pikin",
    well: "MamaWell",
    care: "Find Clinic",
    pass: "MamaPass",
    more: "More",
    settings: "Settings",
    hello: "How you dey",
    todayCare: "Wetin to do today",
    reminders: "Wetin dey come",
    noReminders: "Nothing dey due now. E good.",
    quick: "Quick quick",
    needHelp: "Something no dey right?",
    needHelpSub: "Check wetin dey worry you with MamaSOS",
    askSub: "Ask question about you or your pikin",
    logFeed: "Write feed",
    logDiaper: "Write diaper",
    signOut: "Sign out",
    emergency112: "Call 112",
  },
} as const;

export type StringKey = keyof (typeof dict)["en"];

export function t(lang: Lang | undefined, key: StringKey): string {
  return (dict[lang ?? "en"] ?? dict.en)[key];
}
