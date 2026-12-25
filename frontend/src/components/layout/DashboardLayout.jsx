import { useState } from "react";
import { Outlet, useMatch } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isEditor = useMatch("/editor");

  return (
    <div className="flex min-h-screen bg-surface-950 text-slate-100">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-slate-800 bg-surface-900 px-4 md:hidden">
          <span className="text-base font-bold text-white">CodeLens</span>
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded border border-slate-800 px-3 py-1.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
          >
            Menu
          </button>
        </header>

        <main className={isEditor ? "min-w-0 flex-1 p-3 sm:p-5" : "flex-1 p-5 sm:p-8"}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
