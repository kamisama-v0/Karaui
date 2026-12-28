import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { limitMcpRequest, readBoundedBody, MAX_MCP_BODY_BYTES, MAX_MCP_URL_LENGTH, MAX_REGISTRY_BODY_BYTES } from "../src/body.js";
import { registerRegistryTools } from "../src/tools.js";

const registryUrl = "https://registry.example";
const maxSlug = "a".repeat(64);
const bottomSheet = {
  slug: "bottom-sheet",
  name: "Bottom Sheet",
  description: "A mobile dialog",
  category: "motion",
  detail_url: `${registryUrl}/r/bottom-sheet`,
  raw_url: `${registryUrl}/r/bottom-sheet/raw`,
  page_url: `${registryUrl}/components/motion/bottom-sheet`,
};
const button = { ...bottomSheet, slug: "button", name: "Button" };
const buttonBase = { ...button, slug: "button-base", name: "Button Base" };
const index = {
  name: "karaUI",
  description: "Components",
  site: registryUrl,
  categories: [{ slug: "motion", name: "Components", description: "Primitives" }],
  components: [bottomSheet, button],
};
const catalog = { name: "karaui", items: ["bottom-sheet", "button-base", maxSlug].map((name) => ({ name })) };
const detail = (component: typeof bottomSheet) => ({
  ...component,
  dependencies: ["motion", "@scope/package"],
  internal: [],
  files: [{ path: "components/motion/button.tsx", type: "component", content: "export const value = 1;" }],
});
const originalFetch = globalThis.fetch;
const originalCaches = Object.getOwnPropertyDescriptor(globalThis, "caches");
let client: Client;
let server: McpServer;
let responses: Map<string, unknown>;
let cached: Map<string, Response>;
let fetched: string[];
let cacheWrites: string[];
let cacheDeletes: string[];

beforeEach(async () => {
  responses = new Map([
    ["/r", index],
    ["/r/registry.json", catalog],
    ["/r/bottom-sheet", detail(bottomSheet)],
    ["/r/button", detail(button)],
    ["/r/button-base", detail(buttonBase)],
  ]);
  cached = new Map();
  fetched = [];
  cacheWrites = [];
  cacheDeletes = [];
  Object.defineProperty(globalThis, "caches", {
    configurable: true,
    value: {
      default: {
        match: async (request: Request) => cached.get(request.url)?.clone(),
        put: async (request: Request, response: Response) => {
          cacheWrites.push(request.url);
          cached.set(request.url, response.clone());
        },
        delete: async (request: Request) => {
          cacheDeletes.push(request.url);
          return cached.delete(request.url);
        },
      },
    },
  });
  globalThis.fetch = (async (request: Request) => {
    fetched.push(request.url);
    const response = responses.get(new URL(request.url).pathname);
    if (response instanceof Response) return response.clone();
    return response === undefined ? new Response(null, { status: 404 }) : Response.json(response);
  }) as typeof fetch;
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  server = new McpServer({ name: "karaUI", version: "0.1.0" });
  registerRegistryTools(server, { REGISTRY_URL: registryUrl });
  client = new Client({ name: "test", version: "0.1.0" });
  await server.connect(serverTransport);
  await client.connect(clientTransport);
});

afterEach(async () => {
  await client?.close();
  await server?.close();
  globalThis.fetch = originalFetch;
  if (originalCaches) Object.defineProperty(globalThis, "caches", originalCaches);
  else Reflect.deleteProperty(globalThis, "caches");
});

async function call(name: string, args: Record<string, unknown>) {
  return client.callTool({ name, arguments: args });
}

async function success(name: string, args: Record<string, unknown>) {
  const result = await call(name, args);
  expect(result.isError === true).toBe(false);
  expect(result.content[0].type).toBe("text");
  return JSON.parse(result.content[0].text);
}

async function rejected(name: string, args: Record<string, unknown>) {
  const result = await call(name, args);
  expect(result.isError).toBe(true);
  expect(JSON.stringify(result.content).includes("shadcn add")).toBe(false);
}

