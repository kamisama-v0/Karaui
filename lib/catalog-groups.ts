import type { CategoryEntry, ComponentEntry } from "@/lib/registry";

type GroupDefinition = {
  id: string;
  title: string;
  slugs: readonly string[];
};

const catalogGroups: Record<string, readonly GroupDefinition[]> = {
  motion: [
    { id: "collections", title: "Collections", slugs: ["motion-kit"] },
    {
      id: "buttons-actions",
      title: "Buttons & Actions",
      slugs: [
        "button",
        "expanding-arrow-button",
        "trace-button",
        "action-swap",
        "copy-button",
        "theme-toggle",
        "toggle-group",
      ],
    },
    {
      id: "cards-reveals",
      title: "Cards & Reveals",
      slugs: [
        "card",
        "tilt-card",
        "scratch-card",
        "peel-note",
        "image-compare",
        "hover-card",
        "carousel",
        "cylinder-carousel",
      ],
    },
    {
      id: "forms-selection",
      title: "Forms & Selection",
      slugs: [
        "input",
        "textarea",
        "select",
        "combobox",
        "multi-select",
        "checkbox",
        "radio",
        "switch",
        "segmented-control",
        "color-picker",
        "date-picker",
        "range-slider",
        "wheel-picker",
        "rating",
        "number-stepper",
        "tag-input",
        "password-input",
        "phone-input",
        "inline-edit",
        "markdown-editor",
      ],
    },
    {
      id: "navigation-menus",
      title: "Navigation & Menus",
      slugs: [
        "tabs",
        "breadcrumb",
        "pagination",
        "stepper",
        "animated-sidebar",
        "bounce-sidebar",
        "preview-rail",
        "dock",
        "dropdown-menu",
        "context-menu",
        "menubar",
        "shared-layout-bg",
        "kbd",
      ],
    },
    {
      id: "overlays-disclosure",
      title: "Overlays & Disclosure",
      slugs: [
        "dialog",
        "drawer",
        "bottom-sheet",
        "popover",
        "tooltip",
        "morphing-modal",
        "center-morph-modal",
        "collapsible",
        "accordion",
        "bouncy-accordion",
        "tour",
      ],
    },
    {
      id: "feedback-status",
      title: "Feedback & Status",
      slugs: [
        "alert",
        "animated-toast-stack",
        "badge",
        "animated-badge",
        "progress",
        "loader",
        "skeleton",
        "empty-state",
        "pull-to-refresh",
      ],
    },
    {
      id: "data-layout",
      title: "Data & Layout",
      slugs: [
        "table",
        "chart",
        "number",
        "timeline",
        "tree-view",
        "sortable-list",
        "resizable-panels",
        "scroll-area",
        "avatar-group",
      ],
    },
    {
      id: "visual-effects",
      title: "Visual Effects",
      slugs: [
        "text-animation",
        "scroll-animation",
        "marquee",
        "shader-background",
      ],
    },
  ],
  blocks: [
    {
      id: "marketing",
      title: "Marketing & Landing",
      slugs: [
        "hero-section",
        "feature-section",
        "bento-grid",
        "content-section",
        "how-it-works",
        "logo-cloud",
        "integrations-section",
        "pricing-table",
        "comparison-table",
        "testimonial-wall",
        "faq-section",
        "cta-section",
        "newsletter-section",
        "contact-form",
        "team-section",
        "blog-list",
        "image-gallery",
        "navigation-menu",
        "footer-section",
        "cookie-consent",
      ],
    },
    {
      id: "app-layouts",
      title: "App Layouts & Workspaces",
      slugs: [
        "dashboard-shell",
        "inbox-app",
        "file-manager",
        "settings-page",
        "status-page",
        "changelog",
        "roadmap",
        "kanban-board",
        "log-explorer",
        "audit-trail",
        "approval-queue",
        "performance-report",
        "stat-card",
        "project-folder",
        "not-found",
      ],
    },
    {
      id: "forms-flows",
      title: "Forms & Flows",
      slugs: [
        "login-form",
        "signup-form",
        "otp-input",
        "onboarding-checklist",
        "checkout",
        "invoice",
        "file-upload",
        "feedback-widget",
      ],
    },
    {
      id: "search-navigation",
      title: "Search, Navigation & Actions",
      slugs: [
        "command-palette",
        "morphing-search",
        "expandable-action-bar",
        "overflow-actions",
        "expandable-tabs",
        "morphing-tabs",
        "bloom-menu",
        "swipeable-list",
      ],
    },
    {
      id: "interactive-demos",
      title: "Interactive Demos",
      slugs: [
        "isometric-district",
        "music-player",
        "dynamic-island",
        "infinite-masonry",
        "knockout-bracket",
        "availability-scheduler",
        "event-calendar",
        "swap",
        "prediction-market",
        "wallet-card",
      ],
    },
    {
      id: "notifications",
      title: "Notifications",
      slugs: ["notification-center", "notification-stack"],
    },
  ],
};

export type CatalogGroup = {
  id: string;
  title: string;
  components: ComponentEntry[];
};

/** Presentation only: never changes the route category or the registry item. */
export function getCatalogGroups(category: CategoryEntry): CatalogGroup[] {
  const definitions = catalogGroups[category.slug];
  if (!definitions) return [];
  const remaining = new Map(
    category.components.map((entry) => [entry.slug, entry]),
  );
  const groups = definitions.map(({ id, title, slugs }) => ({
    id,
    title,
    components: slugs.flatMap((slug) => {
      const entry = remaining.get(slug);
      if (!entry) return [];
      remaining.delete(slug);
      return [entry];
    }),
  }));
  if (remaining.size) {
    groups.push({
      id: "other",
      title: "Other",
      components: [...remaining.values()],
    });
  }
  return groups.filter((group) => group.components.length > 0);
}
