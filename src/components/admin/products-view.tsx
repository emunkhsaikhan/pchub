"use client";

import { useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CopyIcon, EditIcon, PlusIcon, SearchIcon, TrashIcon } from "@/components/icons";
import { categories } from "@/data/catalog";
import {
  hasPhoto,
  patchProduct,
  removeProduct,
  useAdminProducts,
  type AdminProduct,
} from "@/lib/admin/products";
import { LOW_STOCK } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/stores";
import { showToast } from "./toast";
import {
  Chip,
  Empty,
  InlineNumber,
  PageHeader,
  Panel,
  Segments,
  Select,
  Switch,
  Thumb,
  fieldClass,
  iconButton,
  primaryButton,
  quietButton,
} from "./ui";

type Show = "all" | "live" | "draft" | "out" | "low" | "nophoto";

const filters: { value: Show; label: string; test: (p: AdminProduct) => boolean }[] = [
  { value: "all", label: "Бүгд", test: () => true },
  { value: "live", label: "Нийтлэгдсэн", test: (p) => p.published },
  { value: "draft", label: "Ноорог", test: (p) => !p.published },
  { value: "out", label: "Дууссан", test: (p) => p.stock === 0 },
  { value: "low", label: "Цөөн үлдсэн", test: (p) => p.stock > 0 && p.stock <= LOW_STOCK },
  { value: "nophoto", label: "Зураггүй", test: (p) => !hasPhoto(p) },
];

const categoryName = (slug: string) => categories.find((c) => c.slug === slug)?.name ?? slug;

/** Keeps the list's filters in the address, so a filtered list can be linked to. */
function setParam(name: string, value: string) {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set(name, value);
  else url.searchParams.delete(name);
  window.history.replaceState(null, "", url);
}

/**
 * Every product in one list. Price, stock and "shown in the shop" are changed
 * right in the row, so day-to-day upkeep does not need the full form.
 */
export function ProductsView() {
  const params = useSearchParams();
  const products = useAdminProducts();
  const ready = useHydrated();
  const search = useRef<HTMLInputElement>(null);

  const show = (filters.find((f) => f.value === params.get("show"))?.value ?? "all") as Show;
  const category = params.get("category") ?? "";
  const q = params.get("q") ?? "";

  const words = q.toLocaleLowerCase("mn").split(/\s+/).filter(Boolean);
  const inScope = products.filter((p) => {
    if (category && p.category !== category) return false;
    const text = `${p.name} ${p.brand} ${p.slug}`.toLocaleLowerCase("mn");
    return words.every((word) => text.includes(word));
  });
  const test = filters.find((f) => f.value === show)!.test;
  const rows = inScope.filter(test);
  const filtered = show !== "all" || category !== "" || q !== "";

  return (
    <>
      <PageHeader
        title="Бараа"
        note={
          ready
            ? `${products.length} бараа · ${products.filter((p) => p.published).length} нь дэлгүүрт харагдаж байна`
            : " "
        }
      >
        <Link href="/admin/products/new" className={cn(primaryButton, "max-lg:hidden")}>
          <PlusIcon size={18} strokeWidth={2.2} />
          Бараа нэмэх
        </Link>
      </PageHeader>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-52 flex-1 sm:max-w-80">
            <span className="sr-only">Бараа хайх</span>
            <input
              ref={search}
              type="search"
              defaultValue={q}
              onChange={(event) => setParam("q", event.target.value.trim())}
              placeholder="Нэр, брэндээр хайх"
              className={cn(fieldClass, "pl-11")}
            />
            <SearchIcon
              size={17}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-mute"
            />
          </label>
          <label>
            <span className="sr-only">Ангилал</span>
            <Select value={category} onChange={(event) => setParam("category", event.target.value)}>
              <option value="">Бүх ангилал</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </Select>
          </label>
        </div>
        <Segments
          label="Төлөвөөр шүүх"
          value={show}
          onChange={(value) => setParam("show", value === "all" ? "" : value)}
          options={filters.map((f) => ({
            value: f.value,
            label: f.label,
            count: ready ? inScope.filter(f.test).length : undefined,
          }))}
        />
      </div>

      <Panel className="overflow-hidden">
        {!ready ? (
          <div aria-hidden="true" className="h-[28rem]" />
        ) : rows.length === 0 ? (
          <Empty
            title={filtered ? "Тохирох бараа алга" : "Бараа алга"}
            text={
              filtered
                ? "Хайлт эсвэл шүүлтүүрээ өөрчилж үзнэ үү."
                : "Эхний бараагаа нэмээд дэлгүүртээ гаргаарай. Зураг, нэр, үнэ гурав байхад хангалттай."
            }
          >
            {filtered ? (
              <button
                type="button"
                className={quietButton}
                onClick={() => {
                  // The search box keeps its own text, so it is emptied by hand.
                  if (search.current) search.current.value = "";
                  window.history.replaceState(null, "", window.location.pathname);
                }}
              >
                Шүүлтүүр арилгах
              </button>
            ) : (
              <Link href="/admin/products/new" className={primaryButton}>
                Бараа нэмэх
              </Link>
            )}
          </Empty>
        ) : (
          <>
            {/* Column titles for the wide layout; every field also carries its own label. */}
            <div
              aria-hidden="true"
              className="grid grid-cols-[minmax(0,1fr)_8rem_5.5rem_3.5rem_5rem] gap-4 border-b border-ink/8 px-4 py-2.5 text-xs font-medium text-mute max-md:hidden xl:grid-cols-[minmax(0,1fr)_9rem_6.5rem_4.5rem_7.5rem]"
            >
              <span>Бараа</span>
              <span className="pr-3.5 text-right">Үнэ</span>
              <span className="pr-3.5 text-right">Үлдэгдэл</span>
              <span>Дэлгүүрт</span>
              <span />
            </div>
            <ul>
              {rows.map((product) => (
                <ProductRow key={product.slug} product={product} />
              ))}
            </ul>
          </>
        )}
      </Panel>
    </>
  );
}

