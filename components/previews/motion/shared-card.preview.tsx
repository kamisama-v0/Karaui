"use client";

import { ArrowUpRight } from "lucide-react";
import { SharedCard } from "@/components/motion/motion-kit/shared-card";

export function SharedCardPreview() {
  return (
    <SharedCard
      className="max-w-md"
      items={["Ubud", "Canggu"].map((place, i) => ({
        value: place,
        label: place,
        cover: (
          <span className="flex items-center justify-between gap-3 p-6 text-xl font-semibold">
            {place} <ArrowUpRight aria-hidden size={18} />
          </span>
        ),
        details: (
          <p className="p-6 text-lg tracking-tight">
            {i === 0 ? "Walk the ridge at first light, before the cafés open." : "Follow the boardwalk to the beach for sunset."}
          </p>
        ),
      }))}
    />
  );
}
