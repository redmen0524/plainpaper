# Paperwork Suite — PlainPaper (Explain This Letter)

The Paperwork Suite is a pair of consumer plug-ins for the paperwork
people cannot parse. The first plug-in, PlainPaper ("Explain This
Letter"), reads a letter, bill, statement, or form that a user
photographs or uploads and explains it in plain language: what it is,
who sent it, the amounts and deadlines, what happens if they do
nothing, and a short list of next steps. It starts by helping the user
cover private numbers before the photo, and it checks every amount and
date back with the user before explaining. It explains only — it gives
no legal, medical, tax, or financial advice, stores nothing, and never
contacts a sender. A second plug-in, Fight a Denial, is outlined in the
spec and will reuse this core once PlainPaper clears platform review.

One skills/MCP core is packaged three ways: a ChatGPT plugin, a Claude
connector plus plugin bundle, and a Muse connector. The spec of
record is `~/workspace/ai-agency/paperwork-suite-spec.md` (v1,
Dec 20, 2026), which this build follows.

## Structure

- `skills/plainpaper-explain/` — the core skill: the 7-step workflow
  (SKILL.md) plus references for the redaction checklist, the fixed
  output template, and the hard boundaries.
- `mcp/` — a light MCP server in Python (standard library only) with
  three read-only, state-free tools: `start_explanation`,
  `check_readback`, `make_summary`. Tool definitions in `tools.json`;
  run `python3 mcp/selftest.py` to verify.
- `tests/` — the synthetic test pack: five positive cases (P1–P5) and
  three negative cases (N1–N3), with expected behaviour in
  `tests/expected.md`. All documents are fake.
- `packaging/` — per-platform packaging: `chatgpt/` (plugin.json,
  mcp.json), `claude/` (bundle manifest, README, submission notes),
  `muse/` (submission checklist).
- `docs/` — draft privacy policy (no-storage model) and draft terms.

## Build status

v1 built Dec 21, 2026: core skill, MCP server, test pack, and
packaging drafts complete; MCP self-test passes. NOT submitted to any
platform. Nothing spent. Open items before submission: deploy the MCP
server to a public HTTPS endpoint, publish the privacy policy and
terms at public URLs, set the listing name (PlainPaper recommended in
the spec; final call at submission), produce listing screenshots and
icon, and complete Muse business verification.
