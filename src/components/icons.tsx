import type { ReactNode, SVGProps } from "react";
import type { GlyphName } from "@/data/catalog";

type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & { size?: number };

function Icon({
  size = 24,
  strokeWidth = 1.9,
  children,
  ...props
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

/** A 24×24 stroke icon from raw path data. */
export function PathIcon({ d, ...props }: IconProps & { d: string }) {
  return (
    <Icon {...props}>
      <path d={d} />
    </Icon>
  );
}

export const SearchIcon = (props: IconProps) => (
  <PathIcon d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.6-3.6" {...props} />
);

export const CloseIcon = (props: IconProps) => (
  <PathIcon d="M6 6l12 12M18 6L6 18" {...props} />
);

export const MoonIcon = (props: IconProps) => (
  <PathIcon d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" {...props} />
);

export const SunIcon = (props: IconProps) => (
  <PathIcon
    d="M12 4V2M12 22v-2M4 12H2M22 12h-2M6 6 4.6 4.6M19.4 19.4 18 18M6 18l-1.4 1.4M19.4 4.6 18 6M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z"
    {...props}
  />
);

export const CartIcon = (props: IconProps) => (
  <Icon strokeWidth={2} {...props}>
    <path d="M3 4h2l2.4 11h11l2-8H6.2" />
    <circle cx="9" cy="20" r="1.5" />
    <circle cx="18" cy="20" r="1.5" />
  </Icon>
);

export const ArrowRightIcon = (props: IconProps) => (
  <PathIcon d="M5 12h14M13 6l6 6-6 6" {...props} />
);

export const ChevronLeftIcon = (props: IconProps) => (
  <PathIcon d="M15 6l-6 6 6 6" {...props} />
);

export const ChevronRightIcon = (props: IconProps) => (
  <PathIcon d="M9 6l6 6-6 6" {...props} />
);

export const CheckIcon = (props: IconProps) => (
  <PathIcon d="M5 12.5l4.5 4.5L19 7.5" {...props} />
);

export const AlertIcon = (props: IconProps) => (
  <PathIcon d="M12 6v7M12 17.5h.01" {...props} />
);

export const FacebookIcon = (props: IconProps) => (
  <PathIcon
    d="M14 8h2.5V4.5H14A3.5 3.5 0 0 0 10.5 8v2.5H8V14h2.5v6H14v-6h2.5l.5-3.5h-3V8z"
    {...props}
  />
);

export const InstagramIcon = (props: IconProps) => (
  <Icon {...props}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <path d="M17.2 6.8h.01" />
  </Icon>
);

export const YouTubeIcon = (props: IconProps) => (
  <Icon {...props}>
    <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
    <path d="M10 9.2v5.6l4.8-2.8z" />
  </Icon>
);

export const TikTokIcon = (props: IconProps) => (
  <PathIcon
    d="M14.5 3.5v11a3.75 3.75 0 1 1-3.75-3.75M14.5 3.5a4.75 4.75 0 0 0 4.75 4.75"
    {...props}
  />
);

export const PhoneIcon = (props: IconProps) => (
  <PathIcon
    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"
    {...props}
  />
);

export const HeartIcon = (props: IconProps) => (
  <PathIcon d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" {...props} />
);

export const CompareIcon = (props: IconProps) => (
  <PathIcon d="M8 4v16M16 4v16M4 8h8M12 16h8" {...props} />
);

export const ShareIcon = (props: IconProps) => (
  <PathIcon d="M12 4v11M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" {...props} />
);

export const BellIcon = (props: IconProps) => (
  <PathIcon d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20a2 2 0 0 0 4 0" {...props} />
);

export const TruckIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
    <circle cx="7" cy="18" r="1.8" />
    <circle cx="17" cy="18" r="1.8" />
  </Icon>
);

export const ShieldIcon = (props: IconProps) => (
  <PathIcon d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6zM9 12l2 2 4-4" {...props} />
);

export const ReturnIcon = (props: IconProps) => (
  <PathIcon d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" {...props} />
);

export const MinusIcon = (props: IconProps) => <PathIcon d="M5 12h14" {...props} />;

export const PlusIcon = (props: IconProps) => <PathIcon d="M12 5v14M5 12h14" {...props} />;

export const TrashIcon = (props: IconProps) => (
  <PathIcon d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" {...props} />
);

export const FilterIcon = (props: IconProps) => (
  <PathIcon d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4" {...props} />
);

export const StoreIcon = (props: IconProps) => (
  <PathIcon d="M4 9l1.5-5h13L20 9M4 9h16v11H4zM4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M10 20v-5h4v5" {...props} />
);

export const ClockIcon = (props: IconProps) => (
  <PathIcon d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2" {...props} />
);

export const LinkIcon = (props: IconProps) => (
  <PathIcon d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" {...props} />
);

export const BoltIcon = (props: IconProps) => <PathIcon d="M13 3L5 14h6l-1 7 8-11h-6z" {...props} />;

export const ChevronDownIcon = (props: IconProps) => <PathIcon d="M6 9l6 6 6-6" {...props} />;

export const ChevronUpIcon = (props: IconProps) => <PathIcon d="M6 15l6-6 6 6" {...props} />;

/** A link that leaves the site. */
export const ExternalIcon = (props: IconProps) => (
  <PathIcon d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" {...props} />
);

/** A speed dial: the FPS calculator. */
export const GaugeIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M5 18a8.5 8.5 0 1 1 14 0M12 13.5l3.5-4.5" />
    <circle cx="12" cy="13.5" r="1.3" />
  </Icon>
);

