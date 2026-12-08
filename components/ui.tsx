import type { ProbeStatus } from "@/lib/probes/types";
import type { VerdictLevel } from "@/lib/verdict/engine";

export const verdictStyles: Record<
  VerdictLevel,
  { card: string; badge: string; dot: string }
> = {
  safe: {
    card: "bg-safe-bg border-guard",
    badge: "bg-guard text-white",
    dot: "bg-guard",
  },
  care: {
    card: "bg-caution-bg border-caution",
    badge: "bg-caution text-white",
    dot: "bg-caution",
  },
  avoid: {
    card: "bg-avoid-bg border-avoid",
    badge: "bg-avoid text-white",
    dot: "bg-avoid",
  },
};

export function VerdictBadge({
  level,
  title,
}: {
  level: VerdictLevel;
  title: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${verdictStyles[level].badge}`}
    >
      {title}
    </span>
  );
}

export const probeStatusStyles: Record<
  ProbeStatus,
  { label: string; classes: string }
> = {
  pass: { label: "Passed", classes: "bg-safe-bg text-guard-dark" },
  caution: { label: "Caution", classes: "bg-caution-bg text-caution" },
  fail: { label: "Problem found", classes: "bg-avoid-bg text-avoid" },
  unavailable: { label: "Could not run", classes: "bg-ink/10 text-ink/60" },
};

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
