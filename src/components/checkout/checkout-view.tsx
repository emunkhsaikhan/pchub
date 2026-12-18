"use client";

import { useId, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CartLineRow, FreeDeliveryMeter } from "@/components/cart/cart-drawer";
import { CartIcon, CheckIcon, StoreIcon, TruckIcon } from "@/components/icons";
import { contact, shopPolicy } from "@/data/site";
import { cn } from "@/lib/cn";
import { storepayParts } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { cartStore, cartTotal, clearCart, orderStore, type Order, useHydrated } from "@/lib/stores";

type Payment = Order["payment"];
type Method = Order["shipping"]["method"];

const PHONE = /^[5-9]\d{7}$/;

const payments: { id: Payment; label: string; note: string }[] = [
  { id: "qpay", label: "QPay", note: "Банкны аппаар QR уншуулж төлнө" },
  { id: "storepay", label: "Storepay", note: "4 хувааж, хүүгүй төлнө" },
  { id: "transfer", label: "Дансаар шилжүүлэх", note: "Гүйлгээний утга: захиалгын дугаар" },
];

/** A short order number and the time, taken when the order is placed. */
function orderStamp() {
  const now = new Date();
  return { id: `PH${now.getTime().toString(36).slice(-6).toUpperCase()}`, at: now.toISOString() };
}

export function deliveryFee(subtotal: number, method: Method) {
  if (method === "pickup" || subtotal >= shopPolicy.freeDeliveryFrom) return 0;
  return shopPolicy.deliveryFee;
}

/** Checkout: contact, delivery or pickup, payment, then a confirmation. */
export function CheckoutView() {
  const params = useSearchParams();
  const orders = orderStore.use();
  const placedId = params.get("order");
  const placed = placedId ? orders.find((o) => o.id === placedId) : undefined;

  if (placed) return <Confirmation order={placed} />;
  return <CheckoutForm />;
}

