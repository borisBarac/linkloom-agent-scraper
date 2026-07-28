import { parseArgs } from "node:util";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import pkg from "../package.json" with { type: "json" };
import { registerHtmlTool } from "./mcp/tools/html";
import { registerLinksTool } from "./mcp/tools/links";
import { registerPdfTool } from "./mcp/tools/pdf";
import { registerRenderTool } from "./mcp/tools/render";
import { registerScrapeTool } from "./mcp/tools/scrape";
import { registerSearchTool } from "./mcp/tools/search";
import { registerTablesTool } from "./mcp/tools/tables";
import { isMainModule, serveHttp } from "./runtime";

export type McpTransport = "stdio" | "http";

export interface McpServerOptions {
  transport?: McpTransport;
  host?: string;
  port?: number;
}

export function createMcpServer() {
  const server = new McpServer({
    name: "@boris.barac/linkloom",
    version: pkg.version,
  });

  registerScrapeTool(server);
  registerHtmlTool(server);
  registerPdfTool(server);
  registerRenderTool(server);
  registerLinksTool(server);
  registerSearchTool(server);
  registerTablesTool(server);
  return server;
}

function printBanner(transport: string, inspectorTarget: string) {
  console.error(
    [
      "",
      `  LinkLoom MCP Server v${pkg.version}`,
      "",
      `  Transport : ${transport}`,
      "",
      "  Test with MCP Inspector :",
      `    bunx @modelcontextprotocol/inspector ${inspectorTarget}`,
      "",
      "  Tools : scrape, html_to_markdown, pdf_to_markdown, render_page, extract_links, search_web, extract_tables",
      "",
    ].join("\n"),
  );
}

export async function startMcpServer(options: McpServerOptions = {}) {
  const transportName = options.transport ?? "stdio";

  if (transportName === "stdio") {
    const server = createMcpServer();
    await server.connect(new StdioServerTransport());
    printBanner("stdio (reads JSON-RPC from stdin)", "bun run src/mcp.ts");
    return;
  }

  const host = options.host ?? "127.0.0.1";
  const port = options.port ?? 3000;
  const httpServer = serveHttp({
    hostname: host,
    port,
    async fetch(request) {
      const url = new URL(request.url);
      if (url.pathname === "/health" && request.method === "GET") {
        return Response.json({ status: "ok" });
      }
      if (url.pathname !== "/mcp") {
        return new Response("Not found", { status: 404 });
      }

      const transport = new WebStandardStreamableHTTPServerTransport({
        enableJsonResponse: true,
      });
      const server = createMcpServer();
      await server.connect(transport);
      return transport.handleRequest(request);
    },
  });

  const baseUrl = `http://${host}:${httpServer.port}`;
  printBanner(`Streamable HTTP (${baseUrl}/mcp)`, `${baseUrl}/mcp`);
  return httpServer;
}

if (isMainModule(import.meta.url)) {
  const { values } = parseArgs({
    args: process.argv.slice(2),
    options: {
      transport: { type: "string", default: "stdio" },
      host: { type: "string", default: "127.0.0.1" },
      port: { type: "string", default: "3000" },
    },
  });
  const transport = values.transport;
  if (transport !== "stdio" && transport !== "http") {
    throw new Error(`Invalid transport "${transport}". Use "stdio" or "http".`);
  }
  await startMcpServer({
    transport,
    host: values.host,
    port: Number(values.port),
  });
}
