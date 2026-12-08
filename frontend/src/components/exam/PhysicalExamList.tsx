import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { BODY_SITES } from "@/lib/format";
import { cn } from "@/lib/utils";

import { NORMAL_TEXT, type PhysicalMap } from "./examState";

/** 12 organ pemeriksaan fisik: grid 2 kolom agar ringkas. Tak dicentang => "Normal". */
export function PhysicalExamList({
  value,
  onChange,
}: {
  value: PhysicalMap;
  onChange: (value: PhysicalMap) => void;
}) {
  const abnormalCount = BODY_SITES.filter((site) => value[site]?.checked).length;

  function toggle(site: string, checked: boolean) {
    onChange({
      ...value,
      [site]: { checked, finding: checked ? "" : NORMAL_TEXT },
    });
  }

  function setFinding(site: string, finding: string) {
    onChange({ ...value, [site]: { ...value[site], finding } });
  }

  return (
    <section className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Pemeriksaan Fisik (Objektif)</h3>
          <p className="text-xs text-slate-500">
            Centang organ yang memiliki temuan abnormal. Organ yang tidak dicentang tercatat Normal.
          </p>
        </div>
        <Badge
          variant="outline"
          className={
            abnormalCount > 0
              ? "border-amber-300 bg-amber-50 text-amber-900"
              : "border-slate-200 bg-slate-50 text-slate-600"
          }
        >
          {abnormalCount > 0 ? `${abnormalCount} Temuan Abnormal` : "Semua Organ Normal"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {BODY_SITES.map((site) => {
          const row = value[site] ?? { checked: false, finding: NORMAL_TEXT };
          const inputId = `exam-physical-${site.replace(/\s+/g, "-").toLowerCase()}`;
          return (
            <div
              key={site}
              className={cn(
                "space-y-1.5 rounded-lg border p-2.5 transition-colors",
                row.checked
                  ? "border-emerald-300 bg-emerald-50/40"
                  : "border-slate-200 bg-white",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`${inputId}-check`}
                  className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-800"
                >
                  <input
                    id={`${inputId}-check`}
                    type="checkbox"
                    checked={row.checked}
                    onChange={(e) => toggle(site, e.target.checked)}
                    className="h-4 w-4 cursor-pointer accent-emerald-600"
                  />
                  <span>{site}</span>
                </label>
                {row.source === "ai" && row.checked && (
                  <Badge
                    variant="outline"
                    className="border-emerald-300 bg-white text-xs text-emerald-800"
                    title="Terisi dari dikte suara — mohon verifikasi dokter"
                  >
                    AI · Cek
                  </Badge>
                )}
              </div>
              <Input
                id={inputId}
                aria-label={`Temuan ${site}`}
                value={row.finding}
                disabled={!row.checked}
                onChange={(e) => setFinding(site, e.target.value)}
                maxLength={500}
                placeholder={row.checked ? "Tuliskan temuan klinis..." : undefined}
                className={cn("h-8 text-sm", !row.checked && "bg-slate-50 text-slate-500")}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
