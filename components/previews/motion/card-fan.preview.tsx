"use client";

import { useState } from "react";
import { CardFan } from "@/components/motion/motion-kit/card-fan";

export function CardFanPreview() {
  const [pick, setPick] = useState("Coast");
  return (
    <div className="w-full max-w-sm">
      <CardFan>
        {["Hills", "Coast", "City"].map((name, i) => (
          <button
            type="button"
            key={name}
            aria-pressed={pick === name}
            onClick={() => setPick(name)}
            className="flex aspect-[4/5] w-full flex-col justify-between rounded-xl border border-border bg-card p-3 text-left text-card-foreground shadow-lg focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            <span aria-hidden className="font-mono text-xs">0{i + 1}</span>
            <span className="text-base font-medium">{name}</span>
          </button>
        ))}
      </CardFan>
      <p aria-live="polite" className="mt-3 text-center text-sm">Selected: {pick}</p>
    </div>
  );
}
