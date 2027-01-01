#!/usr/bin/env python3
"""Day 2 Live Network Lab target server (stdlib only, non-root).

Listens on three ports so Wireshark and Nmap observe real TCP/HTTP traffic:
  - DASHBOARD_PORT (default 8082): Web UI, /api/echo, /api/requests, /healthz
  - PORTAL_PORT    (default 8081): Classroom Student Portal app (GET/POST/Cookie/Search)
  - ALT_HTTP_PORT  (default 8080): Secondary HTTP service
  - BANNER_PORT    (default 8090): Minimal TCP banner service
"""

from collections import deque
from datetime import datetime, timezone
import html
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
import os
import pathlib
import secrets
import socket
import threading
import urllib.parse

BIND_HOST = os.environ.get("BIND_HOST", "0.0.0.0")
DASHBOARD_PORT = int(os.environ.get("DASHBOARD_PORT", "8082"))
PORTAL_PORT = int(os.environ.get("PORTAL_PORT", "8081"))
ALT_HTTP_PORT = int(os.environ.get("ALT_HTTP_PORT", "8080"))
BANNER_PORT = int(os.environ.get("BANNER_PORT", "8090"))

STATIC_DIR = pathlib.Path(__file__).resolve().parent / "static"
MAX_REQUESTS = 40
MAX_MESSAGES = 50
REQUEST_LOCK = threading.Lock()
REQUEST_LOG: deque[dict] = deque(maxlen=MAX_REQUESTS)
PORTAL_LOCK = threading.Lock()
PORTAL_MESSAGES: deque[dict] = deque(maxlen=MAX_MESSAGES)
PORTAL_SESSIONS: dict[str, str] = {}
REQUEST_SEQ = 0
DEMO_DIRECTORY = [
    {"name": "Aarav (Demo)", "track": "Linux Basics", "city": "Pune"},
    {"name": "Diya (Demo)", "track": "Wireshark & Packets", "city": "Bengaluru"},
    {"name": "Kabir (Demo)", "track": "Web Defences", "city": "Delhi"},
    {"name": "Meera (Demo)", "track": "Cloud Security", "city": "Hyderabad"},
    {"name": "Rohan (Demo)", "track": "SOC & Logs", "city": "Mumbai"},
]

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


