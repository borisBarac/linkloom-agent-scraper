# LinkLoom MCP Server

> [Back to main README](../../README.md)

A Model Context Protocol server exposing LinkLoom's scraping, conversion, and extraction tools to MCP clients (Claude Desktop, Cursor, etc.).

## Quick Start

```bash
bun run mcp          # Bun
# or
node --import tsx src/cli.ts mcp   # Node.js
```

The server uses stdio by default. It can also expose the MCP Streamable HTTP
transport.

```bash
bun run mcp --transport http --host 127.0.0.1 --port 3000
```

The MCP endpoint is `http://127.0.0.1:3000/mcp`. The health endpoint is
`http://127.0.0.1:3000/health`.

## Available Tools

| Tool | Description |
|------|-------------|
| `scrape` | Scrape a URL (HTML or PDF) and return markdown |
| `html_to_markdown` | Convert raw HTML to markdown |
| `pdf_to_markdown` | Convert a local PDF file to markdown |
| `render_page` | Render a URL with a headless browser and return HTML |
| `extract_links` | Extract URLs from text, or PDF download links from HTML |
| `search_web` | Search the web with Brave and return structured results |
| `extract_tables` | Extract HTML tables from a web page as markdown |

## Usage

```bash
bunx @boris.barac/linkloom mcp     # Bun
npx @boris.barac/linkloom mcp      # Node.js
```

Or from source:

```bash
bun run cli mcp             # via CLI subcommand (Bun)
bun run mcp                 # via script shortcut (Bun)
node --import tsx src/mcp.ts   # via entry point (Node.js)
```

## Client Configuration

Add one of these to your MCP client's config file. Use `bun x` if you have Bun installed, or `npx` for a Node.js-only setup — both fetch and run the published package.

### Claude Desktop

Edit `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS):

```json
{
  "mcpServers": {
    "linkloom": {
      "command": "bun",
      "args": ["x", "@boris.barac/linkloom", "mcp"]
    }
  }
}
```

Node.js-only:

```json
{
  "mcpServers": {
    "linkloom": {
      "command": "npx",
      "args": ["-y", "@boris.barac/linkloom", "mcp"]
    }
  }
}
```

### Cursor

Add to `.cursor/mcp.json` in your project or `~/.cursor/mcp.json` globally:

```json
{
  "mcpServers": {
    "linkloom": {
      "command": "npx",
      "args": ["-y", "@boris.barac/linkloom", "mcp"]
    }
  }
}
```

### Any MCP Client

The server is a standard stdio MCP server. Point your client at one of:

```
# Bun
command: bun
args:    ["x", "@boris.barac/linkloom", "mcp"]

# Node.js
command: npx
args:    ["-y", "@boris.barac/linkloom", "mcp"]
```

## MCP Inspector

Test and debug the server interactively using the [MCP Inspector](https://github.com/modelcontextprotocol/inspector):

```bash
bunx @modelcontextprotocol/inspector bunx @boris.barac/linkloom mcp
```

This opens a web UI where you can browse available tools, call them with custom parameters, and inspect JSON-RPC messages.
