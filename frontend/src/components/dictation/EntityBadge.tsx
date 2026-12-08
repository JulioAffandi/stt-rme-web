import type { DictationEntity } from "@/types";

interface EntityBadgeProps {
  entity: DictationEntity;
  onClick?: () => void;
  interactive?: boolean;
}

const CATEGORY_LABELS: Record<string, string> = {
  GEJALA: "Gejala",
  TANDA: "Tanda Fisik",
  DIAGNOSIS: "Diagnosis",
  OBAT: "Obat",
  TINDAKAN: "Tindakan",
  PENUNJANG: "Penunjang",
};

const ASSERTION_LABELS: Record<string, string> = {
  PRESENT: "Ada",
  ABSENT: "Disangkal",
  POSSIBLE: "Dugaan",
};

export function EntityBadge({ entity, onClick, interactive = false }: EntityBadgeProps) {
  const labelColor = getLabelColor(entity.label);
  const isAbsent = entity.assertion === "ABSENT";
  const isPossible = entity.assertion === "POSSIBLE";
  const categoryName = CATEGORY_LABELS[entity.label.toUpperCase()] ?? entity.label;
  const assertionName = ASSERTION_LABELS[entity.assertion] ?? entity.assertion;
  const tooltip = `${categoryName} · Status: ${assertionName}${interactive ? " (Klik untuk ubah status)" : ""}`;

  const content = (
    <>
      <span className={isAbsent ? "line-through opacity-75" : ""}>{entity.text}</span>
      {isAbsent && (
        <span className="rounded bg-red-600 px-1 py-0.2 text-xs font-semibold text-white">
          Disangkal
        </span>
      )}
      {isPossible && (
        <span className="rounded bg-amber-600 px-1 py-0.2 text-xs font-semibold text-white">
          Dugaan
        </span>
      )}
    </>
  );

  const baseClass = `inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors ${labelColor}`;

  if (interactive) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={tooltip}
        aria-label={tooltip}
        className={`${baseClass} cursor-pointer hover:ring-2 hover:ring-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600`}
      >
        {content}
      </button>
    );
  }

  return (
    <span title={tooltip} className={baseClass}>
      {content}
    </span>
  );
}

export function getLabelColor(label: string): string {
  switch (label.toUpperCase()) {
    case "GEJALA":
      return "bg-amber-50 text-amber-900 border-amber-300";
    case "TANDA":
      return "bg-cyan-50 text-cyan-900 border-cyan-300";
    case "DIAGNOSIS":
      return "bg-emerald-50 text-emerald-900 border-emerald-300";
    case "OBAT":
      return "bg-blue-50 text-blue-900 border-blue-300";
    case "TINDAKAN":
      return "bg-purple-50 text-purple-900 border-purple-300";
    case "PENUNJANG":
      return "bg-slate-100 text-slate-800 border-slate-300";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}
