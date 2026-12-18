export type NavPage = "dashboard" | "scanner" | "history" | "about";

export type PortStatus = "open" | "closed" | "filtered";

export interface PortResult {
  port: number;
  protocol: "TCP";
  expected_service: string;
  status: PortStatus;
  observation: string;
}

export interface ScanSummary {
  total_ports: number;
  open_count: number;
  closed_count: number;
  filtered_count: number;
}

export interface ScanResponse {
  scan_id: string;
  target: string;
  resolved_ip: string;
  started_at: string;
  completed_at: string;
  duration_seconds: number;
  summary: ScanSummary;
  results: PortResult[];
}

export interface ScanHistoryItem {
  scan_id: string;
  target: string;
  resolved_ip: string;
  started_at: string;
  completed_at: string;
  duration_seconds: number;
  total_ports: number;
  open_count: number;
  closed_count: number;
  filtered_count: number;
  results: PortResult[];
}

export interface PortGroup {
  id: string;
  name: string;
  description: string;
  ports: number[];
}

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  max_ports_per_scan: number;
}

export interface ScanRequestPayload {
  target: string;
  ports: number[];
}
