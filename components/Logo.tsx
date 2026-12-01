import type { SVGProps } from "react";

/**
 * MamaFirst mark: an “M” drawn as two rounded arches — a mother’s arms —
 * holding a small gold dot, her baby. Reads as a heart-like embrace.
 */
export function LogoMark({
  size = 36,
  ...props
}: { size?: number } & Omit<SVGProps<SVGSVGElement>, "width" | "height">) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role="img"
      aria-label="MamaFirst"
      {...props}
    >
      <rect width="64" height="64" rx="19" fill="#8a2a5c" />
      <path
        d="M17 46V29.500C17 22.500 20.600 18.500 25.500 18.500C30 18.500 32 22.500 32 27C32 22.500 34 18.500 38.500 18.500C43.400 18.500 47 22.500 47 29.500V46"
        fill="none"
        stroke="#fff8f1"
        strokeWidth="5.600"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="39.500" r="5.400" fill="#f2b134" />
    </svg>
  );
}

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className={light ? "wordmark light" : "wordmark"}>
      Mama<span>First</span>
    </span>
  );
}

export function Logo({ href = "/", light = false, size = 36 }: { href?: string; light?: boolean; size?: number }) {
  return (
    <a href={href} className="logo" aria-label="MamaFirst home">
      <LogoMark size={size} aria-hidden="true" role="presentation" />
      <Wordmark light={light} />
    </a>
  );
}
