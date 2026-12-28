export const MAX_MCP_BODY_BYTES = 64 * 1024;
export const MAX_MCP_URL_LENGTH = 4096;
export const MAX_REGISTRY_BODY_BYTES = 4 * 1024 * 1024;

export class BodyTooLarge extends Error {}

export async function readBoundedBody(source: Request | Response, limit: number) {
  const length = source.headers.get("content-length");
  if (length !== null && Number(length) > limit) throw new BodyTooLarge();
  if (!source.body) return new Uint8Array(0);

  const reader = source.body.getReader();
  let body = new Uint8Array(Math.min(limit, 16 * 1024));
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const nextSize = size + value.byteLength;
      if (nextSize > limit) {
        await reader.cancel().catch(() => undefined);
        throw new BodyTooLarge();
      }
      if (nextSize > body.length) {
        const grown = new Uint8Array(Math.min(limit, Math.max(nextSize, body.length * 2)));
        grown.set(body.subarray(0, size));
        body = grown;
      }
      body.set(value, size);
      size = nextSize;
    }
  } finally {
    reader.releaseLock();
  }

  return body.subarray(0, size);
}

/** Bound incoming MCP requests before the transport or JSON-RPC parser reads them. */
export async function limitMcpRequest(request: Request): Promise<Request | Response> {
  if (request.url.length > MAX_MCP_URL_LENGTH) {
    console.warn("karaUI MCP request URL too long");
    return new Response("Request URL too long", { status: 414 });
  }
  try {
    const body = await readBoundedBody(request, MAX_MCP_BODY_BYTES);
    return request.body ? new Request(request, { body }) : request;
  } catch (e) {
    if (e instanceof BodyTooLarge) {
      console.warn("karaUI MCP request body too large");
      return new Response("Request body too large", { status: 413 });
    }
    console.warn("karaUI MCP request body unreadable");
    return new Response("Could not read request body", { status: 400 });
  }
}
