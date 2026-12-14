"use client";

import { ScratchCard } from "@/components/motion/scratch-card";

export function ScratchCardPreview() {
  return (
    <ScratchCard>
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Gallery note 01</p>
        <p className="mt-2 text-3xl font-semibold tracking-tight">After the rain.</p>
        <p className="mt-2 text-sm text-muted-foreground">An early look at the Kara archive.</p>
      </div>
    </ScratchCard>
  );
}
