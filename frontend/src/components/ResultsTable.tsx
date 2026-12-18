import { useMemo, useState } from "react";
import { ArrowUpDown, Download, Search } from "lucide-react";
import type { PortResult, PortStatus } from "../types";
import { StatusBadge } from "./StatusBadge";

interface ResultsTableProps {
  results: PortResult[];
  target: string;
  scanId: string;
}

type StatusFilter = "all" | PortStatus;

function escapeCsvField(value: string | number): string {
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function ResultsTable({ results, target, scanId }: ResultsTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortAsc, setSortAsc] = useState(true);

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = results.filter((row) => {
      if (statusFilter !== "all" && row.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        String(row.port).includes(query) ||
        row.expected_service.toLowerCase().includes(query) ||
        row.observation.toLowerCase().includes(query) ||
        row.status.toLowerCase().includes(query)
      );
    });

    return [...filtered].sort((a, b) =>
      sortAsc ? a.port - b.port : b.port - a.port
    );
  }, [results, searchQuery, statusFilter, sortAsc]);

  const handleExportCsv = () => {
    const headers = [
      "Port",
      "Protocol",
      "Expected Service",
      "Status",
      "Basic Security Observation",
    ];
    const rows = filteredAndSorted.map((r) => [
      escapeCsvField(r.port),
      escapeCsvField(r.protocol),
      escapeCsvField(r.expected_service),
      escapeCsvField(r.status),
      escapeCsvField(r.observation),
    ]);

    const csvContent = [
      headers.map(escapeCsvField).join(","),
      ...rows.map((r) => r.join(",")),
    ].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeTarget = target.replace(/[^a-zA-Z0-9._-]/g, "_");
    link.href = url;
    link.download = `netscope_${safeTarget}_${scanId}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border border-slate-800/80 bg-[#0d1424] shadow-sm">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-800/80 p-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search */}
          <div className="relative max-w-xs flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search port or service..."
              className="w-full rounded-lg border border-slate-700/80 bg-[#080d1a] py-2 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          {/* Status Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "open", "closed", "filtered"] as StatusFilter[]).map(
              (status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                    statusFilter === status
                      ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-300"
                      : "border-slate-800 bg-[#080d1a] text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {status === "all" ? "All Ports" : status}
                </button>
              )
            )}
          </div>
        </div>

        {/* Export CSV */}
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filteredAndSorted.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#080d1a] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/50 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800/80 bg-[#080d1a]/60 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => setSortAsc((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 hover:text-slate-200"
                >
                  <span>Port</span>
                  <ArrowUpDown className="h-3.5 w-3.5" />
                </button>
              </th>
              <th className="px-4 py-3">Protocol</th>
              <th className="px-4 py-3">Expected Service</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Basic Security Observation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-xs">
            {filteredAndSorted.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  No port results match the current filter criteria.
                </td>
              </tr>
            ) : (
              filteredAndSorted.map((row) => (
                <tr
                  key={row.port}
                  className="transition-colors hover:bg-slate-800/30"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold text-slate-200">
                    {row.port}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-400">
                    {row.protocol}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-200">
                    {row.expected_service}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {row.observation}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-800/80 px-4 py-2.5 text-[11px] text-slate-500">
        Showing {filteredAndSorted.length} of {results.length} scanned ports. Service names indicate commonly associated protocols, not confirmed banner identification.
      </div>
    </div>
  );
}
