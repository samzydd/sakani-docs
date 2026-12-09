"use client";

import { AreaChart, BarChart, StatCard } from "@sakaniui/react";
import type { Adoption, PackageStats } from "@/lib/adoption";

const nf = new Intl.NumberFormat("en-US");
const num = (n: number | null | undefined) => (typeof n === "number" ? nf.format(n) : "—");

function delta(s: PackageStats | null) {
  if (!s || s.weekDelta === null) return { delta: undefined, trend: "flat" as const };
  const d = Math.round(s.weekDelta);
  return { delta: `${d > 0 ? "+" : ""}${d}%`, trend: d > 0 ? ("up" as const) : d < 0 ? ("down" as const) : ("flat" as const) };
}

function Panel({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-line-subtle p-5">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <p className="mt-1 mb-4 text-sm text-ink-muted">{note}</p>
      {children}
    </section>
  );
}

function Unavailable({ what }: { what: string }) {
  return (
    <p className="rounded-lg border border-dashed border-line-subtle px-4 py-10 text-center text-sm text-ink-muted">
      {what} didn&rsquo;t answer just now. This page asks again within the hour.
    </p>
  );
}

export function AdoptionView({ data }: { data: Adoption }) {
  const { react, mcp, repo, versions } = data;
  const reactDelta = delta(react);
  const mcpDelta = delta(mcp);
  const newest = versions?.slice(0, 8) ?? [];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="React downloads, last 7 days"
          value={num(react?.week)}
          delta={reactDelta.delta}
          trend={reactDelta.trend}
          description="@sakaniui/react"
          sparkline={react?.spark}
        />
        <StatCard
          title="React downloads, last 30 days"
          value={num(react?.month)}
          description="@sakaniui/react"
        />
        <StatCard
          title="MCP downloads, last 7 days"
          value={num(mcp?.week)}
          delta={mcpDelta.delta}
          trend={mcpDelta.trend}
          description="@sakaniui/mcp, the server AI assistants use"
          sparkline={mcp?.spark}
        />
        <StatCard title="GitHub stars" value={num(repo?.stars)} description={repo ? `${num(repo.forks)} forks` : undefined} />
        <StatCard
          title="Public repos using it"
          value={num(data.dependents.react)}
          description={
            data.dependents.react === null
              ? undefined
              : `Projects on GitHub that depend on @sakaniui/react${data.dependents.mcp ? `, ${num(data.dependents.mcp)} on the MCP server` : ""}`
          }
        />
        <StatCard
          title="Figma community users"
          value={num(data.figma.users)}
          description={`${num(data.figma.likes)} likes, as of ${new Date(`${data.figma.asOf}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}`}
        />
      </div>

      <Panel title="Weekly downloads of @sakaniui/react" note="Total installs per week, the last 13 weeks. Each point is the week starting on the date shown.">
        {react && react.weekly.length > 1 ? (
          <AreaChart data={react.weekly.map((w) => ({ label: w.label, value: w.value }))} seriesLabels={["Downloads"]} variant="linear" size="lg" />
        ) : (
          <Unavailable what="npm" />
        )}
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Which versions people install" note="@sakaniui/react downloads last week, the 8 newest versions that were downloaded. A long top bar means people stay current.">
          {newest.length > 0 ? (
            <BarChart data={newest.map((v) => ({ label: v.version, value: v.downloads }))} variant="horizontal" size="lg" />
          ) : (
            <Unavailable what="npm" />
          )}
        </Panel>

        <Panel title="Weekly downloads of @sakaniui/mcp" note="The MCP server lets AI assistants look up components and tokens instead of guessing them.">
          {mcp && mcp.weekly.length > 1 ? (
            <AreaChart data={mcp.weekly.map((w) => ({ label: w.label, value: w.value }))} seriesLabels={["Downloads"]} variant="linear" size="lg" />
          ) : (
            <Unavailable what="npm" />
          )}
        </Panel>
      </div>
    </div>
  );
}
