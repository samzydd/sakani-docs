"use client";

import { Analytics as VercelAnalytics } from "@vercel/analytics/next";

/**
 * Vercel Web Analytics: page views and referrers, no cookies, no personal data, nothing that follows a visitor across sites.
 * Only counts on Vercel deployments (it does nothing on localhost), and only once Web Analytics is switched on for the project.
 *
 * /embed/* pages are the small live demos shown inside cards on the homepage. Counting them would add a "visit" for every
 * homepage view, so they are dropped here.
 */
export function Analytics() {
  return <VercelAnalytics beforeSend={(event) => (new URL(event.url).pathname.startsWith("/embed") ? null : event)} />;
}
