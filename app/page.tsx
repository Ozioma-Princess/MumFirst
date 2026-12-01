import type { ReactNode } from "react";
import {
  AlertIcon,
  ArrowIcon,
  BabyIcon,
  BookIcon,
  ChatIcon,
  CheckIcon,
  CircleIcon,
  HeartIcon,
  IdIcon,
  LeafIcon,
  LockIcon,
  MapPinIcon,
  MicIcon,
  ShieldIcon,
  SignalIcon,
  UsersIcon,
} from "@/components/Icons";
import { PhoneMockup } from "@/components/PhoneMockup";
import { Reveal } from "@/components/Reveal";
import { Logo } from "@/components/Logo";

/* ───────────────────────── content ───────────────────────── */

const problems = [
  "Hard to find reliable guidance between antenatal and postnatal visits",
  "Conflicting advice from relatives, social media and informal sources",
  "Difficulty telling expected changes from real danger signs",
  "Delays in reaching care when something is urgent",
  "Postpartum anxiety, depression, exhaustion and isolation",
  "Barriers of language, literacy, cost and connectivity",
];

const coreModules = [
  {
    name: "My Today",
    tag: "Dashboard",
    icon: <HeartIcon />,
    text: "Your baby’s age, your recovery stage, today’s care checklist and upcoming reminders — in one calm screen.",
  },
  {
    name: "MamaSOS",
    tag: "Emergency triage",
    icon: <AlertIcon />,
    text: "Report symptoms by tapping, typing or voice. Clear follow-up questions, then a clear next step: guidance, a professional review, or emergency care.",
    featured: true,
  },
  {
    name: "MamaGuide",
    tag: "Ask Mama",
    icon: <ChatIcon />,
    text: "Ask questions about pregnancy, feeding, recovery and newborn care. Answers come from an approved clinical knowledge base, with sources shown.",
  },
  {
    name: "MamaWell",
    tag: "Mother’s wellbeing",
    icon: <LeafIcon />,
    text: "Track your own recovery and take private mood check-ins. Support is offered without judgement, and referral is always available.",
  },
  {
    name: "MamaConnect",
    tag: "Find care",
    icon: <MapPinIcon />,
    text: "Verified clinics and hospitals with contact details, services and one-touch calling — so you know where to go and who to call.",
  },
];

const alsoModules = [
  { name: "My Baby", icon: <BabyIcon />, text: "Feeding, sleep, diapers, growth and an immunization calendar based on approved Nigerian schedules." },
  { name: "Omugwo Mode", icon: <UsersIcon />, text: "Invite husband and family with role-based access. You decide what each person sees." },
  { name: "MamaCircle", icon: <CircleIcon />, text: "A moderated community of mothers, with anonymous options and nurse-led Q&A sessions." },
  { name: "MamaVoice", icon: <MicIcon />, text: "English and Nigerian Pidgin first, with Igbo, Yoruba and Hausa on the way. Voice and low-data friendly." },
  { name: "MamaPass", icon: <IdIcon />, text: "Your maternal and baby record, ready for any clinic visit or emergency — shared only with your consent." },
];

const journey = [
  { title: "Register", text: "Create your profile, choose your language and share your pregnancy or birth details." },
  { title: "Personalise", text: "MamaFirst builds your care plan, milestones, reminders and dashboard." },
  { title: "Everyday support", text: "Track care activities and ask MamaGuide whenever you’re unsure." },
  { title: "Spot risk", text: "MamaSOS checks what you report against clinician-approved rules." },
  { title: "Get help fast", text: "If it’s needed, you get emergency instructions or a professional referral." },
  { title: "Postpartum care", text: "MamaWell and My Baby keep supporting you and your newborn." },
  { title: "First birthday", text: "A care summary helps you move on to ongoing child healthcare." },
];

const trust = [
  { icon: <BookIcon />, title: "Grounded in approved sources", text: "Health answers are drawn from a controlled, reviewed knowledge base — not invented. If it isn’t supported, MamaFirst says so and refers you." },
  { icon: <ShieldIcon />, title: "No diagnosing, no prescribing", text: "MamaFirst educates and guides. It never diagnoses a condition, prescribes medicine, or tells a mother to delay emergency care." },
  { icon: <LockIcon />, title: "Private by default", text: "Encrypted data, clear consent for sharing, and mood check-ins that stay hidden from caregivers unless you decide otherwise." },
  { icon: <SignalIcon />, title: "Built for real life", text: "Simple words, clear icons, voice support and low-data design, so essential help works on a weak connection." },
];