function ProductRow({ product }: { product: AdminProduct }) {
  const edit = `/admin/products/edit?id=${encodeURIComponent(product.slug)}`;

  // Phones: the name and the shop switch on one line, then price, stock and
  // actions. From `md` up everything sits in one row under the column titles.
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_6rem_auto] items-center gap-x-2 gap-y-2 border-b border-ink/8 p-3 last:border-0 md:grid-cols-[minmax(0,1fr)_8rem_5.5rem_3.5rem_5rem] xl:grid-cols-[minmax(0,1fr)_9rem_6.5rem_4.5rem_7.5rem] md:gap-x-4 md:px-4 md:py-2">
      <Link
        href={edit}
        className="group flex min-w-0 items-center gap-3 -outline-offset-2 max-md:col-span-2"
      >
        <Thumb product={product} className="size-12 rounded-[14px]" />
        <span className="flex min-w-0 flex-col gap-1">
          <span className="truncate text-sm font-medium group-hover:text-accent">{product.name}</span>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-mute">
            <span className="truncate">
              {product.brand} · {categoryName(product.category)}
            </span>
            {!product.published && <Chip tone="attention">Ноорог</Chip>}
            {product.stock === 0 && <Chip>{product.preorder ? "Захиалгаар" : "Дууссан"}</Chip>}
          </span>
        </span>
      </Link>

      <InlineNumber
        value={product.price}
        onCommit={(price) => patchProduct(product.slug, { price })}
        label={`${product.name}: үнэ`}
        suffix="₮"
        className="max-md:col-start-1 max-md:row-start-2"
      />
      <InlineNumber
        value={product.stock}
        onCommit={(stock) => patchProduct(product.slug, { stock })}
        label={`${product.name}: үлдэгдэл`}
        suffix="ш"
        className="max-md:col-start-2 max-md:row-start-2"
      />
      <div className="max-md:col-start-3 max-md:row-start-1 max-md:justify-self-end">
        <Switch
          checked={product.published}
          onChange={(published) => {
            patchProduct(product.slug, { published });
            showToast(published ? "Дэлгүүрт гарлаа" : "Дэлгүүрээс нуулаа");
          }}
          label={`${product.name}: дэлгүүрт харуулах`}
        />
      </div>
      <div className="flex items-center justify-end max-md:col-start-3 max-md:row-start-2">
        <Link href={edit} aria-label={`${product.name}: засах`} className={cn(iconButton, "max-xl:hidden")}>
          <EditIcon size={17} />
        </Link>
        <Link
          href={`/admin/products/new?from=${encodeURIComponent(product.slug)}`}
          aria-label={`${product.name}: хувилах`}
          title="Хувилах"
          className={iconButton}
        >
          <CopyIcon size={17} />
        </Link>
        <button
          type="button"
          aria-label={`${product.name}: устгах`}
          title="Устгах"
          className={iconButton}
          onClick={() => showToast(`«${product.name}» устгагдлаа`, removeProduct(product.slug))}
        >
          <TrashIcon size={17} />
        </button>
      </div>
    </li>
  );
}
