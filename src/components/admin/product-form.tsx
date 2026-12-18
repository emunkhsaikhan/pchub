"use client";

import { useId, useRef, useState, type DragEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CategoryGlyph,
  ChevronDownIcon,
  CloseIcon,
  ExternalIcon,
  PlusIcon,
  TrashIcon,
  UploadIcon,
} from "@/components/icons";
import { Price, ProductBadges, StockLabel } from "@/components/product/product-bits";
import { categories, products as catalog, type CategorySlug, type ProductTag } from "@/data/catalog";
import { formatBytes, shrinkImage, storeImage, useStoredImage } from "@/lib/admin/images";
import {
  blankProduct,
  copyOf,
  saveProduct,
  uniqueSlug,
  useAdminProducts,
  type AdminProduct,
} from "@/lib/admin/products";
import { cn } from "@/lib/cn";
import { eloshapesUrl } from "@/lib/external-tools";
import { useHydrated } from "@/lib/stores";
import { showToast } from "./toast";
import { Empty, Field, PageHeader, Panel, Select, fieldClass, primaryButton, quietButton } from "./ui";

/** Brands and filter values already in the catalog, offered as suggestions. */
const knownBrands = [...new Set(catalog.map((p) => p.brand))].sort((a, b) => a.localeCompare(b));

function knownFacetValues(key: string): string[] {
  return [...new Set(catalog.flatMap((p) => (p.facets[key] ? [p.facets[key]] : [])))];
}

/** "Logitech G502 X" → "Logitech": a known brand at the start of the name, else its first word. */
function guessBrand(name: string): string {
  const lower = name.trim().toLowerCase();
  return (
    knownBrands.find((brand) => lower.startsWith(brand.toLowerCase())) ?? name.trim().split(/\s+/)[0] ?? ""
  );
}

const digits = (text: string) => Number(text.replace(/\D/g, "")) || 0;

/** Loads the product to edit (or to copy from) and shows the form once it is known. */
export function ProductForm({ mode }: { mode: "new" | "edit" }) {
  const params = useSearchParams();
  const products = useAdminProducts();
  const ready = useHydrated();

  if (!ready) return <div aria-hidden="true" className="glass h-[36rem] rounded-[28px]" />;

  const slugs = products.map((p) => p.slug);
  const id = params.get(mode === "edit" ? "id" : "from");
  const source = id ? products.find((p) => p.slug === id) : undefined;

  if (mode === "edit" && !source) {
    return (
      <Panel>
        <Empty title="Бараа олдсонгүй" text="Энэ бараа устгагдсан эсвэл хаяг буруу байна.">
          <Link href="/admin/products" className={quietButton}>
            Барааны жагсаалт
          </Link>
        </Empty>
      </Panel>
    );
  }

  const initial = mode === "edit" ? source! : source ? copyOf(source, slugs) : blankProduct();
  // Remounts when another product is opened, so the fields start from it.
  return <Editor key={`${mode}:${id ?? ""}`} initial={initial} isNew={mode === "new"} taken={slugs} />;
}

type Upload = { count: number; before: number; after: number; failed: number };

