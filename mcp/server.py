#!/usr/bin/env python3
"""PlainPaper — light MCP server (Python standard library only).

Three state-free tools for the "Explain This Letter" plug-in:
  start_explanation  - returns the Step 0 redaction checklist + intake prompt
  check_readback     - formats the Step 2 read-back list from extracted fields
  make_summary       - renders the Step 7 one-screen summary

The tools are plain functions. A minimal JSON-RPC handler over stdio is
included so the server can be called by an MCP client or demonstrated
from the command line. No state is kept between calls, nothing is
stored, and no network access is used.

Run the built-in demonstration:  python3 server.py --selftest
Run as a stdio JSON-RPC server:  python3 server.py
Run as a Streamable HTTP server:  python3 server.py --http [--port 8080]
  (port from --port, else the PORT environment variable, else 8080;
   POST /mcp for JSON-RPC, GET /health for a status check, GET / for
   a plain-text service line)
"""

import json
import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

# ---------------------------------------------------------------- tools

REDACTION_CHECKLIST = """\
STEP 0 - BEFORE YOU TAKE A PHOTO, COVER THE PRIVATE NUMBERS

Cover these with a finger, a sticky note, or a marker:
  - Account numbers (bank, utility, customer, loan)
  - Policy numbers and claim numbers
  - Full card numbers (credit, debit, health benefits cards)
  - SIN (Social Insurance Number) or SSN (Social Security Number)
  - Health card numbers / medical record numbers
  - Barcodes and QR codes printed on the letter
  - Signatures
  - If the letter is about someone else, that person's private numbers

Never photograph or paste a password, PIN, or one-time code.

Safe and needed - leave these visible:
  - The sender's name and organisation
  - The date on the letter
  - Amounts and deadlines
  - What each amount is for
  - A reference number shown as last 4 digits only (cover the rest)
  - The sender's phone number and address printed on the letter

When the private numbers are covered, reply "covered" and send a photo
of page 1. One page at a time - front and back both count."""


def start_explanation(document_type: str = "") -> dict:
    """Open the workflow: return the Step 0 checklist and intake prompt."""
    kind = (document_type or "document").strip() or "document"
    text = (
        f"We will explain your {kind} in plain language, one step at a time.\n\n"
        + REDACTION_CHECKLIST
    )
    return {"step": 0, "text": text}


def _format_group(title, items):
    lines = []
    for item in items or []:
        if isinstance(item, str):
            item = {"label": title.rstrip("s"), "value": item}
        label = str(item.get("label", title.rstrip("s")))
        value = str(item.get("value", ""))
        if item.get("uncertain"):
            lines.append(
                f"- {label}: I couldn't read this clearly "
                f"(it looks like \"{value}\") - please check this one against the paper."
            )
        else:
            lines.append(f"- {label}: {value}")
    return lines


def check_readback(fields: dict) -> dict:
    """Format the Step 2 read-back list from extracted fields.

    Only echoes the values it is given - it never invents, completes,
    or corrects a value. Fields marked uncertain are flagged as
    "couldn't read clearly".
    """
    fields = fields or {}
    sections = []
    for key, title in (
        ("amounts", "Amounts"),
        ("dates", "Dates"),
        ("deadlines", "Deadlines"),
        ("names", "Names"),
        ("phones", "Phone numbers"),
    ):
        lines = _format_group(title, fields.get(key))
        if lines:
            sections.append(title + ":\n" + "\n".join(lines))
    if not sections:
        body = "I did not read any amounts, dates, deadlines, names, or phone numbers."
    else:
        body = "\n\n".join(sections)
    text = (
        "PLEASE CHECK THESE AGAINST YOUR PAPER\n\n"
        + body
        + "\n\nIf anything is wrong, tell me the correct value. "
          "The explanation starts only after you confirm this list."
    )
    return {"step": 2, "text": text}


def make_summary(fields: dict) -> dict:
    """Render the Step 7 one-screen summary from confirmed fields only."""
    fields = fields or {}
    what = str(fields.get("what", "")).strip()
    sender = str(fields.get("sender", "")).strip()
    deadline = str(fields.get("deadline", "")).strip()
    amount = str(fields.get("amount", "")).strip()
    next_step = str(fields.get("next_step", "")).strip()
    lines = ["=" * 46, "YOUR LETTER - SUMMARY", "=" * 46, ""]
    if what:
        lines.append(f"What this was: {what}")
    if sender:
        lines.append(f"From: {sender}")
    if amount:
        lines.append(f"Amount: {amount}")
    if deadline:
        lines += ["", f"*** DEADLINE: {deadline} ***", ""]
    if next_step:
        lines.append(f"Your next step: {next_step}")
    lines += ["", "Want help replying to this letter?"]
    return {"step": 7, "text": "\n".join(lines)}


