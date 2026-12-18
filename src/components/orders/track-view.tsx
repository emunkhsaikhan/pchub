"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CartLineRow } from "@/components/cart/cart-drawer";
import { AlertIcon, CheckIcon, ChevronRightIcon, PhoneIcon } from "@/components/icons";
import { contact, shopPolicy } from "@/data/site";
import { shortDate, spacedPhone } from "@/lib/admin/format";
import { PHONE, statusLabel, useAdminOrders, type AdminOrder, type OrderStatus } from "@/lib/admin/orders";
import { useOpenedAt } from "@/lib/admin/session";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { orderStore } from "@/lib/stores";

const inputClass =
  "glass-inset h-12 w-full rounded-full px-4 text-[15px] outline-none placeholder:text-mute/80 focus-visible:ring-2 focus-visible:ring-teal aria-invalid:ring-2 aria-invalid:ring-accent/60";

const paymentLabel = { qpay: "QPay", storepay: "Storepay", transfer: "Дансаар" } as const;

/** The stages an order passes through, in order. */
const STEPS: OrderStatus[] = ["new", "confirmed", "shipping", "done"];

function stepText(status: OrderStatus, pickup: boolean): [title: string, text: string] {
  switch (status) {
    case "new":
      return ["Захиалга хүлээн авсан", "Бид удахгүй утсаар холбогдож баталгаажуулна."];
    case "confirmed":
      return ["Баталгаажсан", "Захиалгыг тань бэлдэж байна."];
    case "shipping":
      return pickup
        ? ["Авахад бэлэн", "Дэлгүүрээс ирж авч болно. Захиалгын дугаараа хэлээрэй."]
        : ["Хүргэлтэд гарсан", "Жолооч хүргэхийн өмнө тань руу залгана."];
    default:
      return pickup ? ["Авсан", "Захиалга таны гарт очсон."] : ["Хүргэгдсэн", "Захиалга таны гарт очсон."];
  }
}

/**
 * "Where is my order?": the order number and the phone it was placed with
 * bring up its status. Orders placed in this browser are listed too.
 *
 * TODO(backend): the number and phone are checked on the server, which
 * answers with that one order. For now it looks through the orders kept in
 * this browser and the demo's sample orders.
 */
