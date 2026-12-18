import { AlertTriangle, BookOpen, Cpu, Network, ShieldCheck } from "lucide-react";

const CONCEPTS = [
  {
    title: "What a Port Is",
    body: "A network port is a 16-bit logical endpoint (numbered 1 to 65535) used by an operating system to route incoming network traffic to a specific application or service on a host.",
  },
  {
    title: "What TCP Is",
    body: "Transmission Control Protocol (TCP) is a connection-oriented transport protocol that establishes a reliable session using a three-way handshake (SYN, SYN-ACK, ACK) before exchanging data.",
  },
  {
    title: "What an Open Port Means",
    body: "An open port indicates that an application or service is actively listening on that port and accepted the TCP connection attempt. An open port does not automatically prove a vulnerability exists.",
  },
  {
    title: "What a Closed Port Means",
    body: "A closed port means the host is reachable, but no application is listening on that port. The operating system responds with a TCP reset (RST) or connection refused signal.",
  },
  {
    title: "What Filtered or Unreachable Means",
    body: "A filtered or unreachable status occurs when a connection attempt times out or receives no response, often because a firewall, packet filter, or network policy is dropping packets.",
  },
  {
    title: "Why Port Scanning Is Useful in Network Security",
    body: "Authorized port scanning helps administrators verify exposed services, audit firewall rules, confirm that unnecessary services are disabled, and maintain an accurate inventory of network endpoints.",
  },
  {
    title: "Limitations of TCP Connection Scanning",
    body: "TCP connect scanning only tests whether a TCP handshake succeeds. It does not perform deep protocol banner grabbing, confirm the exact software version, or verify whether an exposed service is vulnerable.",
  },
];

export function About() {
  return (
    <div className="space-y-6">
      {/* Project Overview */}
      <div className="rounded-xl border border-slate-800/80 bg-[#0d1424] p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-100">NetScope</h2>
              <p className="text-xs font-medium text-cyan-400">
                Category: Network Security and Cybersecurity
              </p>
            </div>
          </div>
          <span className="w-fit rounded-full border border-slate-700 bg-[#080d1a] px-3 py-1 text-xs text-slate-300">
            Academic Security Portfolio Project
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          NetScope is a lightweight network port scanning application designed to
          identify accessible TCP ports on authorized hosts. It uses Python
          sockets to test TCP connectivity and provides service associations,
          scan statistics, and basic security observations through a modern web
          interface.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-800/80 pt-4 sm:grid-cols-3">
          <div className="flex items-center gap-2.5 text-xs text-slate-300">
            <Network className="h-4 w-4 text-cyan-400" />
            <span>Standard Python TCP Sockets</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-slate-300">
            <Cpu className="h-4 w-4 text-cyan-400" />
            <span>Concurrent ThreadPool Execution</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-amber-300">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <span>Authorized Targets Only</span>
          </div>
        </div>
      </div>

      {/* Educational Reference */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-slate-100">
            Networking &amp; Port Scanning Concepts
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {CONCEPTS.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-800/80 bg-[#0d1424] p-5 shadow-sm"
            >
              <h4 className="text-sm font-semibold text-slate-100">
                {item.title}
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
