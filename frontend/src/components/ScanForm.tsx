import { useState, type FormEvent } from "react";
import { AlertTriangle, Loader2, Play, ShieldAlert } from "lucide-react";
import type { PortGroup } from "../types";

interface ScanFormProps {
  portGroups: PortGroup[];
  isScanning: boolean;
  errorMessage: string | null;
  onClearError: () => void;
  onSubmitScan: (target: string, ports: number[]) => Promise<void>;
}

const MAX_PORTS = 256;

const FALLBACK_GROUPS: PortGroup[] = [
  {
    id: "common",
    name: "Common Ports (20–1024)",
    description: "Well-known TCP service ports in the 20–1024 range",
    ports: [
      20, 21, 22, 23, 25, 53, 67, 68, 69, 80, 110, 111, 119, 123,
      135, 137, 138, 139, 143, 161, 162, 179, 389, 443, 445, 465,
      500, 514, 515, 587, 631, 636, 873, 993, 995, 1024,
    ],
  },
  {
    id: "web",
    name: "Web Ports",
    description: "Standard and alternative HTTP/HTTPS web ports",
    ports: [80, 443, 8080, 8443],
  },
  {
    id: "database",
    name: "Database Ports",
    description: "Common relational and NoSQL database ports",
    ports: [1433, 1521, 3306, 5432, 6379, 27017],
  },
];

function parseCustomPorts(input: string): { ports: number[]; error?: string } {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ports: [], error: "Enter at least one port or range (e.g., 22, 80, 443 or 8000-8010)." };
  }

  const parsedSet = new Set<number>();
  const tokens = trimmed.split(",").map((t) => t.trim()).filter(Boolean);

  if (tokens.length === 0) {
    return { ports: [], error: "Enter at least one valid port number." };
  }

  for (const token of tokens) {
    if (token.includes("-")) {
      const parts = token.split("-").map((p) => p.trim());
      if (parts.length !== 2 || !/^\d+$/.test(parts[0]) || !/^\d+$/.test(parts[1])) {
        return { ports: [], error: `Invalid port range "${token}". Use format start-end (e.g., 8000-8020).` };
      }
      const start = Number(parts[0]);
      const end = Number(parts[1]);
      if (start < 1 || end > 65535 || start > end) {
        return { ports: [], error: `Port range "${token}" must be between 1 and 65535 with start <= end.` };
      }
      if (end - start + 1 > MAX_PORTS) {
        return { ports: [], error: `Range "${token}" exceeds the maximum of ${MAX_PORTS} ports per scan.` };
      }
      for (let p = start; p <= end; p++) {
        parsedSet.add(p);
        if (parsedSet.size > MAX_PORTS) {
          return { ports: [], error: `Total selection exceeds the maximum of ${MAX_PORTS} ports per scan.` };
        }
      }
    } else {
      if (!/^\d+$/.test(token)) {
        return { ports: [], error: `Invalid port "${token}". Ports must be integers between 1 and 65535.` };
      }
      const port = Number(token);
      if (port < 1 || port > 65535) {
        return { ports: [], error: `Port ${port} is out of valid range (1-65535).` };
      }
      parsedSet.add(port);
      if (parsedSet.size > MAX_PORTS) {
        return { ports: [], error: `Total selection exceeds the maximum of ${MAX_PORTS} ports per scan.` };
      }
    }
  }

  return { ports: Array.from(parsedSet).sort((a, b) => a - b) };
}

