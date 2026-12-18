import { useCallback, useEffect, useState } from "react";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { About } from "./pages/About";
import { Dashboard } from "./pages/Dashboard";
import { History } from "./pages/History";
import { Scanner } from "./pages/Scanner";
import {
  extractApiError,
  fetchCommonPortGroups,
  fetchHealth,
  fetchScanHistory,
  runPortScan,
} from "./services/api";
import type {
  NavPage,
  PortGroup,
  ScanHistoryItem,
  ScanResponse,
} from "./types";

export function App() {
  const [activePage, setActivePage] = useState<NavPage>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [backendStatus, setBackendStatus] = useState<
    "online" | "offline" | "checking"
  >("checking");
  const [portGroups, setPortGroups] = useState<PortGroup[]>([]);
  const [latestScan, setLatestScan] = useState<ScanResponse | null>(null);
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);

  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const loadInitialData = useCallback(async () => {
    try {
      await fetchHealth();
      setBackendStatus("online");

      const [groups, existingHistory] = await Promise.all([
        fetchCommonPortGroups(),
        fetchScanHistory(),
      ]);
      setPortGroups(groups);
      setHistory(existingHistory);
    } catch {
      setBackendStatus("offline");
    }
  }, []);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  const handleSubmitScan = async (target: string, ports: number[]) => {
    setIsScanning(true);
    setScanError(null);

    try {
      const response = await runPortScan({ target, ports });
      setBackendStatus("online");
      setLatestScan(response);

      const newHistoryItem: ScanHistoryItem = {
        scan_id: response.scan_id,
        target: response.target,
        resolved_ip: response.resolved_ip,
        started_at: response.started_at,
        completed_at: response.completed_at,
        duration_seconds: response.duration_seconds,
        total_ports: response.summary.total_ports,
        open_count: response.summary.open_count,
        closed_count: response.summary.closed_count,
        filtered_count: response.summary.filtered_count,
        results: response.results,
      };
      setHistory((prev) => [newHistoryItem, ...prev]);
    } catch (error) {
      setScanError(extractApiError(error));
    } finally {
      setIsScanning(false);
    }
  };

  const handleOpenHistoryItem = (item: ScanHistoryItem) => {
    const reconstructed: ScanResponse = {
      scan_id: item.scan_id,
      target: item.target,
      resolved_ip: item.resolved_ip,
      started_at: item.started_at,
      completed_at: item.completed_at,
      duration_seconds: item.duration_seconds,
      summary: {
        total_ports: item.total_ports,
        open_count: item.open_count,
        closed_count: item.closed_count,
        filtered_count: item.filtered_count,
      },
      results: item.results,
    };
    setLatestScan(reconstructed);
    setActivePage("scanner");
  };

  return (
    <div className="flex min-h-screen bg-[#080d1a] text-slate-100">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activePage={activePage}
          backendStatus={backendStatus}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenAbout={() => setActivePage("about")}
        />

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl">
            {activePage === "dashboard" && (
              <Dashboard
                latestScan={latestScan}
                portGroups={portGroups}
                isScanning={isScanning}
                errorMessage={scanError}
                onClearError={() => setScanError(null)}
                onSubmitScan={handleSubmitScan}
                onViewResults={() => setActivePage("scanner")}
              />
            )}

            {activePage === "scanner" && (
              <Scanner
                activeScan={latestScan}
                portGroups={portGroups}
                isScanning={isScanning}
                errorMessage={scanError}
                onClearError={() => setScanError(null)}
                onSubmitScan={handleSubmitScan}
              />
            )}

            {activePage === "history" && (
              <History
                history={history}
                onOpenScan={handleOpenHistoryItem}
              />
            )}

            {activePage === "about" && <About />}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
