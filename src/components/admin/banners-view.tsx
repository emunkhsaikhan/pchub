"use client";

import { useRef, useState } from "react";
import { ChevronDownIcon, ChevronUpIcon, ImageIcon, TrashIcon, UploadIcon } from "@/components/icons";
import { BANNER_LIMIT, bannersStore, type Banner } from "@/lib/admin/banners";
import { shrinkImage, storeImage, useStoredImage } from "@/lib/admin/images";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/stores";
import { showToast } from "./toast";
import { Empty, PageHeader, Panel, Switch, fieldClass, iconButton, primaryButton } from "./ui";

/** Reads a picked file, shrinks it for a full-width banner and keeps it. */
async function keepBanner(file: File): Promise<string | null> {
  try {
    if (!file.type.startsWith("image/")) throw new Error("Not a picture");
    const { blob } = await shrinkImage(file, 1920);
    return await storeImage(blob);
  } catch {
    showToast("Энэ файлыг зураг болгон уншиж чадсангүй. JPG, PNG эсвэл WebP сонгоно уу.");
    return null;
  }
}

/**
 * The home page's big banners: add, replace, reorder, hide. They show in this
 * order; the home page has room for eight.
 */
export function BannersView() {
  const banners = bannersStore.use();
  const ready = useHydrated();
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const full = banners.length >= BANNER_LIMIT;

  const update = (id: string, patch: Partial<Banner>) =>
    bannersStore.update((list) => list.map((b) => (b.id === id ? { ...b, ...patch } : b)));

  function move(index: number, by: number) {
    bannersStore.update((list) => {
      const next = [...list];
      const [banner] = next.splice(index, 1);
      next.splice(index + by, 0, banner);
      return next;
    });
  }

  async function add(file: File) {
    setBusy(true);
    const photo = await keepBanner(file);
    if (photo) {
      bannersStore.update((list) => [
        ...list,
        { id: `banner-${Date.now().toString(36)}`, title: "", href: "/catalog", active: true, photo },
      ]);
    }
    setBusy(false);
  }

  const addButton = (
    <>
      <button
        type="button"
        disabled={busy || full}
        onClick={() => picker.current?.click()}
        className={primaryButton}
      >
        <UploadIcon size={17} />
        {busy ? "Боловсруулж байна" : "Баннер нэмэх"}
      </button>
      <input
        ref={picker}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-label="Баннерын зураг сонгох"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void add(file);
          event.target.value = "";
        }}
      />
    </>
  );

  return (
    <>
      <PageHeader
        title="Баннер"
        note={
          ready
            ? `Нүүр хуудасны том зураг. ${BANNER_LIMIT}-аас ${banners.length} ашиглаж байна. Зөвлөмж: 1440 × 380 харьцаатай хэвтээ зураг.`
            : " "
        }
      >
        {addButton}
      </PageHeader>

      {!ready ? (
        <div aria-hidden="true" className="glass h-80 rounded-[28px]" />
      ) : banners.length === 0 ? (
        <Panel>
          <Empty
            title="Баннер алга"
            text="Хямдрал, шинэ бараагаа нүүр хуудасны дээд хэсэгт том зургаар харуулаарай."
          />
        </Panel>
      ) : (
        <ol className="flex flex-col gap-4">
          {banners.map((banner, i) => (
            <li key={banner.id}>
              <BannerCard
                banner={banner}
                position={i + 1}
                first={i === 0}
                last={i === banners.length - 1}
                onChange={(patch) => update(banner.id, patch)}
                onMove={(by) => move(i, by)}
                onRemove={() => {
                  const before = bannersStore.get();
                  bannersStore.set(before.filter((b) => b.id !== banner.id));
                  showToast("Баннер устгагдлаа", () => bannersStore.set(before));
                }}
              />
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

function BannerCard({
  banner,
  position,
  first,
  last,
  onChange,
  onMove,
  onRemove,
}: {
  banner: Banner;
  position: number;
  first: boolean;
  last: boolean;
  onChange: (patch: Partial<Banner>) => void;
  onMove: (by: number) => void;
  onRemove: () => void;
}) {
  const stored = useStoredImage(banner.photo);
  const src = banner.photo ? stored : banner.src;
  const picker = useRef<HTMLInputElement>(null);
  const name = banner.title || `Баннер ${position}`;

  return (
    <Panel className={cn("flex flex-col gap-3 p-3 md:p-4", !banner.active && "opacity-70")}>
      <div className="relative grid aspect-[1440/380] place-items-center overflow-hidden rounded-[18px] bg-glass">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element -- a blob: URL from the browser's image store cannot go through the image optimizer
          <img src={src} alt="" className="size-full object-cover" />
        ) : (
          <ImageIcon size={28} className="text-mute" />
        )}
        <span className="absolute top-2.5 left-2.5 grid h-7 min-w-7 place-items-center rounded-full bg-[#1f2633]/80 px-2 text-xs font-semibold text-white tabular-nums">
          {position}
        </span>
        {!banner.active && (
          <span className="absolute top-2.5 right-2.5 rounded-full bg-[#1f2633]/80 px-2.5 py-1 text-xs font-medium text-white">
            Нуусан
          </span>
        )}
      </div>

      <div className="grid items-end gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Юуны тухай</span>
          <input
            value={banner.title}
            placeholder="Жишээ: Шинэ жилийн хямдрал"
            onChange={(event) => onChange({ title: event.target.value })}
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Дарахад очих хаяг</span>
          <input
            value={banner.href}
            placeholder="/catalog/mouse"
            onChange={(event) => onChange({ href: event.target.value.trim() })}
            className={cn(fieldClass, "font-mono text-[13px]")}
          />
        </label>
        <div className="flex items-center justify-between gap-1 md:justify-end">
          <span className="flex items-center gap-1 text-sm">
            <Switch
              checked={banner.active}
              onChange={(active) => onChange({ active })}
              label={`${name}: нүүр хуудсанд харуулах`}
            />
            <span aria-hidden="true" className="text-mute md:hidden">
              Харуулах
            </span>
          </span>
          <span className="flex items-center">
            <button
              type="button"
              aria-label={`${name}: зураг солих`}
              title="Зураг солих"
              className={iconButton}
              onClick={() => picker.current?.click()}
            >
              <UploadIcon size={17} />
            </button>
            <input
              ref={picker}
              type="file"
              accept="image/*"
              className="sr-only"
              tabIndex={-1}
              aria-label={`${name}: зураг сонгох`}
              onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                const photo = await keepBanner(file);
                if (photo) onChange({ photo, src: undefined });
              }}
            />
            <button
              type="button"
              aria-label={`${name}: дээш зөөх`}
              title="Дээш зөөх"
              disabled={first}
              className={cn(iconButton, "disabled:opacity-35")}
              onClick={() => onMove(-1)}
            >
              <ChevronUpIcon size={18} />
            </button>
            <button
              type="button"
              aria-label={`${name}: доош зөөх`}
              title="Доош зөөх"
              disabled={last}
              className={cn(iconButton, "disabled:opacity-35")}
              onClick={() => onMove(1)}
            >
              <ChevronDownIcon size={18} />
            </button>
            <button
              type="button"
              aria-label={`${name}: устгах`}
              title="Устгах"
              className={iconButton}
              onClick={onRemove}
            >
              <TrashIcon size={17} />
            </button>
          </span>
        </div>
      </div>
    </Panel>
  );
}