export function ScanForm({
  portGroups,
  isScanning,
  errorMessage,
  onClearError,
  onSubmitScan,
}: ScanFormProps) {
  const groups = portGroups.length > 0 ? portGroups : FALLBACK_GROUPS;

  const [target, setTarget] = useState("127.0.0.1");
  const [selectedGroupId, setSelectedGroupId] = useState<string>("common");
  const [customPortsInput, setCustomPortsInput] = useState("22, 80, 443, 8000-8010");
  const [localError, setLocalError] = useState<string | null>(null);

  const displayedError = localError || errorMessage;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    onClearError();

    const cleanTarget = target.trim();
    if (!cleanTarget) {
      setLocalError("Please enter a target hostname or authorized IP address.");
      return;
    }

    let portsToScan: number[] = [];
    if (selectedGroupId === "custom") {
      const parsed = parseCustomPorts(customPortsInput);
      if (parsed.error) {
        setLocalError(parsed.error);
        return;
      }
      portsToScan = parsed.ports;
    } else {
      const group = groups.find((g) => g.id === selectedGroupId);
      if (!group || group.ports.length === 0) {
        setLocalError("Selected port group is empty.");
        return;
      }
      portsToScan = group.ports;
    }

    await onSubmitScan(cleanTarget, portsToScan);
  };

  return (
    <div className="rounded-xl border border-slate-800/80 bg-[#0d1424] p-6 shadow-sm">
      <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            Target Scanning Panel
          </h2>
          <p className="text-xs text-slate-400">
            Configure an authorized target host and TCP port range.
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-md border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-300">
          TCP Connect Scan
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Target Host */}
        <div>
          <label
            htmlFor="target-host"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-300"
          >
            Target Host
          </label>
          <input
            id="target-host"
            type="text"
            value={target}
            onChange={(e) => {
              setTarget(e.target.value);
              if (localError) setLocalError(null);
              if (errorMessage) onClearError();
            }}
            placeholder="Enter localhost or an authorized IP address"
            disabled={isScanning}
            className="w-full rounded-lg border border-slate-700/80 bg-[#080d1a] px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition-colors focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/40 disabled:opacity-60"
          />
        </div>

        {/* Port Range Options */}
        <div>
          <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-300">
            Port Range
          </label>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {groups.map((group) => {
              const active = selectedGroupId === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  disabled={isScanning}
                  onClick={() => {
                    setSelectedGroupId(group.id);
                    setLocalError(null);
                  }}
                  className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                    active
                      ? "border-cyan-500/60 bg-cyan-500/10 text-slate-100"
                      : "border-slate-800 bg-[#080d1a] text-slate-400 hover:border-slate-700 hover:text-slate-200"
                  }`}
                >
                  <span className="text-xs font-semibold">{group.name}</span>
                  <span className="mt-1 text-[11px] text-slate-400">
                    {group.ports.length} ports
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              disabled={isScanning}
              onClick={() => {
                setSelectedGroupId("custom");
                setLocalError(null);
              }}
              className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                selectedGroupId === "custom"
                  ? "border-cyan-500/60 bg-cyan-500/10 text-slate-100"
                  : "border-slate-800 bg-[#080d1a] text-slate-400 hover:border-slate-700 hover:text-slate-200"
              }`}
            >
              <span className="text-xs font-semibold">Custom Selection</span>
              <span className="mt-1 text-[11px] text-slate-400">
                Up to {MAX_PORTS} ports
              </span>
            </button>
          </div>
        </div>

        {/* Custom Ports Input */}
        {selectedGroupId === "custom" && (
          <div>
            <label
              htmlFor="custom-ports"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Custom Ports (comma-separated or ranges, max {MAX_PORTS} ports)
            </label>
            <input
              id="custom-ports"
              type="text"
              value={customPortsInput}
              onChange={(e) => {
                setCustomPortsInput(e.target.value);
                if (localError) setLocalError(null);
              }}
              placeholder="e.g., 22, 80, 443, 8000-8020"
              disabled={isScanning}
              className="w-full rounded-lg border border-slate-700/80 bg-[#080d1a] px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
            />
          </div>
        )}

        {/* Error Display */}
        {displayedError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{displayedError}</span>
          </div>
        )}

        {/* Authorization Notice + Submit */}
        <div className="flex flex-col justify-between gap-4 border-t border-slate-800/80 pt-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-xs text-amber-300/90">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Only scan systems that you own or have explicit permission to test.
            </span>
          </div>

          <button
            type="submit"
            disabled={isScanning}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isScanning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Scanning...</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                <span>Scan Network</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
