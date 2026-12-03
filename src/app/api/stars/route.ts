import { GITHUB_URL } from "@/lib/site";

/**
 * The star count, asked of GitHub once an hour by the server and shared by every visitor.
 *
 * The browser asks GitHub directly first (so the number is live), but GitHub gives an anonymous caller
 * only 60 requests an hour per IP. On a shared network (an office, a carrier) that runs out and the
 * header showed no stars at all. This route is the fallback: the CDN caches it, so one request an hour
 * answers everyone. Set GITHUB_TOKEN to lift the server's own limit.
 */
export const dynamic = "force-dynamic";

const API = `https://api.github.com/repos/${GITHUB_URL.replace("https://github.com/", "")}`;

export async function GET() {
  try {
    const res = await fetch(API, {
      headers: {
        Accept: "application/vnd.github+json",
        ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
      },
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as { stargazers_count?: unknown };
    if (typeof data.stargazers_count !== "number") throw new Error("no count");
    return Response.json(
      { count: data.stargazers_count },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
    );
  } catch {
    return Response.json({ count: null }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
