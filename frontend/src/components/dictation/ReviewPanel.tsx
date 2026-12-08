import { ArrowRight, CheckCircle2, RotateCcw, Volume2 } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {
  DictationEntity,
  DictationResult,
  DictationSentence,
  MappedFormResult,
} from "@/types";

import { EntityBadge } from "./EntityBadge";

interface ReviewPanelProps {
  initialResult: DictationResult;
  audioUrl?: string | null;
  onApply: (mapped: MappedFormResult, finalTranscript: string) => void;
  onCancel: () => void;
}

const SOAP_OPTIONS = [
  { value: "S", label: "S · Subjektif" },
  { value: "O", label: "O · Objektif" },
  { value: "A", label: "A · Asesmen" },
  { value: "P", label: "P · Rencana" },
] as const;

export function ReviewPanel({ initialResult, audioUrl, onApply, onCancel }: ReviewPanelProps) {
  const [sentences, setSentences] = useState<DictationSentence[]>(initialResult.sentences);
  const [entities, setEntities] = useState<DictationEntity[]>(initialResult.entities);

  function handleCycleAssertion(index: number) {
    setEntities((prev) => {
      const next = [...prev];
      const curr = next[index].assertion;
      const nextStatus = curr === "PRESENT" ? "ABSENT" : curr === "ABSENT" ? "POSSIBLE" : "PRESENT";
      next[index] = { ...next[index], assertion: nextStatus };
      return next;
    });
  }

  function handleChangeSoap(sentenceIdx: number, newSoap: string) {
    setSentences((prev) => {
      const next = [...prev];
      next[sentenceIdx] = { ...next[sentenceIdx], soap: newSoap };
      return next;
    });
  }

  // Sinkronkan koreksi dokter (label SOAP & status negasi entitas) ke pratinjau formulir
  const previewMapped = useMemo<MappedFormResult>(() => {
    const base = initialResult.mapped_form;
    const soapModified = sentences.some(
      (sent, idx) => sent.soap !== initialResult.sentences[idx]?.soap,
    );

    const statusByEntityKey = new Map<string, string>();
    for (const ent of entities) {
      statusByEntityKey.set(`${ent.label.toUpperCase()}::${ent.text.toLowerCase()}`, ent.assertion);
    }

    const absentTexts = (label: string) =>
      new Set(
        entities
          .filter((e) => e.label.toUpperCase() === label && e.assertion === "ABSENT")
          .map((e) => e.text.toLowerCase()),
      );

    const anamnesisFromSoap = sentences
      .filter((s) => s.soap === "S")
      .map((s) => s.text)
      .join(" ")
      .trim();

    const anamnesis = soapModified
      ? anamnesisFromSoap || initialResult.transcript
      : (base?.anamnesis ?? (anamnesisFromSoap || initialResult.transcript));

    const absentDiag = absentTexts("DIAGNOSIS");
    const baseDiag = (base?.diagnoses ?? []).filter(
      (d) => !absentDiag.has(d.name.toLowerCase()),
    );
    const diagNames = new Set(baseDiag.map((d) => d.name.toLowerCase()));
    const diagnoses = [...baseDiag];
    for (const ent of entities) {
      if (
        ent.label.toUpperCase() === "DIAGNOSIS" &&
        ent.assertion !== "ABSENT" &&
        !diagNames.has(ent.text.toLowerCase())
      ) {
        diagnoses.push({
          icd_code: null,
          name: ent.text,
          assertion: ent.assertion,
          source: "ai",
        });
        diagNames.add(ent.text.toLowerCase());
      }
    }

    const absentMed = absentTexts("OBAT");
    const baseMed = (base?.medications ?? []).filter(
      (m) => !absentMed.has(m.name.toLowerCase()),
    );
    const medNames = new Set(baseMed.map((m) => m.name.toLowerCase()));
    const medications = [...baseMed];
    for (const ent of entities) {
      if (
        ent.label.toUpperCase() === "OBAT" &&
        ent.assertion !== "ABSENT" &&
        !medNames.has(ent.text.toLowerCase())
      ) {
        medications.push({
          drug_id: null,
          name: ent.text,
          quantity: 1,
          source: "ai",
        });
        medNames.add(ent.text.toLowerCase());
      }
    }

    const absentProc = absentTexts("TINDAKAN");
    const procedures = (base?.procedures ?? []).filter(
      (p) => !absentProc.has(p.name.toLowerCase()),
    );

    const absentSign = absentTexts("TANDA");
    const physical_exam = (base?.physical_exam ?? []).map((item) => {
      const hasAbsentMatch = Array.from(absentSign).some((t) =>
        item.finding.toLowerCase().includes(t),
      );
      return hasAbsentMatch ? { ...item, is_normal: true } : item;
    });

    const educationFromSoap = sentences
      .filter((s) => s.soap === "P")
      .map((s) => s.text)
      .join(" ")
      .trim();

    const education = soapModified
      ? educationFromSoap
      : (base?.education ?? "");

    return {
      anamnesis,
      physical_exam,
      diagnoses,
      medications,
      procedures,
      education,
      summary_text: base?.summary_text ?? "Akan mengisi formulir pemeriksaan dokter",
    };
  }, [initialResult, sentences, entities]);

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
        <span className="font-semibold">Verifikasi Dokter: </span>
        Periksa hasil transkripsi di bawah. Klik sorotan kata untuk mengubah status (Ada / Disangkal /
        Dugaan) atau ubah kategori SOAP bila diperlukan sebelum diterapkan ke formulir.
      </div>

      {audioUrl && (
        <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-2.5">
          <Volume2 className="h-4 w-4 shrink-0 text-slate-500" />
          <audio controls src={audioUrl} className="h-8 w-full" />
        </div>
      )}

      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Hasil Transkripsi &amp; Penanda Klinis
        </h4>

        <div className="space-y-2.5">
          {sentences.map((sent, sIdx) => {
            const sentEntities = entities.filter((e) => e.sentence_idx === sIdx);

            return (
              <div
                key={sIdx}
                className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50/60 p-3 sm:flex-row sm:items-start"
              >
                <div className="shrink-0">
                  <select
                    aria-label={`Kategori SOAP kalimat ${sIdx + 1}`}
                    value={sent.soap}
                    onChange={(e) => handleChangeSoap(sIdx, e.target.value)}
                    className="cursor-pointer rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-800 shadow-2xs hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >
                    {SOAP_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1 text-sm leading-relaxed text-slate-800">
                  <SentenceWithEntities
                    sentenceText={sent.text}
                    entities={sentEntities}
                    onToggleEntity={(ent) => {
                      const globalIdx = entities.indexOf(ent);
                      if (globalIdx !== -1) handleCycleAssertion(globalIdx);
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
          <span className="font-semibold">Warna:</span>
          <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-900">
            Gejala
          </Badge>
          <Badge variant="outline" className="border-cyan-300 bg-cyan-50 text-cyan-900">
            Tanda Fisik
          </Badge>
          <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-900">
            Diagnosis
          </Badge>
          <Badge variant="outline" className="border-blue-300 bg-blue-50 text-blue-900">
            Obat
          </Badge>
          <Badge variant="outline" className="border-purple-300 bg-purple-50 text-purple-900">
            Tindakan
          </Badge>
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>Ringkasan Data yang Akan Masuk ke Formulir RME:</span>
        </div>

        <div className="grid gap-2 text-xs text-slate-700 sm:grid-cols-2">
          <div className="rounded-md border border-slate-200 bg-white p-2.5">
            <span className="font-semibold text-slate-800">Anamnesa:</span>
            <p className="mt-1 line-clamp-3 text-slate-600">
              {previewMapped.anamnesis || "Tidak ada keluhan tercatat"}
            </p>
          </div>

          <div className="rounded-md border border-slate-200 bg-white p-2.5">
            <span className="font-semibold text-slate-800">Pemeriksaan Fisik (Temuan):</span>
            <div className="mt-1">
              {previewMapped.physical_exam.filter((p) => !p.is_normal).length > 0 ? (
                <ul className="list-inside list-disc text-slate-600">
                  {previewMapped.physical_exam
                    .filter((p) => !p.is_normal)
                    .map((p) => (
                      <li key={p.body_site}>
                        <strong>{p.body_site}:</strong> {p.finding}
                      </li>
                    ))}
                </ul>
              ) : (
                <span className="text-slate-500">Semua organ normal</span>
              )}
            </div>
          </div>

          <div className="rounded-md border border-slate-200 bg-white p-2.5">
            <span className="font-semibold text-slate-800">Diagnosa Medis:</span>
            <div className="mt-1">
              {previewMapped.diagnoses.length > 0 ? (
                <ul className="list-inside list-disc text-slate-600">
                  {previewMapped.diagnoses.map((d, i) => (
                    <li key={i}>
                      {d.icd_code ? `[${d.icd_code}] ` : ""}
                      <strong>{d.name}</strong>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-slate-500">Tidak ada diagnosis positif</span>
              )}
            </div>
          </div>

          <div className="rounded-md border border-slate-200 bg-white p-2.5">
            <span className="font-semibold text-slate-800">Resep Obat &amp; Edukasi:</span>
            <div className="mt-1">
              {previewMapped.medications.length > 0 ? (
                <ul className="list-inside list-disc text-slate-600">
                  {previewMapped.medications.map((m, i) => (
                    <li key={i}>
                      {m.name} ({m.quantity} unit)
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-slate-500">Belum ada resep obat</span>
              )}
              {previewMapped.education && (
                <p className="mt-1 text-slate-600 italic">Edukasi: {previewMapped.education}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          <RotateCcw className="h-4 w-4" /> Ulangi Dikte
        </Button>

        <Button
          type="button"
          onClick={() => onApply(previewMapped, initialResult.transcript)}
          className="bg-emerald-600 text-white shadow-xs hover:bg-emerald-700"
        >
          Terapkan ke Formulir
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

/** Merender kalimat dengan memotong string berdasarkan offset start/end entitas (Aman dari XSS). */
function SentenceWithEntities({
  sentenceText,
  entities,
  onToggleEntity,
}: {
  sentenceText: string;
  entities: DictationEntity[];
  onToggleEntity?: (entity: DictationEntity) => void;
}) {
  if (entities.length === 0) {
    return <span>{sentenceText}</span>;
  }

  const sorted = [...entities].sort((a, b) => a.start - b.start);
  const elements: React.ReactNode[] = [];
  let lastIndex = 0;

  sorted.forEach((ent, idx) => {
    if (ent.start > lastIndex && ent.start <= sentenceText.length) {
      elements.push(
        <span key={`text-${idx}`}>{sentenceText.slice(lastIndex, ent.start)}</span>,
      );
    }

    if (ent.start < sentenceText.length && ent.end <= sentenceText.length) {
      elements.push(
        <span key={`ent-${idx}`} className="mx-0.5 inline-block">
          <EntityBadge
            entity={ent}
            interactive={Boolean(onToggleEntity)}
            onClick={() => onToggleEntity?.(ent)}
          />
        </span>,
      );
      lastIndex = ent.end;
    }
  });

  if (lastIndex < sentenceText.length) {
    elements.push(<span key="text-end">{sentenceText.slice(lastIndex)}</span>);
  }

  return <>{elements}</>;
}
