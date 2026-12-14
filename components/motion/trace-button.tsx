import type { ComponentPropsWithoutRef } from "react";

export function TraceButton({
  children,
  className,
  type = "button",
  ...props
}: ComponentPropsWithoutRef<"button">) {
  return (
    <button
      {...props}
      type={type}
      className={`group relative isolate inline-flex min-h-11 min-w-32 items-center justify-center gap-2 rounded-[0.625rem] border border-border bg-card px-4 py-2 text-sm font-medium text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50 ${className ?? ""}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 160 44"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -inset-px h-[calc(100%+2px)] w-[calc(100%+2px)] text-primary"
      >
        <rect
          x="1" y="1" width="158" height="42" rx="10"
          pathLength={100}
          vectorEffect="non-scaling-stroke"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeDasharray="100"
          strokeLinecap="round"
          className="[stroke-dashoffset:100] group-enabled:group-hover:[stroke-dashoffset:0] group-focus-visible:[stroke-dashoffset:0] motion-safe:transition-[stroke-dashoffset] motion-safe:duration-500"
        />
      </svg>
      {children}
    </button>
  );
}
