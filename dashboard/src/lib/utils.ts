import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(value: number | null | undefined, digits = 0): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const rounded = Number(value).toFixed(digits);
  const negative = rounded.startsWith("-");
  const [integerPart, fractionPart] = (negative ? rounded.slice(1) : rounded).split(".");
  const grouped = (integerPart ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${negative ? "-" : ""}${grouped}${fractionPart ? `.${fractionPart}` : ""}`;
}

export function formatCompact(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (Math.abs(value) >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return formatNumber(value);
}

export function formatPercent(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return `${(value * 100).toFixed(digits)}%`;
}

export function formatSigned(value: number, digits = 2): string {
  if (Number.isNaN(value)) return "—";
  return `${value > 0 ? "+" : ""}${value.toFixed(digits)}`;
}

export function titleCase(value: string): string {
  return value
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export const TIER_STYLES: Record<string, string> = {
  "REAL · registry": "chip chip-teal",
  "REAL · literature": "chip chip-cobalt",
  SYNTHETIC: "chip chip-terracotta",
  ILLUSTRATIVE: "chip chip-amber",
  registry: "chip chip-teal",
  literature: "chip chip-cobalt",
  synthetic: "chip chip-terracotta",
  illustrative: "chip chip-amber",
};

export const CLASS_COLORS: Record<string, string> = {
  PRO: "#0e6b5c",
  ClinRO: "#1f4e8c",
  ObsRO: "#6b7f8c",
  PerfO: "#c26a3a",
  Survival: "#7a5aa6",
  Biomarker: "#2f6b4f",
  Imaging: "#a15c00",
  Safety: "#a23b3b",
  Composite: "#8a6d3b",
  Other: "#8a969e",
};

export const PALETTE = ["#0e6b5c", "#1f4e8c", "#c26a3a", "#7a5aa6", "#a15c00", "#2f6b4f", "#a23b3b", "#6b7f8c"];

export function visitLabel(months: number): string {
  if (months === 0) return "Baseline";
  if (months === 0.25) return "6 weeks";
  if (months === 3) return "3 months";
  if (months === 6) return "6 months";
  if (months === 12) return "12 months";
  if (months === 24) return "24 months";
  return `${months} months`;
}

export function shortVisitLabel(months: number): string {
  if (months === 0) return "BL";
  if (months === 0.25) return "6w";
  if (months === 3) return "3m";
  if (months === 6) return "6m";
  if (months === 12) return "12m";
  if (months === 24) return "24m";
  return `${months}m`;
}

export function shortPhase(label: string): string {
  const mapping: Record<string, string> = {
    "Early phase 1": "EP1",
    "Phase 1": "P1",
    "Phase 2": "P2",
    "Phase 3": "P3",
    "Phase 4": "P4",
    "Not applicable": "N/A",
    Missing: "Missing",
  };
  return mapping[label] ?? label;
}
