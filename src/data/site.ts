/**
 * Site-wide content and settings. Products and categories live in
 * `catalog.ts`.
 */

import { FPS_CALCULATOR_URL } from "@/lib/external-tools";

export type NavItem = {
  label: string;
  href: string;
  /** Path data for a 24×24 stroke icon. */
  icon: string;
  /** Shows the number of saved items as a badge. */
  countsWishlist?: boolean;
  /** Hovering opens the category menu (desktop). */
  megaMenu?: boolean;
};

export const navItems: NavItem[] = [
  {
    label: "Нүүр",
    href: "/",
    icon: "M4 11l8-7 8 7v8a2 2 0 0 1-2 2h-3v-6h-6v6H6a2 2 0 0 1-2-2z",
  },
  {
    label: "Ангилал",
    href: "/catalog",
    icon: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
    megaMenu: true,
  },
  {
    label: "PC угсрах",
    href: "/build",
    icon: "M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4",
  },
  {
    label: "Хадгалсан",
    href: "/wishlist",
    icon: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
    countsWishlist: true,
  },
];

/** Number of banner slots in the hero. Photos: public/images/hero/1…8. */
export const heroSlotCount = 8;

/** Category tiles on the home page, in order. Photos: public/images/categories/<slug>. */
export const homeCategories = ["mouse", "keyboard", "headset", "monitor", "pc"] as const;

export type BuilderRow = {
  part: string;
  value: string;
  status: "ok" | "warn";
  note: string;
};

export const builderRows: BuilderRow[] = [
  { part: "CPU", value: "i9 14900KF", status: "ok", note: "OK" },
  { part: "GPU", value: "RTX 5060Ti 8GB", status: "ok", note: "OK" },
  { part: "PSU", value: "— сонгоогүй", status: "warn", note: "650W+" },
];

/**
 * Delivery, payment and store details shown across the shop.
 * PLACEHOLDER: the figures are modelled on other Ulaanbaatar shops and must be
 * confirmed with PCHUB before launch.
 */
export const shopPolicy = {
  freeDeliveryFrom: 100_000,
  deliveryFee: 5_000,
  deliveryTime: "24–48 цаг",
  returnDays: 7,
  hours: "Даваа–Ням 10:00–20:00",
  pickupAddress: "Дэлгүүрийн хаяг (тодруулах)",
  districts: [
    "Баянзүрх",
    "Баянгол",
    "Сонгинохайрхан",
    "Сүхбаатар",
    "Хан-Уул",
    "Чингэлтэй",
    "Налайх",
    "Багануур",
    "Орон нутаг",
  ],
};

export const contact = {
  phone: "90059922",
  facebook: "https://www.facebook.com/pchub.mn/",
};

export type FooterLink = {
  label: string;
  href: string;
  /** Another site: opens in a new tab. */
  external?: boolean;
  /** A small teal tag after the link, e.g. "Нээлттэй" on open job posts. */
  badge?: string;
};
export type FooterColumn = { title: string; links: FooterLink[] };

export const footerColumns: FooterColumn[] = [
  {
    title: "Дэлгүүр",
    links: [
      { label: "Бүх бүтээгдэхүүн", href: "/catalog" },
      { label: "Mouse", href: "/catalog/mouse" },
      { label: "Keyboard", href: "/catalog/keyboard" },
      { label: "Headset", href: "/catalog/headset" },
      { label: "Бэлэн PC", href: "/catalog/pc" },
      { label: "PC угсрах", href: "/build" },
    ],
  },
  {
    title: "Тусламж",
    links: [
      { label: "Түгээмэл асуулт", href: "/faq" },
      { label: "Захиалга хянах", href: "/orders/track" },
      { label: "Хүргэлт ба төлбөр", href: "/delivery" },
      { label: "Буцаалт", href: "/delivery#returns" },
      { label: "FPS тооцоолуур", href: FPS_CALCULATOR_URL, external: true },
    ],
  },
  {
    title: "Компани",
    links: [
      { label: "Бидний тухай", href: "/about" },
      { label: "Холбоо барих", href: "/contact" },
      { label: "Ажлын байр", href: "/careers", badge: "Нээлттэй" },
      { label: "Салбар", href: "/branches" },
    ],
  },
  {
    title: "Нөхцөл",
    links: [
      { label: "Үйлчилгээний нөхцөл", href: "/terms" },
      { label: "Нууцлал", href: "/privacy" },
      { label: "Баталгаа", href: "/delivery#warranty" },
    ],
  },
];

export type SocialName = "facebook" | "instagram" | "youtube" | "tiktok";

/** Footer social icons. Only Facebook's address is known; the rest show as
 *  plain icons until the shop gives their links. */
export const socials: { name: SocialName; label: string; href: string | null }[] = [
  { name: "facebook", label: "Facebook", href: contact.facebook },
  { name: "instagram", label: "Instagram", href: null },
  { name: "youtube", label: "YouTube", href: null },
  { name: "tiktok", label: "TikTok", href: null },
];
