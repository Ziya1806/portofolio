import platform
import socket
import subprocess
from datetime import datetime


def ping_host(host: str) -> bool:
    """Cek konektivitas ICMP ping ke host (kompatibel Windows & Linux)."""
    flag = "-n" if platform.system().lower() == "windows" else "-c"
    res = subprocess.run(
        ["ping", flag, "1", host],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    return res.returncode == 0


def check_port(host: str, port: int, timeout: float = 2.0) -> bool:
    """Cek apakah port TCP pada host sedang terbuka."""
    try:
        with socket.create_connection((host, port), timeout=timeout):
            return True
    except OSError:
        return False


def main() -> None:
    targets_ping = [
        ("8.8.8.8", "DNS Google"),
        ("1.1.1.1", "Cloudflare DNS"),
    ]
    targets_port = [
        ("github.com", 443, "HTTPS"),
        ("google.com", 80, "HTTP"),
    ]

    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    print(f"=== Network Health Monitor | {now} ===")

    for ip, label in targets_ping:
        status = "UP  " if ping_host(ip) else "DOWN"
        print(f"[{status}] {ip:<15} ({label})")

    for host, port, service in targets_port:
        status = "OPEN  " if check_port(host, port) else "CLOSED"
        print(f"[{status}] {host}:{port:<5} ({service})")


if __name__ == "__main__":
    main()
