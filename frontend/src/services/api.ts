import axios from "axios";
import type {
  HealthResponse,
  PortGroup,
  ScanHistoryItem,
  ScanRequestPayload,
  ScanResponse,
} from "../types";

// Central API base URL configuration
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8001";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
  },
});

export function extractApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "Unable to reach the NetScope backend server. Ensure FastAPI is running on http://127.0.0.1:8001.";
    }
    const data = error.response.data as { detail?: unknown } | undefined;
    if (data?.detail) {
      if (typeof data.detail === "string") {
        return data.detail;
      }
      if (Array.isArray(data.detail) && data.detail.length > 0) {
        const first = data.detail[0] as { msg?: string };
        if (first?.msg) {
          return first.msg.replace(/^Value error,\s*/i, "");
        }
      }
    }
    return `Request failed with status ${error.response.status}.`;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "An unexpected error occurred.";
}

export async function fetchHealth(): Promise<HealthResponse> {
  const { data } = await apiClient.get<HealthResponse>("/api/health");
  return data;
}

export async function fetchCommonPortGroups(): Promise<PortGroup[]> {
  const { data } = await apiClient.get<PortGroup[]>("/api/ports/common");
  return data;
}

export async function runPortScan(
  payload: ScanRequestPayload
): Promise<ScanResponse> {
  const { data } = await apiClient.post<ScanResponse>("/api/scan", payload);
  return data;
}

export async function fetchScanHistory(): Promise<ScanHistoryItem[]> {
  const { data } = await apiClient.get<ScanHistoryItem[]>("/api/scan/history");
  return data;
}
