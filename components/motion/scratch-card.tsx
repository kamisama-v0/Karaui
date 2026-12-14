"use client";

import {
  type PointerEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";

type Point = { x: number; y: number };
const brush = 18;

export function ScratchCard({
  children,
  label = "Scratch to reveal",
}: {
  children: ReactNode;
  label?: string;
}) {
  const id = useId();
  const actionButton = useRef<HTMLButtonElement>(null);
  const active = useRef<number | null>(null);
  const last = useRef<Point | null>(null);
  const paths = useRef<string[]>([]);
  const [paint, setPaint] = useState("");
  const [revealed, setRevealed] = useState(false);

  function scratch(e: PointerEvent<HTMLDivElement>, start = false) {
    const bounds = e.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = Math.max(
      0,
      Math.min(320, ((e.clientX - bounds.left) * 320) / bounds.width),
    );
    const y = Math.max(
      0,
      Math.min(200, ((e.clientY - bounds.top) * 200) / bounds.height),
    );
    const previous = start ? null : last.current;
    const distance = previous ? Math.hypot(x - previous.x, y - previous.y) : 0;
    if (previous && distance < 3) return;
    paths.current.push(
      previous
        ? `L${x.toFixed(1)} ${y.toFixed(1)}`
        : `M${x.toFixed(1)} ${y.toFixed(1)}l.01 0`,
    );
    last.current = { x, y };

    // Erase only under the brush; revealing the rest is an explicit action.
    setPaint(paths.current.join(" "));
  }

  function stop(e: PointerEvent<HTMLDivElement>) {
    if (active.current !== e.pointerId) return;
    active.current = null;
    last.current = null;
  }

  function reset() {
    active.current = null;
    last.current = null;
    paths.current = [];
    setPaint("");
    setRevealed(false);
  }

  return (
    <div className="mx-auto w-full max-w-80">
      <div className="relative isolate grid aspect-[8/5] place-items-center overflow-hidden rounded-2xl border border-border bg-card text-card-foreground">
        <div
          id={id + "-detail"}
          inert={!revealed}
          aria-hidden={!revealed}
          className="grid h-full w-full place-items-center p-5 text-center"
        >
          {children}
        </div>
        {!revealed && (
          <div
            className="absolute inset-0 touch-none select-none cursor-crosshair"
            onPointerDown={(e) => {
              if (
                active.current !== null ||
                (e.pointerType === "mouse" && e.button !== 0)
              )
                return;
              active.current = e.pointerId;
              e.currentTarget.setPointerCapture(e.pointerId);
              scratch(e, true);
            }}
            onPointerMove={(e) => {
              if (active.current === e.pointerId) scratch(e);
            }}
            onPointerUp={stop}
            onPointerCancel={stop}
            onLostPointerCapture={stop}
            aria-hidden="true"
          >
            <svg
              className="pointer-events-none block h-full w-full"
              viewBox="0 0 320 200"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={id + "-foil"} x2="1" y2="1">
                  <stop stopColor="#adff91" />
                  <stop offset="1" stopColor="#49ba7c" />
                </linearGradient>
                <pattern
                  id={id + "-grain"}
                  width="7"
                  height="7"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="1" cy="1" r=".65" fill="#0c3923" opacity=".25" />
                </pattern>
                <mask
                  id={id + "-mask"}
                  maskUnits="userSpaceOnUse"
                  x="0"
                  y="0"
                  width="320"
                  height="200"
                >
                  <rect width="320" height="200" fill="white" />
                  <path
                    d={paint}
                    fill="none"
                    stroke="black"
                    strokeWidth={brush * 2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </mask>
              </defs>
              <g mask={`url(#${id}-mask)`}>
                <rect width="320" height="200" fill={`url(#${id}-foil)`} />
                <rect width="320" height="200" fill={`url(#${id}-grain)`} />
                <rect
                  x="14"
                  y="14"
                  width="292"
                  height="172"
                  rx="9"
                  fill="none"
                  stroke="#103825"
                  strokeOpacity=".36"
                  strokeDasharray="3 5"
                />
                <path
                  d="M155 66l5-11 5 11 11 5-11 5-5 11-5-11-11-5z"
                  fill="none"
                  stroke="#153621"
                  strokeWidth="1.5"
                />
                <text
                  x="160"
                  y="120"
                  textAnchor="middle"
                  className="fill-[#103523] text-[15px] font-semibold"
                >
                  {label}
                </text>
                <text
                  x="160"
                  y="142"
                  textAnchor="middle"
                  className="fill-[#214e3a] text-[10px] tracking-[.17em]"
                >
                  PRESS AND DRAG
                </text>
              </g>
            </svg>
          </div>
        )}
      </div>
      <div className="mt-2 flex flex-wrap justify-center gap-x-2">
        <button
          ref={actionButton}
          type="button"
          aria-controls={id + "-detail"}
          onClick={
            revealed
              ? reset
              : () => {
                  active.current = null;
                  last.current = null;
                  setRevealed(true);
                }
          }
          className="min-h-11 rounded-lg px-2 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          aria-expanded={revealed}
        >
          {revealed ? "Reset card" : "Reveal all"}
        </button>
        {!revealed && paint && (
          <button
            type="button"
            aria-controls={id + "-detail"}
            onClick={() => {
              reset();
              actionButton.current?.focus();
            }}
            className="min-h-11 rounded-lg px-2 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            Reset card
          </button>
        )}
      </div>
    </div>
  );
}
