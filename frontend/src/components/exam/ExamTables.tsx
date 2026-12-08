import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDrugSearch, useIcd10Search, useProcedureSearch } from "@/hooks/useRme";
import type { DataSource } from "@/types";

import type { DiagnosisRow, MedicationRow, ProcedureRow } from "./examState";
import { PickerModal } from "./PickerModal";

const th = "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600";
const td = "px-3 py-2 text-sm text-slate-800";

function AiMark({ source }: { source: DataSource }) {
  if (source !== "ai") return null;
  return (
    <Badge
      variant="outline"
      title="Terisi dari dikte suara — mohon verifikasi dokter"
      className="ml-2 border-emerald-300 bg-emerald-50 text-xs font-medium text-emerald-800"
    >
      AI · Cek
    </Badge>
  );
}

function SectionHeader({
  title,
  onAdd,
  addLabel,
}: {
  title: string;
  onAdd: () => void;
  addLabel: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={onAdd}
        className="border-emerald-300 text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
      >
        <Plus /> {addLabel}
      </Button>
    </div>
  );
}

function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <Button type="button" variant="ghost" size="icon" onClick={onClick} aria-label={label}>
      <Trash2 className="h-4 w-4 text-red-600" />
    </Button>
  );
}

function EmptyRow({ colSpan, text }: { colSpan: number; text: string }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-3 py-5 text-center text-sm text-slate-500">
        {text}
      </td>
    </tr>
  );
}

export function DiagnosisTable({
  rows,
  onChange,
}: {
  rows: DiagnosisRow[];
  onChange: (rows: DiagnosisRow[]) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <section className="space-y-2">
      <SectionHeader title="Diagnosa (Asesmen)" addLabel="Tambah Diagnosa" onAdd={() => setOpen(true)} />
      <div className="overflow-x-auto rounded-md border border-slate-200">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className={`${th} w-12`}>No</th>
              <th className={`${th} w-28`}>Kode ICD</th>
              <th className={th}>Nama Diagnosa</th>
              <th className={`${th} w-14`}>
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 && <EmptyRow colSpan={4} text="Belum ada diagnosa tercatat." />}
            {rows.map((row, i) => (
              <tr key={`${row.icd_code}-${i}`}>
                <td className={`${td} tabular-nums text-slate-500`}>{i + 1}</td>
                <td className={`${td} font-mono text-xs tabular-nums text-emerald-800`}>
                  {row.icd_code ?? "-"}
                </td>
                <td className={td}>
                  <span className="font-medium">{row.name}</span>
                  <AiMark source={row.source} />
                </td>
                <td className={`${td} text-right`}>
                  <RemoveButton
                    label={`Hapus diagnosa ${row.name}`}
                    onClick={() => onChange(rows.filter((_, idx) => idx !== i))}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <PickerModal
        open={open}
        title="Cari Diagnosa (ICD-10)"
        placeholder="Ketik kode ICD-10 atau nama diagnosa..."
        useSearch={useIcd10Search}
        getKey={(item) => item.code}
        renderItem={(item) => (
          <>
            <span>{item.name}</span>
            <span className="font-mono text-xs tabular-nums text-slate-500">{item.code}</span>
          </>
        )}
        onPick={(item) => {
          if (!rows.some((r) => r.icd_code === item.code)) {
            onChange([...rows, { icd_code: item.code, name: item.name, source: "manual" }]);
          }
          setOpen(false);
        }}
        onClose={() => setOpen(false)}
      />
    </section>
  );
}

export function MedicationTable({
  rows,
  onChange,
}: {
  rows: MedicationRow[];
  onChange: (rows: MedicationRow[]) => void;
}) {
  const [open, setOpen] = useState(false);

  function setQuantity(index: number, raw: string) {
    const quantity = Math.min(9999, Math.max(1, Math.floor(Number(raw)) || 1));
    onChange(rows.map((r, i) => (i === index ? { ...r, quantity } : r)));
  }

  return (
    <section className="space-y-2">
      <SectionHeader title="Terapi / Resep Obat" addLabel="Tambah Obat" onAdd={() => setOpen(true)} />
      <div className="overflow-x-auto rounded-md border border-slate-200">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className={`${th} w-12`}>No</th>
              <th className={th}>Nama Obat</th>
              <th className={`${th} w-32`}>Sediaan</th>
              <th className={`${th} w-28`}>Jumlah</th>
              <th className={`${th} w-14`}>
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 && <EmptyRow colSpan={5} text="Belum ada obat diresepkan." />}
            {rows.map((row, i) => (
              <tr key={row.drug.id}>
                <td className={`${td} tabular-nums text-slate-500`}>{i + 1}</td>
                <td className={td}>
                  <span className="font-medium">{row.drug.name}</span>
                  <AiMark source={row.source} />
                </td>
                <td className={`${td} capitalize text-slate-600`}>{row.drug.unit || "-"}</td>
                <td className={td}>
                  <input
                    type="number"
                    min={1}
                    max={9999}
                    aria-label={`Jumlah ${row.drug.name}`}
                    value={row.quantity}
                    onChange={(e) => setQuantity(i, e.target.value)}
                    className="h-8 w-20 rounded-md border border-input px-2 text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  />
                </td>
                <td className={`${td} text-right`}>
                  <RemoveButton
                    label={`Hapus obat ${row.drug.name}`}
                    onClick={() => onChange(rows.filter((_, idx) => idx !== i))}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <PickerModal
        open={open}
        title="Cari Obat"
        placeholder="Ketik nama obat..."
        useSearch={useDrugSearch}
        getKey={(item) => item.id}
        renderItem={(item) => (
          <>
            <span className="font-medium">{item.name}</span>
            <span className="text-xs capitalize text-slate-500">{item.unit}</span>
          </>
        )}
        onPick={(item) => {
          if (!rows.some((r) => r.drug.id === item.id)) {
            onChange([...rows, { drug: item, quantity: 1, source: "manual" }]);
          }
          setOpen(false);
        }}
        onClose={() => setOpen(false)}
      />
    </section>
  );
}

export function ProcedureTable({
  rows,
  onChange,
}: {
  rows: ProcedureRow[];
  onChange: (rows: ProcedureRow[]) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <section className="space-y-2">
      <SectionHeader title="Tindakan Medis" addLabel="Tambah Tindakan" onAdd={() => setOpen(true)} />
      <div className="overflow-x-auto rounded-md border border-slate-200">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className={`${th} w-12`}>No</th>
              <th className={th}>Nama Tindakan</th>
              <th className={`${th} w-14`}>
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 && <EmptyRow colSpan={3} text="Belum ada tindakan medis." />}
            {rows.map((row, i) => (
              <tr key={row.procedure.id}>
                <td className={`${td} tabular-nums text-slate-500`}>{i + 1}</td>
                <td className={td}>
                  <span className="font-medium">{row.procedure.name}</span>
                  <AiMark source={row.source} />
                </td>
                <td className={`${td} text-right`}>
                  <RemoveButton
                    label={`Hapus tindakan ${row.procedure.name}`}
                    onClick={() => onChange(rows.filter((_, idx) => idx !== i))}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <PickerModal
        open={open}
        title="Cari Tindakan Medis"
        placeholder="Ketik nama tindakan..."
        useSearch={useProcedureSearch}
        getKey={(item) => item.id}
        renderItem={(item) => <span className="font-medium">{item.name}</span>}
        onPick={(item) => {
          if (!rows.some((r) => r.procedure.id === item.id)) {
            onChange([...rows, { procedure: item, source: "manual" }]);
          }
          setOpen(false);
        }}
        onClose={() => setOpen(false)}
      />
    </section>
  );
}
