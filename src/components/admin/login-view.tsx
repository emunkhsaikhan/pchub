"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeftIcon } from "@/components/icons";
import { sessionStore } from "@/lib/admin/session";
import { useHydrated } from "@/lib/stores";
import { Field, primaryButton } from "./ui";

/**
 * The sign-in screen. DEMO ONLY: any name and password get in, because there
 * is no server to check them yet (see lib/admin/session.ts).
 */
export function LoginView() {
  const router = useRouter();
  const session = sessionStore.use();
  const ready = useHydrated();
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (ready && session) router.replace("/admin");
  }, [ready, session, router]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    if (!name) {
      setError("Нэрээ оруулна уу.");
      event.currentTarget.querySelector<HTMLInputElement>("[name=name]")?.focus();
      return;
    }
    sessionStore.set({ name });
  }

  return (
    <div className="grid flex-1 place-items-center px-4 py-10">
      <div className="flex w-full max-w-[25rem] flex-col gap-5">
        <form
          onSubmit={submit}
          noValidate
          className="glass flex flex-col gap-5 rounded-[28px] p-6 md:rounded-[32px] md:p-8"
        >
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-full bg-btn font-mono text-[13px] font-medium text-btn-ink">
              PC
            </span>
            <span className="font-display text-[19px] font-bold tracking-[0.02em]">PCHUB</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <h1 className="font-display text-2xl font-bold tracking-[-0.02em]">Админд нэвтрэх</h1>
            <p className="text-sm leading-relaxed text-mute">Бараа, захиалга, баннераа эндээс удирдана.</p>
          </div>
          <div className="flex flex-col gap-3">
            <Field
              name="name"
              label="Нэр"
              autoComplete="name"
              error={error}
              onChange={() => setError(undefined)}
            />
            <Field name="password" label="Нууц үг" type="password" autoComplete="current-password" />
          </div>
          <button type="submit" className={primaryButton}>
            Нэвтрэх
          </button>
          <p className="rounded-[18px] bg-soft p-3 text-xs leading-relaxed text-mute">
            <b className="font-semibold text-ink">Демо хувилбар.</b> Одоогоор дурын нэр, нууц үгээр нэвтэрнэ.
            Жинхэнэ нэвтрэлт сервер холбогдсоны дараа орно.
          </p>
        </form>
        <Link
          href="/"
          className="flex items-center gap-1.5 self-center text-sm font-medium text-mute transition-colors duration-150 ease-out hover:text-ink"
        >
          <ChevronLeftIcon size={15} />
          Дэлгүүр рүү буцах
        </Link>
      </div>
    </div>
  );
}
