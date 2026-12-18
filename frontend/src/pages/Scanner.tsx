import { Clock, Globe, Radar, ShieldCheck } from "lucide-react";
import { ResultsTable } from "../components/ResultsTable";
import { ScanForm } from "../components/ScanForm";
import type { PortGroup, ScanResponse } from "../types";

interface ScannerProps {
  activeScan: ScanResponse | null;
  portGroups: PortGroup[];
  isScanning: boolean;
  errorMessage: string | null;
  onClearError: () => void;
  onSubmitScan: (target: string, ports: number[]) => Promise<void>;
}

export function Scanner({
  activeScan,
  portGroups,
  isScanning,
  errorMessage,
  onClearError,
  onSubmitScan,
}: ScannerProps) {
  return (
    <div className="space-y-6">
      <ScanForm
        portGroups={portGroups}
        isScanning={isScanning}
        errorMessage={errorMessage}
        onClearError={onClearError}
        onSubmitScan={onSubmitScan}
      />

      {activeScan ? (
        <div className="space-y-4">
          {/* Scan Metadata Summary */}
          <div className="rounded-xl border border-slate-800/80 bg-[#0d1424] p-5 shadow-sm">
            <div className="mb-4 flex flex-col justify-between gap-2 border-b border-slate-800/80 pb-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-cyan-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  Scan Results — {activeScan.target}
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-400">
                Scan ID: {activeScan.scan_id}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-4 lg:grid-cols-7">
              <div>
                <span className="block text-slate-500">Target</span>
                <span className="mt-1 flex items-center gap-1 font-medium text-slate-200">
                  <Globe className="h-3.5 w-3.5 text-cyan-400" />
                  {activeScan.target}
                </span>
              </div>
              <div>
                <span className="block text-slate-500">Resolved IP</span>
                <span className="mt-1 block font-mono font-medium text-slate-200">
                  {activeScan.resolved_ip}
                </span>
              </div>
              <div>
                <span className="block text-slate-500">Start Time</span>
                <span className="mt-1 block font-medium text-slate-200">
                  {new Date(activeScan.started_at).toLocaleTimeString()}
                </span>
              </div>
              <div>
                <span className="block text-slate-500">Completion Time</span>
                <span className="mt-1 block font-medium text-slate-200">
                  {new Date(activeScan.completed_at).toLocaleTimeString()}
                </span>
              </div>
              <div>
                <span className="block text-slate-500">Duration</span>
                <span className="mt-1 flex items-center gap-1 font-medium text-cyan-300">
                  <Clock className="h-3.5 w-3.5" />
                  {activeScan.duration_seconds}s
                </span>
              </div>
              <div>
                <span className="block text-slate-500">Total / Open</span>
                <span className="mt-1 block font-medium text-slate-200">
                  {activeScan.summary.total_ports} /{" "}
                  <span className="text-emerald-400">
                    {activeScan.summary.open_count} open
                  </span>
                </span>
              </div>
              <div>
                <span className="block text-slate-500">Closed / Filtered</span>
                <span className="mt-1 block font-medium text-slate-300">
                  {activeScan.summary.closed_count} /{" "}
                  <span className="text-amber-400">
                    {activeScan.summary.filtered_count}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Results Table */}
          <ResultsTable
            results={activeScan.results}
            target={activeScan.target}
            scanId={activeScan.scan_id}
          />
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-800 bg-[#0d1424]/50 p-10 text-center">
          <Radar className="mx-auto h-8 w-8 text-slate-600" />
          <h3 className="mt-3 text-sm font-medium text-slate-200">
            No Scan Results Selected
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Run a new TCP port scan above or open a previous scan from Scan History.
          </p>
        </div>
      )}
    </div>
  );
}
