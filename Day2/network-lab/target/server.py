#!/usr/bin/env python3
"""Day 2 Live Network Lab target server (stdlib only, non-root).

Listens on three ports so Wireshark and Nmap observe real TCP/HTTP traffic:
  - DASHBOARD_PORT (default 8082): Web UI, /api/echo, /api/requests, /healthz
  - ALT_HTTP_PORT  (default 8080): Secondary HTTP service
  - BANNER_PORT    (default 8090): Minimal TCP banner service
"""

from collections import deque
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
import os
import pathlib
import socket
import threading
import urllib.parse

BIND_HOST = os.environ.get("BIND_HOST", "0.0.0.0")
DASHBOARD_PORT = int(os.environ.get("DASHBOARD_PORT", "8082"))
ALT_HTTP_PORT = int(os.environ.get("ALT_HTTP_PORT", "8080"))
BANNER_PORT = int(os.environ.get("BANNER_PORT", "8090"))

STATIC_DIR = pathlib.Path(__file__).resolve().parent / "static"
MAX_REQUESTS = 40
REQUEST_LOCK = threading.Lock()
REQUEST_LOG: deque[dict] = deque(maxlen=MAX_REQUESTS)
REQUEST_SEQ = 0

CSP = (
    "default-src 'self'; "
    "img-src 'self' data:; "
    "style-src 'self' 'unsafe-inline'; "
    "script-src 'self';"
)


def _clip(value: str, limit: int = 240) -> str:
    text = str(value).replace("\r", " ").replace("\n", " ")
    return text[:limit]


def record_request(service: str, port: int, method: str, raw_path: str, client_ip: str, client_port: int, headers: dict, status: int) -> dict:
    global REQUEST_SEQ
    safe_headers = {
        _clip(k, 64): _clip(v, 240)
        for k, v in list(headers.items())[:20]
    }
    with REQUEST_LOCK:
        REQUEST_SEQ += 1
        entry = {
            "id": REQUEST_SEQ,
            "time": datetime.now(timezone.utc).strftime("%H:%M:%S UTC"),
            "service": service,
            "port": port,
            "method": _clip(method, 16),
            "path": _clip(raw_path, 240),
            "client": f"{client_ip}:{client_port}",
            "userAgent": safe_headers.get("User-Agent", "-"),
            "host": safe_headers.get("Host", "-"),
            "headers": safe_headers,
            "status": status,
        }
        REQUEST_LOG.appendleft(entry)
        return entry


def add_security_headers(handler: BaseHTTPRequestHandler, content_type: str, length: int) -> None:
    handler.send_header("Content-Type", content_type)
    handler.send_header("Content-Length", str(length))
    handler.send_header("X-Content-Type-Options", "nosniff")
    handler.send_header("Referrer-Policy", "no-referrer")
    handler.send_header("Content-Security-Policy", CSP)
    handler.send_header("Cache-Control", "no-store")


