"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/*
 * Every event carries the page URL, and a Studio URL carries the whole recipe in
 * its fragment, typed text included. Fragments never reach a server anyway, so
 * dropping them keeps analytics to the page alone.
 */
const withoutFragment = (event: BeforeSendEvent): BeforeSendEvent => ({ ...event, url: event.url.split("#")[0] });

export function SiteAnalytics() {
  return <Analytics beforeSend={withoutFragment} />;
}
