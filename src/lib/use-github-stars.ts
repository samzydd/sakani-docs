"use client";

import { useSyncExternalStore } from "react";
import { GITHUB_URL } from "@/lib/site";

/**
 * The repository's live star count, straight from the GitHub API.
 *
 * The browser asks GitHub itself (its CORS headers allow it), so every visitor sees the current
 * number rather than whatever the last deploy saw, and the 60 requests an hour GitHub gives an
 * anonymous caller are the visitor's own, not shared across the site. One store serves every
 * badge on the page: a single request, then a refresh every ten minutes while the tab is visible and
 * whenever it becomes visible again. A failed request (offline, rate limited) falls back to the site's
 * own cached /api/stars, then keeps the last number; before the first answer there is no number, so nothing wrong is ever shown.
 */

const API = `https://api.github.com/repos/${GITHUB_URL.replace("https://github.com/", "")}`;
/**
 * Every ten minutes, not every minute: GitHub gives an anonymous caller 60 requests an hour, so a minute-by-minute refresh
 * spent the whole allowance on one open tab and left nothing for a reload, a second tab or anything else on the same
 * network, which is how the count went missing. Stars change slowly; six checks an hour is plenty.
 */
const REFRESH_MS = 600_000;
const CACHE_KEY = "sakaniui:github-stars";

let count: number | null = null;
let fetchedAt = 0;
let timer: ReturnType<typeof setInterval> | undefined;
let inFlight = false;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

function readCache() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as { count?: unknown; at?: unknown };
    if (typeof parsed.count === "number" && typeof parsed.at === "number") {
      count = parsed.count;
      fetchedAt = parsed.at;
    }
  } catch { /* storage blocked or corrupt: fetch instead */ }
}

/** GitHub first, for a live number; our own cached route when GitHub refuses (rate limit) or is unreachable. */
async function fetchCount(): Promise<number | null> {
  for (const [url, init, pick] of [
    [API, { headers: { Accept: "application/vnd.github+json" } }, (d: { stargazers_count?: unknown }) => d.stargazers_count],
    ["/api/stars", {}, (d: { count?: unknown }) => d.count],
  ] as const) {
    try {
      const res = await fetch(url, init);
      if (!res.ok) continue;
      const n = (pick as (d: unknown) => unknown)(await res.json());
      if (typeof n === "number") return n;
    } catch { /* try the next source */ }
  }
  return null;
}

async function refresh() {
  if (inFlight || Date.now() - fetchedAt < REFRESH_MS - 1000) return;
  inFlight = true;
  try {
    const next = await fetchCount();
    if (next === null) return;
    fetchedAt = Date.now();
    if (next !== count) { count = next; emit(); }
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ count, at: fetchedAt })); } catch { /* ignore */ }
  } finally {
    inFlight = false;
  }
}

const onVisible = () => { if (document.visibilityState === "visible") void refresh(); };

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    if (count === null) { readCache(); if (count !== null) emit(); }
    void refresh();
    timer = setInterval(() => { if (document.visibilityState === "visible") void refresh(); }, REFRESH_MS);
    document.addEventListener("visibilitychange", onVisible);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    }
  };
}

/** The star count, or null until GitHub has answered. */
export function useGithubStars(): number | null {
  return useSyncExternalStore(subscribe, () => count, () => null);
}

/** 90 -> "90", 1234 -> "1.2k". */
export function formatStars(n: number): string {
  if (n < 1000) return String(n);
  const k = n / 1000;
  return `${k >= 10 ? Math.round(k) : Math.round(k * 10) / 10}k`;
}
