"use client";

import { useEffect, useId, useState } from "react";
import { usePreferences } from "@/components/app/preferences/preferences-provider";
import { normalizeSakugaFxText, SAKUGA_FX_MAX_GRAPHEMES, SAKUGA_FX_MAX_INPUT } from "@/lib/sakuga-fx-text";

/** Site-only local preference. The exported theme remains static CSS. */
export function SakugaFxTextField() {
  const { sakugaFxText, setSakugaFxText } = usePreferences();
  const [draft, setDraft] = useState(sakugaFxText);
  const id = useId();
  useEffect(() => setDraft(sakugaFxText), [sakugaFxText]);
  const normalized = normalizeSakugaFxText(draft);
  const changed = normalized !== sakugaFxText;
  const apply = () => {
    setSakugaFxText(normalized);
    setDraft(normalized);
  };

  return (
    <section className="min-w-0 space-y-2">
      <label htmlFor={id} className="block text-sm font-semibold text-foreground">Sakuga impact text</label>
      <p id={`${id}-hint`} className="text-xs leading-relaxed text-muted-foreground">
        Japanese defaults change by control (ドン!, カチッ!, パッ!, シュッ!).
        Enter your own text, up to {SAKUGA_FX_MAX_GRAPHEMES} visible characters; long labels may be shortened visually.
      </p>
      <input
        id={id}
        type="text"
        value={draft}
        maxLength={SAKUGA_FX_MAX_INPUT}
        onChange={(event) => setDraft(event.target.value.slice(0, SAKUGA_FX_MAX_INPUT))}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            apply();
          }
        }}
        aria-describedby={`${id}-hint`}
        autoComplete="off"
        placeholder="Default Japanese effects"
        className="h-10 w-full min-w-0 rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
      />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={apply} disabled={!changed} className="rounded-lg border border-border bg-primary px-3 py-2 text-xs font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50">Apply text</button>
        <button type="button" onClick={() => { setSakugaFxText(""); setDraft(""); }} disabled={!draft && !sakugaFxText} className="rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50">Use Japanese defaults</button>
        <span role="status" className="min-w-0 break-all text-xs text-muted-foreground">{sakugaFxText ? `Active text: ${sakugaFxText}` : "Japanese defaults active"}</span>
      </div>
    </section>
  );
}
