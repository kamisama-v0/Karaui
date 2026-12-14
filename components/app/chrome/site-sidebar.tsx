"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getCatalogGroups } from "@/lib/catalog-groups";
import { registry } from "@/lib/registry";
import { NewBadge } from "@/components/app/docs/new-badge";
import { SharedLayoutBg } from "@/components/motion/shared-layout-bg";
import { cn } from "@/lib/utils";

const INTRO = [{ slug: "home", name: "Home", href: "/components/motion" }];

const PATTERNS = [
  {
    slug: "motion-patterns",
    name: "Motion Guides",
    href: "/docs/motion-patterns",
  },
  { slug: "ai-agents", name: "Agent Guide", href: "/docs/ai-agents" },
  { slug: "openui", name: "OpenUI", href: "/docs/openui" },
  { slug: "mobile", name: "Mobile & responsive", href: "/docs/mobile" },
];

const SIDEBAR_CATEGORY_ORDER: Record<string, number> = {
  agents: 0,
  motion: 1,
  blocks: 2,
};

const SIDEBAR_CATEGORIES = [...registry].sort(
  (a, b) =>
    (SIDEBAR_CATEGORY_ORDER[a.slug] ?? Number.MAX_SAFE_INTEGER) -
    (SIDEBAR_CATEGORY_ORDER[b.slug] ?? Number.MAX_SAFE_INTEGER),
);

function moveFirstItemsToBottom<T>(items: T[], count: number) {
  return [...items.slice(count), ...items.slice(0, count)];
}

function linkClass(active: boolean) {
  return cn(
    "relative block rounded-lg px-3 py-1.5 text-sm transition-colors",
    active
      ? "text-foreground font-medium bg-foreground/[0.06]"
      : "text-muted-foreground hover:text-foreground",
  );
}

/** Nav list shared by the desktop sidebar and the mobile bottom sheet. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-8">
      <div>
        <p className="mb-2 block px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Intro
        </p>
        <SharedLayoutBg
          inset={0}
          pillClassName="rounded-lg bg-foreground/[0.05]"
        >
          {INTRO.map((item) => (
            <Link
              key={item.slug}
              href={item.href}
              onClick={onNavigate}
              className={linkClass(pathname === item.href)}
            >
              {item.name}
            </Link>
          ))}
        </SharedLayoutBg>
      </div>
      <div>
        <p className="mb-2 block px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Guides
        </p>
        <SharedLayoutBg
          inset={0}
          pillClassName="rounded-lg bg-foreground/[0.05]"
        >
          {PATTERNS.map((item) => (
            <Link
              key={item.slug}
              href={item.href}
              onClick={onNavigate}
              className={linkClass(pathname === item.href)}
            >
              {item.name}
            </Link>
          ))}
        </SharedLayoutBg>
      </div>
      {SIDEBAR_CATEGORIES.map((cat) => {
        const groups = getCatalogGroups(cat);
        const renderLinks = (items: typeof cat.components) =>
          items.map((comp) => {
            const href = `/components/${cat.slug}/${comp.slug}`;
            return (
              <Link
                key={comp.slug}
                href={href}
                onClick={onNavigate}
                className={linkClass(pathname === href)}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate">{comp.name}</span>
                  {comp.badge === "new" ? (
                    <NewBadge launchedAt={comp.launchedAt} />
                  ) : null}
                </span>
              </Link>
            );
          });
        return (
          <div key={cat.slug}>
            <Link
              href={`/components/${cat.slug}`}
              onClick={onNavigate}
              className="mb-2 flex items-center gap-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
            >
              {cat.name}
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground/[0.06] px-1 text-[10px] font-medium tabular-nums text-muted-foreground">
                {cat.components.length}
              </span>
            </Link>
            {groups.length ? (
              <div className="space-y-4">
                {groups.map((group) => (
                  <div key={group.id}>
                    <Link
                      href={`/components/${cat.slug}#${group.id}`}
                      onClick={onNavigate}
                      className="mb-1 block rounded-md px-3 text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                      {group.title}
                    </Link>
                    <SharedLayoutBg
                      inset={0}
                      pillClassName="rounded-lg bg-foreground/[0.05]"
                    >
                      {renderLinks(group.components)}
                    </SharedLayoutBg>
                  </div>
                ))}
              </div>
            ) : (
              <SharedLayoutBg
                inset={0}
                pillClassName="rounded-lg bg-foreground/[0.05]"
              >
                {renderLinks(moveFirstItemsToBottom(cat.components, 3))}
              </SharedLayoutBg>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export function SiteSidebar() {
  return (
    <aside className="fixed top-14 hidden h-[calc(100vh-3.5rem)] w-60 overflow-x-visible overflow-y-auto scrollbar-hide py-6 pr-4 md:block">
      <SidebarNav />
    </aside>
  );
}
