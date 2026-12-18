import { Info, Menu } from "lucide-react";
import type { NavPage } from "../types";

interface HeaderProps {
  activePage: NavPage;
  backendStatus: "online" | "offline" | "checking";
  onOpenMobileMenu: () => void;
  onOpenAbout: () => void;
}

const PAGE_TITLES: Record<NavPage, string> = {
  dashboard: "Dashboard",
  scanner: "Port Scanner",
  history: "Scan History",
  about: "About NetScope",
};

export function Header({
  activePage,
  backendStatus,
  onOpenMobileMenu,
  onOpenAbout,
}: HeaderProps) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800/80 bg-[#0d1424]/90 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-200 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        <h1 className="text-base font-semibold text-slate-100 sm:text-lg">
          {PAGE_TITLES[activePage]}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        {/* Network Scanner Status */}
        <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-[#080d1a] px-3 py-1.5 text-xs">
          <span
            className={`h-2 w-2 rounded-full ${
              backendStatus === "online"
                ? "bg-emerald-400"
                : backendStatus === "checking"
                ? "bg-amber-400"
                : "bg-red-400"
            }`}
          />
          <span className="text-slate-400">Scanner:</span>
          <span
            className={`font-medium ${
              backendStatus === "online"
                ? "text-emerald-400"
                : backendStatus === "checking"
                ? "text-amber-400"
                : "text-red-400"
            }`}
          >
            {backendStatus === "online"
              ? "Ready"
              : backendStatus === "checking"
              ? "Connecting"
              : "Offline"}
          </span>
        </div>

        {/* Small Info Button */}
        <button
          type="button"
          onClick={onOpenAbout}
          title="About NetScope"
          aria-label="About NetScope"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-[#080d1a] text-slate-400 transition-colors hover:border-cyan-500/40 hover:text-cyan-300"
        >
          <Info className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
