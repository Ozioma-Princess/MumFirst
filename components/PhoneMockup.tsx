import { AlertIcon, BabyIcon, CheckIcon, SyringeIcon } from "./Icons";

/** Illustrative preview of the “My Today” screen. Decorative only. */
export function PhoneMockup() {
  return (
    <figure className="phone-wrap" aria-label="Illustrative preview of the MamaFirst My Today screen">
      <div className="phone" aria-hidden="true">
        <div className="phone-notch" />
        <div className="phone-screen">
          <p className="ph-hello">Good morning, Ada</p>
          <div className="ph-age">
            <span className="ph-age-icon">
              <BabyIcon width={22} height={22} />
            </span>
            <div>
              <p className="ph-age-label">Your baby is</p>
              <p className="ph-age-value">3 weeks, 2 days old</p>
            </div>
          </div>

          <p className="ph-section">Today&rsquo;s care</p>
          <ul className="ph-list">
            <li className="done">
              <span className="ph-check">
                <CheckIcon width={14} height={14} strokeWidth={2.5} />
              </span>
              Log baby&rsquo;s feeds
            </li>
            <li className="done">
              <span className="ph-check">
                <CheckIcon width={14} height={14} strokeWidth={2.5} />
              </span>
              Wet &amp; dirty diapers
            </li>
            <li>
              <span className="ph-check" />
              Your own check-in
            </li>
          </ul>

          <div className="ph-reminder">
            <SyringeIcon width={18} height={18} />
            <div>
              <p className="ph-reminder-title">Immunization reminder</p>
              <p className="ph-reminder-sub">Coming up this week</p>
            </div>
          </div>

          <div className="ph-sos">
            <AlertIcon width={18} height={18} />
            Something feels wrong? MamaSOS
          </div>
        </div>
      </div>
      <figcaption className="phone-caption">Illustrative preview</figcaption>
    </figure>
  );
}
