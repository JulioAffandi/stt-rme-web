import { useQuery } from "@tanstack/react-query";
import { Info } from "lucide-react";

import { useMe } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import type { HealthInfo } from "@/types";

/**
 * Informasi konfigurasi mesin NLP hanya untuk admin agar tampilan dokter tetap bersih.
 */
export function MockEngineBanner() {
  const { data: user } = useMe();
  const { data } = useQuery({
    queryKey: ["health"],
    queryFn: async () => {
      const { data } = await api.get<HealthInfo>("/health");
      return data;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
    enabled: user?.role === "admin",
  });

  if (user?.role !== "admin" || !data || data.nlp_engine !== "mock") {
    return null;
  }

  return (
    <div className="flex items-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 md:px-6">
      <Info className="h-4 w-4 shrink-0" />
      <span>
        <strong>Info Sistem:</strong> Modul pemetaan dikte berjalan dalam mode aturan dasar.
      </span>
    </div>
  );
}
