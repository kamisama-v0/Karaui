"use client";

import { useState } from "react";
import { SuccessStamp } from "@/components/motion/motion-kit/success-stamp";

export function SuccessStampPreview() {
  const [saved, setSaved] = useState(false);
  return (
    <div className="w-full max-w-xs rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-md">
      <div className="flex min-h-12 items-center justify-between gap-2">
        <span className="font-medium">Reading list</span>
        <SuccessStamp visible={saved}>Saved</SuccessStamp>
      </div>
      <button
        type="button"
        className="mt-4 min-h-11 w-full rounded-lg bg-primary text-sm text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        onClick={() => setSaved(!saved)}
      >
        {saved ? "Undo" : "Save to list"}
      </button>
    </div>
  );
}
