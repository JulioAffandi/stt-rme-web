import { History } from "lucide-react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { calcAge, formatDate, genderLabel, initials } from "@/lib/format";
import type { EncounterSummary, Patient } from "@/types";

/** Kartu identitas klinis pasien — ringkas, fokus biodata & riwayat kunjungan terakhir. */
export function PatientCard({
  patient,
  recentEncounters,
  currentEncounterId,
  hideHistoryLink = false,
}: {
  patient: Patient;
  recentEncounters?: EncounterSummary[];
  currentEncounterId?: number;
  hideHistoryLink?: boolean;
}) {
  const pastVisits = (recentEncounters ?? [])
    .filter((e) => e.id !== currentEncounterId)
    .slice(0, 3);

  return (
    <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-4 shadow-xs lg:sticky lg:top-20">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-base font-bold text-emerald-800"
          aria-hidden="true"
        >
          {initials(patient.full_name)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-slate-900">{patient.full_name}</p>
          <Badge variant="outline" className="mt-1 font-mono text-xs tabular-nums text-slate-600">
            {patient.medical_record_no}
          </Badge>
        </div>
      </div>

      <dl className="space-y-2 text-sm">
        <Row label="Usia" value={`${calcAge(patient.birth_date)} tahun`} />
        <Row label="Tgl Lahir" value={formatDate(patient.birth_date)} />
        <Row label="Jenis Kelamin" value={genderLabel(patient.gender)} />
      </dl>

      {recentEncounters !== undefined && (
        <div className="space-y-2 border-t border-slate-100 pt-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <History className="h-3.5 w-3.5" /> Kunjungan Sebelumnya
          </p>
          {pastVisits.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada riwayat kunjungan sebelumnya.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {pastVisits.map((visit) => (
                <li
                  key={visit.id}
                  className="rounded-md border border-slate-100 bg-slate-50 p-2 text-slate-700"
                >
                  <p className="font-medium text-slate-800">{formatDate(visit.started_at)}</p>
                  <p className="mt-0.5 line-clamp-2 text-slate-600">
                    {visit.diagnoses.length > 0
                      ? visit.diagnoses.join(", ")
                      : "Belum ada diagnosis tercatat"}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {!hideHistoryLink && (
        <Button asChild variant="outline" size="sm" className="w-full">
          <Link to={`/patients/${patient.id}`}>Lihat Riwayat Lengkap</Link>
        </Button>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium tabular-nums text-slate-800">{value}</dd>
    </div>
  );
}