const commands = {
  bun: "bunx --bun shadcn add @karaui/bottom-sheet",
  npm: "npx shadcn add @karaui/bottom-sheet",
  pnpm: "pnpm dlx shadcn add @karaui/bottom-sheet",
  yarn: "yarn dlx shadcn add @karaui/bottom-sheet",
} as const;

for (const [packageManager, command] of Object.entries(commands)) {
  test(`generates only the registered install command for ${packageManager}`, async () => {
    const result = await success("get_install_command", { slug: "bottom-sheet", packageManager });
    expect(result.slug).toBe("bottom-sheet");
    expect(result.command).toBe(command);
    expect(result.all).toEqual(Object.entries(commands).map(([pm, value]) => ({ packageManager: pm, command: value })));
    expect(fetched).toEqual([`${registryUrl}/r/registry.json`]);
    await rejected("get_install_command", { slug: "not-listed-component", packageManager });
  });
}

test("supports install variants which are not documentation index slugs", async () => {
  const result = await success("get_install_command", { slug: "button-base" });
  expect(result.command).toBe("bunx --bun shadcn add @karaui/button-base");
  await rejected("get_install_command", { slug: "button" });
  expect((await success("get_component", { slug: "button" })).install).toBeNull();
  expect((await success("get_component", { slug: "button-base" })).install).toBe(result.command);
});

test("bounds slugs and package-manager inputs before registry access", async () => {
  for (const slug of ["", "Two Words", "a--b", "a".repeat(65), "name\n"]) {
    await rejected("get_install_command", { slug });
    await rejected("get_component", { slug });
  }
  await rejected("get_install_command", { slug: "bottom-sheet", packageManager: "other" });
  expect(fetched).toEqual([]);
  const result = await success("get_install_command", { slug: maxSlug });
  expect(result.command).toBe(`bunx --bun shadcn add @karaui/${maxSlug}`);
});

test("bounds search and category while preserving valid list, filter and search behavior", async () => {
  await rejected("search_components", { query: "a".repeat(257) });
  await rejected("list_components", { category: "a".repeat(65) });
  await rejected("list_components", { category: "Two Words" });
  expect(fetched).toEqual([]);
  expect((await success("list_components", { category: "motion" })).map((c: { slug: string }) => c.slug)).toEqual(["bottom-sheet", "button"]);
  expect((await success("search_components", { query: "bottom sheet" }))[0].slug).toBe("bottom-sheet");
  expect(await success("search_components", { query: "a".repeat(256) })).toEqual([]);
  expect(await success("list_components", { category: maxSlug })).toEqual([]);
});

test("validates detail response identity and shape before generating a command or caching", async () => {
  responses.set("/r/bottom-sheet", detail(buttonBase));
  await rejected("get_component", { slug: "bottom-sheet" });
  expect(cacheWrites).toEqual([]);
  expect(fetched).toEqual([`${registryUrl}/r/bottom-sheet`]);
  responses.set("/r/bottom-sheet", { ...detail(bottomSheet), files: [{ path: 42, type: "component", content: "source" }] });
  await rejected("get_component", { slug: "bottom-sheet" });
  expect(cacheWrites).toEqual([]);
  responses.set("/r/bottom-sheet", detail(bottomSheet));
  const entry = await success("get_component", { slug: "bottom-sheet" });
  expect(entry.install).toBe(commands.bun);
  expect(entry.files).toEqual(detail(bottomSheet).files);
});

test("rejects malformed upstream index and install catalog before caching, then recovers", async () => {
  responses.set("/r/registry.json", { name: "karaui", items: [{ name: 42 }] });
  responses.set("/r", { ...index, components: [{ ...bottomSheet, description: 42 }] });
  await rejected("get_install_command", { slug: "bottom-sheet" });
  await rejected("list_components", {});
  expect(cacheWrites).toEqual([]);
  responses.set("/r/registry.json", catalog);
  responses.set("/r", index);
  expect((await success("get_install_command", { slug: "bottom-sheet" })).command).toBe(commands.bun);
  expect((await success("list_components", {})).length).toBe(2);
});

