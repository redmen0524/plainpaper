# PlainPaper MCP server — Hugging Face Spaces (Docker SDK) image.
# Build context: the Space repository root, which contains:
#   Dockerfile, README.md, mcp/server.py
# The server is Python standard library only — nothing to install.
FROM python:3.12-slim

WORKDIR /app
COPY mcp/ /app/mcp/
WORKDIR /app/mcp

# HF Spaces routes traffic to app_port 7860 (see README.md frontmatter).
EXPOSE 7860
CMD ["python3", "server.py", "--http", "--port", "7860"]
