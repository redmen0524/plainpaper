# Muse submission checklist — PlainPaper connector

Status: NOT submitted. Prepared from the Paperwork Suite spec v1
(Dec 20, 2026). Per the spec's build order, START THIS FIRST — the
Muse path has the longest unknown timeline (business verification),
even though the submission itself comes last in the launch sequence.

Submit at: platform.muse.ai (Connector Platform; portal moved there
Oct 31, 2026). Three stages: describe the product → Meta functional,
security, and legal review → appear in the Muse directory.

## Before opening the form

- [ ] Live endpoint: a hosted MCP endpoint over HTTPS (Streamable
      HTTP), OR an API URL (optionally with an OpenAPI URL). The
      PlainPaper server is `../../mcp/server.py` — it must be deployed
      to a real HTTPS host first; localhost does not count.
- [ ] An HTTPS product website.
- [ ] Public privacy policy URL — draft at `../../docs/privacy-policy.md`
      (must be published at a reachable URL before submitting).
- [ ] Public terms URL — draft at `../../docs/terms.md` (same).
- [ ] Both policy pages reachable WITHOUT signing in.
- [ ] Support contact (email or URL).
- [ ] Icon / listing artwork.
- [ ] Connector name ≤ 80 characters: "PlainPaper" ✓
- [ ] Company / developer name ≤ 120 characters.
- [ ] Note: signing in to submit creates a Meta account — use the
      account that should own the listing long-term.

## Submission form (3 steps: Overview, Technical specs, Review)

- [ ] Step 1 — Overview: name, company, one-sentence description of
      what the connector does inside Muse, categories, who it is for.
      Description rule: clear and accurate, no promotional or
      keyword-stuffed copy.
- [ ] Step 2 — Technical specs: choose the MCP endpoint route; enter
      the endpoint URL; note the OAuth callback URLs Muse uses
      (`muse.ai/connect/oauth-callback` and
      `muse.ai/connect/ac-oauth-callback`) — v1 needs no OAuth (no
      tool acts on a user account), record that explicitly.
- [ ] Business verification (added Oct 31, 2026) — complete for the
      submitting business.
- [ ] Security questionnaire (added Oct 31, 2026) — complete; the
      honest answers are strong here: no document storage, no user
      accounts, no payments in v1, three read-only state-free tools.
- [ ] Reviewer test account with sample data — provide the synthetic
      test pack (`../../tests/`, P1–P5 / N1–N3) as the test material;
      never real user documents.
- [ ] Step 3 — Review: agree to the platform attestations as written;
      submit.

## After submission

- [ ] Status is checked in the portal; Meta does not publish a
      timeline and does not respond to individual status messages.
- [ ] Editorial placement in the directory is decided separately by
      Meta — a listing does not guarantee placement or in-conversation
      suggestion (no published suggestion mechanism for Muse as of
      this spec).
- [ ] Payments: none in v1. (The platform supports payments via
      Stripe Link for connectors that take them; no listing fee or
      revenue share has been published.)

## Launch order reminder (from the spec)

1. Start Muse business verification first (longest pole).
2. Submit: Claude connector → ChatGPT plugin → Claude plugin bundle
   → Muse connector, same week, from the same core.
3. Do not ship Plug-in 2 (Fight a Denial) until PlainPaper clears
   review on at least 2 of the 3 platforms.