TOOL_FUNCTIONS = {
    "start_explanation": lambda a: start_explanation(a.get("document_type", "")),
    "check_readback": lambda a: check_readback(a),
    "make_summary": lambda a: make_summary(a),
}


def load_tool_definitions():
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tools.json")
    with open(path, "r", encoding="utf-8") as fh:
        return json.load(fh)["tools"]


# ------------------------------------------------------- JSON-RPC/stdio

def handle_request(request: dict):
    """Minimal JSON-RPC 2.0 handler: initialize, tools/list, tools/call, ping."""
    method = request.get("method", "")
    req_id = request.get("id")
    if method == "initialize":
        result = {
            "protocolVersion": "2025-03-26",
            "capabilities": {"tools": {}},
            "serverInfo": {"name": "plainpaper", "version": "0.1.0"},
        }
    elif method == "tools/list":
        result = {"tools": load_tool_definitions()}
    elif method == "tools/call":
        params = request.get("params", {})
        name = params.get("name", "")
        arguments = params.get("arguments", {}) or {}
        fn = TOOL_FUNCTIONS.get(name)
        if fn is None:
            return {"jsonrpc": "2.0", "id": req_id,
                    "error": {"code": -32602, "message": f"Unknown tool: {name}"}}
        out = fn(arguments)
        result = {"content": [{"type": "text", "text": out["text"]}],
                  "isError": False}
    elif method == "ping":
        result = {}
    elif req_id is None:
        return None  # notification, no reply
    else:
        return {"jsonrpc": "2.0", "id": req_id,
                "error": {"code": -32601, "message": f"Method not found: {method}"}}
    if req_id is None:
        return None
    return {"jsonrpc": "2.0", "id": req_id, "result": result}


def serve_stdio():
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            request = json.loads(line)
        except json.JSONDecodeError:
            continue
        response = handle_request(request)
        if response is not None:
            sys.stdout.write(json.dumps(response) + "\n")
            sys.stdout.flush()


# ------------------------------------------------------- HTTP transport

class _MCPHttpHandler(BaseHTTPRequestHandler):
    """Streamable HTTP transport: POST /mcp, GET /health, GET /.

    Stateless, like the tools themselves: each POST body is one
    JSON-RPC request handled by handle_request() above.
    """

    server_version = "PlainPaperMCP/0.1.0"
    protocol_version = "HTTP/1.1"

    def log_message(self, format, *args):  # keep stdout/stderr clean
        pass

    def _send(self, status, body, content_type):
        data = body.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        if data:
            self.wfile.write(data)

    def _send_json(self, status, obj):
        self._send(status, json.dumps(obj), "application/json")

    def do_GET(self):
        path = self.path.split("?", 1)[0].rstrip("/") or "/"
        if path == "/health":
            self._send_json(200, {"status": "ok", "service": "plainpaper",
                                  "version": "0.1.0"})
        elif path == "/":
            self._send(200,
                       "PlainPaper MCP server - POST JSON-RPC to /mcp, "
                       "GET /health for status.\n",
                       "text/plain; charset=utf-8")
        else:
            self._send_json(404, {"error": "not found"})

    def do_POST(self):
        path = self.path.split("?", 1)[0].rstrip("/") or "/"
        if path != "/mcp":
            self._send_json(404, {"error": "not found"})
            return
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            length = 0
        raw = self.rfile.read(length) if length > 0 else b""
        try:
            request = json.loads(raw.decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            self._send_json(400, {"jsonrpc": "2.0", "id": None,
                                  "error": {"code": -32700,
                                            "message": "Parse error"}})
            return
        if not isinstance(request, dict):
            self._send_json(400, {"jsonrpc": "2.0", "id": None,
                                  "error": {"code": -32600,
                                            "message": "Invalid Request"}})
            return
        response = handle_request(request)
        if response is None:
            # Notification: accepted, no body to return.
            self._send(202, "", "application/json")
        else:
            self._send_json(200, response)


def _http_port(argv):
    if "--port" in argv:
        idx = argv.index("--port")
        if idx + 1 < len(argv):
            return int(argv[idx + 1])
    env_port = os.environ.get("PORT")
    if env_port:
        return int(env_port)
    return 8080


def serve_http(port):
    server = ThreadingHTTPServer(("0.0.0.0", port), _MCPHttpHandler)
    print(f"PlainPaper MCP server listening on http://0.0.0.0:{port} "
          f"(POST /mcp, GET /health)", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    if "--selftest" in sys.argv:
        import selftest  # noqa: F401  (runs its checks on import via main guard below)
        selftest.main()
    elif "--http" in sys.argv:
        serve_http(_http_port(sys.argv))
    else:
        serve_stdio()
