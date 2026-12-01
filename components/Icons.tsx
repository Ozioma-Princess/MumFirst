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

export const GearIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800" />
  </Base>
);
export const DotsIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="5.500" cy="12" r="1.400" />
    <circle cx="12" cy="12" r="1.400" />
    <circle cx="18.500" cy="12" r="1.400" />
  </Base>
);
export const SendIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 12 20 4l-4 16-4.500-6.500L4 12Z" />
    <path d="m11.500 13.500 4-4" />
  </Base>
);
export const VolumeIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4v-5Z" />
    <path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11" />
  </Base>
);
export const PlusIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 5v14M5 12h14" />
  </Base>
);
export const TrashIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l.8 12.500h9.400L17.500 7M10 11v5M14 11v5" />
  </Base>
);
export const LogoutIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M10 4.500H5.500v15H10M14.500 8l4 4-4 4M18.500 12H9.500" />
  </Base>
);
export const ShareIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="6" cy="12" r="2.500" />
    <circle cx="17.500" cy="6" r="2.500" />
    <circle cx="17.500" cy="18" r="2.500" />
    <path d="m8.200 10.800 7.100-3.600M8.200 13.200l7.100 3.600" />
  </Base>
);
export const ChevronIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="m9 5 7 7-7 7" />
  </Base>
);
export const MoonIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500Z" />
  </Base>
);
export const DropIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3.500s6 6.200 6 10.500a6 6 0 0 1-12 0c0-4.300 6-10.500 6-10.500Z" />
  </Base>
);
export const BottleIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M10 3.500h4v3M8.500 6.500h7l1 3v10a1.500 1.500 0 0 1-1.500 1.500H9A1.500 1.500 0 0 1 7.500 19.500v-10l1-3Z" />
    <path d="M7.500 12.500h9M7.500 16h9" />
  </Base>
);
export const RulerIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="m3.500 15.500 12-12 5 5-12 12-5-5Z" />
    <path d="m7.500 11.500 2 2M10.500 8.500l2 2M13.500 5.500l2 2" />
  </Base>
);
export const DownloadIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 4v11M7.500 11 12 15.500 16.500 11M5 19.500h14" />
  </Base>
);
export const ClockIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.500" />
    <path d="M12 7.500V12l3 2" />
  </Base>
);
export const EyeIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5-9.5-6.5-9.5-6.5Z" />
    <circle cx="12" cy="12" r="3" />
  </Base>
);
export const EyeOffIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M3 3l18 18" />
    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
    <path d="M9.9 5.7A10.4 10.4 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16.8 16.8 0 0 1-4.1 4.6" />
    <path d="M6.6 6.6A16.8 16.8 0 0 0 2.5 12s3.5 6.5 9.5 6.5a10.4 10.4 0 0 0 4.3-.9" />
  </Base>
);
export const GoogleIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" {...p}>
    <path fill="#4285F4" d="M21.600 12.230c0-.700-.060-1.370-.180-2.020H12v3.820h5.380a4.600 4.600 0 0 1-2 3.020v2.510h3.230c1.890-1.740 2.990-4.300 2.990-7.330Z" />
    <path fill="#34A853" d="M12 22c2.700 0 4.960-.900 6.610-2.420l-3.230-2.510c-.900.600-2.040.960-3.380.960-2.600 0-4.810-1.760-5.600-4.120H3.060v2.590A10 10 0 0 0 12 22Z" />
    <path fill="#FBBC05" d="M6.400 13.910a6 6 0 0 1 0-3.820V7.500H3.060a10 10 0 0 0 0 9l3.340-2.590Z" />
    <path fill="#EA4335" d="M12 5.980c1.470 0 2.790.510 3.830 1.500l2.870-2.870C16.950 3.010 14.700 2 12 2A10 10 0 0 0 3.060 7.500L6.400 10.090C7.190 7.730 9.400 5.980 12 5.980Z" />
  </svg>
);