const partners = [
  { who: "Clinics & hospitals", how: "Verified listings, referral coordination and authorised digital service integrations." },
  { who: "HMOs & insurers", how: "Sponsored maternal support programmes for their members." },
  { who: "NGOs & donors", how: "Funding access and deployment in underserved communities." },
  { who: "Government & public health", how: "Partnerships for distribution and public health programmes." },
];

const faqs = [
  {
    q: "Does MamaFirst replace my doctor or midwife?",
    a: "No. MamaFirst helps you understand your care needs, recognise warning signs and reach professional support sooner. It never replaces doctors, nurses or hospitals.",
  },
  {
    q: "How does MamaFirst know when something is an emergency?",
    a: "A separate, clinician-reviewed rules engine checks reported symptoms against predefined danger signs. The AI assistant can explain, but it can never override a red-flag rule.",
  },
  {
    q: "Is my information private?",
    a: "Your data is encrypted, access is permission-based, and you choose what family members can see. Mood check-ins are private by default.",
  },
  {
    q: "Which languages does it support?",
    a: "English and Nigerian Pidgin to begin with. The system is designed so Igbo, Yoruba and Hausa can be added.",
  },
  {
    q: "Will it cost me anything?",
    a: "Essential maternal and newborn safety information, emergency warnings and basic tracking are meant to stay free for mothers. Sponsorship never influences triage, medical content or referrals.",
  },
];

/* ───────────────────────── small pieces ───────────────────────── */

function SectionHead({
  eyebrow,
  title,
  lead,
  center,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: string;
  center?: boolean;
}) {
  return (
    <div className={center ? "section-head center" : "section-head"}>
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {lead ? <p className="lead">{lead}</p> : null}
    </div>
  );
}

