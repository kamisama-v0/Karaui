import { ImageResponse } from "next/og";
import { getOgAssets } from "@/lib/og-assets";
import { getOgFonts } from "@/lib/og-fonts";
import { allComponents, registry } from "@/lib/registry";
import { OG_SIZE, ogImage } from "@/lib/og";
import { clampText } from "@/lib/seo";
import { getAllPosts, postPath } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";

// The card art has room for roughly this much body text before it overflows.
const OG_DESCRIPTION_LIMIT = 120;

const PAGE_CARDS = {
  openui: {
    title: "OpenUI + karaUI",
    description:
      "Register animated React components, generate OpenUI Lang, and render an interactive UI stream.",
    label: "Integration guide",
    command: "karaui.kamisama-v0.my.id/docs/openui",
  },
  mobile: {
    title: "Mobile & responsive",
    description:
      "Container queries, 44px touch targets, stacked tables and touch gestures in karaUI.",
    label: "Guide",
    command: "karaui.kamisama-v0.my.id/docs/mobile",
  },
  blog: {
    title: "karaUI Blog",
    description:
      "Notes from building karaUI: accessibility, motion, touch and the details behind the components.",
    label: "Blog",
    command: "karaui.kamisama-v0.my.id/blog",
  },
} as const;

const SITE_HOST = new URL(SITE_URL).host;

type Card = {
  title: string;
  description: string;
  label: string;
  command?: string;
};

// Only published selectors may start the image renderer, so arbitrary cache
// keys cannot each trigger another copy of an identical card.
const cards = new Map<string, Card>();
for (const component of allComponents()) {
  cards.set(`?component=${component.slug}`, {
    title: component.name, description: component.description, label: "Component",
    command: `npx shadcn add @karaui/${component.slug}`,
  });
}
for (const category of registry) {
  cards.set(`?category=${category.slug}`, {
    title: category.name, description: category.description, label: category.name,
  });
}
for (const post of getAllPosts()) {
  cards.set(`?post=${post.slug}`, {
    title: post.title, description: post.description, label: post.category,
    command: `${SITE_HOST}${postPath(post.slug)}`,
  });
}
for (const [slug, card] of Object.entries(PAGE_CARDS)) cards.set(`?page=${slug}`, card);
// Kept for the public URL in the OpenUI guide's social metadata.
cards.set("?page=openui&v=2", PAGE_CARDS.openui);

export async function GET(request: Request) {
  const { search } = new URL(request.url);
  if (search.length > 128) {
    return new Response(null, { status: 400, headers: { "cache-control": "no-store" } });
  }
  const card = cards.get(search);
  if (search && !card) {
    return new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
  }
  const [fonts, assets] = await Promise.all([getOgFonts(), getOgAssets()]);

  return new ImageResponse(
    ogImage({
      ...card,
      description: card ? clampText(card.description, OG_DESCRIPTION_LIMIT) : undefined,
      ...assets,
    }),
    { ...OG_SIZE, fonts },
  );
}