function CheckoutForm() {
  const lines = cartStore.use();
  const subtotal = cartTotal(lines);
  const [method, setMethod] = useState<Method>("delivery");
  const [payment, setPayment] = useState<Payment>("qpay");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const ready = useHydrated();

  const delivery = deliveryFee(subtotal, method);
  const total = subtotal + delivery;

  if (!ready) return <div className="glass h-[36rem] rounded-[28px] md:rounded-[36px]" />;

  if (lines.length === 0) {
    return (
      <div className="glass flex flex-col items-center gap-4 rounded-[28px] px-6 py-16 text-center md:rounded-[36px]">
        <span className="grid size-16 place-items-center rounded-full bg-soft text-accent">
          <CartIcon size={28} />
        </span>
        <h2 className="font-display text-xl font-bold">Сагс хоосон байна</h2>
        <p className="max-w-sm text-sm text-mute">Захиалга хийхийн тулд эхлээд бараа сагслана уу.</p>
        <Link href="/catalog" className="press rounded-full bg-btn px-6 py-3 text-sm font-semibold text-btn-ink">
          Бараа үзэх
        </Link>
      </div>
    );
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const phone = String(form.get("phone") ?? "").replace(/\s/g, "");
    const email = String(form.get("email") ?? "").trim();
    const district = String(form.get("district") ?? "");
    const address = String(form.get("address") ?? "").trim();
    const note = String(form.get("note") ?? "").trim();

    const found: Record<string, string> = {};
    if (!name) found.name = "Нэрээ оруулна уу.";
    if (!PHONE.test(phone)) found.phone = "8 оронтой утасны дугаар оруулна уу.";
    if (method === "delivery" && !district) found.district = "Дүүргээ сонгоно уу.";
    if (method === "delivery" && address.length < 6) found.address = "Хаягаа дэлгэрэнгүй бичнэ үү.";
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementsByName(first)[0]?.focus();
      return;
    }

    // TODO(backend): send the order to the shop and get the id and the
    // payment invoice (QPay QR / Storepay link) back. Saved locally for now.
    const order: Order = {
      ...orderStamp(),
      lines,
      subtotal,
      delivery,
      total,
      payment,
      customer: { name, phone, ...(email ? { email } : {}) },
      shipping: method === "delivery" ? { method, district, address } : { method },
      ...(note ? { note } : {}),
    };
    orderStore.update((all) => [order, ...all].slice(0, 20));
    clearCart();
    window.history.pushState(null, "", `/checkout?order=${order.id}`);
    window.scrollTo({ top: 0 });
  }

  return (
    <form
      onSubmit={submit}
      onChange={(event) => {
        // A corrected field loses its error straight away.
        const field = event.target as unknown as { name?: string };
        const name = field.name;
        if (name && errors[name]) {
          setErrors((current) => {
            const next = { ...current };
            delete next[name];
            return next;
          });
        }
      }}
      noValidate
      className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-8"
    >
      <div className="flex flex-col gap-5">
        <Step n={1} title="Холбоо барих">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="name" label="Нэр" autoComplete="name" error={errors.name} />
            <Field
              name="phone"
              label="Утас"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={8}
              placeholder="99112233"
              error={errors.phone}
            />
            <Field
              name="email"
              label="И-мэйл (заавал биш)"
              type="email"
              autoComplete="email"
              className="sm:col-span-2"
            />
          </div>
        </Step>

        <Step n={2} title="Хүргэлт">
          <fieldset className="grid gap-2.5 sm:grid-cols-2">
            <legend className="sr-only">Хүргэлтийн төрөл</legend>
            <Choice
              name="method"
              checked={method === "delivery"}
              onChange={() => setMethod("delivery")}
              icon={<TruckIcon size={20} />}
              title="Хүргүүлэх"
              note={
                subtotal >= shopPolicy.freeDeliveryFrom
                  ? `Үнэгүй · ${shopPolicy.deliveryTime}`
                  : `${formatPrice(shopPolicy.deliveryFee)} · ${shopPolicy.deliveryTime}`
              }
            />
            <Choice
              name="method"
              checked={method === "pickup"}
              onChange={() => setMethod("pickup")}
              icon={<StoreIcon size={20} />}
              title="Очиж авах"
              note={`Үнэгүй · ${shopPolicy.hours}`}
            />
          </fieldset>
          {method === "delivery" ? (
            <div className="grid gap-3 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
              <SelectField name="district" label="Дүүрэг" options={shopPolicy.districts} error={errors.district} />
              <Field
                name="address"
                label="Хаяг"
                autoComplete="street-address"
                placeholder="Хороо, байр, орц, тоот"
                error={errors.address}
              />
            </div>
          ) : (
            <p className="rounded-[18px] bg-ink/4 px-4 py-3 text-sm leading-relaxed">
              <span className="font-medium">{shopPolicy.pickupAddress}</span>
              <br />
              <span className="text-mute">
                Захиалга бэлэн болмогц мессежээр мэдэгдэнэ. Иргэний үнэмлэх эсвэл захиалгын дугаараа
                үзүүлнэ үү.
              </span>
            </p>
          )}
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium">Нэмэлт тайлбар (заавал биш)</span>
            <textarea
              name="note"
              rows={2}
              className="glass-inset resize-none rounded-[18px] px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-teal"
            />
          </label>
        </Step>

        <Step n={3} title="Төлбөр">
          <fieldset className="grid gap-2.5">
            <legend className="sr-only">Төлбөрийн хэлбэр</legend>
            {payments.map((p) => (
              <Choice
                key={p.id}
                name="payment"
                checked={payment === p.id}
                onChange={() => setPayment(p.id)}
                title={p.label}
                note={p.id === "storepay" ? `${formatPrice(storepayParts(total)[0].amount)} × 4 · ${p.note}` : p.note}
              />
            ))}
          </fieldset>
        </Step>
      </div>

      <aside className="glass flex flex-col gap-4 rounded-[28px] p-5 md:rounded-[36px] md:p-6 lg:sticky lg:top-[7.5rem]">
        <h2 className="font-display text-lg font-bold">Таны захиалга</h2>
        <ul className="flex max-h-[22rem] flex-col gap-4 overflow-y-auto pr-1">
          {lines.map((line) => (
            <CartLineRow key={line.slug} line={line} />
          ))}
        </ul>
        {method === "delivery" && <FreeDeliveryMeter subtotal={subtotal} />}
        <dl className="flex flex-col gap-2 border-t border-ink/8 pt-4 text-sm">
          <Row label="Бараа" value={formatPrice(subtotal)} />
          <Row label="Хүргэлт" value={delivery ? formatPrice(delivery) : "Үнэгүй"} />
          <div className="flex items-baseline justify-between pt-1">
            <dt className="text-mute">Нийт</dt>
            <dd className="font-display text-2xl font-bold tabular-nums">{formatPrice(total)}</dd>
          </div>
        </dl>
        <button
          type="submit"
          className="press h-12 rounded-full bg-btn text-[15px] font-semibold text-btn-ink"
        >
          Захиалга баталгаажуулах
        </button>
        <p className="text-center text-xs leading-relaxed text-mute">
          Асуух зүйл байвал{" "}
          <a href={`tel:${contact.phone}`} className="font-medium text-ink">
            {contact.phone}
          </a>{" "}
          дугаарт залгана уу.
        </p>
      </aside>
    </form>
  );
}

