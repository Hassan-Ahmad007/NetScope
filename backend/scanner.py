from __future__ import annotations

import errno
import socket
import time
import uuid
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone

from models import PortResult, PortStatus, ScanResponse, ScanSummary
from security_rules import get_security_observation, identify_expected_service

DEFAULT_TIMEOUT_SECONDS = 0.6
MAX_WORKERS = 20

# Windows WSAECONNREFUSED = 10061, POSIX ECONNREFUSED = 111
_CONN_REFUSED_ERRNOS = {errno.ECONNREFUSED, 10061}
_TIMEOUT_ERRNOS = {errno.ETIMEDOUT, 10060}


def _scan_single_port(ip_address: str, port: int, timeout: float = DEFAULT_TIMEOUT_SECONDS) -> PortResult:
    """
    Perform a TCP connect check on a single port using Python sockets.
    Always closes the socket in a finally block.
    """
    sock: socket.socket | None = None
    status: PortStatus = "filtered"

    try:
        family = socket.AF_INET6 if ":" in ip_address else socket.AF_INET
        sock = socket.socket(family, socket.SOCK_STREAM)
        sock.settimeout(timeout)
        err_code = sock.connect_ex((ip_address, port))

        if err_code == 0:
            status = "open"
        elif err_code in _CONN_REFUSED_ERRNOS:
            status = "closed"
        elif err_code in _TIMEOUT_ERRNOS:
            status = "filtered"
        else:
            status = "filtered"
    except socket.timeout:
        status = "filtered"
    except OSError as exc:
        if exc.errno in _CONN_REFUSED_ERRNOS:
            status = "closed"
        else:
            status = "filtered"
    finally:
        if sock is not None:
            try:
                sock.close()
            except OSError:
                pass

    expected_service = identify_expected_service(port)
    observation = get_security_observation(port, status)

    return PortResult(
        port=port,
        protocol="TCP",
        expected_service=expected_service,
        status=status,
        observation=observation,
    )


def run_tcp_scan(original_target: str, resolved_ip: str, ports: list[int]) -> ScanResponse:
    """
    Concurrently scan the requested TCP ports on the validated target IP.
    Uses ThreadPoolExecutor with a bounded worker pool and monotonic timing.
    """
    scan_id = str(uuid.uuid4())[:8]
    started_at_dt = datetime.now(timezone.utc)
    start_mono = time.monotonic()

    results: list[PortResult] = []
    worker_count = min(MAX_WORKERS, max(1, len(ports)))

    with ThreadPoolExecutor(max_workers=worker_count) as executor:
        future_map = {
            executor.submit(_scan_single_port, resolved_ip, port): port
            for port in ports
        }
        for future in as_completed(future_map):
            results.append(future.result())

    duration_seconds = round(time.monotonic() - start_mono, 3)
    completed_at_dt = datetime.now(timezone.utc)

    results.sort(key=lambda r: r.port)

    open_count = sum(1 for r in results if r.status == "open")
    closed_count = sum(1 for r in results if r.status == "closed")
    filtered_count = sum(1 for r in results if r.status == "filtered")

    return ScanResponse(
        scan_id=scan_id,
        target=original_target,
        resolved_ip=resolved_ip,
        started_at=started_at_dt.isoformat(),
        completed_at=completed_at_dt.isoformat(),
        duration_seconds=duration_seconds,
        summary=ScanSummary(
            total_ports=len(results),
            open_count=open_count,
            closed_count=closed_count,
            filtered_count=filtered_count,
        ),
        results=results,
    )
