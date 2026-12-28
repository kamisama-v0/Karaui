import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { McpAgent } from "agents/mcp";
import type { Observability } from "agents/observability";
import { limitMcpRequest } from "./body.js";
import { registerRegistryTools } from "./tools.js";

interface Env {
  KaraUiMcp: DurableObjectNamespace;
  REGISTRY_URL?: string;
}

export class KaraUiMcp extends McpAgent<Env, Record<string, never>, Record<string, never>> {
  server = new McpServer({
    name: "karaUI",
    version: "0.1.0",
  });

  initialState = {};
  override observability: Observability = {
    emit: ({ type }) => console.info("karaUI MCP agent event", type),
  };

  async init() {
    registerRegistryTools(this.server, this.env);
  }
}

const LANDING = `karaUI MCP server

React UI for AI agents, apps and landing pages.

Connect your MCP client to:
  https://mcp-karaui.kamisama-v0.my.id/mcp   (Streamable HTTP, recommended)
  https://mcp-karaui.kamisama-v0.my.id/sse   (SSE, legacy)

Tools: list_components, search_components, get_component, get_install_command
Docs:  https://karaui.kamisama-v0.my.id
`;

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);

    const isMcp = url.pathname === "/mcp" || url.pathname.startsWith("/mcp/");
    const isSse = url.pathname === "/sse" || url.pathname.startsWith("/sse/");
    if (isMcp || isSse) {
      const bounded = await limitMcpRequest(request);
      if (bounded instanceof Response) return bounded;
      const handler = isMcp
        ? KaraUiMcp.serve("/mcp", { binding: "KaraUiMcp" })
        : KaraUiMcp.serveSSE("/sse", { binding: "KaraUiMcp" });
      return handler.fetch(bounded, env, ctx);
    }

    return new Response(LANDING, {
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  },
};
