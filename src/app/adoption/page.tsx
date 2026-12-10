import { AdoptionEstimate } from "@/components/adoption-estimate";
import { AdoptionView } from "@/components/adoption-view";
import { getAdoption } from "@/lib/adoption";
import { GITHUB_URL } from "@/lib/site";

export const metadata = {
  title: "Adoption",
  description:
    "How much SakaniUI is used: npm downloads of the React library and the MCP server, the versions people install, and GitHub stars. Public, live, and honest about what the numbers mean.",
};

/**
 * Rendered per request but fed by the data cache: each source is asked of npm or GitHub at most once an hour
 * (see src/lib/adoption.ts), so a source that is down at build time cannot freeze a dash into a static page.
 */
export const dynamic = "force-dynamic";

export default async function AdoptionPage() {
  const data = await getAdoption();
  const updated = new Date(data.updatedAt).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });

  return (
    <main className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Adoption</h1>
        <p className="mt-3 text-ink-muted">
          How much SakaniUI is being used, from public npm, GitHub and Figma numbers. Nothing on this site follows you: visits
          are counted with Vercel Web Analytics, which sets no cookies and keeps no personal data.
        </p>
        <p className="mt-2 text-sm text-ink-subtle">Refreshed hourly. Last read {updated} UTC.</p>
      </div>

      <AdoptionView data={data} />

      <AdoptionEstimate estimate={data.estimate} figmaUsers={data.figma.users} figmaAsOf={data.figma.asOf} />

      <section className="mt-12 max-w-2xl">
        <h2 className="text-lg font-semibold text-ink">How to read these numbers</h2>
        <ul className="mt-3 space-y-3 text-sm text-ink-muted">
          <li>
            <strong className="font-medium text-ink">Downloads are not users.</strong> npm counts every install: CI runs,
            mirrors, caches that refetch, bots, and one person installing on three machines. The real number of people using
            SakaniUI is lower, and no public source can tell us by how much.
          </li>
          <li>
            <strong className="font-medium text-ink">Read the trend, not the total.</strong> The 13-week charts are more
            honest than any single figure, because the noise is roughly constant.
          </li>
          <li>
            <strong className="font-medium text-ink">Release weeks spike.</strong> A new version makes every CI pipeline that
            tracks <code className="rounded bg-muted px-1 py-0.5 text-xs">latest</code> fetch it again, so the line rises
            after each release without new people arriving.
          </li>
          <li>
            <strong className="font-medium text-ink">Projects and Figma users are the closest to real people.</strong> A project
            that imports the package or copies its code, or a designer who duplicated the Figma file, did it on purpose. Both are small, honest
            numbers: the project count comes from GitHub code search, checked by hand, and only sees public repositories, so
            private use is invisible. GitHub&rsquo;s own &ldquo;Dependents&rdquo; list shows fewer because it only counts
            repos whose manifest it has indexed.
          </li>
          <li>
            <strong className="font-medium text-ink">Stars are interest, not use.</strong> They are shown because people look
            for them, not because they measure adoption.
          </li>
        </ul>
        <p className="mt-6 text-sm text-ink-muted">
          Sources:{" "}
          <a className="underline underline-offset-2 hover:text-ink" href="https://www.npmjs.com/package/@sakaniui/react" target="_blank" rel="noreferrer">
            npm
          </a>{" "}
          (the public downloads API),{" "}
          <a className="underline underline-offset-2 hover:text-ink" href={GITHUB_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>{" "}
          (the public repository API and code search), and the{" "}
          <a className="underline underline-offset-2 hover:text-ink" href="https://www.figma.com/community/file/1661001585975776295" target="_blank" rel="noreferrer">
            Figma Community page
          </a>{" "}
          (Figma blocks automated reads, so that number is checked by hand and dated).
        </p>
      </section>
    </main>
  );
}
