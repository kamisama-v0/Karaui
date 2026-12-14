"use client";

import { useState } from "react";
import { TraceButton } from "@/components/motion/trace-button";

export function TraceButtonPreview() {
  const [framed, setFramed] = useState(false);
  return <div className="grid justify-items-center gap-3"><TraceButton aria-pressed={framed} onClick={() => setFramed(!framed)}>{framed ? "Hide frame" : "Preview frame"}</TraceButton>{framed && <p className="text-xs text-muted-foreground">Frame enabled</p>}</div>;
}
