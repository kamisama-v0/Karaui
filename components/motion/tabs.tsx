"use client";

import { motion, MotionConfig, useReducedMotion, type Transition } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { EASE_OUT } from "@/lib/ease";
import { TOUCH_TARGET_CLASS } from "@/lib/touch";
import { cn } from "@/lib/utils";

type Variant = "pill" | "underline" | "segment";

type Ctx = {
  value: string;
  setValue: (v: string) => void;
  layoutId: string;
  variant: Variant;
  baseId: string;
  panels: ReadonlySet<string>;
  setPanelMounted: (value: string, mounted: boolean) => void;
  triggers: readonly string[];
  setTriggerMounted: (value: string, mounted: boolean) => void;
};

function safeDomValue(value: string) {
  return encodeURIComponent(value);
}

function tabDomId(baseId: string, value: string) {
  return `${baseId}-tab-${safeDomValue(value)}`;
}

function panelDomId(baseId: string, value: string) {
  return `${baseId}-panel-${safeDomValue(value)}`;
}

function moveTabFocus(
  list: HTMLElement,
  setValue: (v: string) => void,
  event: KeyboardEvent<HTMLDivElement>,
) {
  if (
    event.key !== "ArrowLeft" &&
    event.key !== "ArrowRight" &&
    event.key !== "Home" &&
    event.key !== "End"
  ) {
    return;
  }
  const tabs = Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]'));
  const index = tabs.indexOf(document.activeElement as HTMLElement);
  if (index < 0 || tabs.length === 0) return;
  event.preventDefault();
  let next = index;
  if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
  else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
  else if (event.key === "Home") next = 0;
  else next = tabs.length - 1;
  const tab = tabs[next];
  const nextValue = tab.getAttribute("data-value");
  if (nextValue !== null) setValue(nextValue);
  tab.focus();
}

const TabsCtx = createContext<Ctx | null>(null);

function useTabs() {
  const ctx = useContext(TabsCtx);
  if (!ctx) throw new Error("Tabs.* must be used inside <Tabs>");
  return ctx;
}

// Weighty spring for the active-tab indicator: a touch of overshoot so it
// settles with life instead of snapping.
const transition: Transition = {
  type: "spring",
  stiffness: 170,
  damping: 24,
  mass: 1.2,
};

export function Tabs({
  defaultValue,
  value,
  onValueChange,
  variant = "pill",
  children,
  className,
}: {
  defaultValue?: string;
  value?: string;
  onValueChange?: (v: string) => void;
  variant?: Variant;
  children: ReactNode;
  className?: string;
}) {
  const [internal, setInternal] = useState(defaultValue ?? "");
  const [panels, setPanels] = useState(() => new Set<string>());
  const [triggers, setTriggers] = useState<string[]>([]);
  const layoutId = useId();
  const reduce = useReducedMotion();
  const controlled = value !== undefined;
  const current = controlled ? value : internal;
  const setValue = useCallback(
    (v: string) => {
      if (!controlled) setInternal(v);
      onValueChange?.(v);
    },
    [controlled, onValueChange],
  );
  const setPanelMounted = useCallback((panelValue: string, mounted: boolean) => {
    setPanels((prev) => {
      const has = prev.has(panelValue);
      if (mounted === has) return prev;
      const next = new Set(prev);
      if (mounted) next.add(panelValue);
      else next.delete(panelValue);
      return next;
    });
  }, []);
  const setTriggerMounted = useCallback((triggerValue: string, mounted: boolean) => {
    setTriggers((prev) => {
      if (mounted) return [...prev, triggerValue];
      const index = prev.indexOf(triggerValue);
      if (index < 0) return prev;
      return prev.filter((_, i) => i !== index);
    });
  }, []);
  const contextValue = useMemo(
    () => ({
      value: current,
      setValue,
      layoutId,
      variant,
      baseId: layoutId,
      panels,
      setPanelMounted,
      triggers,
      setTriggerMounted,
    }),
    [current, layoutId, panels, setPanelMounted, setTriggerMounted, setValue, triggers, variant],
  );
  return (
    <MotionConfig transition={reduce ? { duration: 0 } : transition}>
      <TabsCtx.Provider value={contextValue}>
        {/* layoutRoot: the indicator's layoutId measures in page coordinates, so
            inside fixed/scrolled containers it would replay scroll offsets as
            movement. The pill only ever travels within the list, so scoping
            projection to the Tabs wrapper is always correct. */}
        <motion.div layoutRoot className={className}>
          {children}
        </motion.div>
      </TabsCtx.Provider>
    </MotionConfig>
  );
}

