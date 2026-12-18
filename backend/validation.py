from __future__ import annotations

import ipaddress
import os
import re
import socket
from dataclasses import dataclass

# Strict hostname regex (RFC 1123 compliant labels, no wildcards/CIDR/slashes)
_HOSTNAME_RE = re.compile(
    r"^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*"
    r"[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$"
)

# Optional configurable allowlist via environment variable (comma-separated IPs or hostnames)
_ALLOWLIST_RAW = os.getenv("NETSCOPE_ALLOWLIST", "")
CONFIGURED_ALLOWLIST: set[str] = {
    item.strip().lower() for item in _ALLOWLIST_RAW.split(",") if item.strip()
}


class TargetValidationError(ValueError):
    """Raised when a scan target is invalid or not authorized."""


@dataclass(frozen=True)
class ValidatedTarget:
    original_target: str
    resolved_ip: str


def _is_ip_authorized(ip_obj: ipaddress.IPv4Address | ipaddress.IPv6Address, original: str) -> bool:
    """
    Allow only loopback, private (RFC 1918 / RFC 4193), or explicitly allowlisted targets.
    Explicitly reject multicast, unspecified, reserved, or public internet addresses.
    """
    if ip_obj.is_multicast or ip_obj.is_unspecified:
        return False

    # Reject IPv4 broadcast (255.255.255.255)
    if isinstance(ip_obj, ipaddress.IPv4Address) and str(ip_obj) == "255.255.255.255":
        return False

    if ip_obj.is_loopback or ip_obj.is_private:
        return True

    # Check explicit allowlist by IP or original hostname
    if str(ip_obj).lower() in CONFIGURED_ALLOWLIST or original.lower() in CONFIGURED_ALLOWLIST:
        return True

    return False


def validate_and_resolve_target(raw_target: str) -> ValidatedTarget:
    """
    Validate a hostname or IP address, reject CIDR/URLs/malformed inputs,
    resolve hostnames, and enforce authorized target policy (loopback, private, or allowlisted).
    """
    target = raw_target.strip()
    if not target:
        raise TargetValidationError("Target host cannot be empty.")

    # Reject CIDR notation, URLs, spaces, or port suffixes
    if any(ch in target for ch in ("/", "\\", " ", ":", "@", "?", "#")):
        # Allow IPv6 literals if valid, otherwise reject colons/slashes
        try:
            ipaddress.IPv6Address(target)
        except ValueError:
            raise TargetValidationError(
                "Invalid target format. Enter a single hostname or IP address without ports, paths, or CIDR ranges."
            )

    # 1. Try parsing directly as an IP address
    try:
        ip_obj = ipaddress.ip_address(target)
        if not _is_ip_authorized(ip_obj, target):
            raise TargetValidationError(
                f"Target '{target}' is not authorized. NetScope only permits scanning localhost, private network addresses, or explicitly allowlisted targets."
            )
        return ValidatedTarget(original_target=target, resolved_ip=str(ip_obj))
    except ValueError as exc:
        if isinstance(exc, TargetValidationError):
            raise

    # 2. Validate hostname syntax
    if not _HOSTNAME_RE.match(target):
        raise TargetValidationError(
            f"Malformed hostname '{target}'. Enter a valid hostname (e.g., localhost) or IPv4 address."
        )

    # 3. Resolve hostname to IP
    try:
        addr_info = socket.getaddrinfo(target, None, family=socket.AF_INET, type=socket.SOCK_STREAM)
        if not addr_info:
            addr_info = socket.getaddrinfo(target, None, type=socket.SOCK_STREAM)
    except socket.gaierror:
        raise TargetValidationError(
            f"DNS resolution failed for '{target}'. Verify the hostname is reachable and valid."
        )

    if not addr_info:
        raise TargetValidationError(f"Could not resolve '{target}' to an IP address.")

    resolved_ip_str = addr_info[0][4][0]
    try:
        resolved_ip_obj = ipaddress.ip_address(resolved_ip_str)
    except ValueError:
        raise TargetValidationError(f"Resolved address '{resolved_ip_str}' is not a valid IP.")

    # Resolution does NOT grant permission — validate the resolved IP against policy
    if not _is_ip_authorized(resolved_ip_obj, target):
        raise TargetValidationError(
            f"Target '{target}' resolved to '{resolved_ip_str}', which is a public or restricted address. "
            "NetScope only permits scanning localhost, private network addresses, or explicitly allowlisted targets."
        )

    return ValidatedTarget(original_target=target, resolved_ip=resolved_ip_str)