/* ───────────────────────── page ───────────────────────── */

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <header className="site-header" id="top">
        <div className="container nav">
          <Logo />
          <nav aria-label="Primary" className="nav-links">
            <a href="#features">Features</a>
            <a href="#safety">Safety</a>
            <a href="#journey">How it works</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="nav-actions">
            <a href="/login" className="btn-link">
              Sign in
            </a>
            <a href="/signup" className="btn btn-primary btn-sm">
              Get started
            </a>
          </div>
        </div>
      </header>

      <main id="main">
        {/* HERO */}
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="pill">
                <span className="pill-dot" /> For first-time mothers in Nigeria
              </p>
              <h1>
                Your First Baby.
                <br />
                <span className="accent">Your First Guide.</span>
              </h1>
              <p className="hero-lead">
                MamaFirst walks with you from pregnancy through childbirth, postpartum recovery and
                your baby&rsquo;s first birthday — with trusted guidance, daily tracking and a fast
                path to help when something doesn&rsquo;t feel right.
              </p>
              <div className="hero-cta">
                <a href="/signup" className="btn btn-primary">
                  Create your free account <ArrowIcon width={18} height={18} />
                </a>
                <a href="#safety" className="btn btn-ghost">
                  How we keep you safe
                </a>
              </div>
              <ul className="hero-points" aria-label="Highlights">
                <li>
                  <CheckIcon width={18} height={18} /> English &amp; Nigerian Pidgin
                </li>
                <li>
                  <CheckIcon width={18} height={18} /> Designed for low data
                </li>
                <li>
                  <CheckIcon width={18} height={18} /> Never replaces your doctor
                </li>
              </ul>
            </div>

            <div className="hero-visual">
              <PhoneMockup />
            </div>
          </div>
        </section>

        {/* PROBLEM */}
        <section className="section section-band" aria-labelledby="problem-title">
          <div className="container problem-grid">
            <Reveal>
              <SectionHead
                eyebrow="The gap"
                title={
                  <span id="problem-title">
                    The weeks between appointments are the hardest.
                  </span>
                }
                lead="Many first-time mothers leave the facility without continuous support. Questions about feeding, sleep, symptoms and their own recovery pile up — and the answers they find are often conflicting."
              />
            </Reveal>
            <Reveal delay={80}>
              <ul className="problem-list">
                {problems.map((p) => (
                  <li key={p}>
                    <span className="problem-dot" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <div className="container">
            <Reveal>
              <p className="gap-line">
                MamaFirst is built for that gap: <strong>continuous, accessible, locally relevant
                support</strong> that looks after both the mother&rsquo;s health and the
                baby&rsquo;s.
              </p>
            </Reveal>
          </div>
        </section>

        {/* FEATURES */}
        <section className="section" id="features" aria-labelledby="features-title">
          <div className="container">
            <Reveal>
              <SectionHead
                center
                eyebrow="One companion, five essentials"
                title={<span id="features-title">Everything you need, in one place</span>}
                lead="Mother and baby, together in one journey — with early recognition of danger signs and a clear path to human healthcare."
              />
            </Reveal>

            <div className="module-grid">
              {coreModules.map((m, i) => (
                <Reveal key={m.name} delay={i * 60} className={m.featured ? "span-2" : ""}>
                  <article className={m.featured ? "module-card featured" : "module-card"}>
                    <span className="icon-chip">{m.icon}</span>
                    <p className="module-tag">{m.tag}</p>
                    <h3>{m.name}</h3>
                    <p>{m.text}</p>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal>
              <div className="also">
                <h3 className="also-title">And as your journey grows</h3>
                <ul className="also-grid">
                  {alsoModules.map((m) => (
                    <li key={m.name} className="also-item">
                      <span className="icon-chip small">{m.icon}</span>
                      <div>
                        <h4>{m.name}</h4>
                        <p>{m.text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </section>

        {/* SAFETY / TRIAGE */}
        <section className="section section-navy" id="safety" aria-labelledby="safety-title">
          <div className="container">
            <Reveal>
              <SectionHead
                eyebrow="MamaSOS"
                title={<span id="safety-title">Clear next steps when it matters most</span>}
                lead="Tell MamaSOS what you’re noticing. It asks the right follow-up questions, checks your answers against clinician-approved rules, and shows you exactly what to do next."
              />
            </Reveal>

            <div className="triage-grid">
              <Reveal>
                <article className="triage green">
                  <p className="triage-level">
                    <span className="triage-swatch" /> Green
                  </p>
                  <h3>General guidance</h3>
                  <p>Helpful information, what to keep an eye on, and clear instructions on when to seek care.</p>
                </article>
              </Reveal>
              <Reveal delay={70}>
                <article className="triage yellow">
                  <p className="triage-level">
                    <span className="triage-swatch" /> Yellow
                  </p>
                  <h3>See a professional</h3>
                  <p>A timely assessment by a qualified healthcare professional, with a referral pathway to get you there.</p>
                </article>
              </Reveal>
              <Reveal delay={140}>
                <article className="triage red">
                  <p className="triage-level">
                    <span className="triage-swatch" /> Red
                  </p>
                  <h3>Emergency</h3>
                  <p>Urgent instructions, immediate hospital care recommended, plus emergency contacts and facility options.</p>
                </article>
              </Reveal>
            </div>

            <Reveal>
              <div className="rule-box">
                <span className="rule-icon">
                  <ShieldIcon width={26} height={26} />
                </span>
                <div>
                  <h3>The AI explains. The rules decide.</h3>
                  <p>
                    Emergency detection never relies on AI alone. An independent, clinician-reviewed
                    rules engine detects predefined danger signs and controls escalation —{" "}
                    <strong>AI output can never override a red-flag rule.</strong>
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* JOURNEY */}
        <section className="section" id="journey" aria-labelledby="journey-title">
          <div className="container">
            <Reveal>
              <SectionHead
                center
                eyebrow="How it works"
                title={<span id="journey-title">With you from the first scan to the first birthday</span>}
              />
            </Reveal>
            <ol className="journey">
              {journey.map((s, i) => (
                <li key={s.title}>
                  <Reveal delay={i * 40}>
                    <div className="step">
                      <span className="step-num" aria-hidden="true">
                        {i + 1}
                      </span>
                      <div>
                        <h3>{s.title}</h3>
                        <p>{s.text}</p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FAMILY + LANGUAGE */}
        <section className="section section-band" aria-labelledby="family-title">
          <div className="container duo">
            <Reveal>
              <article className="duo-card">
                <span className="icon-chip">
                  <UsersIcon />
                </span>
                <h2 id="family-title" className="h3-like">
                  Family helps. You stay in control.
                </h2>
                <p>
                  With Omugwo Mode, invite your husband or trusted family and give each person only
                  the access you choose. They get practical reminders and safe newborn-care
                  information.
                </p>
                <p className="callout">
                  <LockIcon width={18} height={18} />
                  Your private mood check-ins and sensitive medical details are never visible to
                  caregivers by default.
                </p>
              </article>
            </Reveal>
            <Reveal delay={90}>
              <article className="duo-card">
                <span className="icon-chip">
                  <MicIcon />
                </span>
                <h2 className="h3-like">Speaks the way you do</h2>
                <p>
                  Simple wording, clear icons and short instructions — with voice input and
                  text-to-speech where supported. Essential information is designed to work even
                  when data is limited.
                </p>
                <ul className="lang-chips" aria-label="Languages">
                  <li className="on">English</li>
                  <li className="on">Nigerian Pidgin</li>
                  <li>Igbo · soon</li>
                  <li>Yoruba · soon</li>
                  <li>Hausa · soon</li>
                </ul>
              </article>
            </Reveal>
          </div>
        </section>

        {/* TRUST */}
        <section className="section" aria-labelledby="trust-title">
          <div className="container">
            <Reveal>
              <SectionHead
                center
                eyebrow="Trust &amp; safety"
                title={<span id="trust-title">Built to be trusted with something this important</span>}
              />
            </Reveal>
            <div className="trust-grid">
              {trust.map((t, i) => (
                <Reveal key={t.title} delay={i * 60}>
                  <article className="trust-card">
                    <span className="icon-chip">{t.icon}</span>
                    <h3>{t.title}</h3>
                    <p>{t.text}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* PARTNERS */}
        <section className="section section-band" aria-labelledby="partners-title">
          <div className="container partners">
            <Reveal>
              <SectionHead
                eyebrow="Partners"
                title={<span id="partners-title">Free for mothers. Sustained by partners.</span>}
                lead="Essential safety information, emergency warnings and basic tracking should stay free for every mother. Partnerships help us grow and reach more communities — without ever influencing triage, medical content or emergency referrals."
              />
            </Reveal>
            <Reveal delay={80}>
              <ul className="partner-list">
                {partners.map((p) => (
                  <li key={p.who}>
                    <h3>{p.who}</h3>
                    <p>{p.how}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* FAQ */}
        <section className="section" id="faq" aria-labelledby="faq-title">
          <div className="container narrow">
            <Reveal>
              <SectionHead center eyebrow="FAQ" title={<span id="faq-title">Questions, answered</span>} />
            </Reveal>
            <div className="faq">
              {faqs.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="cta" id="start" aria-labelledby="cta-title">
          <div className="container cta-inner">
            <Reveal>
              <p className="eyebrow on-dark">Join MamaFirst</p>
              <h2 id="cta-title">Because every mother deserves support.</h2>
              <p className="lead on-dark">
                A world where no first-time mother has to navigate pregnancy, childbirth and
                newborn care alone. Start free today.
              </p>
              <div className="cta-buttons">
                <a href="/signup" className="btn btn-light">
                  Create your free account <ArrowIcon width={18} height={18} />
                </a>
                <a href="/login" className="btn btn-outline-light">
                  I already have an account
                </a>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <Logo light />
            <p className="footer-tag">Your First Baby. Your First Guide.</p>
          </div>
          <p className="disclaimer">
            <strong>Important:</strong> MamaFirst provides health education and navigation support.
            It does not diagnose conditions, prescribe medication or replace doctors, nurses or
            hospitals. If you think you or your baby may be in danger, go to the nearest hospital or
            call your local emergency number immediately.
          </p>
        </div>
        <div className="container footer-base">
          <p>© {new Date().getFullYear()} MamaFirst. Hackathon prototype.</p>
        </div>
      </footer>
    </>
  );
}
