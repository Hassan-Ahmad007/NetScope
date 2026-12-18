from __future__ import annotations

import socket

# Fallback dictionary of commonly associated TCP services
COMMON_SERVICES: dict[int, str] = {
    20: "FTP Data",
    21: "FTP",
    22: "SSH",
    23: "Telnet",
    25: "SMTP",
    53: "DNS",
    67: "DHCP",
    68: "DHCP",
    69: "TFTP",
    80: "HTTP",
    110: "POP3",
    111: "RPCbind",
    119: "NNTP",
    123: "NTP",
    135: "MSRPC",
    137: "NetBIOS-NS",
    138: "NetBIOS-DGM",
    139: "NetBIOS-SSN",
    143: "IMAP",
    161: "SNMP",
    162: "SNMP Trap",
    179: "BGP",
    389: "LDAP",
    443: "HTTPS",
    445: "SMB",
    465: "SMTPS",
    500: "ISAKMP",
    514: "Syslog",
    515: "LPD",
    587: "SMTP Submission",
    631: "IPP",
    636: "LDAPS",
    873: "rsync",
    993: "IMAPS",
    995: "POP3S",
    1024: "Reserved / Ephemeral",
    1433: "MSSQL",
    1521: "Oracle DB",
    3306: "MySQL",
    3389: "RDP",
    5432: "PostgreSQL",
    5900: "VNC",
    6379: "Redis",
    8000: "HTTP Alt",
    8080: "HTTP Alternative",
    8443: "HTTPS Alternative",
    27017: "MongoDB",
}

# Rule-based general security observations for open ports (not vulnerability claims)
OPEN_PORT_OBSERVATIONS: dict[int, str] = {
    20: "FTP Data is commonly associated with unencrypted file transfers. Verify whether SFTP or FTPS is appropriate.",
    21: "FTP is commonly associated with unencrypted file transfer. Review whether secure alternatives are appropriate.",
    22: "SSH is commonly used for remote administration. Ensure strong authentication and appropriate access restrictions.",
    23: "Telnet does not provide encryption by default. Consider SSH where remote administration is required.",
    25: "SMTP is commonly used for mail relay. Verify relay restrictions and encryption settings.",
    53: "DNS service detected on TCP. Ensure zone transfer restrictions and access controls are configured.",
    80: "HTTP transmits traffic without transport encryption. Consider redirecting to HTTPS where appropriate.",
    110: "POP3 is commonly used for unencrypted mail retrieval. Consider POP3S (port 995) with TLS.",
    135: "Microsoft RPC endpoint mapper detected. Ensure exposure is limited to trusted internal networks.",
    139: "NetBIOS session service detected. Restrict access to trusted local networks only.",
    143: "IMAP is commonly used for mail access without default encryption. Consider IMAPS (port 993).",
    389: "LDAP transmits directory queries in cleartext unless StartTLS is enforced. Consider LDAPS (port 636).",
    443: "HTTPS provides encrypted web transport. Verify TLS configuration and certificate validity.",
    445: "SMB is commonly used for file sharing. Review access restrictions and network exposure.",
    1433: "Microsoft SQL Server port is open. Ensure database access is restricted to trusted hosts.",
    1521: "Oracle Database listener port is open. Verify network segmentation and authentication controls.",
    3306: "MySQL may expose a database service. Ensure access is limited to trusted systems.",
    3389: "RDP provides remote desktop access. Review exposure and access controls.",
    5432: "PostgreSQL database port is open. Ensure access is limited to authorized application hosts.",
    5900: "VNC provides remote graphical access. Ensure strong authentication and encrypted tunneling.",
    6379: "Redis may expose an in-memory database service. Review authentication and network access controls.",
    8080: "Alternative HTTP port detected. Verify whether this web interface requires authentication or TLS.",
    8443: "Alternative HTTPS port detected. Verify certificate configuration and access controls.",
    27017: "MongoDB database port is open. Ensure authentication is enabled and network access is restricted.",
}


def identify_expected_service(port: int) -> str:
    """
    Identify the commonly associated service for a TCP port.
    Uses the curated fallback dictionary first, then socket.getservbyport.
    Returns 'Unknown' if not found.
    """
    if port in COMMON_SERVICES:
        return COMMON_SERVICES[port]
    try:
        name = socket.getservbyport(port, "tcp")
        return name.upper() if len(name) <= 5 else name.capitalize()
    except OSError:
        return "Unknown"


def get_security_observation(port: int, status: str) -> str:
    """
    Return a basic, informational security observation based on port and status.
    Never claims a port status proves a vulnerability exists.
    """
    if status == "closed":
        return "Port is closed; no service accepted a TCP connection."
    if status == "filtered":
        return "Connection timed out or was unreachable; a firewall or filter may be dropping packets."

    if port in OPEN_PORT_OBSERVATIONS:
        return OPEN_PORT_OBSERVATIONS[port]

    return "An open TCP port was detected. Identify the service and verify whether it is required."