// ── Admin ────────────────────────────────────────────────────────────

export const OverviewIcon = (props: IconProps) => (
  <PathIcon d="M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z" {...props} />
);

export const BoxIcon = (props: IconProps) => (
  <PathIcon d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" {...props} />
);

export const ReceiptIcon = (props: IconProps) => (
  <PathIcon d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" {...props} />
);

export const ImageIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 5h16v14H4zM4 16l4.5-4.5 4 4 3-3L20 17" />
    <circle cx="9" cy="9.5" r="1.4" />
  </Icon>
);

export const LogoutIcon = (props: IconProps) => (
  <PathIcon d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" {...props} />
);

export const EditIcon = (props: IconProps) => (
  <PathIcon d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" {...props} />
);

export const CopyIcon = (props: IconProps) => (
  <PathIcon d="M9 9h11v11H9zM5 15H4V4h11v1" {...props} />
);

export const UploadIcon = (props: IconProps) => (
  <PathIcon d="M12 16V4M7 9l5-5 5 5M4 17v3h16v-3" {...props} />
);

export const MenuIcon = (props: IconProps) => <PathIcon d="M4 7h16M4 12h16M4 17h16" {...props} />;

export const UserIcon = (props: IconProps) => (
  <PathIcon d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0" {...props} />
);

const categoryGlyphs: Record<GlyphName, ReactNode> = {
  mouse: (
    <>
      <rect x="20" y="8" width="24" height="44" rx="12" />
      <path d="M32 8v16" />
    </>
  ),
  keyboard: (
    <>
      <rect x="6" y="20" width="52" height="24" rx="6" />
      <path d="M14 28h4M24 28h4M34 28h4M44 28h6M18 36h28" />
    </>
  ),
  headset: (
    <>
      <path d="M14 38v-6a18 18 0 0 1 36 0v6" />
      <rect x="10" y="36" width="10" height="16" rx="4" />
      <rect x="44" y="36" width="10" height="16" rx="4" />
    </>
  ),
  monitor: (
    <>
      <rect x="8" y="10" width="48" height="32" rx="5" />
      <path d="M32 42v10M22 52h20" />
    </>
  ),
  pc: (
    <>
      <rect x="20" y="6" width="24" height="52" rx="5" />
      <circle cx="32" cy="44" r="5" />
      <path d="M26 16h12M26 22h12" />
    </>
  ),
  cpu: (
    <>
      <rect x="16" y="16" width="32" height="32" rx="4" />
      <rect x="25" y="25" width="14" height="14" rx="2" />
      <path d="M24 8v8M32 8v8M40 8v8M24 48v8M32 48v8M40 48v8M8 24h8M8 32h8M8 40h8M48 24h8M48 32h8M48 40h8" />
    </>
  ),
  gpu: (
    <>
      <rect x="6" y="18" width="52" height="26" rx="4" />
      <circle cx="22" cy="31" r="7" />
      <circle cx="42" cy="31" r="7" />
      <path d="M12 44v6h16v-6" />
    </>
  ),
  motherboard: (
    <>
      <rect x="10" y="8" width="44" height="48" rx="4" />
      <rect x="18" y="16" width="14" height="14" rx="2" />
      <path d="M40 16v22M46 16v22M18 40h16M18 47h16" />
    </>
  ),
  ram: (
    <>
      <rect x="6" y="20" width="52" height="18" rx="3" />
      <path d="M14 26v6M22 26v6M30 26v6M38 26v6M46 26v6M10 38v6M18 38v6M30 38v6M42 38v6M54 38v6" />
    </>
  ),
  storage: (
    <>
      <rect x="8" y="22" width="48" height="20" rx="3" />
      <rect x="16" y="27" width="12" height="10" rx="1.5" />
      <path d="M34 28h12M34 36h8M56 27v10" />
    </>
  ),
  psu: (
    <>
      <rect x="8" y="14" width="48" height="36" rx="4" />
      <circle cx="26" cy="32" r="10" />
      <path d="M26 22v20M16 32h20M44 22h6M44 28h6" />
    </>
  ),
  cooler: (
    <>
      <circle cx="32" cy="32" r="22" />
      <circle cx="32" cy="32" r="5" />
      <path d="M32 27c0-8 4-12 10-12M37 32c8 0 12 4 12 10M32 37c0 8-4 12-10 12M27 32c-8 0-12-4-12-10" />
    </>
  ),
  case: (
    <>
      <rect x="18" y="6" width="28" height="52" rx="4" />
      <path d="M24 14h16M24 20h16M26 52h12" />
      <circle cx="32" cy="38" r="6" />
    </>
  ),
};

/** The 64×64 category line drawings, used wherever a photo is missing. */
export function CategoryGlyph({
  name,
  size = 64,
  strokeWidth = 3,
  ...props
}: IconProps & { name: GlyphName }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      {...props}
    >
      {categoryGlyphs[name]}
    </svg>
  );
}
