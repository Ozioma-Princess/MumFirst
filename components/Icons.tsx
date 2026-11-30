import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Base({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const HeartIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 20.5C5.5 16 3 12.2 3 8.9 3 6.2 5.1 4.5 7.4 4.5c1.8 0 3.4 1 4.6 2.7 1.2-1.700 2.800-2.700 4.600-2.700C18.900 4.500 21 6.200 21 8.900c0 3.300-2.500 7.100-9 11.600Z" />
  </Base>
);

export const AlertIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3.5 2.500 20h19L12 3.500Z" />
    <path d="M12 10v4.500M12 17.500v.01" />
  </Base>
);

export const ChatIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 5.500h16v10.500H10.500L6 20v-4H4V5.500Z" />
    <path d="M8 10h8M8 13h5" />
  </Base>
);

export const BabyIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.500" />
    <path d="M9 10.500v.01M15 10.500v.01M9.500 14.500c.700.800 1.500 1.200 2.500 1.200s1.800-.400 2.500-1.200M12 3.500c-1 .8-1 2 .3 2.500" />
  </Base>
);

export const LeafIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 19c0-8 4-13.500 14-14 0 9-5 14-12.500 14.200" />
    <path d="M5 19c2-4 5-6.500 8-8" />
  </Base>
);

export const MapPinIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 21s7-6 7-11.500A7 7 0 0 0 5 9.500C5 15 12 21 12 21Z" />
    <circle cx="12" cy="9.500" r="2.500" />
  </Base>
);

export const UsersIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="9" cy="8.500" r="3.500" />
    <path d="M2.500 20c.500-3.500 3-5.500 6.500-5.500s6 2 6.500 5.500" />
    <path d="M16 5.200a3.500 3.500 0 0 1 0 6.600M18 14.800c2 .700 3.200 2.500 3.500 5.200" />
  </Base>
);

export const CircleIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="8" cy="9" r="3" />
    <circle cx="16.500" cy="9.500" r="2.500" />
    <path d="M2.500 19c.400-3 2.500-4.800 5.500-4.800s5.100 1.800 5.500 4.800M14.500 14.500c3-.5 6 1 7 4.500" />
  </Base>
);

export const MicIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3" />
  </Base>
);

export const IdIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2.500" />
    <circle cx="9" cy="11" r="2" />
    <path d="M6 16c.500-1.500 1.500-2 3-2s2.500.500 3 2M14.500 10h4M14.500 13.500h3" />
  </Base>
);

export const ShieldIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3 4.500 6v5.500c0 4.500 3.200 8 7.500 9.500 4.300-1.500 7.500-5 7.500-9.500V6L12 3Z" />
    <path d="m9 12 2.200 2.200L15.500 10" />
  </Base>
);

export const LockIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="4.500" y="10.500" width="15" height="10" rx="2.500" />
    <path d="M8 10.500V8a4 4 0 0 1 8 0v2.500M12 14.500v2" />
  </Base>
);

export const BookIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 5.500C4 4.700 4.700 4 5.500 4H11v16H5.500C4.700 20 4 19.300 4 18.500v-13Z" />
    <path d="M20 5.500c0-.800-.700-1.500-1.500-1.500H13v16h5.500c.800 0 1.500-.700 1.500-1.500v-13Z" />
  </Base>
);

export const SignalIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 19.500v-3M9 19.500v-7M14 19.500v-11M19 19.500V4.500" />
  </Base>
);

export const ArrowIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Base>
);

export const CheckIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="m5 12.500 4.500 4.500L19 7.500" />
  </Base>
);

export const PhoneIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 4.500c0 8.300 6.200 14.500 14.500 14.500l.500-3.800-4-1.500-1.800 1.800c-2.500-1-4.700-3.200-5.700-5.700L10.300 8.500 8.800 4.500 5 4.500Z" />
  </Base>
);

export const SyringeIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="m18 3 3 3M16 5l3 3M14.500 6.500 5 16l-1 4 4-1 9.500-9.500M10 11l3 3M7 14l3 3" />
  </Base>
);

export const SparkIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3.500v4M12 16.500v4M3.500 12h4M16.500 12h4M6 6l2.500 2.500M15.500 15.500 18 18M18 6l-2.500 2.500M8.500 15.500 6 18" />
  </Base>
);