export function TrackView() {
  const params = useSearchParams();
  const orders = useAdminOrders();
  const mine = orderStore.use();
  const ready = useOpenedAt() > 0;
  const [picked, setPicked] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  const [errors, setErrors] = useState<{ order?: string; phone?: string }>({});

  // An order placed on this device opens straight from its link.
  const linked = params.get("order");
  const shownId = picked ?? (linked && mine.some((o) => o.id === linked) ? linked : null);
  const shown = shownId ? orders.find((o) => o.id === shownId) : undefined;
  const recent = orders.filter((o) => mine.some((m) => m.id === o.id));

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const id = String(form.get("order") ?? "").trim().replace(/^#/, "").toUpperCase();
    const phone = String(form.get("phone") ?? "").replace(/\D/g, "");

    const found: typeof errors = {};
    if (!id) found.order = "Захиалгын дугаараа оруулна уу.";
    if (!PHONE.test(phone)) found.phone = "8 оронтой утасны дугаар оруулна уу.";
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      event.currentTarget.querySelector<HTMLInputElement>(`[name=${first}]`)?.focus();
      return;
    }

    const match = orders.find((o) => o.id === id && o.customer.phone === phone);
    setPicked(match ? match.id : null);
    setMissing(!match);
  }

  return (
    <div className="grid items-start gap-4 md:gap-5 lg:grid-cols-[23rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-4 md:gap-5">
        <form
          onSubmit={submit}
          noValidate
          className="glass flex flex-col gap-4 rounded-[28px] p-5 md:rounded-[36px] md:p-7"
        >
          <div className="flex flex-col gap-1.5 text-sm">
            <label htmlFor="track-order" className="font-medium">
              Захиалгын дугаар
            </label>
            <input
              id="track-order"
              name="order"
              defaultValue={linked ?? ""}
              placeholder="PH…"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={errors.order ? true : undefined}
              aria-describedby={errors.order ? "track-order-error" : undefined}
              onChange={() => setErrors((current) => ({ ...current, order: undefined }))}
              className={cn(inputClass, "font-mono uppercase placeholder:normal-case")}
            />
            {errors.order && (
              <span id="track-order-error" className="text-xs text-accent">
                {errors.order}
              </span>
            )}
          </div>
          <div className="flex flex-col gap-1.5 text-sm">
            <label htmlFor="track-phone" className="font-medium">
              Утасны дугаар
            </label>
            <input
              id="track-phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="Захиалахдаа өгсөн дугаар"
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={errors.phone ? "track-phone-error" : undefined}
              onChange={() => setErrors((current) => ({ ...current, phone: undefined }))}
              className={inputClass}
            />
            {errors.phone && (
              <span id="track-phone-error" className="text-xs text-accent">
                {errors.phone}
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={!ready}
            className="press h-12 rounded-full bg-btn px-6 text-[15px] font-semibold text-btn-ink disabled:opacity-60"
          >
            Шалгах
          </button>
          {/* DEMO: remove with the sample orders once real orders exist. */}
          <p className="text-xs leading-relaxed text-mute">
            Демо хувилбар: жишээ захиалга <span className="font-mono text-ink">PHD7K2Q1</span>, утас{" "}
            <span className="font-mono text-ink">99112233</span>.
          </p>
        </form>

        {recent.length > 0 && (
          <section className="glass flex flex-col gap-1 rounded-[28px] p-5 md:rounded-[36px] md:p-7">
            <h2 className="font-display text-lg font-bold tracking-[-0.02em]">Энэ төхөөрөмжөөс хийсэн</h2>
            <ul className="flex flex-col">
              {recent.map((order) => (
                <li key={order.id} className="border-b border-ink/8 last:border-0">
                  <button
                    type="button"
                    aria-pressed={order.id === shownId}
                    onClick={() => {
                      setPicked(order.id);
                      setMissing(false);
                    }}
                    className="group flex w-full items-center gap-3 py-3 text-left text-sm -outline-offset-2"
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="font-mono font-medium">{order.id}</span>
                      <span className="truncate text-xs text-mute">
                        {shortDate(order.at)} · {statusLabel(order.status, order.shipping.method)}
                      </span>
                    </span>
                    <span className="font-medium tabular-nums">{formatPrice(order.total)}</span>
                    <ChevronRightIcon
                      size={16}
                      className="shrink-0 text-mute transition-transform duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div aria-live="polite" className="flex min-w-0 flex-col gap-4 md:gap-5">
        {shown ? (
          <Result order={shown} />
        ) : missing ? (
          <NotFound />
        ) : (
          <section className="glass flex flex-col gap-5 rounded-[28px] p-5 md:rounded-[36px] md:p-7">
            <h2 className="font-display text-xl font-bold tracking-[-0.02em]">Захиалга ямар шатаар явдаг вэ</h2>
            <Timeline status={null} pickup={false} />
          </section>
        )}
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <section className="glass flex flex-col gap-3 rounded-[28px] p-5 md:rounded-[36px] md:p-7">
      <h2 className="flex items-center gap-3 font-display text-xl font-bold tracking-[-0.02em]">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-soft text-accent">
          <AlertIcon size={20} />
        </span>
        Захиалга олдсонгүй
      </h2>
      <p className="max-w-[60ch] text-sm leading-relaxed text-mute">
        Захиалгын дугаар болон утасны дугаараа дахин шалгана уу. Дугаар нь захиалга хийсний дараах хуудсанд
        «PH»-ээр эхэлж бичигдсэн байдаг. Олдохгүй хэвээр бол бидэн рүү залгаарай.
      </p>
      <CallLink />
    </section>
  );
}

function CallLink() {
  return (
    <a
      href={`tel:${contact.phone}`}
      className="glass-inset press flex h-11 items-center gap-2 self-start rounded-full px-4 text-sm font-semibold tabular-nums"
    >
      <PhoneIcon size={15} />
      {spacedPhone(contact.phone)}
    </a>
  );
}

function Result({ order }: { order: AdminOrder }) {
  const pickup = order.shipping.method === "pickup";
  const cancelled = order.status === "cancelled";

  return (
    <>
      <section className="glass flex flex-col gap-5 rounded-[28px] p-5 md:rounded-[36px] md:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
            Захиалга <span className="font-mono">{order.id}</span>
          </h2>
          <span className="text-sm text-mute tabular-nums">Захиалсан: {shortDate(order.at)}</span>
        </div>

        {cancelled ? (
          <div className="flex flex-col gap-3 rounded-[20px] bg-soft p-4">
            <p className="flex items-center gap-2.5 font-semibold">
              <AlertIcon size={19} className="shrink-0 text-accent" />
              Захиалга цуцлагдсан
            </p>
            <p className="max-w-[60ch] text-sm leading-relaxed text-mute">
              Энэ захиалга {shortDate(order.statusAt)}-д цуцлагдсан байна. Төлбөр төлсөн эсвэл асуух зүйл
              байвал бидэн рүү залгаарай.
            </p>
          </div>
        ) : (
          <Timeline status={order.status} at={order.statusAt} pickup={pickup} />
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-ink/8 pt-4 text-sm text-mute">
          Асуух зүйл байна уу?
          <CallLink />
        </div>
      </section>

      <section className="glass flex flex-col gap-4 rounded-[28px] p-5 md:rounded-[36px] md:p-7">
        <h2 className="font-display text-lg font-bold">{pickup ? "Очиж авах" : "Хүргэлт"}</h2>
        <p className="text-sm text-mute">
          {pickup
            ? `${shopPolicy.pickupAddress} · ${shopPolicy.hours}`
            : `${order.shipping.district}, ${order.shipping.address}`}
        </p>
        <ul className="flex flex-col gap-4 border-t border-ink/8 pt-4">
          {order.lines.map((line) => (
            <CartLineRow key={line.slug} line={line} compact />
          ))}
        </ul>
        <dl className="flex flex-col gap-1.5 border-t border-ink/8 pt-4 text-sm">
          <div className="flex justify-between gap-4 text-mute">
            <dt>Хүргэлт</dt>
            <dd className="tabular-nums">{order.delivery ? formatPrice(order.delivery) : "Үнэгүй"}</dd>
          </div>
          <div className="flex justify-between gap-4 font-semibold">
            <dt>Нийт · {paymentLabel[order.payment]}</dt>
            <dd className="tabular-nums">{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </section>

      <Link href="/catalog" className="glass press self-start rounded-full px-6 py-3 text-sm font-semibold">
        Үргэлжлүүлэн дэлгүүрлэх
      </Link>
    </>
  );
}

/**
 * The stages as a vertical line: passed ones ticked, the current one
 * marked, the rest waiting. With no status it simply explains the stages.
 */
function Timeline({ status, at, pickup }: { status: OrderStatus | null; at?: string; pickup: boolean }) {
  const reached = status ? STEPS.indexOf(status) : -1;

  return (
    <ol className="flex flex-col">
      {STEPS.map((step, i) => {
        const [title, text] = stepText(step, pickup);
        const done = i < reached || (i === reached && step === "done");
        const current = i === reached && !done;
        const last = i === STEPS.length - 1;
        return (
          <li key={step} aria-current={current ? "step" : undefined} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-semibold tabular-nums",
                  done && "bg-teal-soft text-teal",
                  current && "bg-btn text-btn-ink",
                  !done && !current && "bg-soft text-mute",
                )}
              >
                {done ? <CheckIcon size={16} strokeWidth={2.6} /> : i + 1}
              </span>
              {!last && (
                <span
                  aria-hidden="true"
                  className={cn("my-1 w-0.5 flex-1 rounded-full", i < reached ? "bg-teal/50" : "bg-ink/10")}
                />
              )}
            </div>
            <div className={cn("flex flex-col gap-0.5 pt-1", !last && "pb-5")}>
              <span className={cn("font-semibold", reached >= 0 && !done && !current && "text-mute")}>
                {title}
                {done && <span className="sr-only"> (дууссан)</span>}
                {current && <span className="sr-only"> (одоогийн шат)</span>}
              </span>
              {(reached < 0 || current || (done && last)) && (
                <span className="max-w-[52ch] text-sm leading-relaxed text-mute">
                  {text}
                  {i === reached && at && i > 0 && (
                    <span className="tabular-nums"> · {shortDate(at)}</span>
                  )}
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
