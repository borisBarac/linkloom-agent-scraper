import { defineCommand } from "citty";

export default defineCommand({
  meta: {
    name: "mcp",
    description: "Start the LinkLoom MCP server",
  },
  args: {
    transport: {
      type: "string",
      description: "Transport: stdio | http",
      default: "stdio",
    },
    host: {
      type: "string",
      description: "HTTP bind host",
      default: "127.0.0.1",
    },
    port: {
      type: "string",
      description: "HTTP bind port",
      default: "3000",
    },
  },
  async run(ctx) {
    const transport = ctx.args.transport;
    if (transport !== "stdio" && transport !== "http") {
      throw new Error(
        `Invalid transport "${transport}". Use "stdio" or "http".`,
      );
    }
    const { startMcpServer } = await import("../../mcp");
    await startMcpServer({
      transport,
      host: ctx.args.host,
      port: Number(ctx.args.port),
    });
  },
});
