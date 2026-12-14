"use client";

import { ArrowUpRight, Copy, Play, RotateCcw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type CSSProperties, useEffect, useState } from "react";
import { IsometricCampus } from "@/components/motion/isometric-campus";
import { IsometricBuilding } from "@/components/motion/isometric-district";
import { CardFan } from "@/components/motion/motion-kit/card-fan";
import { RadialReveal } from "@/components/motion/motion-kit/radial-reveal";
import { SharedCard } from "@/components/motion/motion-kit/shared-card";
import { SuccessStamp } from "@/components/motion/motion-kit/success-stamp";
import { EASE_OUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

const cards = [
  { zone: "works", label: "Factory", kind: "factory", ink: "var(--chart-1)" },
  { zone: "office", label: "Company Campus", kind: "building", ink: "var(--chart-2)" },
  { zone: "airfield", label: "Airfield", kind: "helipad", ink: "var(--chart-3)" },
] as const;

function Command({ command }: { command: string }) {
  const [state, setState] = useState<"idle" | "copying" | "done" | "failed">("idle");
  useEffect(() => {
    if (state !== "done") return;
    const timer = setTimeout(() => setState("idle"), 2400);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    if (state === "copying") return;
    setState("copying");
    try {
      await navigator.clipboard.writeText(command);
      setState("done");
    } catch {
      setState("failed");
    }
  }

  return (
    <RadialReveal className="border-b border-border bg-muted/40" washClassName="bg-chart-2/25">
      <div className="flex flex-wrap items-center gap-2 p-3">
        <code className="min-w-0 flex-1 basis-52 select-all break-words px-1 text-xs leading-relaxed">
          {command}
        </code>
        <button
          type="button"
          aria-disabled={state === "copying"}
          onClick={copy}
          aria-label="Copy command"
          className="grid min-h-11 min-w-32 place-items-center rounded-xl border border-border bg-background px-3 text-xs font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
        >
          {state !== "done" && (
            <span className="col-start-1 row-start-1 inline-flex items-center gap-2">
              <Copy size={14} aria-hidden />
              {state === "copying" ? "Copying…" : "Copy command"}
            </span>
          )}
          <SuccessStamp className="text-foreground" visible={state === "done"}>Copied</SuccessStamp>
        </button>
      </div>
      {state === "failed" && (
        <p role="alert" className="px-4 pb-3 text-xs text-destructive">
          Copy unavailable. Select the command and copy it manually.
        </p>
      )}
    </RadialReveal>
  );
}

export interface InstallABlockProps {
  className?: string;
  /** Override the command shown and copied. Never executed by this demo. */
  command?: string;
}

/** The three entrances lead to different areas of the same installable block. */
export function InstallABlock({
  className,
  command = "npx shadcn@latest add @karaui/isometric-district",
}: InstallABlockProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [enter, setEnter] = useState(true);
  const reduce = useReducedMotion();


  function select(value: string | null) {
    setPlaying(false);
    setEnter(false);
    setSelected(value);
  }

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      setSelected("office");
      setPlaying(false);
      setEnter(false);
    }, reduce ? 0 : 1250);
    return () => clearTimeout(timer);
  }, [playing, reduce]);

  function replay() {
    setSelected(null);
    setRun((i) => i + 1);
    setEnter(true);
    setPlaying(true);
  }

  return (
    <div
      className={cn("@container w-full max-w-2xl text-foreground", className)}
      style={{ "--isometric-accent": "var(--chart-2)", "--isometric-deep": "var(--foreground)" } as CSSProperties}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-widest uppercase text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-chart-2" /> Motion kit / 01
          </div>
          <h3 className="mt-1 text-xl font-semibold tracking-tight @sm:text-2xl">Install a Block</h3>
        </div>
        <button
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-4 text-xs font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          type="button"
          onClick={playing ? () => select(null) : replay}
        >
          <RotateCcw size={14} aria-hidden />
          {playing ? "Stop" : "Replay"}
        </button>
      </div>
      <SharedCard
          value={selected}
          onValueChange={select}
          cardClassName="rounded-xl shadow-lg @sm:rounded-2xl"
          backLabel="All cards"
          items={cards.map(({ zone, label, kind, ink }, i) => ({
            value: zone,
            label,
            cover: (
              <span
                className="block p-2 @sm:p-3"
                style={{ "--isometric-accent": ink } as CSSProperties}
              >
                <span className={cn("flex items-center justify-between px-0.5 pb-2 font-mono text-[10px] text-muted-foreground @sm:text-xs", i === 2 && "flex-row-reverse")}>
                  0{i + 1}
                  <ArrowUpRight size={15} className={i === 1 ? undefined : "invisible"} aria-hidden />
                </span>
                <span
                  className="relative block overflow-hidden rounded-lg border border-foreground/10 py-[11%]"
                  style={{
                    backgroundColor: "color-mix(in srgb, var(--isometric-accent) 20%, var(--card))",
                    backgroundImage: "radial-gradient(color-mix(in srgb, var(--foreground) 15%, transparent) .7px, transparent .9px)",
                    backgroundSize: "9px 9px",
                  }}
                >
                  <IsometricBuilding decorative kind={kind} className="scale-110" />
                </span>
                <span className={cn(
                  "flex min-h-10 items-center justify-center pt-2 text-center text-[11px] font-semibold leading-tight tracking-tight @sm:text-sm @lg:text-base",
                  i === 0 && "pr-[18%]",
                  i === 2 && "pl-[18%]",
                )}>
                  {label}
                </span>
              </span>
            ),
            details: (
              <>
                <Command key={command} command={command} />
                <IsometricCampus defaultZone={zone} className="rounded-none border-none" />
              </>
            ),
          }))}
          renderCards={(buttons, open) => (
            <div className="rounded-2xl border border-border bg-muted/35 px-3 pb-4 pt-2 @sm:px-8 @sm:pb-6">
              <CardFan key={`fan-${run}`} enter={enter} className="mx-auto max-w-lg">
                {buttons}
              </CardFan>
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-2">
                <p className="text-center text-xs text-muted-foreground @md:text-sm">Pick a district to explore.</p>
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  onClick={() => open("office")}
                >
                  <Play size={14} fill="currentColor" aria-hidden /> Try it
                </button>
              </div>
              {playing && !reduce && (
                <motion.div
                  key={`progress-${run}`}
                  aria-hidden
                  className="pointer-events-none mx-auto mt-2 h-0.5 max-w-32 origin-left bg-chart-2"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.25, ease: EASE_OUT }}
                />
              )}
            </div>
          )}
      />
    </div>
  );
}
