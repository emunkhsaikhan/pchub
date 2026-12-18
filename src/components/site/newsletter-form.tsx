"use client";

import { useState } from "react";
import { CheckIcon } from "@/components/icons";

const fieldClass = "glass-inset flex h-14 max-w-[440px] items-center gap-2 rounded-full";

/** Email sign-up in the footer. After submitting, a confirmation takes its place. */
export function NewsletterForm() {
  const [subscribed, setSubscribed] = useState(false);

  if (subscribed) {
    return (
      <p
        role="status"
        className={`${fieldClass} animate-[fade-in_200ms_ease-out] px-5 text-[15px] text-ink`}
      >
        <CheckIcon size={18} strokeWidth={2.4} className="shrink-0 text-teal" />
        Баярлалаа! Таны имэйлийг хүлээн авлаа.
      </p>
    );
  }

  return (
    <form
      className={`${fieldClass} py-1.5 pr-1.5 pl-5 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-[var(--focus)]`}
      onSubmit={(event) => {
        event.preventDefault();
        // TODO: save the address once the backend exists. Nothing is stored yet.
        setSubscribed(true);
      }}
    >
      <label htmlFor="newsletter-email" className="sr-only">
        Имэйл хаяг
      </label>
      <input
        id="newsletter-email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@email.mn"
        // w-0: an input's built-in width would otherwise set the form's minimum width.
        className="w-0 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-mute md:text-[15px]"
      />
      <button
        type="submit"
        className="press h-11 shrink-0 rounded-full bg-[#141a24] px-5 text-sm font-semibold text-white dark:bg-white dark:text-[#1f2633]"
      >
        Бүртгүүлэх
      </button>
    </form>
  );
}