test("does not trust a malformed response already cached by the old worker", async () => {
  const url = `${registryUrl}/r/registry.json`;
  cached.set(url, Response.json({ name: "karaui", items: [{ name: 42 }] }));
  expect((await success("get_install_command", { slug: "bottom-sheet" })).command).toBe(commands.bun);
  expect(cacheDeletes).toEqual([url]);
  expect(fetched).toEqual([url]);
});

test("does not cache an oversized registry response", async () => {
  responses.set("/r/registry.json", new Response(" ".repeat(MAX_REGISTRY_BODY_BYTES + 1)));
  await rejected("get_install_command", { slug: "bottom-sheet" });
  expect(cacheWrites).toEqual([]);
});

describe("HTTP request boundary", () => {
  test("preserves method, headers and exact body bytes for an accepted request", async () => {
    const text = "x".repeat(MAX_MCP_BODY_BYTES);
    const original = new Request("https://mcp.example/mcp", {
      method: "POST",
      headers: { "content-type": "application/json", "mcp-session-id": "test-session" },
      body: text,
    });
    const result = await limitMcpRequest(original);
    expect(result instanceof Request).toBe(true);
    if (!(result instanceof Request)) throw new Error("Expected forwarded request");
    expect(result.method).toBe("POST");
    expect(result.headers.get("mcp-session-id")).toBe("test-session");
    expect((await result.text()).length).toBe(MAX_MCP_BODY_BYTES);
  });

  function streamedRequest() {
    const chunk = "é".repeat(100);
    const count = 100;
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (let i = 0; i < count; i++) controller.enqueue(new TextEncoder().encode(chunk));
        controller.close();
      },
    });
    return {
      request: new Request("https://mcp.example/sse/message", { method: "POST", body: stream }),
      expected: chunk.repeat(count),
    };
  }

  test("reads valid streamed requests without losing multibyte text", async () => {
    const { request, expected } = streamedRequest();
    const body = await readBoundedBody(request, MAX_MCP_BODY_BYTES);
    expect(new TextDecoder().decode(body)).toBe(expected);
  });

  // HappyDOM's Request constructor ignores an overridden body on a consumed
  // stream. The MCP suite runs on native Bun Request, matching the Worker API.
  test.skipIf(typeof window !== "undefined")("forwards the exact reassembled stream body", async () => {
    const { request, expected } = streamedRequest();
    const result = await limitMcpRequest(request);
    expect(result instanceof Request).toBe(true);
    if (!(result instanceof Request)) throw new Error("Expected forwarded request");
    expect(await result.text()).toBe(expected);
  });

  test("rejects an oversized declared body and an oversized stream without a length header", async () => {
    const declaredHeaders = new Headers({ "content-length": String(MAX_MCP_BODY_BYTES + 1) });
    const declared = new Request("https://mcp.example/mcp", { method: "POST", headers: declaredHeaders, body: "x" });
    // The root suite's HappyDOM models a browser and strips Content-Length.
    // Worker requests receive this header, so restore it for that test surface.
    if (!declared.headers.has("content-length")) {
      Object.defineProperty(declared, "headers", { value: declaredHeaders });
    }
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(MAX_MCP_BODY_BYTES));
        controller.enqueue(new Uint8Array(1));
        controller.close();
      },
    });
    const chunked = new Request("https://mcp.example/sse/message", { method: "POST", body: stream });
    expect(chunked.headers.has("content-length")).toBe(false);
    for (const request of [declared, chunked]) {
      const result = await limitMcpRequest(request);
      expect(result instanceof Response && result.status).toBe(413);
    }
  });

  test("allows normal GET/SSE requests and rejects unusually long URLs", async () => {
    const get = new Request("https://mcp.example/sse");
    expect(await limitMcpRequest(get) === get).toBe(true);
    const large = new Request(`https://mcp.example/mcp?q=${"a".repeat(MAX_MCP_URL_LENGTH)}`);
    const result = await limitMcpRequest(large);
    expect(result instanceof Response && result.status).toBe(414);
  });
});
