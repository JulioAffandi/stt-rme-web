import { LogOut, Menu } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLogout, useMe } from "@/hooks/useAuth";

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { data: user } = useMe();
  const logout = useLogout();

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b bg-white px-4 md:px-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={onMenuClick}
          aria-label="Buka menu"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div>
          <p className="text-sm font-semibold text-slate-800">Poliklinik Rawat Jalan</p>
          <p className="text-xs text-slate-500">Sistem Rekam Medis Elektronik</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {user && (
          <div className="hidden items-center gap-2 sm:flex">
            <div className="text-right">
              <p className="text-sm font-medium text-slate-800">{user.full_name}</p>
            </div>
            <Badge
              variant="secondary"
              className="bg-emerald-50 text-emerald-800 border-emerald-200"
            >
              {user.role === "doctor" ? "Dokter" : "Admin"}
            </Badge>
          </div>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </Button>
      </div>
    </header>
  );
}