class DashboardHandler(BaseHTTPRequestHandler):
    server_version = "HTP-Day2-Web/1.0"
    sys_version = ""

    def log_message(self, format: str, *args) -> None:  # noqa: A002
        return

    def _send_json(self, status: int, payload: dict | list) -> None:
        raw = json.dumps(payload, indent=2).encode("utf-8")
        self.send_response(status)
        add_security_headers(self, "application/json; charset=utf-8", len(raw))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(raw)

    def _send_static(self, rel_path: str) -> None:
        target = (STATIC_DIR / rel_path).resolve()
        if not str(target).startswith(str(STATIC_DIR.resolve())) or not target.is_file():
            raw = b"Not Found\n"
            self.send_response(404)
            add_security_headers(self, "text/plain; charset=utf-8", len(raw))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(raw)
            return
        raw = target.read_bytes()
        ctype, _ = mimetypes.guess_type(str(target))
        if ctype is None:
            ctype = "application/octet-stream"
        if ctype.startswith("text/") or ctype == "application/javascript":
            ctype += "; charset=utf-8"
        self.send_response(200)
        add_security_headers(self, ctype, len(raw))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(raw)

    def _handle_request(self, method: str) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path
        client_ip, client_port = self.client_address[0], self.client_address[1]
        hdrs = dict(self.headers.items())

        if path == "/healthz":
            raw = b"ok\n"
            self.send_response(200)
            add_security_headers(self, "text/plain; charset=utf-8", len(raw))
            self.end_headers()
            if method != "HEAD":
                self.wfile.write(raw)
            return

        if path == "/api/requests":
            with REQUEST_LOCK:
                items = list(REQUEST_LOG)
            self._send_json(200, {"count": len(items), "requests": items})
            return

        if path == "/api/clear" and method == "POST":
            with REQUEST_LOCK:
                REQUEST_LOG.clear()
            self._send_json(200, {"cleared": True})
            return

        if path == "/api/echo" or path == "/status-check":
            body_preview = ""
            if method == "POST":
                try:
                    content_len = min(int(self.headers.get("Content-Length", "0")), 2048)
                except ValueError:
                    content_len = 0
                if content_len > 0:
                    body_preview = _clip(self.rfile.read(content_len).decode("utf-8", errors="replace"), 512)
            entry = record_request("dashboard", DASHBOARD_PORT, method, self.path, client_ip, client_port, hdrs, 200)
            response = {
                "message": "Request received by day2-target",
                "request": entry,
                "query": urllib.parse.parse_qs(parsed.query, keep_blank_values=True),
            }
            if body_preview:
                response["bodyPreview"] = body_preview
            self._send_json(200, response)
            return

        if path == "/" or path == "/index.html":
            record_request("dashboard", DASHBOARD_PORT, method, self.path, client_ip, client_port, hdrs, 200)
            self._send_static("index.html")
            return

        if path in ("/styles.css", "/app.js") or path.startswith("/assets/"):
            self._send_static(path.lstrip("/"))
            return

        record_request("dashboard", DASHBOARD_PORT, method, self.path, client_ip, client_port, hdrs, 404)
        self._send_json(404, {"error": "Not found", "path": _clip(path, 120)})

    def do_GET(self) -> None:  # noqa: N802
        self._handle_request("GET")

    def do_HEAD(self) -> None:  # noqa: N802
        self._handle_request("HEAD")

    def do_POST(self) -> None:  # noqa: N802
        self._handle_request("POST")


class AltHttpHandler(BaseHTTPRequestHandler):
    server_version = "HTP-Day2-AltHTTP/1.0"
    sys_version = ""

    def log_message(self, format: str, *args) -> None:  # noqa: A002
        return

    def _reply(self, is_head: bool) -> None:
        client_ip, client_port = self.client_address[0], self.client_address[1]
        hdrs = dict(self.headers.items())
        record_request("alt-http", ALT_HTTP_PORT, "HEAD" if is_head else "GET", self.path, client_ip, client_port, hdrs, 200)
        payload = {
            "service": "day2-alt-http",
            "port": ALT_HTTP_PORT,
            "path": _clip(self.path, 200),
            "client": f"{client_ip}:{client_port}",
            "note": "Secondary HTTP port for Nmap discovery and Wireshark packet inspection.",
        }
        raw = json.dumps(payload, indent=2).encode("utf-8")
        self.send_response(200)
        add_security_headers(self, "application/json; charset=utf-8", len(raw))
        self.end_headers()
        if not is_head:
            self.wfile.write(raw)

    def do_GET(self) -> None:  # noqa: N802
        self._reply(False)

    def do_HEAD(self) -> None:  # noqa: N802
        self._reply(True)


def run_banner_server() -> None:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as srv:
        srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        srv.bind((BIND_HOST, BANNER_PORT))
        srv.listen(32)
        while True:
            conn, addr = srv.accept()
            try:
                conn.settimeout(2.0)
                record_request(
                    "tcp-banner",
                    BANNER_PORT,
                    "TCP",
                    f"connect:{BANNER_PORT}",
                    addr[0],
                    addr[1],
                    {"Protocol": "raw-tcp"},
                    200,
                )
                banner = b"HTP-Day2-Banner-Service v1.0 | Raw TCP socket ready\r\n"
                conn.sendall(banner)
            except OSError:
                pass
            finally:
                conn.close()


def main() -> None:
    dash = ThreadingHTTPServer((BIND_HOST, DASHBOARD_PORT), DashboardHandler)
    alt = ThreadingHTTPServer((BIND_HOST, ALT_HTTP_PORT), AltHttpHandler)
    threading.Thread(target=alt.serve_forever, daemon=True).start()
    threading.Thread(target=run_banner_server, daemon=True).start()
    print(f"day2-target listening on :{DASHBOARD_PORT} (dashboard), :{ALT_HTTP_PORT} (alt-http), :{BANNER_PORT} (tcp-banner)", flush=True)
    dash.serve_forever()


if __name__ == "__main__":
    main()
