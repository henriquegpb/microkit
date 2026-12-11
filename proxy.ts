import { track } from "@vercel/analytics/server";
import { NextResponse } from "next/server";
import type { NextFetchEvent, NextRequest } from "next/server";

/*
 * Counts the registry items the shadcn CLI fetches.
 *
 * `npx shadcn@latest add @microkit/<id>` downloads `/r/<id>.json`, so a fetch of
 * that file is the closest thing to an install the site can see. The copy
 * buttons only count people who copied a command on the site; this also counts
 * installs from the README, from llms.txt and from the agent skill, which never
 * open the site.
 *
 * The file is still served from `public/r` as a static asset. This only records
 * the request and lets it through, and the event is sent after the response
 * through `waitUntil`, so the CLI never waits on analytics.
 *
 * `client` separates the CLI from people opening the JSON in a browser and from
 * crawlers. It is a coarse bucket read from the user agent, never the agent
 * string itself.
 */
const ITEM_RE = /^\/r\/([a-z0-9-]+)\.json$/;

function clientOf(userAgent: string) {
  if (/node|undici|bun|deno|axios|got\b/i.test(userAgent)) return "cli";
  if (/bot|crawl|spider|slurp|preview/i.test(userAgent)) return "bot";
  if (/mozilla/i.test(userAgent)) return "browser";
  return "other";
}

export function proxy(request: NextRequest, event: NextFetchEvent) {
  const component = request.nextUrl.pathname.match(ITEM_RE)?.[1];
  // registry.json is the index every directory crawls, not an install.
  if (component && component !== "registry") {
    event.waitUntil(
      track(
        "Registry item fetched",
        { component, client: clientOf(request.headers.get("user-agent") ?? "") },
        { request },
      ).catch(() => {}),
    );
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/r/:path*",
};
