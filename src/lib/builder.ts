import type { CategorySlug, Product } from "@/data/catalog";

/*
 * PC builder rules: which parts a build needs and whether the chosen parts
 * fit together. Pure functions, so the page and (later) the server can share
 * them.
 */

export type SlotId = "cpu" | "motherboard" | "ram" | "gpu" | "storage" | "psu" | "cooler" | "case";

export const slots: { id: SlotId; label: string; category: CategorySlug }[] = [
  { id: "cpu", label: "Процессор", category: "cpu" },
  { id: "motherboard", label: "Эх хавтан", category: "motherboard" },
  { id: "ram", label: "Санах ой", category: "ram" },
  { id: "gpu", label: "Видео карт", category: "gpu" },
  { id: "storage", label: "SSD", category: "storage" },
  { id: "psu", label: "Тэжээл", category: "psu" },
  { id: "cooler", label: "Хөргөлт", category: "cooler" },
  { id: "case", label: "Кейс", category: "case" },
];

export type Build = Partial<Record<SlotId, Product>>;

/** Motherboard, drives, fans and the rest, on top of CPU and GPU. */
const BASE_WATTS = 80;
/** Headroom so the PSU is not run at its limit. */
const HEADROOM = 1.25;

export function estimatedWatts(build: Build): number {
  return BASE_WATTS + (build.cpu?.compat?.watts ?? 0) + (build.gpu?.compat?.watts ?? 0);
}

/** The PSU size to suggest, rounded up to the next 50W. */
export function recommendedPsu(build: Build): number {
  return Math.ceil((estimatedWatts(build) * HEADROOM) / 50) * 50;
}

export type Issue = { slots: SlotId[]; level: "error" | "warn"; message: string };

/** Problems between the parts chosen so far. */
export function buildIssues(build: Build): Issue[] {
  const issues: Issue[] = [];
  const { cpu, motherboard: mb, ram, gpu, psu, cooler, case: pcCase } = build;

  if (cpu && mb && cpu.compat?.socket !== mb.compat?.socket) {
    issues.push({
      slots: ["cpu", "motherboard"],
      level: "error",
      message: `Процессор ${cpu.compat?.socket}, эх хавтан ${mb.compat?.socket} сокеттэй: таарахгүй.`,
    });
  }
  if (ram && mb && ram.compat?.ramType !== mb.compat?.ramType) {
    issues.push({
      slots: ["ram", "motherboard"],
      level: "error",
      message: `Эх хавтан ${mb.compat?.ramType} санах ой авна, сонгосон нь ${ram.compat?.ramType}.`,
    });
  }
  if (mb && pcCase && mb.compat?.formFactor && !pcCase.compat?.formFactors?.includes(mb.compat.formFactor)) {
    issues.push({
      slots: ["motherboard", "case"],
      level: "error",
      message: `${mb.compat.formFactor} эх хавтан энэ кейсэнд багтахгүй.`,
    });
  }
  if (gpu && pcCase && (gpu.compat?.gpuLength ?? 0) > (pcCase.compat?.maxGpuLength ?? Infinity)) {
    issues.push({
      slots: ["gpu", "case"],
      level: "error",
      message: `Видео карт ${gpu.compat?.gpuLength}мм, кейс ${pcCase.compat?.maxGpuLength}мм хүртэл багтаана.`,
    });
  }
  if (cooler && cpu && cpu.compat?.socket && !cooler.compat?.sockets?.includes(cpu.compat.socket)) {
    issues.push({
      slots: ["cooler", "cpu"],
      level: "error",
      message: `Хөргөлт ${cpu.compat.socket} сокет дээр суухгүй.`,
    });
  }
  if (psu && (cpu || gpu)) {
    const need = estimatedWatts(build);
    const have = psu.compat?.watts ?? 0;
    if (have < need) {
      issues.push({
        slots: ["psu"],
        level: "error",
        message: `Тэжээл ${have}W, систем ойролцоогоор ${need}W зарцуулна.`,
      });
    } else if (have < recommendedPsu(build)) {
      issues.push({
        slots: ["psu"],
        level: "warn",
        message: `${recommendedPsu(build)}W+ тэжээл зөвлөж байна: одоогийнх нь нөөц багатай.`,
      });
    }
  }
  return issues;
}

/** Why a candidate part would clash with the rest of the build, or null if it fits. */
export function conflictFor(build: Build, slot: SlotId, candidate: Product): string | null {
  const trial: Build = { ...build, [slot]: candidate };
  const clash = buildIssues(trial).find((i) => i.level === "error" && i.slots.includes(slot));
  return clash?.message ?? null;
}
