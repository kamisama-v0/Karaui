"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Zap } from "lucide-react";
import { useDesignStyle } from "@/components/app/chrome/use-design-style";
import { SakugaFxTextField } from "@/components/app/preferences/sakuga-fx-text-field";
import { Button, StatefulButton } from "@/components/motion/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/motion/card";
import { Input } from "@/components/motion/input";
import { Switch } from "@/components/motion/switch";
import { Checkbox } from "@/components/motion/checkbox";
import { RangeSlider } from "@/components/motion/range-slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/motion/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs";
import { AreaChart } from "@/components/motion/chart/area-chart";
import { PromptInput } from "@/components/agents/prompt-input";

const TRAFFIC = [
  { day: "Mon", sessions: 26, reviews: 12 }, { day: "Tue", sessions: 32, reviews: 19 },
  { day: "Wed", sessions: 24, reviews: 17 }, { day: "Thu", sessions: 42, reviews: 21 },
  { day: "Fri", sessions: 37, reviews: 16 }, { day: "Sat", sessions: 49, reviews: 31 },
  { day: "Sun", sessions: 56, reviews: 27 },
];

/** A theme specimen assembled solely from karaUI's existing live components. */
export function SakugaStyleExample() {
  const { style, setStyle } = useDesignStyle();
  const [mounted, setMounted] = useState(false);
  const [workspace, setWorkspace] = useState("Studio");
  const [mode, setMode] = useState("studio");
  const [notifications, setNotifications] = useState(true);
  const [review, setReview] = useState(true);
  const [intensity, setIntensity] = useState(65);
  const [saved, setSaved] = useState(false);
  const [period, setPeriod] = useState("week");
  const [submitted, setSubmitted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <section data-style="sakuga" id="sakuga-style-example" aria-labelledby="sakuga-example-title" className="rounded-2xl border border-(--color-border-strong) bg-background p-5 text-foreground shadow-md sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-[26rem]">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground"><Zap aria-hidden="true" className="size-3.5 text-accent" /> New design style</span>
          <h3 id="sakuga-example-title" className="mt-1 font-display text-2xl font-bold tracking-tight">Sakuga</h3>
          <p className="mt-1 text-sm text-muted-foreground">Ink outlines, paper surfaces, cel shadows and impact accents. Same karaUI components, a different skin.</p>
        </div>
        <Button size="sm" onClick={() => setStyle("sakuga")} disabled={style === "sakuga"} aria-pressed={style === "sakuga"}>
          {style === "sakuga" ? <><Check aria-hidden="true" className="size-3.5" /> In use</> : <>Use Sakuga <ArrowUpRight aria-hidden="true" className="size-3.5" /></>}
        </Button>
      </div>

      <div className="mb-5 rounded-xl border border-border bg-card p-4"><SakugaFxTextField /></div>

      <div className="grid items-start gap-4 sm:grid-cols-2">
        <Card className="gap-4">
          <CardHeader>
            <CardTitle>Workspace settings</CardTitle>
            <CardDescription>Original karaUI form controls</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input label="Workspace" value={workspace} onChange={(value) => { setWorkspace(value); setSaved(false); }} />
            <div className="space-y-1.5">
              <span className="text-sm font-medium">Mode</span>
              <Select value={mode} onValueChange={(value) => { setMode(value); setSaved(false); }}>
                <SelectTrigger><span className="sr-only">Workspace mode: </span><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="studio">Studio</SelectItem><SelectItem value="review">Review</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="flex flex-col items-start gap-3">
              <Switch checked={notifications} onCheckedChange={(value) => { setNotifications(value); setSaved(false); }} label="Notifications" />
              <Checkbox checked={review} onCheckedChange={(value) => { setReview(value); setSaved(false); }} label="Require review" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm"><span>Intensity</span><span className="font-mono">{intensity}%</span></div>
              <RangeSlider value={intensity} onValueChange={(value) => { setIntensity(value); setSaved(false); }} step={5} aria-label="Intensity" />
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              {mounted ? (
                <StatefulButton size="sm" state={saved ? "success" : "idle"} successText="Saved" onClick={() => setSaved(true)}>Save settings</StatefulButton>
              ) : (
                <Button size="sm" onClick={() => setSaved(true)}>Save settings</Button>
              )}
              <Button size="sm" variant="outline" onClick={() => { setWorkspace("Studio"); setMode("studio"); setNotifications(true); setReview(true); setIntensity(65); setSaved(false); }}>Reset</Button>
            </div>
          </CardContent>
        </Card>

        <div className="min-w-0 space-y-4">
          <Card className="gap-3">
            <CardHeader>
              <CardTitle>Activity</CardTitle>
              <CardDescription>Theme-aware data visualization</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={period} onValueChange={setPeriod} variant="segment">
                <TabsList><TabsTrigger value="week">Week</TabsTrigger><TabsTrigger value="recent">Last 3 days</TabsTrigger></TabsList>
              </Tabs>
              <div className="mt-3">
                <AreaChart title="Workspace activity" data={period === "week" ? TRAFFIC : TRAFFIC.slice(-3)} index="day" series={[{ key: "sessions", label: "Sessions" }, { key: "reviews", label: "Reviews" }]} height={142} fill="solid" />
              </div>
            </CardContent>
          </Card>
          <Card className="gap-3">
            <CardHeader>
              <CardTitle>Agent prompt</CardTitle>
              <CardDescription>Same agent composer</CardDescription>
            </CardHeader>
            <CardContent>
              <PromptInput defaultValue="Review the workspace." models={[{ value: "local", label: "Local preview" }]} onSubmit={() => setSubmitted(true)} minRows={1} maxRows={2} aria-label="Sample agent prompt" />
              <p role="status" className="mt-2 text-xs text-muted-foreground">{submitted ? "Sample submitted locally." : "This demo does not invoke an agent."}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
