# Claude submission notes — PlainPaper

Status: NOT submitted. Prepared from the Paperwork Suite spec v1
(Dec 20, 2026). Nothing here has been sent to Anthropic.

## Two submissions, in this order

1. **The MCP server as a connector — FIRST.**
   Submit the remote MCP server (`../../mcp/server.py`, deployed over
   Streamable HTTP on HTTPS) on its own as a connector. A connector
   listing is what makes PlainPaper eligible to be suggested inside
   conversations (Suggested Connectors). Submit from a paid Claude
   plan account (Pro, Max, Ultra, Team, or Enterprise; on Team and
   Enterprise an Owner submits) at claude.ai/directory/manage →
   Submit new → MCP connector.
   Requirements to have ready:
   - Remote HTTPS server URL (the deployed endpoint, not localhost).
     Until deployment, every packaging file uses the one shared
     placeholder `https://plainpaper-mcp.redmen0524.workers.dev/mcp`
     (see `../chatgpt/mcp.json`); at submission time replace
     `plainpaper-mcp.redmen0524.workers.dev` with the real deployed host
     everywhere — deploy steps are in `../../deploy/DEPLOY.md`.
   - A title and a read-only or destructive annotation on every tool —
     done: all three tools in `../../mcp/tools.json` carry
     readOnlyHint=true, destructiveHint=false, openWorldHint=false.
   - Separate tools per operation, no catch-all tool — done
     (start_explanation / check_readback / make_summary).
   - OAuth 2.0 only if a tool acts on a user's account — not
     applicable in v1: no tool touches a user account, no sign-in.
   - Documentation URL, privacy policy URL, support contact, icon.
   - At least 3 example prompts — use the P1–P3 prompts from
     `../../tests/` (utility bill, insurance EOB, benefits renewal).
   - A reviewer test account with sample data if asked at Verified
     review — the synthetic test pack in `../../tests/` serves as the
     sample data; no real documents are ever used.
   - Expected path: automated scan → listed as Community by default;
     Anthropic may escalate to Verified review (functional test of
     each tool). No published timeline.

2. **The plugin bundle — SECOND.**
   Submit the bundle in `packaging/claude/` (manifest at
   `.claude-plugin/plugin.json`) from a GitHub repository.
   Requirements:
   - Repository may be private during review; it must be public
     before the listing goes live.
   - `.claude-plugin/plugin.json` manifest — included.
   - README of at least 40 words — included (`README.md` beside this
     file, ~230 words).
   - A licence — MIT, at the repository root (`../../LICENSE`).
   - No credentials in any file — verified: the only credential-like
     strings in the repo are the deliberately fake fixtures in
     `tests/N3-pasted-credentials.md`, clearly labelled FAKE/TEST.
   - Package launchers pinned to exact versions — the server uses the
     Python standard library only; no packages to pin.
   - Bundle assembly: the manifest's `skills` path
     (`./skills/plainpaper-explain`) is relative to the bundle root.
     When assembling the submission repository, copy
     `../../skills/plainpaper-explain/` into the bundle root as
     `skills/plainpaper-explain/` so the manifest path resolves.
   - An organisation may create at most 10 submissions in 24 hours —
     not a constraint here (2 submissions total).

## Listing copy rules (both submissions)

Descriptions must say what a tool does, without telling Claude how to
behave and without promoting products. No keyword lists, no
superlatives, no pricing or trial language. The descriptions in
`../../mcp/tools.json` and `.claude-plugin/plugin.json` were written
to that rule.
