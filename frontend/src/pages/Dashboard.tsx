import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  Radar,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ScanForm } from "../components/ScanForm";
import { StatCard } from "../components/StatCard";
import { StatusBadge } from "../components/StatusBadge";
import type { PortGroup, ScanResponse } from "../types";

interface DashboardProps {
  latestScan: ScanResponse | null;
  portGroups: PortGroup[];
  isScanning: boolean;
  errorMessage: string | null;
  onClearError: () => void;
  onSubmitScan: (target: string, ports: number[]) => Promise<void>;
  onViewResults: () => void;
}

export function Dashboard({
  latestScan,
  portGroups,
  isScanning,
  errorMessage,
  onClearError,
  onSubmitScan,
  onViewResults,
}: DashboardProps) {
  const chartData = latestScan
    ? [
        { name: "Open", count: latestScan.summary.open_count, color: "#10b981" },
        { name: "Closed", count: latestScan.summary.closed_count, color: "#64748b" },
        {
          name: "Filtered",
          count: latestScan.summary.filtered_count,
          color: "#f59e0b",
        },
      ]
    : [];

  const openPorts = latestScan
    ? latestScan.results.filter((r) => r.status === "open")
    : [];

  return (
    <div className="space-y-6">
      {/* Four Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Ports Scanned"
          value={latestScan ? latestScan.summary.total_ports : "—"}
          subtitle={
            latestScan
              ? `Target: ${latestScan.target}`
              : "No scan executed yet"
          }
          icon={Radar}
          accent="default"
        />
        <StatCard
          title="Open Ports"
          value={latestScan ? latestScan.summary.open_count : "—"}
          subtitle={
            latestScan
              ? "Accepting TCP connections"
              : "Run a scan to inspect ports"
          }
          icon={CheckCircle2}
          accent="green"
        />
        <StatCard
          title="Closed Ports"
          value={latestScan ? latestScan.summary.closed_count : "—"}
          subtitle={
            latestScan
              ? `${latestScan.summary.filtered_count} filtered / unreachable`
              : "Awaiting scan data"
          }
          icon={Lock}
          accent="gray"
        />
        <StatCard
          title="Last Scan Duration"
          value={latestScan ? `${latestScan.duration_seconds}s` : "—"}
          subtitle={
            latestScan
              ? `Completed ${new Date(latestScan.completed_at).toLocaleTimeString()}`
              : "Measured in monotonic seconds"
          }
          icon={Clock}
          accent="cyan"
        />
      </div>

      {/* Target Scanning Panel */}
      <ScanForm
        portGroups={portGroups}
        isScanning={isScanning}
        errorMessage={errorMessage}
        onClearError={onClearError}
        onSubmitScan={onSubmitScan}
      />

      {/* Latest Scan Overview or Empty State */}
      {latestScan ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Port Status Distribution Chart */}
          <div className="rounded-xl border border-slate-800/80 bg-[#0d1424] p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  Port Status Distribution
                </h3>
                <p className="text-xs text-slate-400">
                  {latestScan.target} ({latestScan.resolved_ip})
                </p>
              </div>
              <button
                type="button"
                onClick={onViewResults}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400 hover:text-cyan-300"
              >
                <span>Full Results</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                  <XAxis
                    dataKey="name"
                    stroke="#64748b"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(30, 41, 59, 0.4)" }}
                    contentStyle={{
                      backgroundColor: "#080d1a",
                      borderColor: "#1e293b",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "#e2e8f0",
                    }}
                    itemStyle={{ color: "#e2e8f0" }}
                    labelStyle={{ color: "#94a3b8" }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={56}>
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Open Ports Quick Summary */}
          <div className="rounded-xl border border-slate-800/80 bg-[#0d1424] p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  Detected Open Ports
                </h3>
                <p className="text-xs text-slate-400">
                  Open ports are not automatically vulnerabilities
                </p>
              </div>
              <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-400">
                {openPorts.length} Open
              </span>
            </div>

            {openPorts.length === 0 ? (
              <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-dashed border-slate-800 bg-[#080d1a]/50 p-6 text-center">
                <Activity className="h-7 w-7 text-slate-600" />
                <p className="mt-2 text-xs font-medium text-slate-300">
                  No open TCP ports detected
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  All {latestScan.summary.total_ports} scanned ports were closed or filtered.
                </p>
              </div>
            ) : (
              <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                {openPorts.map((item) => (
                  <div
                    key={item.port}
                    className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#080d1a] px-3.5 py-2.5"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-100">
                          Port {item.port}
                        </span>
                        <span className="text-xs text-slate-400">
                          • {item.expected_service}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {item.observation}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-800 bg-[#0d1424]/50 p-8 text-center">
          <Radar className="mx-auto h-8 w-8 text-slate-600" />
          <h3 className="mt-3 text-sm font-medium text-slate-200">
            Ready to Scan
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
            Enter an authorized target such as <code className="text-cyan-400">127.0.0.1</code> or{" "}
            <code className="text-cyan-400">localhost</code> above and click{" "}
            <span className="text-slate-300">Scan Network</span> to inspect open TCP ports and security observations.
          </p>
        </div>
      )}
    </div>
  );
}
