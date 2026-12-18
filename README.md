# NetScope — Network Port Scanner and Security Analyzer

NetScope is a lightweight, authorized TCP network port scanning application built as a cybersecurity portfolio project. It uses Python sockets and FastAPI on the backend to perform TCP connectivity checks on authorized targets, paired with a React + TypeScript + Tailwind CSS dashboard for inspecting open/closed/filtered ports, commonly associated services, scan statistics, and basic security observations.

> **Authorization Notice:** NetScope is intended exclusively for authorized security testing on systems you own or have explicit permission to test. By default, scanning is restricted to `localhost`, loopback, and private network addresses.

---

## Features

- **Authorized Target Validation:** Validates hostnames and IP addresses, resolves hostnames prior to scanning, rejects malformed/broadcast/multicast/CIDR inputs, and blocks public internet targets by default (with optional `NETSCOPE_ALLOWLIST` support).
- **Concurrent TCP Connect Scanning:** Uses Python's `socket` library with `ThreadPoolExecutor` (bounded to 20 workers) and short connection timeouts (0.6s) to classify ports as **Open**, **Closed**, or **Filtered**.
- **Predefined & Custom Port Groups:**
  - Common Ports (20–1024)
  - Web Ports (`80, 443, 8080, 8443`)
  - Database Ports (`1433, 1521, 3306, 5432, 6379, 27017`)
  - Custom Selection (comma-separated ports or ranges, up to 256 ports per scan)
- **Service Association & Security Observations:** Maps common ports to expected services (using a curated fallback dictionary and `socket.getservbyport`) and provides informational security observations without falsely claiming vulnerabilities.
- **Interactive Dashboard & Results Table:**
  - Summary cards (Total Ports, Open Ports, Closed Ports, Last Scan Duration) with clean empty states
  - Port status distribution chart (Recharts)
  - Search, status filtering (`All`, `Open`, `Closed`, `Filtered`), and port sorting
  - One-click **CSV Export**
- **Session Scan History:** Lightweight in-memory history of scans during the active backend session, allowing previous results to be reopened.

---

## Architecture

```
NetScope/
├── backend/
│   ├── main.py             # FastAPI app, CORS, and API endpoints
│   ├── scanner.py          # TCP socket scanner with ThreadPoolExecutor
│   ├── validation.py       # Hostname/IP validation & target authorization
│   ├── security_rules.py   # Service associations & informational observations
│   ├── models.py           # Pydantic request/response schemas
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/     # Sidebar, Header, StatCard, ScanForm, ResultsTable, StatusBadge
│   │   ├── pages/          # Dashboard, Scanner, History, About
│   │   ├── services/       # Central Axios API client (api.ts)
│   │   ├── types/          # TypeScript interfaces
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── .gitignore
└── README.md
```

---

## Technology Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts, Axios
- **Backend:** Python 3.11+, FastAPI, Uvicorn, Pydantic, `socket`, `ipaddress`, `concurrent.futures.ThreadPoolExecutor`

---

## Installation & Execution (Windows PowerShell)

### 1. Backend Setup

Open PowerShell in `NetScope/backend`:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The backend API will be available at `http://127.0.0.1:8000`.

### 2. Frontend Setup

Open a second PowerShell terminal in `NetScope/frontend`:

```powershell
npm install
npm run dev
```

The frontend will be available at `http://127.0.0.1:5173`.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns backend health status and max port limit |
| `GET` | `/api/ports/common` | Returns predefined port groups (`common`, `web`, `database`) |
| `POST` | `/api/scan` | Validates target & ports, executes TCP scan, returns results |
| `GET` | `/api/scan/history` | Returns in-memory scan history for the current session |

### Example `POST /api/scan` Request

```json
{
  "target": "127.0.0.1",
  "ports": [22, 80, 443, 8000]
}
```

### Example `POST /api/scan` Response

```json
{
  "scan_id": "a1b2c3d4",
  "target": "127.0.0.1",
  "resolved_ip": "127.0.0.1",
  "started_at": "2026-12-12T14:58:00+00:00",
  "completed_at": "2026-12-12T14:58:01+00:00",
  "duration_seconds": 0.612,
  "summary": {
    "total_ports": 4,
    "open_count": 1,
    "closed_count": 3,
    "filtered_count": 0
  },
  "results": [
    {
      "port": 22,
      "protocol": "TCP",
      "expected_service": "SSH",
      "status": "closed",
      "observation": "Port is closed; no service accepted a TCP connection."
    },
    {
      "port": 8000,
      "protocol": "TCP",
      "expected_service": "HTTP Alt",
      "status": "open",
      "observation": "An open TCP port was detected. Identify the service and verify whether it is required."
    }
  ]
}
```

---

## Security Restrictions & Limitations

- **Authorized Targets Only:** Only loopback (`127.0.0.1`, `::1`), private RFC 1918/RFC 4193 IP addresses, or targets explicitly listed in `NETSCOPE_ALLOWLIST` are permitted. Public internet targets, broadcast/multicast addresses, and CIDR ranges are rejected.
- **Open Ports Are Not Vulnerabilities:** Identifying an open TCP port only indicates that a service is listening. It does not confirm a vulnerability, misconfiguration, or exploitable flaw.
- **TCP Connect Only:** NetScope performs standard full TCP `connect()` checks without SYN/stealth scanning, UDP scanning, OS fingerprinting, or exploitation.
- **Port Cap:** Each scan is limited to a maximum of 256 ports.
- **No Persistent Database:** Scan history is stored in memory for the current backend process only.

---

## Future Improvements

- Optional non-intrusive service banner inspection for HTTP/SSH headers
- Configurable timeout and worker settings in the UI
- Export to JSON and PDF report formats
- Support for user-defined custom port preset profiles