function Confirmation({ order }: { order: Order }) {
  const parts = storepayParts(order.total);
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <div className="glass flex flex-col items-center gap-3 rounded-[28px] px-6 py-10 text-center md:rounded-[36px]">
        <span className="grid size-16 place-items-center rounded-full bg-teal-soft text-teal">
          <CheckIcon size={30} strokeWidth={2.4} />
        </span>
        <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">Захиалга хүлээн авлаа</h2>
        <p className="text-sm text-mute">
          Захиалгын дугаар <b className="font-mono text-ink">{order.id}</b>. Бид {order.customer.phone} дугаарт
          удахгүй холбогдоно.
        </p>
      </div>

      <div className="glass flex flex-col gap-4 rounded-[28px] p-5 md:rounded-[36px] md:p-7">
        <h3 className="font-display text-lg font-bold">Төлбөр · {formatPrice(order.total)}</h3>
        {order.payment === "qpay" && (
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start sm:gap-5">
            {/* TODO(backend): the QR from the QPay invoice goes here. */}
            <div className="grid size-44 shrink-0 place-items-center rounded-[22px] border-2 border-dashed border-ink/15 bg-white/60 p-4 text-center font-mono text-xs text-mute">
              QPay QR
              <br />
              (жишээ)
            </div>
            <p className="text-sm leading-relaxed text-mute">
              Банкныхаа аппаар QR кодыг уншуулж төлнө. Утсаараа үзэж байгаа бол доорх банкны аппаа
              сонгоход шууд нээгдэнэ. Төлбөр орсны дараа захиалга баталгаажна.
            </p>
          </div>
        )}
        {order.payment === "storepay" && (
          <>
            <p className="text-sm text-mute">Storepay аппаар баталгаажуулах холбоос мессежээр очно.</p>
            <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {parts.map((part, i) => (
                <li key={part.label} className="flex flex-col gap-0.5 rounded-2xl bg-ink/4 px-3 py-2">
                  <span className="font-mono text-[11px] text-mute">
                    {i + 1}. {part.label}
                  </span>
                  <span className="text-sm font-semibold tabular-nums">{formatPrice(part.amount)}</span>
                </li>
              ))}
            </ol>
          </>
        )}
        {order.payment === "transfer" && (
          <dl className="flex flex-col gap-2 rounded-[18px] bg-ink/4 p-4 text-sm">
            <Row label="Банк" value="(тодруулах)" />
            <Row label="Данс" value="(тодруулах)" />
            <Row label="Гүйлгээний утга" value={order.id} />
          </dl>
        )}
      </div>

      <div className="glass flex flex-col gap-4 rounded-[28px] p-5 md:rounded-[36px] md:p-7">
        <h3 className="font-display text-lg font-bold">
          {order.shipping.method === "delivery" ? "Хүргэлт" : "Очиж авах"}
        </h3>
        <p className="text-sm text-mute">
          {order.shipping.method === "delivery"
            ? `${order.shipping.district}, ${order.shipping.address} · ${shopPolicy.deliveryTime}`
            : `${shopPolicy.pickupAddress} · ${shopPolicy.hours}`}
        </p>
        <ul className="flex flex-col gap-4 border-t border-ink/8 pt-4">
          {order.lines.map((line) => (
            <CartLineRow key={line.slug} line={line} compact />
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href={`/orders/track?order=${order.id}`}
          className="press rounded-full bg-btn px-6 py-3 text-sm font-semibold text-btn-ink"
        >
          Захиалгаа хянах
        </Link>
        <Link href="/catalog" className="glass press rounded-full px-6 py-3 text-sm font-semibold">
          Үргэлжлүүлэн дэлгүүрлэх
        </Link>
      </div>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="glass flex flex-col gap-4 rounded-[28px] p-5 md:rounded-[36px] md:p-7">
      <h2 className="flex items-center gap-3 font-display text-lg font-bold">
        <span className="grid size-7 place-items-center rounded-full bg-ink text-xs font-semibold text-bg">
          {n}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-mute">{label}</dt>
      <dd className="font-medium tabular-nums">{value}</dd>
    </div>
  );
}

const inputClass =
  "glass-inset h-12 w-full rounded-full px-4 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-teal aria-invalid:ring-2 aria-invalid:ring-accent/60";

function Field({
  label,
  error,
  className,
  ...input
}: { label: string; error?: string; className?: string } & ComponentProps<"input"> & {
    name: string;
  }) {
  const id = useId();
  return (
    <label className={cn("flex flex-col gap-1.5 text-sm", className)}>
      <span className="font-medium">{label}</span>
      <input
        {...input}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id : undefined}
        className={inputClass}
      />
      {error && (
        <span id={id} className="text-xs text-accent">
          {error}
        </span>
      )}
    </label>
  );
}

function SelectField({
  name,
  label,
  options,
  error,
}: {
  name: string;
  label: string;
  options: readonly string[];
  error?: string;
}) {
  const id = useId();
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      <select
        name={name}
        defaultValue=""
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id : undefined}
        className={cn(inputClass, "appearance-none")}
      >
        <option value="" disabled>
          Сонгох
        </option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      {error && (
        <span id={id} className="text-xs text-accent">
          {error}
        </span>
      )}
    </label>
  );
}

function Choice({
  name,
  checked,
  onChange,
  title,
  note,
  icon,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  note: string;
  icon?: ReactNode;
}) {
  return (
    <label
      className={cn(
        "glass-inset flex cursor-pointer items-center gap-3 rounded-[20px] p-3.5 transition-shadow duration-150",
        checked && "ring-2 ring-teal",
      )}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span
        aria-hidden="true"
        className={cn(
          "grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors duration-150",
          checked ? "border-teal" : "border-ink/25",
        )}
      >
        <span
          className={cn(
            "size-2.5 rounded-full bg-teal transition-[opacity,scale] duration-150 ease-out",
            checked ? "scale-100 opacity-100" : "scale-50 opacity-0",
          )}
        />
      </span>
      {icon && <span className="text-mute">{icon}</span>}
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs text-mute">{note}</span>
      </span>
    </label>
  );
}
