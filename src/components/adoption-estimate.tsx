import type { Range, UsageEstimate } from "@/lib/adoption-estimate";
import { FIGMA_ACTIVE_SHARE, INSTALLS_PER_DEVELOPER, OVERLAP } from "@/lib/adoption-estimate";

const nf = new Intl.NumberFormat("en-US");
const n = (v: number) => nf.format(Math.round(v));
const span = (r: Range) => `${n(r.low)} to ${n(r.high)}`;

function Row({ label, value, note, strong }: { label: string; value: string; note: string; strong?: boolean }) {
  return (
    <div className="grid gap-1 border-t border-line-subtle py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:gap-6">
      <div>
        <p className={strong ? "font-semibold text-ink" : "text-ink"}>{label}</p>
        <p className={`mt-0.5 tabular-nums ${strong ? "text-lg font-semibold text-ink" : "text-ink-muted"}`}>{value}</p>
      </div>
      <p className="text-sm text-ink-muted">{note}</p>
    </div>
  );
}

/**
 * The page's estimate of real usage, with every step of the arithmetic on show. The numbers come from
 * src/lib/adoption-estimate.ts; the words here only describe what that file does, so change them together.
 */
export function AdoptionEstimate({
  estimate,
  figmaUsers,
  figmaAsOf,
}: {
  estimate: UsageEstimate | null;
  figmaUsers: number;
  figmaAsOf: string;
}) {
  if (!estimate) {
    return (
      <section className="mt-12 rounded-xl border border-dashed border-line-subtle p-6 text-sm text-ink-muted">
        The estimate of real usage needs npm&rsquo;s per-version numbers, which didn&rsquo;t answer just now. It comes back within the hour.
      </section>
    );
  }

  const { react, mcp, developers, designers, people } = estimate;
  const pct = (v: number) => `${Math.round(v * 100)}%`;
  const figmaDate = new Date(`${figmaAsOf}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

  return (
    <section className="mt-12">
      <div className="rounded-xl border border-line-subtle p-6">
        <p className="text-sm text-ink-muted">Estimated people actively using SakaniUI</p>
        <p className="mt-1 text-4xl font-semibold tracking-tight text-ink tabular-nums">
          About {n(people.low)} to {n(people.high)}
        </p>
        <p className="mt-3 max-w-2xl text-sm text-ink-muted">
          An estimate, not a count. Nobody can count this from public data, so the steps below show how it was reached: two parts
          are measured from the numbers above, and two are judgment calls, marked as guesses so you can disagree with them.
        </p>
      </div>

      <div className="mt-6">
        <h2 className="mb-1 text-lg font-semibold text-ink">How this estimate is made</h2>
        <p className="mb-2 text-sm text-ink-muted">Developers, from npm (last week):</p>

        <Row
          label="React downloads last week"
          value={n(react.total)}
          note={`Every download npm counted across all ${react.versions} versions of @sakaniui/react.`}
        />
        <Row
          label="Take out the background noise"
          value={`− ${span(react.noise)}`}
          note={`Mirrors, scanners and crawlers fetch every version, even 0.1.0, a few times a week. The middle half of the old versions got ${n(react.noise.low / react.versions)} to ${n(react.noise.high / react.versions)} downloads each, times ${react.versions} versions. Measured.`}
        />
        <Row
          label="Take out an outlier"
          value={react.outlier ? `− ${n(react.outlier.removed)}` : "none this week"}
          note={
            react.outlier
              ? `Version ${react.outlier.version} was downloaded ${n(react.outlier.downloads)} times, more than any current release. People install the latest version, not an old one, so this looks like one automated source. If it were real use the estimate would be higher. Measured, but a judgment call.`
              : "No old version out-downloaded the current releases, so nothing was removed."
          }
        />
        <Row
          label="Installs left over"
          value={span(react.organic)}
          note="What is left looks like people and their build pipelines. Still installs, not people: one developer causes several."
          strong
        />
        <Row
          label={`Divide by ${INSTALLS_PER_DEVELOPER.low} to ${INSTALLS_PER_DEVELOPER.high} installs per developer per week`}
          value={`${span(developers)} developers or projects`}
          note="Guess. A developer installs on a laptop, again in CI, and teammates install too. The real figure varies by team; this is the number that moves the answer most."
          strong
        />

        <p className="mb-2 mt-8 text-sm text-ink-muted">Designers, from Figma:</p>
        <Row
          label="Figma community users"
          value={n(figmaUsers)}
          note={`Anyone who opened or duplicated the file, read by hand from the Community page on ${figmaDate}. A real number, but many people open a file once and leave.`}
        />
        <Row
          label={`Keep ${pct(FIGMA_ACTIVE_SHARE.low)} to ${pct(FIGMA_ACTIVE_SHARE.high)} as active`}
          value={`${span(designers)} designers`}
          note="Guess. The share of those users who actually work in the file."
          strong
        />

        <p className="mb-2 mt-8 text-sm text-ink-muted">Together:</p>
        <Row
          label={`Add them, less about ${pct(OVERLAP)} for overlap`}
          value={`${span(people)} people`}
          note="Guess on the overlap: someone who both builds and designs is counted twice. Rounded to the nearest ten."
          strong
        />
      </div>

      {mcp && (
        <p className="mt-4 max-w-2xl text-sm text-ink-muted">
          The MCP server tells a similar story and is not added in, because the same people use it: after the same noise
          removal it had about {span(mcp.organic)} installs last week.
        </p>
      )}

      <p className="mt-4 max-w-2xl text-sm text-ink-muted">
        What this cannot tell you: how many of the lifetime downloads are real (npm gives per-version numbers only for the last
        week), whether the recent fall from several thousand downloads a week is people leaving or bots stopping, and anything
        about private projects. If you use SakaniUI and are not in these numbers, that is expected.
      </p>
    </section>
  );
}
