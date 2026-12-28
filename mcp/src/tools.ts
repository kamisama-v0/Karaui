import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  componentSlug,
  getEntry,
  getIndex,
  getInstallCommands,
  packageManagerSchema,
  type IndexComponent,
  type RegistryEnv,
} from "./registry.js";

const json = (value: unknown) => ({
  content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }],
});

const error = (message: string) => ({
  isError: true,
  content: [{ type: "text" as const, text: message }],
});

function registryError(message: string) {
  console.warn("karaUI MCP registry request failed");
  return error(message);
}

/** Lightweight relevance score over a component's name/description/category. */
function score(comp: IndexComponent, query: string) {
  const q = query.toLowerCase();
  const name = comp.name.toLowerCase();
  const slug = comp.slug.toLowerCase();
  if (slug === q || name === q) return 100;
  if (slug.includes(q) || name.includes(q)) return 60;
  if (comp.description.toLowerCase().includes(q)) return 30;
  if (comp.category.toLowerCase().includes(q)) return 10;
  return 0;
}

export function registerRegistryTools(server: McpServer, env: RegistryEnv) {
  server.registerTool(
    "list_components",
    {
      description:
        "List karaUI components (animated React/Next.js components). Optionally filter by category slug (e.g. 'motion' or 'blocks').",
      inputSchema: {
        category: componentSlug
          .optional()
          .describe("Category slug to filter by, e.g. 'motion' or 'blocks'."),
      },
    },
    async ({ category }) => {
      try {
        const index = await getIndex(env);
        const components = category
          ? index.components.filter((c) => c.category === category)
          : index.components;
        return json(
          components.map((c) => ({
            slug: c.slug,
            name: c.name,
            category: c.category,
            description: c.description,
          })),
        );
      } catch {
        return registryError("Could not list components.");
      }
    },
  );

  server.registerTool(
    "search_components",
    {
      description:
        "Search karaUI components by keyword. Matches name, slug, description and category. Returns the best matches first.",
      inputSchema: {
        query: z.string().max(256).describe("Search term, e.g. 'bottom sheet', 'toast', 'command palette'."),
      },
    },
    async ({ query }) => {
      try {
        const index = await getIndex(env);
        const ranked = index.components
          .map((c) => ({ c, s: score(c, query) }))
          .filter((r) => r.s > 0)
          .sort((a, b) => b.s - a.s)
          .map((r) => ({
            slug: r.c.slug,
            name: r.c.name,
            category: r.c.category,
            description: r.c.description,
          }));
        return json(ranked);
      } catch {
        return registryError("Could not search components.");
      }
    },
  );

  server.registerTool(
    "get_component",
    {
      description:
        "Get full details for a karaUI component by slug: description, npm dependencies, every source file (path + contents) and the install command when this slug is an install item. Use this to copy the component into a project.",
      inputSchema: {
        slug: componentSlug.describe("Component slug, e.g. 'bottom-sheet' (from list_components/search_components)."),
      },
    },
    async ({ slug }) => {
      try {
        const entry = await getEntry(env, slug);
        const install = await getInstallCommands(env, entry.slug, "bun");
        return json({
          slug: entry.slug,
          name: entry.name,
          description: entry.description,
          category: entry.category,
          page_url: entry.page_url,
          dependencies: entry.dependencies,
          install: install?.command ?? null,
          ...(install ? {} : { install_note: "This documentation slug has no exact install item. See the registry for install variants." }),
          files: entry.files.map((f) => ({
            path: f.path,
            type: f.type,
            content: f.content,
          })),
        });
      } catch {
        return registryError("Could not load component.");
      }
    },
  );

  server.registerTool(
    "get_install_command",
    {
      description:
        "Get the shadcn CLI install command for an exact karaUI install name (including variants), for a given package manager.",
      inputSchema: {
        slug: componentSlug.describe("Component slug, e.g. 'command-palette'."),
        packageManager: packageManagerSchema
          .default("bun")
          .describe("Package manager. Defaults to bun."),
      },
    },
    async ({ slug, packageManager }) => {
      try {
        const install = await getInstallCommands(env, slug, packageManager);
        if (!install) return error("Unknown installable component. Choose an exact name from the karaUI install registry.");
        return json(install);
      } catch {
        return registryError("Could not verify component in the install registry.");
      }
    },
  );
}
