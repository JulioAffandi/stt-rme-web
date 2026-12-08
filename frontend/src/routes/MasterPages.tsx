import { Search } from "lucide-react";
import { useState } from "react";

import { Input } from "@/components/ui/input";
import { useDrugSearch, useIcd10Search } from "@/hooks/useRme";

const th = "px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-600";

function Shell({
  title,
  subtitle,
  placeholder,
  q,
  setQ,
  count,
  children,
}: {
  title: string;
  subtitle: string;
  placeholder: string;
  q: string;
  setQ: (v: string) => void;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="text-sm text-slate-500">{subtitle}</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            aria-label={placeholder}
            placeholder={placeholder}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-9"
          />
        </div>
        {count !== undefined && (
          <p className="text-xs tabular-nums text-slate-500">Menampilkan {count} entri</p>
        )}
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-xs">
        {children}
      </div>
    </div>
  );
}

function Status({
  colSpan,
  loading,
  error,
  empty,
}: {
  colSpan: number;
  loading: boolean;
  error: boolean;
  empty: boolean;
}) {
  if (loading)
    return (
      <tr>
        <td colSpan={colSpan} className="px-3 py-8 text-center text-sm text-slate-500">
          Memuat data...
        </td>
      </tr>
    );
  if (error)
    return (
      <tr>
        <td colSpan={colSpan} role="alert" className="px-3 py-8 text-center text-sm text-red-600">
          Gagal memuat data.
        </td>
      </tr>
    );
  if (empty)
    return (
      <tr>
        <td colSpan={colSpan} className="px-3 py-8 text-center text-sm text-slate-500">
          Data tidak ditemukan.
        </td>
      </tr>
    );
  return null;
}

export function MasterIcd10Page() {
  const [q, setQ] = useState("");
  const { data, isLoading, isError } = useIcd10Search(q.trim(), 500);
  return (
    <Shell
      title="Referensi Diagnosis ICD-10"
      subtitle="Daftar kode dan nama diagnosis standar untuk pencatatan asesmen klinis."
      placeholder="Cari kode ICD-10 atau nama diagnosis..."
      q={q}
      setQ={setQ}
      count={data?.length}
    >
      <table className="w-full text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className={`${th} w-32`}>Kode ICD-10</th>
            <th className={th}>Nama Diagnosis</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          <Status colSpan={2} loading={isLoading} error={isError} empty={data?.length === 0} />
          {data?.map((row) => (
            <tr key={row.code} className="hover:bg-slate-50/70">
              <td className="px-3 py-2.5 font-mono text-xs font-medium tabular-nums text-emerald-800">
                {row.code}
              </td>
              <td className="px-3 py-2.5 text-slate-800">{row.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Shell>
  );
}

export function MasterDrugsPage() {
  const [q, setQ] = useState("");
  const { data, isLoading, isError } = useDrugSearch(q.trim(), 500);
  return (
    <Shell
      title="Referensi Daftar Obat"
      subtitle="Formularium obat dan satuan sediaan yang tersedia untuk peresepan."
      placeholder="Cari nama obat..."
      q={q}
      setQ={setQ}
      count={data?.length}
    >
      <table className="w-full text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className={th}>Nama Obat &amp; Kekuatan</th>
            <th className={`${th} w-40`}>Sediaan / Satuan</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          <Status colSpan={2} loading={isLoading} error={isError} empty={data?.length === 0} />
          {data?.map((row) => (
            <tr key={row.id} className="hover:bg-slate-50/70">
              <td className="px-3 py-2.5 font-medium text-slate-800">{row.name}</td>
              <td className="px-3 py-2.5 capitalize text-slate-600">{row.unit}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Shell>
  );
}
