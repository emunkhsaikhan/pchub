import { getImageProps } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ExternalIcon,
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  YouTubeIcon,
} from "@/components/icons";
import { contact, footerColumns, socials, type FooterLink, type SocialName } from "@/data/site";
import { findPublicImage } from "@/lib/public-image";
import { NewsletterForm } from "./newsletter-form";
import { ThemeSwitch } from "./theme-controls";

const socialIcons: Record<SocialName, ReactNode> = {
  facebook: <FacebookIcon size={17} />,
  instagram: <InstagramIcon size={17} />,
  youtube: <YouTubeIcon size={17} />,
  tiktok: <TikTokIcon size={17} />,
};

/**
 * Glass footer: newsletter, links panel, a bottom row, and the big cropped
 * wordmark with the gaming photo showing through its letters. The photo is
 * public/images/footer, or the first hero banner if there is none.
 */
export function Footer() {
  const photo = findPublicImage("images/footer") ?? findPublicImage("images/hero/1");
  // Optimised, resized URLs for CSS backgrounds: sharp for the wordmark, and
  // a small one for the blurred tint, where detail is lost anyway.
  const photoUrl = photo
    ? getImageProps({ src: photo, alt: "", width: 1600, height: 900 }).props.src
    : null;
  const tintUrl = photo
    ? getImageProps({ src: photo, alt: "", width: 640, height: 360 }).props.src
    : null;

  return (
    <footer className="shell mt-8 pb-6 max-nav:pb-28">
      <div className="glass relative isolate overflow-hidden rounded-[32px] md:rounded-[40px]">
        {/* The photo, heavily blurred, tints the lower part of the glass. */}
        {tintUrl && (
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 scale-110 bg-cover bg-center opacity-35 blur-2xl [mask-image:linear-gradient(to_top,#000_25%,transparent_85%)] dark:opacity-45"
            style={{ backgroundImage: `url(${tintUrl})` }}
          />
        )}

        <div className="flex flex-col gap-7 px-5 pt-6 md:gap-8 md:px-10 md:pt-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-2.5">
                <span className="grid size-10 place-items-center rounded-full bg-btn font-mono text-[13px] font-medium text-btn-ink">
                  PC
                </span>
                <span className="font-display text-[19px] font-bold tracking-[0.02em]">PCHUB</span>
              </div>
              <h2 className="max-w-[420px] font-display text-[26px] leading-[1.18] font-bold tracking-[-0.02em] md:text-[30px]">
                Шинэ бараа, хямдрал — долоо хоног бүр.
              </h2>
              <div className="flex flex-col gap-3">
                <NewsletterForm />
                <p className="text-[13px] text-mute">Хоёр минутад уншина. Хэзээ ч цуцалж болно.</p>
              </div>
            </div>

            <nav
              aria-label="Холбоос"
              className="grid grid-cols-2 content-start gap-x-6 gap-y-7 glass-inset rounded-[24px] p-6 sm:grid-cols-4 md:rounded-[28px] md:p-7"
            >
              {footerColumns.map((column) => (
                <div key={column.title} className="min-w-0">
                  <h3 className="text-[13px] text-mute">{column.title}</h3>
                  <ul className="mt-2.5 flex flex-col gap-0.5 text-sm">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        <FooterLinkItem link={link} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <hr className="border-ink/10" />

          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
              <span>
                © 2026 PCHUB ·{" "}
                <a
                  href={`tel:${contact.phone}`}
                  className="transition-colors duration-150 ease-out hover:text-accent"
                >
                  {contact.phone}
                </a>
              </span>
              <span className="inline-flex items-center gap-2 font-medium">
                <span className="relative grid size-2 place-items-center">
                  {/* A slow, quiet pulse: the shop is taking orders right now. */}
                  <span className="absolute inset-0 animate-ping rounded-full bg-teal opacity-40 [animation-duration:2.4s] motion-reduce:hidden" />
                  <span className="relative size-2 rounded-full bg-teal" />
                </span>
                Захиалга авч байна
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center glass-inset rounded-full p-0.5">
                {socials.map((social) =>
                  social.href ? (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.label}
                      className="group grid size-10 place-items-center rounded-full text-ink transition-colors duration-150 ease-out hover:bg-soft"
                    >
                      <span className="transition-transform duration-200 ease-out group-hover:-translate-y-px group-active:scale-90">
                        {socialIcons[social.name]}
                      </span>
                    </a>
                  ) : (
                    <span
                      key={social.name}
                      role="img"
                      aria-label={social.label}
                      className="grid size-10 place-items-center text-ink"
                    >
                      {socialIcons[social.name]}
                    </span>
                  ),
                )}
              </div>
              <div className="flex items-center gap-2.5 text-[13px]">
                <span aria-hidden="true" className="dark:hidden">Өдөр</span>
                <span aria-hidden="true" className="hidden dark:inline">Шөнө</span>
                <ThemeSwitch />
              </div>
            </div>
          </div>
        </div>

        {/* Big glass wordmark, cropped by the bottom edge of the card. */}
        <div aria-hidden="true" className="@container mt-6 overflow-hidden px-5 select-none md:mt-8 md:px-10">
          <div
            className="footer-wordmark -mb-[0.09em] text-center font-display [font-size:29cqw] leading-[0.74] font-bold tracking-[-0.04em]"
            style={photoUrl ? { backgroundImage: `url(${photoUrl})` } : undefined}
          >
            PCHUB
          </div>
          {/* Glass letters: the photo inside each letter, washed with white,
              and an 85% white line around the outer edge only (a text-stroke
              would also trace where glyph contours overlap inside P and B). */}
          <svg width="0" height="0" className="absolute">
            <defs>
              <filter id="glass-letters" colorInterpolationFilters="sRGB">
                <feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="grown" />
                <feComposite in="grown" in2="SourceAlpha" operator="out" result="ring" />
                <feFlood floodColor="#fff" floodOpacity="0.85" />
                <feComposite in2="ring" operator="in" result="outline" />
                <feFlood floodColor="#fff" floodOpacity="0.3" />
                <feComposite in2="SourceAlpha" operator="in" result="wash" />
                <feMerge>
                  <feMergeNode in="SourceGraphic" />
                  <feMergeNode in="wash" />
                  <feMergeNode in="outline" />
                </feMerge>
              </filter>
            </defs>
          </svg>
        </div>
      </div>
    </footer>
  );
}

function FooterLinkItem({ link }: { link: FooterLink }) {
  const className =
    "inline-flex items-center gap-1.5 py-1.5 text-ink transition-colors duration-150 ease-out hover:text-accent";
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
      {link.external ? (
        <a href={link.href} target="_blank" rel="noreferrer" className={className}>
          {link.label}
          <ExternalIcon size={13} className="text-mute" />
          <span className="sr-only">(шинэ цонхонд нээгдэнэ)</span>
        </a>
      ) : (
        <Link href={link.href} className={className}>
          {link.label}
        </Link>
      )}
      {link.badge && (
        <span className="rounded-full bg-[#2f7f78] px-2 py-0.5 text-[11px] leading-4 font-semibold text-white">
          {link.badge}
        </span>
      )}
    </span>
  );
}