function Editor({ initial, isNew, taken }: { initial: AdminProduct; isNew: boolean; taken: string[] }) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<{ name?: string; price?: string }>({});
  const [busy, setBusy] = useState(false);
  const [upload, setUpload] = useState<Upload>();
  const [dragging, setDragging] = useState(false);
  const brandTouched = useRef(Boolean(initial.brand));
  const fileInput = useRef<HTMLInputElement>(null);
  const brandsId = useId();

  const set = (patch: Partial<AdminProduct>) => setDraft((current) => ({ ...current, ...patch }));
  const category = categories.find((c) => c.slug === draft.category) ?? categories[0];
  const tags = draft.tags ?? [];

  async function addFiles(files: Iterable<File>) {
    setBusy(true);
    const result: Upload = { count: 0, before: 0, after: 0, failed: 0 };
    const keys: string[] = [];
    for (const file of files) {
      try {
        if (!file.type.startsWith("image/")) throw new Error("Not a picture");
        const { blob } = await shrinkImage(file);
        keys.push(await storeImage(blob));
        result.count += 1;
        result.before += file.size;
        result.after += blob.size;
      } catch {
        result.failed += 1;
      }
    }
    setDraft((current) => ({ ...current, photos: [...current.photos, ...keys] }));
    setUpload(result);
    setBusy(false);
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    if (event.dataTransfer.files.length) void addFiles(event.dataTransfer.files);
  }

  function save(published: boolean) {
    const name = draft.name.trim();
    const found: typeof errors = {};
    if (!name) found.name = "Барааны нэрийг оруулна уу.";
    // A draft may wait for its price; a published product needs one.
    if (published && !(draft.price > 0)) found.price = "Нийтлэхийн тулд үнээ оруулна уу.";
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementsByName(first)[0]?.focus();
      return;
    }

    const oldPrice = draft.oldPrice && draft.oldPrice > draft.price ? draft.oldPrice : undefined;
    saveProduct({
      ...draft,
      name,
      slug: draft.slug || uniqueSlug(name, taken),
      brand: draft.brand.trim() || guessBrand(name),
      summary: draft.summary.trim(),
      specs: draft.specs.filter(([label, value]) => label.trim() && value.trim()),
      oldPrice,
      preorder: draft.stock === 0 ? draft.preorder?.trim() || undefined : undefined,
      eloshapes: draft.category === "mouse" ? draft.eloshapes?.trim() || undefined : undefined,
      addedAt: draft.addedAt || new Date().toISOString().slice(0, 10),
      published,
    });
    showToast(published ? `«${name}» дэлгүүрт гарлаа` : `«${name}» ноорогт хадгалагдлаа`);
    router.push("/admin/products");
  }

  const actions = (
    <>
      <button type="submit" disabled={busy} className={cn(primaryButton, "flex-1")}>
        {isNew || !initial.published ? "Нийтлэх" : "Хадгалах"}
      </button>
      <button type="button" disabled={busy} onClick={() => save(false)} className={quietButton}>
        {initial.published && !isNew ? "Ноорог болгох" : "Ноорогт хадгалах"}
      </button>
    </>
  );

  return (
    <>
      <PageHeader
        title={isNew ? "Бараа нэмэх" : "Бараа засах"}
        note={
          isNew
            ? "Зураг, нэр, үнэ, ангилал байхад нийтэлж болно. Бусдыг дараа нөхнө."
            : `Хаяг: /product/${initial.slug}`
        }
      >
        <Link href="/admin/products" className={quietButton}>
          Болих
        </Link>
      </PageHeader>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          save(true);
        }}
        className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <div className="flex min-w-0 flex-col gap-5 lg:max-xl:pb-20">
          <Group title="Үндсэн мэдээлэл">
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Зураг</span>
              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={cn(
                  "flex flex-wrap gap-2.5 rounded-[20px] transition-shadow duration-150 ease-out",
                  dragging && "ring-2 ring-teal ring-offset-4 ring-offset-transparent",
                )}
              >
                {draft.photos.map((key, i) => (
                  <PhotoTile
                    key={key}
                    photo={key}
                    cover={i === 0}
                    onCover={() =>
                      set({ photos: [key, ...draft.photos.filter((other) => other !== key)] })
                    }
                    onRemove={() => set({ photos: draft.photos.filter((other) => other !== key) })}
                  />
                ))}
                {draft.image && (
                  <PhotoTile
                    src={draft.image}
                    cover={draft.photos.length === 0}
                    onRemove={() => set({ image: undefined })}
                  />
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => fileInput.current?.click()}
                  className="press glass-inset flex size-24 flex-col items-center justify-center gap-1.5 rounded-[18px] text-xs font-medium text-mute disabled:opacity-60 sm:size-28"
                >
                  <UploadIcon size={20} />
                  {busy ? "Боловсруулж байна" : "Зураг нэмэх"}
                </button>
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  tabIndex={-1}
                  aria-label="Зураг сонгох"
                  onChange={(event) => {
                    if (event.target.files?.length) void addFiles([...event.target.files]);
                    event.target.value = "";
                  }}
                />
              </div>
              <p aria-live="polite" className="text-xs leading-relaxed text-mute">
                {upload && upload.count > 0 ? (
                  <>
                    {upload.count} зургийг автоматаар жижигрүүллээ:{" "}
                    <b className="font-semibold text-ink">
                      {formatBytes(upload.before)} → {formatBytes(upload.after)}
                    </b>
                    .{" "}
                  </>
                ) : (
                  "Утаснаасаа шууд авсан зураг болно: чирж оруулах эсвэл сонгоход автоматаар жижигрүүлнэ. Эхний зураг нүүр зураг болно. "
                )}
                {upload && upload.failed > 0 && (
                  <span className="text-accent">
                    {upload.failed} файлыг зураг болгон уншиж чадсангүй. JPG, PNG эсвэл WebP файл сонгоно уу.
                  </span>
                )}
              </p>
            </div>

            <Field
              name="name"
              label="Барааны нэр"
              value={draft.name}
              placeholder="Жишээ: Logitech G PRO X Superlight 2"
              error={errors.name}
              onChange={(event) => {
                set({ name: event.target.value });
                if (errors.name) setErrors((current) => ({ ...current, name: undefined }));
              }}
              onBlur={() => {
                if (!brandTouched.current && draft.name.trim()) set({ brand: guessBrand(draft.name) });
              }}
            />

            <div className="grid gap-3 sm:grid-cols-3">
              <Field
                name="price"
                label="Үнэ (₮)"
                inputMode="numeric"
                value={draft.price ? draft.price.toLocaleString("en-US") : ""}
                placeholder="0"
                error={errors.price}
                onChange={(event) => {
                  set({ price: digits(event.target.value) });
                  if (errors.price) setErrors((current) => ({ ...current, price: undefined }));
                }}
              />
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-medium">Ангилал</span>
                <Select
                  value={draft.category}
                  onChange={(event) => set({ category: event.target.value as CategorySlug, facets: {} })}
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-medium">Брэнд</span>
                <input
                  value={draft.brand}
                  list={brandsId}
                  onChange={(event) => {
                    brandTouched.current = true;
                    set({ brand: event.target.value });
                  }}
                  className={fieldClass}
                />
                <datalist id={brandsId}>
                  {knownBrands.map((brand) => (
                    <option key={brand} value={brand} />
                  ))}
                </datalist>
              </label>
            </div>
          </Group>

          <Group title="Үлдэгдэл, хямдрал">
            <div className="grid gap-3 sm:grid-cols-3">
              <Field
                label="Үлдэгдэл (ширхэг)"
                inputMode="numeric"
                value={String(draft.stock)}
                onChange={(event) => set({ stock: digits(event.target.value) })}
              />
              <Field
                label="Хуучин үнэ (₮)"
                hint={
                  draft.oldPrice && draft.oldPrice > draft.price && draft.price > 0
                    ? `−${Math.round((1 - draft.price / draft.oldPrice) * 100)}% хямдрал гэж гарна`
                    : "Хямдарсан бол өмнөх үнэ"
                }
                inputMode="numeric"
                value={draft.oldPrice ? draft.oldPrice.toLocaleString("en-US") : ""}
                onChange={(event) => set({ oldPrice: digits(event.target.value) || undefined })}
              />
              <Field
                label="Баталгаа (сар)"
                inputMode="numeric"
                value={String(draft.warrantyMonths)}
                onChange={(event) => set({ warrantyMonths: digits(event.target.value) })}
              />
            </div>

            {draft.stock === 0 && (
              <Field
                label="Захиалгаар авах бол хүлээх хугацаа"
                hint="Хоосон орхивол «Дууссан» гэж гараад, худалдан авагч «Ирэхээр мэдэгдэх» хүсэлт үлдээнэ."
                placeholder="Жишээ: 7–14 хоног"
                value={draft.preorder ?? ""}
                onChange={(event) => set({ preorder: event.target.value })}
              />
            )}

            <fieldset className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <legend className="mb-1.5 font-medium">Тэмдэглэгээ</legend>
              {(
                [
                  ["new", "Шинэ"],
                  ["hot", "Hot"],
                ] satisfies [ProductTag, string][]
              ).map(([tag, label]) => (
                <label key={tag} className="flex h-9 cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={tags.includes(tag)}
                    onChange={(event) =>
                      set({ tags: event.target.checked ? [...tags, tag] : tags.filter((t) => t !== tag) })
                    }
                    className="size-4 accent-[var(--accent)]"
                  />
                  {label}
                </label>
              ))}
            </fieldset>
          </Group>

          <details open={!isNew} className="group glass rounded-[24px] md:rounded-[28px]">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 md:px-6 [&::-webkit-details-marker]:hidden">
              <span className="flex flex-col gap-0.5">
                <span className="font-display text-[17px] font-bold">Дэлгэрэнгүй</span>
                <span className="text-sm text-mute">Товч тайлбар, үзүүлэлт, шүүлтүүр. Дараа нөхөж болно.</span>
              </span>
              <ChevronDownIcon
                size={18}
                className="shrink-0 text-mute transition-transform duration-200 ease-out group-open:rotate-180 motion-reduce:transition-none"
              />
            </summary>
            <div className="flex flex-col gap-5 border-t border-ink/8 p-5 md:px-6">
              <Field
                label="Товч тайлбар"
                hint="Барааны карт дээр нэрийн доор нэг мөрөөр гарна."
                placeholder="Жишээ: Wireless, HERO 2, 32K DPI, 60 гр"
                value={draft.summary}
                onChange={(event) => set({ summary: event.target.value })}
              />

              {category.facets.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium">Шүүлтүүрийн утга</span>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {category.facets.map((facet) => (
                      <FacetField
                        key={facet.key}
                        label={facet.label}
                        options={knownFacetValues(facet.key)}
                        value={draft.facets[facet.key] ?? ""}
                        onChange={(value) => set({ facets: { ...draft.facets, [facet.key]: value } })}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium">Техник үзүүлэлт</span>
                {draft.specs.map(([label, value], i) => (
                  <div key={i} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] gap-2">
                    <input
                      aria-label={`Үзүүлэлт ${i + 1}: нэр`}
                      placeholder="Нэр (Жин)"
                      value={label}
                      onChange={(event) =>
                        set({
                          specs: draft.specs.map((row, j) => (j === i ? [event.target.value, row[1]] : row)),
                        })
                      }
                      className={fieldClass}
                    />
                    <input
                      aria-label={`Үзүүлэлт ${i + 1}: утга`}
                      placeholder="Утга (60 гр)"
                      value={value}
                      onChange={(event) =>
                        set({
                          specs: draft.specs.map((row, j) => (j === i ? [row[0], event.target.value] : row)),
                        })
                      }
                      className={fieldClass}
                    />
                    <button
                      type="button"
                      aria-label={`Үзүүлэлт ${i + 1}: хасах`}
                      onClick={() => set({ specs: draft.specs.filter((_, j) => j !== i) })}
                      className="press grid size-11 place-items-center rounded-full text-mute transition-colors duration-150 ease-out hover:bg-soft hover:text-ink"
                    >
                      <TrashIcon size={17} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => set({ specs: [...draft.specs, ["", ""]] })}
                  className={cn(quietButton, "self-start")}
                >
                  <PlusIcon size={16} />
                  Үзүүлэлт нэмэх
                </button>
              </div>

              {draft.category === "mouse" && (
                <div className="flex flex-col gap-2">
                  <Field
                    label="EloShapes дээрх нэр"
                    hint="Оруулбал барааны хуудсанд «Хэлбэр, хэмжээг харьцуулах» холбоос гарна. eloshapes.com дээрх хаягийн p= хэсэг."
                    placeholder="logitech-g-pro-x-superlight-2"
                    value={draft.eloshapes ?? ""}
                    onChange={(event) => set({ eloshapes: event.target.value.trim() })}
                  />
                  {draft.eloshapes && (
                    <a
                      href={eloshapesUrl([draft.eloshapes])}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 self-start text-sm font-medium text-ink underline-offset-2 hover:underline"
                    >
                      Холбоосыг шалгах
                      <ExternalIcon size={14} className="text-mute" />
                      <span className="sr-only">(шинэ цонхонд нээгдэнэ)</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </details>
        </div>

        {/* Wide screens: what buyers will see, with the actions under it. */}
        <aside className="sticky top-6 flex flex-col gap-4 max-xl:hidden">
          <Preview product={draft} categoryName={category.name} />
          <div className="flex gap-2">{actions}</div>
        </aside>

        {/* Narrower screens: the actions stay in reach at the bottom, where the
            tab bar is on other pages. A child of the form, not of a glass panel,
            whose blur would pin it in place. */}
        <div className="glass fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 flex gap-2 rounded-full p-1.5 lg:right-6 lg:bottom-6 lg:left-[17.75rem] xl:hidden">
          {actions}
        </div>
      </form>
    </>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Panel className="flex flex-col gap-5 p-5 md:p-6">
      <h2 className="font-display text-[17px] font-bold">{title}</h2>
      {children}
    </Panel>
  );
}

function FacetField({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="text-mute">{label}</span>
      <input value={value} list={id} onChange={(event) => onChange(event.target.value)} className={fieldClass} />
      <datalist id={id}>
        {options.map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>
    </label>
  );
}

/** One picture in the form: an uploaded one (by key) or the catalog's file (by URL). */
function PhotoTile({
  photo,
  src,
  cover,
  onCover,
  onRemove,
}: {
  photo?: string;
  src?: string;
  cover: boolean;
  onCover?: () => void;
  onRemove: () => void;
}) {
  const stored = useStoredImage(photo);
  const url = src ?? stored;
  return (
    <div className="relative size-24 overflow-hidden rounded-[18px] bg-glass sm:size-28">
      {url && (
        // eslint-disable-next-line @next/next/no-img-element -- a blob: URL from the browser's image store cannot go through the image optimizer
        <img src={url} alt="" className="size-full object-cover" />
      )}
      {cover ? (
        <span className="absolute bottom-1.5 left-1.5 rounded-full bg-[#1f2633]/80 px-2 py-0.5 text-[11px] font-medium text-white">
          Нүүр зураг
        </span>
      ) : (
        onCover && (
          <button
            type="button"
            onClick={onCover}
            className="absolute inset-x-1.5 bottom-1.5 rounded-full bg-white/85 py-1 text-[11px] font-semibold text-[#1f2633]"
          >
            Нүүр болгох
          </button>
        )
      )}
      <button
        type="button"
        aria-label="Зургийг хасах"
        onClick={onRemove}
        className="absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full bg-white/85 text-[#1f2633]"
      >
        <CloseIcon size={14} strokeWidth={2.4} />
      </button>
    </div>
  );
}

/** The product as its card will look in the shop, updating while the form is filled in. */
function Preview({ product, categoryName }: { product: AdminProduct; categoryName: string }) {
  const stored = useStoredImage(product.photos[0]);
  const src = product.photos.length > 0 ? stored : product.image;
  return (
    <Panel className="flex flex-col gap-3 p-3">
      <span className="px-2 pt-1 text-xs font-medium text-mute">Дэлгүүрт ингэж харагдана</span>
      <div className="relative grid aspect-square place-items-center overflow-hidden rounded-[20px] bg-glass">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element -- see PhotoTile
          <img src={src} alt="" className="size-full object-cover" />
        ) : (
          <CategoryGlyph name={product.category} strokeWidth={1.8} className="size-20 text-teal opacity-80" />
        )}
        <ProductBadges product={product} className="absolute top-3 left-3" />
      </div>
      <div className="flex flex-col gap-1.5 px-2 pb-2">
        <span className="font-mono text-[11px] tracking-wide text-mute uppercase">
          {product.brand || "Брэнд"} · {categoryName}
        </span>
        <span className="line-clamp-2 text-[15px] leading-snug font-semibold">
          {product.name || "Барааны нэр"}
        </span>
        {product.summary && <span className="line-clamp-1 text-xs text-mute">{product.summary}</span>}
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          {product.price > 0 ? (
            <Price price={product.price} oldPrice={product.oldPrice} />
          ) : (
            <span className="text-sm text-mute">Үнэ оруулаагүй</span>
          )}
          <StockLabel product={{ stock: product.stock, preorder: product.preorder?.trim() || undefined }} />
        </div>
      </div>
    </Panel>
  );
}
