import { CalendarDays, Plus, Search, Stethoscope, Users } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useMe } from "@/hooks/useAuth";
import { useCreateEncounter, useDashboardSummary, usePatients } from "@/hooks/useRme";
import { getApiErrorMessage } from "@/lib/api";
import { calcAge, genderLabel } from "@/lib/format";

function StatCard({
  title,
  value,
  hint,
  icon: Icon,
  accentClass,
}: {
  title: string;
  value: string;
  hint: string;
  icon: typeof Users;
  accentClass: string;
}) {
  return (
    <Card className="border-slate-200 shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-slate-600">{title}</CardTitle>
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${accentClass}`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
      </CardHeader>
      <CardContent>
        <p className="tabular-nums text-3xl font-bold text-slate-900">{value}</p>
        <CardDescription className="mt-1 text-xs text-slate-500">{hint}</CardDescription>
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const { data: user } = useMe();
  const { data: summary } = useDashboardSummary();
  const { data: patients, isLoading, isError, error } = usePatients(q.trim());
  const createEncounter = useCreateEncounter();

  const [todayLabel] = useState(() =>
    new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  );

  function startExam(patientId: number) {
    createEncounter.mutate(
      { patient_id: patientId },
      { onSuccess: (enc) => navigate(`/encounters/${enc.id}/exam`) },
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Selamat bertugas{user ? `, ${user.full_name}` : ""}
          </h1>
          <p className="text-sm text-slate-500">{todayLabel}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to="/patients/new">
              <Plus /> Pasien Baru
            </Link>
          </Button>
          <Button asChild className="bg-emerald-600 text-white hover:bg-emerald-700">
            <Link to="/exam">
              <Stethoscope /> Mulai Pemeriksaan
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          title="Pasien Terdaftar"
          value={summary ? String(summary.patient_count) : "—"}
          hint="Total rekam medis pasien aktif"
          icon={Users}
          accentClass="bg-emerald-600"
        />
        <StatCard
          title="Kunjungan Hari Ini"
          value={summary ? String(summary.encounters_today) : "—"}
          hint="Kunjungan rawat jalan tercatat hari ini"
          icon={CalendarDays}
          accentClass="bg-teal-600"
        />
      </div>

      <Card className="border-slate-200 shadow-xs">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base text-slate-900">Daftar Pasien Siap Diperiksa</CardTitle>
            <CardDescription className="text-xs">
              Cari nama atau nomor rekam medis untuk membuka riwayat atau memulai pemeriksaan baru.
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              aria-label="Cari pasien cepat"
              placeholder="Cari nama atau No. RM..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {createEncounter.isError && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {getApiErrorMessage(createEncounter.error, "Gagal membuka kunjungan pemeriksaan")}
            </p>
          )}

          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-3 py-2.5">No. RM</th>
                  <th className="px-3 py-2.5">Nama Pasien</th>
                  <th className="px-3 py-2.5">Usia / JK</th>
                  <th className="px-3 py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading && (
                  <tr>
                    <td colSpan={4} className="px-3 py-8 text-center text-slate-500">
                      Memuat daftar pasien...
                    </td>
                  </tr>
                )}
                {isError && (
                  <tr>
                    <td colSpan={4} role="alert" className="px-3 py-8 text-center text-red-600">
                      {getApiErrorMessage(error, "Gagal memuat data pasien")}
                    </td>
                  </tr>
                )}
                {patients?.items.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-3 py-8 text-center text-slate-500">
                      Pasien tidak ditemukan.
                    </td>
                  </tr>
                )}
                {patients?.items.slice(0, 8).map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums text-slate-600">
                      {p.medical_record_no}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">{p.full_name}</td>
                    <td className="px-3 py-2.5 tabular-nums text-slate-600">
                      {calcAge(p.birth_date)} th · {genderLabel(p.gender)}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex justify-end gap-2">
                        <Button asChild size="sm" variant="outline">
                          <Link to={`/patients/${p.id}`}>Riwayat</Link>
                        </Button>
                        <Button
                          size="sm"
                          disabled={createEncounter.isPending}
                          onClick={() => startExam(p.id)}
                          className="bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                          Periksa
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {patients && patients.total > 8 && (
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Menampilkan 8 dari {patients.total} pasien</span>
              <Link to="/patients" className="font-medium text-emerald-700 hover:underline">
                Lihat semua pasien →
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
