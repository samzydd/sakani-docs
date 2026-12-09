import { GITHUB_URL } from "@/lib/site";
import figma from "@/lib/figma-community.json";
import { estimateUsage, type UsageEstimate, type VersionRow } from "@/lib/adoption-estimate";

export type { VersionRow };

/**
 * The numbers behind /adoption: public npm download counts and the public GitHub repo.
 *
 * Everything here is asked of the source once an hour by the server (Next's data cache) and shared by
 * every visitor, and every source can fail on its own: a failed call gives `null` for that source and
 * the page shows a dash there rather than a wrong number or an error. Set GITHUB_TOKEN to lift GitHub's
 * 60-requests-an-hour anonymous limit (the same variable /api/stars reads).
 *
 * These are downloads, not users. npm counts every install: CI runs, mirrors, bots, and the same person
 * installing twice. The page says so; do not present them as unique adopters anywhere else.
 */

export const PACKAGES = { react: "@sakaniui/react", mcp: "@sakaniui/mcp" } as const;

const REVALIDATE = 3600;
const WEEKS = 13;
/** The longest window npm's range endpoint accepts is 18 months; 540 days stays inside it and reaches back past the first release. */
const HISTORY_DAYS = 540;

type Day = { day: string; downloads: number };

export type Weekly = { label: string; value: number };

export type PackageStats = {
  /** Sum of the last 30 complete days. */
  month: number;
  /** Every download npm has counted since the package's first release (the window reaches back before it). */
  total: number;
  /** The last 30 days, one number each, for a sparkline. */
  spark: number[];
  /** Thirteen weekly totals, oldest first. */
  weekly: Weekly[];
};

export type RepoStats = { stars: number; forks: number; watchers: number; openIssues: number };

export type FigmaStats = { users: number; likes: number; asOf: string };

export type Adoption = {
  react: PackageStats | null;
  mcp: PackageStats | null;
  /** Last week's downloads of @sakaniui/react by version that were downloaded at all, newest version first. */
  versions: VersionRow[] | null;
  /** The estimate of real usage (see adoption-estimate.ts); null when the data it needs is missing. */
  estimate: UsageEstimate | null;
  repo: RepoStats | null;
  /** Public GitHub repositories whose dependency graph includes the package. */
  dependents: { react: number | null; mcp: number | null };
  /** A hand-kept snapshot (see figma-community.json): Figma blocks server-side reads. */
  figma: FigmaStats;
  updatedAt: string;
};

const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000);