class PortalHandler(BaseHTTPRequestHandler):
    """Classroom HTTP Portal app on port 8081 so student connections stand out in Wireshark."""

    server_version = "HTP-Student-Portal/1.0"
    sys_version = ""

    def log_message(self, format: str, *args) -> None:  # noqa: A002
        return

    def _current_user(self) -> str:
        raw_cookie = self.headers.get("Cookie", "")
        if not raw_cookie:
            return ""
        jar = SimpleCookie()
        try:
            jar.load(raw_cookie)
        except Exception:
            return ""
        morsel = jar.get("htp_session")
        if not morsel:
            return ""
        with PORTAL_LOCK:
            return PORTAL_SESSIONS.get(morsel.value, "")

    def _send_html(self, status: int, body: str, extra_headers: list[tuple[str, str]] | None = None) -> None:
        raw = body.encode("utf-8")
        self.send_response(status)
        if extra_headers:
            for k, v in extra_headers:
                self.send_header(k, v)
        add_security_headers(self, "text/html; charset=utf-8", len(raw))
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
        if ctype.startswith("text/"):
            ctype += "; charset=utf-8"
        self.send_response(200)
        add_security_headers(self, ctype, len(raw))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(raw)

    def _redirect(self, location: str, extra_headers: list[tuple[str, str]] | None = None) -> None:
        self.send_response(303)
        self.send_header("Location", location)
        if extra_headers:
            for k, v in extra_headers:
                self.send_header(k, v)
        add_security_headers(self, "text/plain; charset=utf-8", 0)
        self.end_headers()

    def _read_form(self) -> dict[str, str]:
        try:
            length = min(int(self.headers.get("Content-Length", "0")), 2048)
        except ValueError:
            length = 0
        raw = self.rfile.read(length).decode("utf-8", errors="replace") if length > 0 else ""
        parsed = urllib.parse.parse_qs(raw, keep_blank_values=False)
        return {k: _clip(v[0], 160) for k, v in parsed.items() if v}

    def _render_page(self, user: str, notice: str = "", query: str = "") -> str:
        safe_user = html.escape(user)
        safe_notice = html.escape(notice)
        safe_query = html.escape(query)

        if query:
            ql = query.lower()
            matches = [
                d for d in DEMO_DIRECTORY
                if ql in d["name"].lower() or ql in d["track"].lower() or ql in d["city"].lower()
            ]
        else:
            matches = DEMO_DIRECTORY

        dir_rows = "".join(
            f"<tr><td>{html.escape(d['name'])}</td><td>{html.escape(d['track'])}</td><td>{html.escape(d['city'])}</td></tr>"
            for d in matches
        ) or '<tr><td colspan="3" class="empty">No matching demo entries.</td></tr>'

        with PORTAL_LOCK:
            msgs = list(PORTAL_MESSAGES)
        msg_rows = "".join(
            f"<li><strong>{html.escape(m['author'])}</strong> "
            f"<span class='meta'>({html.escape(m['time'])} · {html.escape(m['client'])})</span>: "
            f"{html.escape(m['text'])}</li>"
            for m in msgs
        ) or "<li class='empty'>No messages posted yet. Send the first check-in!</li>"

        if user:
            auth_block = f"""
            <div class="auth-status">
              Signed in as <strong>{safe_user}</strong> (demo cookie <code>htp_session</code> active).
              <form method="POST" action="/logout" class="inline-form">
                <button type="submit" class="btn secondary">Sign Out</button>
              </form>
            </div>
            """
        else:
            auth_block = """
            <form method="POST" action="/login" class="stack-form" autocomplete="off">
              <label>Demo Nickname
                <input type="text" name="username" required maxlength="40" placeholder="e.g. alex-student" autocomplete="off" />
              </label>
              <label>Fake Demo Passcode <span class="hint">(dots hide it on screen, HTTP sends plain text!)</span>
                <input type="password" name="demo_passcode" required maxlength="40" placeholder="e.g. mango-123" autocomplete="off" />
              </label>
              <button type="submit" class="btn primary">Demo Sign In (POST /login)</button>
            </form>
            """

        notice_html = f"<div class='notice'>{safe_notice}</div>" if notice else ""
        default_author = safe_user if user else ""

        return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hack to Protect — Classroom Student Portal</title>
  <link rel="stylesheet" href="/portal.css" />
</head>
<body>
  <header class="topbar">
    <div class="brand-row">
      <img src="/assets/hack-to-protect.png" alt="Hack to Protect" class="logo-main" />
      <div class="partner-logos">
        <img src="/assets/indian-opensource-community.png" alt="Indian Open Source Community" class="logo-partner" />
        <img src="/assets/unnati.png" alt="Unnati Development and Training Centre Pvt. Ltd." class="logo-partner" />
      </div>
    </div>
    <div class="hero">
      <p class="eyebrow">DAY 2 · STUDENT CONNECTION PORTAL (HTTP · PORT 8081)</p>
      <h1>Classroom Check-In &amp; Message Wall</h1>
      <p class="warning-bar">Use a <strong>FAKE demo name and passcode only</strong> (never a real password). This app runs over plain HTTP so the trainer can inspect requests live in Wireshark.</p>
    </div>
  </header>
  <main class="container">
    {notice_html}
    <section class="grid-2">
      <article class="panel">
        <h2>1. Demo Login (Shows POST &amp; Cookie)</h2>
        {auth_block}
      </article>
      <article class="panel">
        <h2>2. Search Directory (Shows GET Query)</h2>
        <form method="GET" action="/search" class="stack-form">
          <label>Search name, track, or city
            <input type="text" name="q" value="{safe_query}" maxlength="60" placeholder="e.g. Pune or Cloud" />
          </label>
          <button type="submit" class="btn secondary">Search (GET /search?q=...)</button>
        </form>
        <table>
          <thead><tr><th>Name</th><th>Track</th><th>City</th></tr></thead>
          <tbody>{dir_rows}</tbody>
        </table>
      </article>
    </section>

    <section class="panel">
      <h2>3. Classroom Check-In Wall (Shows POST Body)</h2>
      <form method="POST" action="/messages" class="inline-grid" autocomplete="off">
        <input type="text" name="author" value="{default_author}" required maxlength="40" placeholder="Your nickname" />
        <input type="text" name="message" required maxlength="160" placeholder="Say hi or share your city (e.g. Hello from Pune!)" />
        <button type="submit" class="btn primary">Post Message</button>
      </form>
      <ul class="msg-list">{msg_rows}</ul>
    </section>
  </main>
  <footer class="footer">
    Hack to Protect: Free Ethical Hacking Bootcamp · Plain HTTP Demo on Port 8081 · Wireshark Filter: <code>http &amp;&amp; tcp.port == 8081</code>
  </footer>
