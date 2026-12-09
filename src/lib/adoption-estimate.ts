/**
 * An estimate of how many people really use SakaniUI, from the raw npm and Figma numbers.
 *
 * It is an estimate, and /adoption says so. Two parts are measured from the data (the noise in npm's downloads, and
 * one outlier); two are judgment calls, named below as ASSUMPTIONS so they can be argued with and changed in one place.
 * Everything is recomputed from live numbers, so the page moves as the data does.
 */

export type VersionRow = { version: string; downloads: number };

/** ASSUMPTION: installs one active developer or project causes per week (laptop, CI runs, teammates, updates). */
export const INSTALLS_PER_DEVELOPER = { low: 4, high: 10 } as const;
/** ASSUMPTION: the share of Figma "users" (anyone who opened or duplicated the file) who actually work in it. */
export const FIGMA_ACTIVE_SHARE = { low: 0.2, high: 0.5 } as const;
/** ASSUMPTION: the share of the combined total who are both a developer and a designer, so counted twice. */
export const OVERLAP = 0.1;

/** How many of the newest releases count as "current" when looking for an old version that out-downloads them. */
const CURRENT_RELEASES = 4;
/** An old version must clear this many downloads a week to be called an outlier, so a quiet week cannot trigger it. */
const OUTLIER_FLOOR = 100;

export type Range = { low: number; high: number };

export type PackageEstimate = {
  /** Every version npm has published (stable ones), including those nobody downloaded last week. */
  versions: number;
  /** Downloads of all versions last week. */
  total: number;
  /** What mirrors, scanners and crawlers add: every version gets a few downloads a week whether or not anyone wants it. */
  noise: Range;
  /** An old version that out-downloads every current release in the same week, which people do not do. */
  outlier: { version: string; downloads: number; removed: number } | null;
  /** Installs left over once the noise and the outlier are taken out. */
  organic: Range;
};

export type UsageEstimate = {
  react: PackageEstimate;
  mcp: PackageEstimate | null;
  developers: Range;
  designers: Range;
  /** The two added together, less the overlap. */
  people: Range;
};

const sum = (rows: VersionRow[]) => rows.reduce((n, r) => n + r.downloads, 0);

/** `rows` is every stable version, newest first. */
export function estimatePackage(rows: VersionRow[]): PackageEstimate | null {
  if (rows.length < CURRENT_RELEASES + 5) return null; // too few old versions to measure a floor from

  const current = rows.slice(0, CURRENT_RELEASES);
  const old = rows.slice(CURRENT_RELEASES);
  const sorted = old.map((r) => r.downloads).sort((a, b) => a - b);
  const quantile = (p: number) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
  const median = quantile(0.5);

  // The middle half of the old versions, times every version published: what the background adds across the board.
  const noise = { low: quantile(0.25) * rows.length, high: quantile(0.75) * rows.length };

  const topCurrent = Math.max(...current.map((r) => r.downloads));
  const top = old.reduce((a, b) => (b.downloads > a.downloads ? b : a));
  const outlier =
    top.downloads > Math.max(topCurrent, OUTLIER_FLOOR)
      ? { version: top.version, downloads: top.downloads, removed: top.downloads - median }
      : null;

  const total = sum(rows);
  const taken = outlier?.removed ?? 0;
  return {
    versions: rows.length,
    total,
    noise,
    outlier,
    organic: { low: Math.max(0, total - noise.high - taken), high: Math.max(0, total - noise.low - taken) },
  };
}

const round = (n: number, step: number) => Math.round(n / step) * step;

export function estimateUsage(reactRows: VersionRow[], mcpRows: VersionRow[] | null, figmaUsers: number): UsageEstimate | null {
  const react = estimatePackage(reactRows);
  if (!react) return null;

  const developers = {
    low: react.organic.low / INSTALLS_PER_DEVELOPER.high,
    high: react.organic.high / INSTALLS_PER_DEVELOPER.low,
  };
  const designers = { low: figmaUsers * FIGMA_ACTIVE_SHARE.low, high: figmaUsers * FIGMA_ACTIVE_SHARE.high };
  const people = {
    low: (developers.low + designers.low) * (1 - OVERLAP),
    high: (developers.high + designers.high) * (1 - OVERLAP),
  };

  return {
    react,
    mcp: mcpRows ? estimatePackage(mcpRows) : null,
    developers: { low: round(developers.low, 5), high: round(developers.high, 5) },
    designers: { low: round(designers.low, 5), high: round(designers.high, 5) },
    people: { low: round(people.low, 10), high: round(people.high, 10) },
  };
}
