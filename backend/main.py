from __future__ import annotations

from collections import deque
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

from models import (
    MAX_PORTS_PER_SCAN,
    HealthResponse,
    PortGroup,
    ScanHistoryItem,
    ScanRequest,
    ScanResponse,
)
from scanner import run_tcp_scan
from validation import TargetValidationError, validate_and_resolve_target

app = FastAPI(
    title="NetScope API",
    description="Authorized TCP Network Port Scanner and Security Observation API",
    version="1.0.0",
)

# Configure CORS for local Vite development origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

# Lightweight in-memory session history (no database)
_SCAN_HISTORY: deque[ScanHistoryItem] = deque(maxlen=50)

PREDEFINED_PORT_GROUPS: list[PortGroup] = [
    PortGroup(
        id="common",
        name="Common Ports (20–1024)",
        description="Well-known TCP service ports in the 20–1024 range",
        ports=[
            20, 21, 22, 23, 25, 53, 67, 68, 69, 80, 110, 111, 119, 123,
            135, 137, 138, 139, 143, 161, 162, 179, 389, 443, 445, 465,
            500, 514, 515, 587, 631, 636, 873, 993, 995, 1024,
        ],
    ),
    PortGroup(
        id="web",
        name="Web Ports",
        description="Standard and alternative HTTP/HTTPS web ports",
        ports=[80, 443, 8080, 8443],
    ),
    PortGroup(
        id="database",
        name="Database Ports",
        description="Common relational and NoSQL database ports",
        ports=[1433, 1521, 3306, 5432, 6379, 27017],
    ),
]


@app.get("/api/health", response_model=HealthResponse)
def get_health() -> HealthResponse:
    return HealthResponse(
        status="online",
        service="NetScope Port Scanner",
        version="1.0.0",
        max_ports_per_scan=MAX_PORTS_PER_SCAN,
    )


@app.get("/api/ports/common", response_model=list[PortGroup])
def get_common_ports() -> list[PortGroup]:
    return PREDEFINED_PORT_GROUPS


@app.post("/api/scan", response_model=ScanResponse)
def execute_scan(request: ScanRequest) -> ScanResponse:
    try:
        validated = validate_and_resolve_target(request.target)
    except TargetValidationError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        ) from exc

    try:
        scan_result = run_tcp_scan(
            original_target=validated.original_target,
            resolved_ip=validated.resolved_ip,
            ports=request.ports,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred while executing the TCP scan.",
        ) from exc

    history_entry = ScanHistoryItem(
        scan_id=scan_result.scan_id,
        target=scan_result.target,
        resolved_ip=scan_result.resolved_ip,
        started_at=scan_result.started_at,
        completed_at=scan_result.completed_at,
        duration_seconds=scan_result.duration_seconds,
        total_ports=scan_result.summary.total_ports,
        open_count=scan_result.summary.open_count,
        closed_count=scan_result.summary.closed_count,
        filtered_count=scan_result.summary.filtered_count,
        results=scan_result.results,
    )
    _SCAN_HISTORY.appendleft(history_entry)

    return scan_result


@app.get("/api/scan/history", response_model=list[ScanHistoryItem])
def get_scan_history() -> list[ScanHistoryItem]:
    return list(_SCAN_HISTORY)