const listClasses: Record<Variant, string> = {
  pill: "inline-flex items-center gap-1 rounded-full bg-card p-1",
  underline: "inline-flex items-center gap-1 border-b border-border",
  segment: "inline-flex items-center gap-0 rounded-lg bg-card p-0.5",
};

export function TabsList({ children, className }: { children: ReactNode; className?: string }) {
  const { variant, setValue } = useTabs();
  return (
    <div
      role="tablist"
      className={cn(listClasses[variant], className)}
      onKeyDown={(event) => moveTabFocus(event.currentTarget, setValue, event)}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  children,
  className,
  indicatorClassName,
}: {
  value: string;
  children: ReactNode;
  className?: string;
  indicatorClassName?: string;
}) {
  const { value: current, setValue, layoutId, variant, baseId, panels, triggers, setTriggerMounted } =
    useTabs();
  const active = current === value;
  const tabId = tabDomId(baseId, value);
  const panelId = panels.has(value) ? panelDomId(baseId, value) : undefined;
  const tabStop = triggers.includes(current) ? current : triggers[0];
  useLayoutEffect(() => {
    setTriggerMounted(value, true);
    return () => setTriggerMounted(value, false);
  }, [setTriggerMounted, value]);

  if (variant === "underline") {
    return (
      <button
        type="button"
        role="tab"
        data-karaui-fx="tab"
        id={tabId}
        data-value={value}
        aria-selected={active}
        aria-controls={panelId}
        tabIndex={tabStop === value ? 0 : -1}
        onClick={() => setValue(value)}
        className={cn(
          "relative isolate px-3 pb-2.5 pt-1 -mb-px text-sm font-medium transition-colors min-h-[44px] inline-flex items-center",
          active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
          className,
        )}
      >
        {children}
        {active ? (
        <motion.span
          layoutId={layoutId}
          layout="position"
          className={cn(
            "absolute -bottom-px left-0 right-0 h-px bg-primary",
            indicatorClassName,
          )}
        />
        ) : null}
      </button>
    );
  }

  const radius = variant === "pill" ? "rounded-full" : "rounded-md";

  return (
    <div className="relative">
      {active ? (
        <motion.span
          layoutId={layoutId}
          layout="position"
          style={{ borderRadius: variant === "pill" ? 9999 : 8 }}
          className={cn(
            "absolute inset-0 bg-primary",
            radius,
            indicatorClassName,
          )}
        />
      ) : null}
      <button
        type="button"
        role="tab"
        data-karaui-fx="tab"
        id={tabId}
        data-value={value}
        aria-selected={active}
        aria-controls={panelId}
        tabIndex={tabStop === value ? 0 : -1}
        onClick={() => setValue(value)}
        className={cn(
          "relative z-10 inline-flex items-center justify-center whitespace-nowrap bg-transparent px-3.5 py-1.5 text-sm font-medium outline-none",
          TOUCH_TARGET_CLASS,
          "transition-colors",
          active
            ? "text-primary-foreground"
            : "text-muted-foreground hover:text-foreground",
          radius,
          className,
        )}
      >
        {children}
      </button>
    </div>
  );
}

export function TabsContent({ value, children, className }: { value: string; children: ReactNode; className?: string }) {
  const { value: current, baseId, setPanelMounted } = useTabs();
  const reduce = useReducedMotion();
  const active = current === value;
  const tabId = tabDomId(baseId, value);
  const panelId = panelDomId(baseId, value);
  useEffect(() => {
    setPanelMounted(value, true);
    return () => setPanelMounted(value, false);
  }, [setPanelMounted, value]);
  // Inactive panels stay mounted but hidden, so their content (e.g. source
  // code) is present in the server-rendered HTML for crawlers and assistive
  // tech, instead of being dropped from the DOM.
  if (!active) {
    return (
      <div
        hidden
        role="tabpanel"
        id={panelId}
        aria-labelledby={tabId}
        className={className}
      >
        {children}
      </div>
    );
  }
  return (
    <motion.div
      key={value}
      role="tabpanel"
      id={panelId}
      aria-labelledby={tabId}
      initial={{ opacity: 0, y: reduce ? 0 : 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: EASE_OUT }}
      className={cn("mt-4", className)}
    >
      {children}
    </motion.div>
  );
}
