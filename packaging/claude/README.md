# PlainPaper — Claude plugin bundle

PlainPaper explains a letter, bill, statement, or form in plain
language. Photograph or upload the document and PlainPaper walks
through it step by step: first it helps you cover private numbers
before the photo, then it reads back every amount, date, and deadline
for you to check against the paper, and only then does it explain what
the document is, who sent it, what happens if you do nothing, and what
to do next. It explains paperwork only — it does not give legal,
medical, tax, or financial advice, it stores nothing, and it never
contacts the sender for you.

## Install

This bundle is prepared for submission to the Claude directory. Once
listed, install it from the Claude plugin directory like any other
plugin bundle. For local testing before submission, add the MCP server
in `../../mcp/` as a custom connector (stdio: `python3 mcp/server.py`)
and load the skill in `../../skills/plainpaper-explain/`.

## Usage

1. Start a chat and say you have a letter or bill to understand.
2. Follow the Step 0 checklist and cover the private numbers listed.
3. Send one page at a time, front and back.
4. Check the read-back list against your paper and confirm it.
5. Read the plain-language explanation and the one-screen summary.

Example prompts: "What does this letter mean?" · "Explain this bill
in plain language." · "Is there a deadline in this letter?"

## Contents

- `.claude-plugin/plugin.json` — bundle manifest.
- `submission-notes.md` — the two-submission plan and requirements.
- The skill, MCP server, and tests live at the repository root:
  `skills/`, `mcp/`, `tests/`.
