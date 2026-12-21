---
title: PlainPaper MCP
emoji: 📄
colorFrom: blue
colorTo: green
sdk: docker
app_port: 7860
pinned: false
license: mit
short_description: PlainPaper MCP server — plain-language letter explainer tools
---

# PlainPaper MCP server

The hosted MCP endpoint for PlainPaper ("Explain This Letter"), a
plain-language paperwork plug-in for ChatGPT, Claude and Muse.

Three read-only, state-free tools: `start_explanation`,
`check_readback`, `make_summary`. Nothing is stored; documents are
handled in the conversation only.

- Health check: `GET /health`
- MCP endpoint: `POST /mcp` (JSON-RPC, Streamable HTTP style)
- Source: https://github.com/redmen0524/plainpaper
