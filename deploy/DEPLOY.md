# Deploying the PlainPaper MCP server

Status: DEPLOYED — live on Cloudflare Workers since Dec 21, 2026.
Endpoint: https://plainpaper-mcp.redmen0524.workers.dev (POST /mcp,
GET /health). Deployed from the GitHub repo redmen0524/plainpaper via
Workers Builds (`wrangler.toml` at repo root; Worker code is the
JavaScript port in `cloudflare/worker.js`, verified against the Python
self-test cases 16/16). Note: the Python `server.py` remains the
reference implementation; the Worker is what actually runs.

Deployment history (Dec 21, 2026): Render was tried first — its free
tier now requires a payment card on file before creating any service,
and no card was added. Hugging Face was tried second — Docker Spaces
now require a paid PRO plan. Cloudflare Workers' free tier needed no
card and does not sleep when idle. The Render and HF configs in this
folder are kept as fallbacks only.

The server (`../mcp/server.py`) is Python standard library only and
now speaks two transports:

- **stdio** (default): `python3 server.py` — local testing / Claude
  custom connector on this machine.
- **Streamable HTTP**: `python3 server.py --http [--port N]` — the
  deployed form. Port comes from `--port`, else the `PORT`
  environment variable, else 8080. Endpoints:
  - `POST /mcp` — one JSON-RPC request per POST, JSON-RPC response.
  - `GET /health` — `200 {"status": "ok", "service": "plainpaper", "version": "0.1.0"}`
  - `GET /` — a plain-text line identifying the service.

Local verification (already done Dec 21, 2026, port 8931): selftest
passed; `GET /` and `GET /health` returned 200; `initialize`,
`tools/list` (all three tools), and `tools/call` for each of
`start_explanation`, `check_readback`, `make_summary` returned
correct JSON-RPC results; a notification returned HTTP 202.

---

## Option A — Render (free tier) — recommended first try

Config: `render.yaml` in this folder (free web service, Docker env,
health check path `/health`). The Docker build context must be the
**paperwork-suite root** and the Dockerfile path `deploy/Dockerfile`.

Steps:
1. Create a Render account (render.com) and connect the GitHub
   repository that holds this suite. (The repo must be pushed to
   GitHub first — that has NOT been done yet.)
2. New → Blueprint, pick the repo; Render reads `render.yaml`. Or
   New → Web Service → Docker, set Dockerfile path to
   `deploy/Dockerfile`, build context to the repo root, plan = Free,
   health check path = `/health`.
3. Deploy. Render injects `$PORT`; the server honours it with no
   changes.
4. The service URL will be `https://<service-name>.onrender.com`;
   the MCP endpoint is that URL + `/mcp`.
5. Run the verification checks below against the live URL.

What it requires / limits (as understood Dec 21, 2026 — items marked
*unverified* were not re-checked against Render's site at writing
time and should be confirmed during setup):
- Account: yes, Render account + a Git repo (GitHub/GitLab).
- Card: *unverified* — free web services have historically not
  required a card to start; confirm at signup.
- Free-tier behaviour: free web services **spin down after ~15
  minutes of inactivity** and take roughly 30–60 seconds to spin
  back up on the next request; free usage is capped (historically
  750 instance-hours/month per account). *Exact current numbers
  unverified.* Consequence: the first request after idle can be
  slow — acceptable for directory review, worth knowing.
- Custom domain is optional and not needed for submission.

## Option B — Fly.io

Config: `fly.toml` in this folder (app name placeholder
`plainpaper-mcp`, region `yyz`, internal port 8080, `/health`
checks, machines auto-stop when idle and auto-start on request).

Steps:
1. Install flyctl and create a Fly.io account (`fly auth signup` /
   `fly auth login`).
2. From the paperwork-suite root: if the app name is taken, edit
   `app` in `fly.toml` first. Then `fly launch -c deploy/fly.toml
   --no-deploy` (keeps this config), then `fly deploy -c
   deploy/fly.toml`. If flyctl resolves the Dockerfile path relative
   to `deploy/` instead of the root, change the `[build] dockerfile`
   value to `"Dockerfile"` as noted in the file.
3. The endpoint will be `https://plainpaper-mcp.fly.dev/mcp`
   (host changes if the app name changed).
4. Run the verification checks below.

What it requires / limits (Dec 21, 2026 — confirm at setup):
- Account: yes, plus flyctl locally.
- Card: Fly.io is pay-as-you-go for new accounts and **requires a
  credit card on file**; the old always-free allowance is legacy.
  A single small machine that auto-stops when idle costs very
  little, but it is not a $0-guaranteed tier. *Exact current
  pricing unverified.*
- Behaviour: with `auto_stop_machines = "stop"` and
  `min_machines_running = 0`, the machine stops when idle and
  restarts on the next request (a few seconds of cold start).

Pick Render first if $0 matters most; pick Fly if the cold-start
delay on Render's free tier becomes a problem for reviewers.

---

## Verify the deployed endpoint

Replace `<HOST>` with the deployed host (e.g.
`plainpaper-mcp.onrender.com` or `plainpaper-mcp.fly.dev`):

```bash
curl https://<HOST>/health
# expect: {"status": "ok", "service": "plainpaper", "version": "0.1.0"}

curl -X POST https://<HOST>/mcp -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}'
# expect: result with serverInfo.name = "plainpaper"

curl -X POST https://<HOST>/mcp -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'
# expect: three tools — start_explanation, check_readback, make_summary

curl -X POST https://<HOST>/mcp -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"make_summary","arguments":{"what":"A test letter","next_step":"Call the sender."}}}'
# expect: the one-screen summary text with "Want help replying to this letter?"
```

---

## After the endpoint is live — where the URL goes

DONE Dec 21, 2026. The live endpoint is
`https://plainpaper-mcp.redmen0524.workers.dev/mcp` and it is recorded
in:

1. **ChatGPT packaging** — `packaging/chatgpt/mcp.json`, the `url` field.
2. **Claude packaging** — `packaging/claude/.claude-plugin/plugin.json`
   and `packaging/claude/submission-notes.md`. The connector submission
   itself takes the URL in the form at claude.ai/directory/manage.
3. **Muse submission** — the endpoint goes into the technical specs
   step at platform.muse.ai (see `packaging/muse/submission-checklist.md`).

## Privacy policy and terms also need public URLs

All three directories require public privacy-policy and terms URLs.
The drafts live in `../docs/privacy-policy.md` and `../docs/terms.md`.
Options for publishing them at stable public URLs:

- **GitHub Pages from the same repository** (simple, free): enable
  Pages on the repo and serve the two docs (converted to HTML or via
  a docs folder). Requires the repo to be on GitHub — not done yet.
- Any static host (the same Render account can host a free static
  site; note free static sites on Render do not spin down).

The published URLs then go into the same three submissions, next to
the endpoint URL.
