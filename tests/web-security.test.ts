import { expect, spyOn, test } from "bun:test";
import { type NextFetchEvent, NextRequest } from "next/server";
import { GET as getCard } from "@/app/api/og/route";
import nextConfig from "../next.config.mjs";

function restoreEnv(name: string, value: string | undefined) {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}

test("production adds host-only HSTS without restricting preview frames or analytics", async () => {
  const previous = process.env.NODE_ENV;
  try {
    for (const mode of ["development", "production"]) {
      Object.assign(process.env, { NODE_ENV: mode });
      if (!nextConfig.headers) throw new Error("security headers missing");
      const [rule] = await nextConfig.headers();
      const headers = new Headers(rule.headers.map(({ key, value }): [string, string] => [key, value]));
      expect(rule.source).toBe("/:path*");
      expect(headers.get("Content-Security-Policy")).toBe("object-src 'none'; base-uri 'self'");
      expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
      expect(headers.get("Strict-Transport-Security")).toBe(mode === "production" ? "max-age=86400" : null);
    }
    expect(nextConfig.poweredByHeader).toBe(false);
  } finally {
    restoreEnv("NODE_ENV", previous);
  }
});

test("only GETs of published install JSONs schedule an analytics event", async () => {
  const previousId = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID;
  const previousSecret = process.env.GA_API_SECRET;
  process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID = "test";
  process.env.GA_API_SECRET = "test";
  const sent = spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 204 }));
  try {
    const { proxy } = await import("@/proxy");
    const pending: Promise<unknown>[] = [];
    const event = { waitUntil: (p: Promise<unknown>) => pending.push(p) } as unknown as NextFetchEvent;
    for (const [method, path] of [
      ["GET", "/r/tilt-card.json"], ["GET", "/r/card-fan.json"], ["GET", "/r/style-minimalism.json"],
      ["GET", "/r/motion-kit.json"], ["GET", "/r/registry.json"], ["GET", "/r/tilt-card/raw"],
      ["GET", "/r/unknown-item.json"], ["GET", "/r/examples/tilt-card.json"], ["HEAD", "/r/tilt-card.json"],
    ]) {
      proxy(new NextRequest(`http://localhost${path}`, { method }), event);
    }
    await Promise.all(pending);
    expect(sent.mock.calls.map(([, options]) => JSON.parse(String(options?.body)).events[0].params.slug).sort())
      .toEqual(["card-fan", "style-minimalism", "tilt-card"]);
  } finally {
    sent.mockRestore();
    restoreEnv("NEXT_PUBLIC_GOOGLE_ANALYTICS_ID", previousId);
    restoreEnv("GA_API_SECRET", previousSecret);
  }
});

test("unpublished or noncanonical OG requests do not render images", async () => {
  for (const [query, status] of [
    ["?component=missing", 404], ["?page=constructor", 404], ["?page=blog&page=blog", 404],
    ["?extra=1", 404], ["?page=openui&v=3", 404], [`?page=${"a".repeat(140)}`, 400],
  ] as const) {
    const response = await getCard(new Request(`http://localhost/api/og${query}`));
    expect(response.status).toBe(status);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("content-type")).not.toBe("image/png");
  }
});

test("the default OG image and published selectors remain available", async () => {
  for (const query of ["", "?component=button", "?category=motion", "?page=openui&v=2", "?post=build-an-ai-chat-interface"]) {
    const response = await getCard(new Request(`http://localhost/api/og${query}`));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/png");
    const png = Buffer.from(await response.arrayBuffer());
    expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  }
}, 30_000);
