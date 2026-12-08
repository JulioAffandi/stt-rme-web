import {
  Activity,
  FileText,
  LayoutDashboard,
  Pill,
  Stethoscope,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { useMe } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

interface NavItemData {
  to: string;
  label: string;
  icon: typeof Activity;
  end: boolean;
}

const doctorSections: { label: string | null; items: NavItemData[] }[] = [
  {
    label: null,
    items: [{ to: "/", label: "Dashboard", icon: LayoutDashboard, end: true }],
  },
  {
    label: "Pelayanan Klinis",
    items: [
      { to: "/exam", label: "Pemeriksaan Pasien", icon: Stethoscope, end: false },
      { to: "/patients", label: "Daftar Pasien", icon: Users, end: true },
      { to: "/patients/new", label: "Pasien Baru", icon: UserPlus, end: false },
    ],
  },
  {
    label: "Referensi Medis",
    items: [
      { to: "/master/icd10", label: "Diagnosis ICD-10", icon: FileText, end: false },
      { to: "/master/drugs", label: "Daftar Obat", icon: Pill, end: false },
    ],
  },
];

const adminSection: { label: string; items: NavItemData[] } = {
  label: "Administrasi Sistem",
  items: [{ to: "/pipeline-logs", label: "Log Evaluasi AI", icon: Activity, end: false }],
};

function NavItem({
  to,
  label,
  icon: Icon,
  end,
  onNavigate,
}: NavItemData & { onNavigate?: () => void }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
          isActive
            ? "bg-emerald-600 text-white shadow-sm"
            : "text-emerald-100/90 hover:bg-emerald-800/80 hover:text-white",
        )
      }
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </NavLink>
  );
}

export function Sidebar({
  open,
  onClose,
  className,
}: {
  open?: boolean;
  onClose?: () => void;
  className?: string;
}) {
  const { data: user } = useMe();
  const sections = user?.role === "admin" ? [...doctorSections, adminSection] : doctorSections;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-emerald-950 text-white transition-transform duration-200",
          "md:static md:h-full md:shrink-0 md:z-auto md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
          className,
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-emerald-900 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight">Klinik Pratama</p>
              <p className="text-xs text-emerald-200/80">Rekam Medis Elektronik</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-emerald-100 hover:bg-emerald-800 hover:text-white md:hidden"
            onClick={onClose}
            aria-label="Tutup menu"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <nav aria-label="Navigasi utama" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {sections.map((section) => (
            <div key={section.label ?? "umum"}>
              {section.label && (
                <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-emerald-300/75">
                  {section.label}
                </p>
              )}
              <div className="space-y-1">
                {section.items.map((item) => (
                  <NavItem key={item.to} {...item} onNavigate={onClose} />
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
