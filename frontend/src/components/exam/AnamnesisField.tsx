import { Mic } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function AnamnesisField({
  value,
  onChange,
  onOpenDictation,
}: {
  value: string;
  onChange: (value: string) => void;
  onOpenDictation?: () => void;
}) {
  return (
    <section className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Label htmlFor="exam-anamnesis" className="text-base font-semibold text-slate-900">
            Anamnesa (Subjektif)
          </Label>
          <p className="text-xs text-slate-500">
            Catat keluhan utama dan riwayat penyakit sekarang, atau gunakan dikte suara.
          </p>
        </div>
        <Button
          type="button"
          onClick={onOpenDictation}
          className="bg-emerald-600 text-white shadow-xs hover:bg-emerald-700"
        >
          <Mic className="h-4 w-4" /> Dikte Suara
        </Button>
      </div>
      <Textarea
        id="exam-anamnesis"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={5000}
        placeholder="Keluhan utama, onset, gejala penyerta, riwayat penyakit sekarang..."
        className="min-h-28 text-sm"
      />
    </section>
  );
}