</body>
</html>"""

    def do_HEAD(self) -> None:  # noqa: N802
        self._handle_get(is_head=True)

    def do_GET(self) -> None:  # noqa: N802
        self._handle_get(is_head=False)

    def _handle_get(self, is_head: bool) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path
        client_ip, client_port = self.client_address[0], self.client_address[1]
        hdrs = dict(self.headers.items())
        method = "HEAD" if is_head else "GET"

        if path == "/healthz":
            raw = b"ok\n"
            self.send_response(200)
            add_security_headers(self, "text/plain; charset=utf-8", len(raw))
            self.end_headers()
            if not is_head:
                self.wfile.write(raw)
            return

        if path == "/portal.css" or path.startswith("/assets/"):
            self._send_static(path.lstrip("/"))
            return

        user = self._current_user()
        qs = urllib.parse.parse_qs(parsed.query, keep_blank_values=False)
        query = _clip(qs.get("q", [""])[0], 60) if path == "/search" else ""
        notice = _clip(qs.get("notice", [""])[0], 120)

        record_request("student-portal", PORTAL_PORT, method, self.path, client_ip, client_port, hdrs, 200)
        self._send_html(200, self._render_page(user=user, notice=notice, query=query))

    def do_POST(self) -> None:  # noqa: N802
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path
        client_ip, client_port = self.client_address[0], self.client_address[1]
        hdrs = dict(self.headers.items())
        form = self._read_form()

        if path == "/login":
            username = _clip(form.get("username", "demo-student"), 40) or "demo-student"
            pass_len = len(form.get("demo_passcode", ""))
            token = f"demo-{secrets.token_hex(6)}"
            with PORTAL_LOCK:
                if len(PORTAL_SESSIONS) > 200:
                    PORTAL_SESSIONS.clear()
                PORTAL_SESSIONS[token] = username
            record_request("student-portal", PORTAL_PORT, "POST", f"/login (user={username}, demo_len={pass_len})", client_ip, client_port, hdrs, 303)
            notice = urllib.parse.quote(f"Signed in as {username} (demo passcode length: {pass_len} chars — inspect POST /login in Wireshark!).")
            self._redirect(f"/?notice={notice}", [("Set-Cookie", f"htp_session={token}; Path=/; SameSite=Lax")])
            return

        if path == "/logout":
            record_request("student-portal", PORTAL_PORT, "POST", "/logout", client_ip, client_port, hdrs, 303)
            self._redirect("/?notice=Signed+out.", [("Set-Cookie", "htp_session=; Path=/; Max-Age=0; SameSite=Lax")])
            return

        if path == "/messages":
            author = _clip(form.get("author", "anonymous"), 40) or "anonymous"
            text = _clip(form.get("message", ""), 160)
            if text:
                with PORTAL_LOCK:
                    PORTAL_MESSAGES.appendleft({
                        "author": author,
                        "text": text,
                        "time": datetime.now(timezone.utc).strftime("%H:%M:%S UTC"),
                        "client": client_ip,
                    })
            record_request("student-portal", PORTAL_PORT, "POST", f"/messages (from={author})", client_ip, client_port, hdrs, 303)
            self._redirect("/?notice=Message+posted+to+classroom+wall!")
            return

        record_request("student-portal", PORTAL_PORT, "POST", path, client_ip, client_port, hdrs, 404)
        self._send_html(404, self._render_page(user=self._current_user(), notice="Unknown action."))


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
    portal = ThreadingHTTPServer((BIND_HOST, PORTAL_PORT), PortalHandler)
    alt = ThreadingHTTPServer((BIND_HOST, ALT_HTTP_PORT), AltHttpHandler)
    threading.Thread(target=portal.serve_forever, daemon=True).start()
    threading.Thread(target=alt.serve_forever, daemon=True).start()
    threading.Thread(target=run_banner_server, daemon=True).start()
    print(
        f"day2-target listening on :{DASHBOARD_PORT} (dashboard), :{PORTAL_PORT} (student-portal), "
        f":{ALT_HTTP_PORT} (alt-http), :{BANNER_PORT} (tcp-banner)",
        flush=True,
    )
    dash.serve_forever()


if __name__ == "__main__":
    main()
