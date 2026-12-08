import { useState } from "react";
import { Outlet } from "react-router-dom";

import { MockEngineBanner } from "@/components/feedback/MockEngineBanner";
import { Sidebar, Topbar } from "@/components/layout";

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto scroll-pt-16">
        <Topbar onMenuClick={() => setMobileOpen(true)} />
        <MockEngineBanner />
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
