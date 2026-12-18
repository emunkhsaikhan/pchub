"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckIcon, CopyIcon, PhoneIcon } from "@/components/icons";
import { setTold, useStockRequests, type StockRequest } from "@/lib/admin/alerts";
import { spacedPhone, timeAgo } from "@/lib/admin/format";
import { useAdminProducts, type AdminProduct } from "@/lib/admin/products";
import { useOpenedAt } from "@/lib/admin/session";
import { cn } from "@/lib/cn";
import { Chip, Empty, PageHeader, Panel, Thumb, quietButton } from "./ui";

/**
 * People who asked to be told when a sold-out product is back, grouped by
 * product. Products that are back in stock come first: those are the calls
 * to make now.
 */
export function AlertsView() {
  const now = useOpenedAt();
  const requests = useStockRequests();
  const products = useAdminProducts();

  const groups = [...new Set(requests.map((r) => r.slug))]
    .map((slug) => ({
      product: products.find((p) => p.slug === slug),
      requests: requests.filter((r) => r.slug === slug),
    }))
    .filter((group): group is { product: AdminProduct; requests: StockRequest[] } => Boolean(group.product))
    .map((group) => ({ ...group, waiting: group.requests.filter((r) => !r.told).length }))
    // Back in stock with people still to tell first, then by how many are waiting.
    .sort(
      (a, b) =>
        Number(b.product.stock > 0 && b.waiting > 0) - Number(a.product.stock > 0 && a.waiting > 0) ||
        b.waiting - a.waiting,
    );
  const waiting = requests.filter((r) => !r.told).length;

  return (
    <>
      <PageHeader
        title="Бараа хүлээж буй хүмүүс"
        note={
          now
            ? waiting > 0
              ? `${waiting} хүнд мэдэгдээгүй байна`
              : "Мэдэгдэх хүн алга"
            : " "
        }
      />

      {!now ? (
        <div aria-hidden="true" className="glass h-80 rounded-[28px]" />
      ) : groups.length === 0 ? (
        <Panel>
          <Empty
            title="Хүсэлт алга"
            text="Дууссан барааны хуудсанд худалдан авагч «Ирэхээр мэдэгдэх» дарж утсаа үлдээхэд энд гарна."
          />
        </Panel>
      ) : (
        <div className="flex flex-col gap-4">
          {groups.map((group) => (
            <RequestGroup key={group.product.slug} now={now} {...group} />
          ))}
        </div>
      )}
    </>
  );
}

function RequestGroup({
  product,
  requests,
  waiting,
  now,
}: {
  product: AdminProduct;
  requests: StockRequest[];
  waiting: number;
  now: number;
}) {
  const [copied, setCopied] = useState(false);
  const back = product.stock > 0;
  const untold = requests.filter((r) => !r.told);

  return (
    <Panel className="flex flex-col">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 md:px-5">
        <Thumb product={product} className="size-12 rounded-[14px]" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Link
            href={`/admin/products/edit?id=${encodeURIComponent(product.slug)}`}
            className="truncate text-sm font-semibold hover:text-accent"
          >
            {product.name}
          </Link>
          <span className="flex flex-wrap items-center gap-2 text-xs text-mute">
            {back ? (
              <Chip tone={waiting > 0 ? "attention" : "good"}>Бараа ирсэн · {product.stock}ш</Chip>
            ) : (
              <Chip>Дууссан хэвээр</Chip>
            )}
            {waiting > 0 ? `${waiting} хүн хүлээж байна` : "Бүгдэд мэдэгдсэн"}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={untold.length === 0}
            className={cn(quietButton, "h-10")}
            onClick={async () => {
              await navigator.clipboard.writeText(untold.map((r) => r.phone).join(", ")).catch(() => {});
              setCopied(true);
              setTimeout(() => setCopied(false), 1600);
            }}
          >
            {copied ? <CheckIcon size={16} strokeWidth={2.4} className="text-teal" /> : <CopyIcon size={16} />}
            <span aria-live="polite">{copied ? "Хуулагдлаа" : "Дугаар хуулах"}</span>
          </button>
          <button
            type="button"
            disabled={untold.length === 0}
            className={cn(quietButton, "h-10")}
            onClick={() => setTold(untold.map((r) => r.key), true)}
          >
            Бүгдэд мэдэгдсэн
          </button>
        </div>
      </div>

      <ul className="border-t border-ink/8">
        {requests.map((request) => (
          <li
            key={request.key}
            className="flex items-center gap-3 border-b border-ink/8 px-4 py-1.5 text-sm last:border-0 md:px-5"
          >
            <a
              href={`tel:${request.phone}`}
              className={cn(
                "flex items-center gap-2 font-medium tabular-nums underline-offset-2 hover:underline",
                request.told && "text-mute",
              )}
            >
              <PhoneIcon size={14} />
              {spacedPhone(request.phone)}
            </a>
            <span className="min-w-0 flex-1 truncate text-xs text-mute">
              {timeAgo(request.at, now)}
              {request.sample && " · жишээ"}
            </span>
            <label className="flex h-11 cursor-pointer items-center gap-2 text-[13px]">
              <input
                type="checkbox"
                checked={request.told}
                onChange={(event) => setTold([request.key], event.target.checked)}
                className="size-4 accent-[var(--accent)]"
              />
              Мэдэгдсэн
            </label>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
