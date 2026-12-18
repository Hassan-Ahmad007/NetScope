import { Clock, ExternalLink, History as HistoryIcon } from "lucide-react";
import type { ScanHistoryItem } from "../types";

interface HistoryProps {
  history: ScanHistoryItem[];
  onOpenScan: (item: ScanHistoryItem) => void;
}

export function History({ history, onOpenScan }: HistoryProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800/80 bg-[#0d1424] p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Session Scan History
            </h2>
            <p className="text-xs text-slate-400">
              In-memory scan records for the current backend session. No database is used.
            </p>
          </div>
          <span className="w-fit rounded-md border border-slate-800 bg-[#080d1a] px-3 py-1 text-xs text-slate-300">
            {history.length} {history.length === 1 ? "Scan" : "Scans"} Recorded
          </span>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-[#0d1424]/50 p-10 text-center">
          <HistoryIcon className="mx-auto h-8 w-8 text-slate-600" />
          <h3 className="mt-3 text-sm font-medium text-slate-200">
            No Scans in Current Session
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Completed scans will appear here so you can reopen their results during this session.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-800/80 bg-[#0d1424] shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800/80 bg-[#080d1a]/60 font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Date &amp; Time</th>
                  <th className="px-4 py-3">Open Ports</th>
                  <th className="px-4 py-3">Scanned Ports</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {history.map((item) => (
                  <tr
                    key={item.scan_id}
                    className="transition-colors hover:bg-slate-800/30"
                  >
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="font-medium text-slate-100">
                        {item.target}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {item.resolved_ip}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-300">
                      {new Date(item.started_at).toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-medium text-emerald-400">
                        {item.open_count} open
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-300">
                      {item.total_ports}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-cyan-300">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {item.duration_seconds}s
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenScan(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#080d1a] px-3 py-1.5 font-medium text-slate-200 transition-colors hover:border-cyan-500/50 hover:text-cyan-300"
                      >
                        <span>Open Result</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
