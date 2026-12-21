# PlainPaper MCP server — container image.
# Build context: the paperwork-suite root (this file's parent directory's
# parent), so the mcp/ folder can be copied in.
#   docker build -f deploy/Dockerfile -t plainpaper-mcp .
#   docker run -p 8080:8080 plainpaper-mcp
# The server is Python standard library only — nothing to install.
FROM python:3.12-slim

WORKDIR /app
COPY mcp/ /app/mcp/
WORKDIR /app/mcp

# server.py --http reads the port from --port, else $PORT, else 8080.
# Hosts like Render and Fly inject $PORT, so no --port is passed here.
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD python3 -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8080/health')" || exit 1

CMD ["python3", "server.py", "--http"]
