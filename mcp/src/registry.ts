// Thin validated client over the live karaUI registry endpoints. The MCP server
// reads the catalog at runtime so new components appear without redeploying it.
import { z } from "zod";
import { MAX_REGISTRY_BODY_BYTES, readBoundedBody } from "./body.js";

export const componentSlug = z.string().min(1).max(64).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const label = z.string().min(1).max(256);
const description = z.string().max(8192);
const httpUrl = z.string().max(2048).url().refine((value) => {
  const url = new URL(value);
  return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password;
});
const categorySchema = z.object({ slug: componentSlug, name: label, description });
const componentSchema = categorySchema.extend({
  category: componentSlug,
  detail_url: httpUrl,
  raw_url: httpUrl,
  page_url: httpUrl,
});
const indexSchema = z.object({
  name: label,
  description,
  site: httpUrl,
  categories: z.array(categorySchema).max(64),
  components: z.array(componentSchema).max(2048),
});
const fileSchema = z.object({
  path: z.string().min(1).max(512).regex(/^[\w-][\w.-]*(?:\/[\w-][\w.-]*)*$/),
  type: z.enum(["component", "preview", "util"]),
  content: z.string().max(512 * 1024),
});
const dependency = z.string().min(1).max(214).regex(/^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/);
const entrySchema = componentSchema.extend({
  dependencies: z.array(dependency).max(256),
  internal: z.array(z.string().max(512)).max(1024),
  files: z.array(fileSchema).max(256),
});
const installCatalogSchema = z.object({
  name: z.literal("karaui"),
  items: z.array(z.object({ name: componentSlug })).max(2048),
});

export type IndexComponent = z.infer<typeof componentSchema>;
export type RegistryIndex = z.infer<typeof indexSchema>;
export type RegistryEntry = z.infer<typeof entrySchema>;
export type RegistryFile = z.infer<typeof fileSchema>;
export type RegistryEnv = { REGISTRY_URL?: string };

const TTL_SECONDS = 300;

async function parseJson<T>(response: Response, schema: z.ZodType<T>) {
  const body = await readBoundedBody(response, MAX_REGISTRY_BODY_BYTES);
  const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(body);
  return { body, value: schema.parse(JSON.parse(text)) };
}

async function fetchJson<T>(url: string, schema: z.ZodType<T>): Promise<T> {
  const cache = caches.default;
  const cacheKey = new Request(url, { headers: { accept: "application/json" } });
  const cached = await cache.match(cacheKey);
  if (cached) {
    try {
      return (await parseJson(cached, schema)).value;
    } catch {
      // A previously cached invalid response must not mask a corrected registry.
      await cache.delete(cacheKey);
    }
  }

  const response = await fetch(cacheKey);
  if (!response.ok) throw new Error("Registry request failed");
  const { body, value } = await parseJson(response, schema);
  await cache.put(cacheKey, new Response(body, {
    headers: {
      "content-type": "application/json",
      "cache-control": `public, max-age=${TTL_SECONDS}`,
    },
  }));
  return value;
}

function base(env: RegistryEnv) {
  return (env.REGISTRY_URL ?? "https://karaui.kamisama-v0.my.id").replace(/\/$/, "");
}

export function getIndex(env: RegistryEnv) {
  return fetchJson(`${base(env)}/r`, indexSchema);
}

export function getEntry(env: RegistryEnv, slug: string) {
  const name = componentSlug.parse(slug);
  return fetchJson(`${base(env)}/r/${name}`, entrySchema.refine((entry) => entry.slug === name));
}

export const PACKAGE_MANAGERS = ["bun", "npm", "pnpm", "yarn"] as const;
export const packageManagerSchema = z.enum(PACKAGE_MANAGERS);
export type PackageManager = z.infer<typeof packageManagerSchema>;
const PM_PREFIX = {
  bun: "bunx --bun",
  npm: "npx",
  pnpm: "pnpm dlx",
  yarn: "yarn dlx",
} as const satisfies Record<PackageManager, string>;

/** Older shadcn CLIs need this fallback; current CLIs resolve @karaui directly. */
export const REGISTRY_SETUP = {
  required: false,
  note: "@karaui is in shadcn's public registry directory; only older shadcn CLIs need this components.json entry.",
  file: "components.json",
  registries: { "@karaui": "https://karaui.kamisama-v0.my.id/r/{name}.json" },
};

export async function getInstallCommands(env: RegistryEnv, slug: string, pm: PackageManager) {
  const requested = componentSlug.parse(slug);
  const packageManager = packageManagerSchema.parse(pm);
  // /r lists documentation pages; /r/registry.json lists actual install names,
  // including variants. Only an exact match may become shell command text.
  const catalog = await fetchJson(`${base(env)}/r/registry.json`, installCatalogSchema);
  const item = catalog.items.find(({ name }) => name === requested);
  if (!item) return null;
  const command = (p: PackageManager) => `${PM_PREFIX[p]} shadcn add @karaui/${item.name}`;
  return {
    slug: item.name,
    packageManager,
    command: command(packageManager),
    all: PACKAGE_MANAGERS.map((p) => ({ packageManager: p, command: command(p) })),
    setup: REGISTRY_SETUP,
  };
}
