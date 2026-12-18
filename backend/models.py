from __future__ import annotations

from typing import Literal
from pydantic import BaseModel, Field, field_validator

MAX_PORTS_PER_SCAN = 256


class ScanRequest(BaseModel):
    target: str = Field(..., min_length=1, max_length=255, description="Target hostname or IP address")
    ports: list[int] = Field(..., min_length=1, description="List of TCP ports to scan (1-65535)")

    @field_validator("target")
    @classmethod
    def validate_target_not_blank(cls, v: str) -> str:
        stripped = v.strip()
        if not stripped:
            raise ValueError("Target host cannot be empty.")
        return stripped

    @field_validator("ports")
    @classmethod
    def validate_ports(cls, v: list[int]) -> list[int]:
        if not v:
            raise ValueError("At least one port must be selected.")
        # Deduplicate while preserving order
        seen: set[int] = set()
        unique_ports: list[int] = []
        for p in v:
            if not isinstance(p, int) or isinstance(p, bool):
                raise ValueError(f"Invalid port value: {p}")
            if p < 1 or p > 65535:
                raise ValueError(f"Port {p} is out of valid range (1-65535).")
            if p not in seen:
                seen.add(p)
                unique_ports.append(p)
        if len(unique_ports) > MAX_PORTS_PER_SCAN:
            raise ValueError(
                f"Too many ports requested ({len(unique_ports)}). Maximum allowed per scan is {MAX_PORTS_PER_SCAN}."
            )
        return sorted(unique_ports)


PortStatus = Literal["open", "closed", "filtered"]


class PortResult(BaseModel):
    port: int
    protocol: Literal["TCP"] = "TCP"
    expected_service: str
    status: PortStatus
    observation: str


class ScanSummary(BaseModel):
    total_ports: int
    open_count: int
    closed_count: int
    filtered_count: int


class ScanResponse(BaseModel):
    scan_id: str
    target: str
    resolved_ip: str
    started_at: str
    completed_at: str
    duration_seconds: float
    summary: ScanSummary
    results: list[PortResult]


class ScanHistoryItem(BaseModel):
    scan_id: str
    target: str
    resolved_ip: str
    started_at: str
    completed_at: str
    duration_seconds: float
    total_ports: int
    open_count: int
    closed_count: int
    filtered_count: int
    results: list[PortResult]


class PortGroup(BaseModel):
    id: str
    name: str
    description: str
    ports: list[int]


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    max_ports_per_scan: int
