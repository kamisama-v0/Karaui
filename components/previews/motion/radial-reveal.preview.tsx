"use client";

import { useState } from "react";
import { RadialReveal } from "@/components/motion/motion-kit/radial-reveal";

export function RadialRevealPreview() {
  const [dark, setDark] = useState(false);
  return (
    <RadialReveal className="w-full max-w-sm rounded-2xl" washClassName="bg-chart-2/60">
      <button
        type="button"
        aria-pressed={dark}
        onClick={() => setDark(!dark)}
        className="h-40 w-full rounded-2xl border border-border bg-card text-sm font-medium text-card-foreground focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring aria-pressed:bg-foreground aria-pressed:text-background"
      >
        Click anywhere to switch
      </button>
    </RadialReveal>
  );
}
