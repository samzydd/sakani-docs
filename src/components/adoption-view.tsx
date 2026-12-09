"use client";

import { AreaChart, BarChart, StatCard } from "@sakaniui/react";
import type { Adoption } from "@/lib/adoption";
import { useGithubStars } from "@/lib/use-github-stars";

const nf = new Intl.NumberFormat("en-US");
const num = (n: number | null | undefined) => (typeof n === "number" ? nf.format(n) : "—");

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
  // The server asks GitHub once an hour and can be rate-limited; the browser (and /api/stars behind it) is the fallback, as in the header.
  const liveStars = useGithubStars();
  const stars = repo?.stars ?? liveStars;
  const newest = versions?.slice(0, 8) ?? [];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="React downloads to date"
          value={num(react?.total)}
          description="@sakaniui/react, since the first release"
          sparkline={react?.spark}
        />
        <StatCard title="React downloads, last 30 days" value={num(react?.month)} description="@sakaniui/react" />
        <StatCard
          title="MCP downloads to date"
          value={num(mcp?.total)}
          description="@sakaniui/mcp, the server AI assistants use"
          sparkline={mcp?.spark}
        />
        <StatCard title="GitHub stars" value={num(stars)} description={repo ? `${num(repo.forks)} forks` : undefined} />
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