async function getJson<T>(url: string, headers?: Record<string, string>): Promise<T | null> {
  try {
    const res = await fetch(url, { headers, next: { revalidate: REVALIDATE } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

const sum = (days: Day[]) => days.reduce((n, d) => n + d.downloads, 0);

function summarize(days: Day[]): PackageStats {
  const weekly: Weekly[] = [];
  for (let i = WEEKS - 1; i >= 0; i--) {
    const end = days.length - i * 7;
    const chunk = days.slice(Math.max(0, end - 7), end);
    if (chunk.length < 7) continue; // a partial week at the very start would read as a dip
    const start = new Date(`${chunk[0].day}T00:00:00Z`);
    weekly.push({
      label: start.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
      value: sum(chunk),
    });
  }

  return {
    month: sum(days.slice(-30)),
    total: sum(days),
    spark: days.slice(-30).map((d) => d.downloads),
    weekly,
  };
}

async function packageStats(pkg: string, start: string, end: string): Promise<PackageStats | null> {
  const data = await getJson<{ downloads?: Day[] }>(`https://api.npmjs.org/downloads/range/${start}:${end}/${pkg}`);
  if (!data?.downloads?.length) return null;
  // npm counts a day some hours after it ends, so the newest day can still be 0 (or part-counted). A real zero day is
  // unheard of at this volume, so a trailing zero is dropped rather than drawn as a dip.
  const days = data.downloads;
  if (days[days.length - 1].downloads === 0) days.pop();
  return summarize(days);
}

/** 0.24.1 > 0.24.0 > 0.9.0. Prereleases and stage tags are left out by the caller. */
function bySemverDesc(a: string, b: string) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pb[i] - pa[i];
  return 0;
}

/**
 * Every stable version of a package with last week's downloads, newest first. Versions nobody downloaded are in the list
 * with 0: the estimate needs them to measure the noise floor. Null if either source fails (a partial list would skew it).
 */
async function versionRows(pkg: string): Promise<VersionRow[] | null> {
  const [week, reg] = await Promise.all([
    getJson<{ downloads?: Record<string, number> }>(`https://api.npmjs.org/versions/${encodeURIComponent(pkg)}/last-week`),
    getJson<{ versions?: Record<string, unknown> }>(`https://registry.npmjs.org/${pkg}`, {
      Accept: "application/vnd.npm.install-v1+json",
    }),
  ]);
  if (!week?.downloads || !reg?.versions) return null;
  return Object.keys(reg.versions)
    .filter((v) => /^\d+\.\d+\.\d+$/.test(v))
    .map((version) => ({ version, downloads: week.downloads?.[version] ?? 0 }))
    .sort((a, b) => bySemverDesc(a.version, b.version));
}

async function repoStats(): Promise<RepoStats | null> {
  const data = await getJson<{
    stargazers_count?: number;
    forks_count?: number;
    subscribers_count?: number;
    open_issues_count?: number;
  }>(`https://api.github.com/repos/${GITHUB_URL.replace("https://github.com/", "")}`, {
    Accept: "application/vnd.github+json",
    ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
  });
  if (typeof data?.stargazers_count !== "number") return null;
  return {
    stars: data.stargazers_count,
    forks: data.forks_count ?? 0,
    watchers: data.subscribers_count ?? 0,
    openIssues: data.open_issues_count ?? 0,
  };
}

/**
 * GitHub's "Dependents" page counts the public repositories that depend on a package. There is no API for it,
 * so this reads the page: the count sits right after the "that depend on <package>" heading. If GitHub changes the
 * page the parse fails and the card shows a dash, never a wrong number. The ids are GitHub's own, one per package
 * linked to the repo (see the Dependents tab).
 */
const DEPENDENTS_ID = { react: "UGFja2FnZS03MTA4OTI2OTUx", mcp: "UGFja2FnZS03MjM0ODQyNzY0" } as const;

async function dependents(id: string, name: string): Promise<number | null> {
  try {
    const res = await fetch(`${GITHUB_URL}/network/dependents?package_id=${id}`, { next: { revalidate: REVALIDATE } });
    if (!res.ok) return null;
    const text = (await res.text())
      .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "")
      .replace(/<[^>]+>/g, "\n")
      .split("\n")
      .map((t) => t.replace(/&nbsp;/g, " ").trim())
      .filter(Boolean);
    const at = text.indexOf("that depend on");
    if (at < 0 || text[at + 1] !== name) return null;
    const n = Number(text[at + 2]?.replace(/,/g, ""));
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

export async function getAdoption(): Promise<Adoption> {
  // npm's counts lag by about a day, so "today" is never part of the window (a still-empty yesterday is dropped in packageStats).
  const end = addDays(new Date(), -1);
  const start = addDays(end, -HISTORY_DAYS);

  const [react, mcp, reactVersions, mcpVersions, repo, depReact, depMcp] = await Promise.all([
    packageStats(PACKAGES.react, iso(start), iso(end)),
    packageStats(PACKAGES.mcp, iso(start), iso(end)),
    versionRows(PACKAGES.react),
    versionRows(PACKAGES.mcp),
    repoStats(),
    dependents(DEPENDENTS_ID.react, PACKAGES.react),
    dependents(DEPENDENTS_ID.mcp, PACKAGES.mcp),
  ]);

  return {
    react,
    mcp,
    versions: reactVersions?.filter((v) => v.downloads > 0) ?? null,
    estimate: reactVersions ? estimateUsage(reactVersions, mcpVersions, figma.users) : null,
    repo,
    dependents: { react: depReact, mcp: depMcp },
    figma,
    updatedAt: new Date().toISOString(),
  };
}
