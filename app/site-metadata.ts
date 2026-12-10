import { interactions } from "../content/interactions/catalog";

export const SITE_URL = "https://microkit.co";
export const REPO_URL = "https://github.com/henriquegpb/microkit";

/** The agent skill's install command and the README section that explains it. */
export const SKILL_INSTALL_COMMAND = "npx skills add henriquegpb/microkit";
export const SKILL_DOCS_URL = `${REPO_URL}#use-with-your-coding-agent`;
export const SKILL_SOURCE_URL = `${REPO_URL}/tree/main/plugins/microkit/skills/microinteraction-polish`;
export const SITE_NAME = "MicroKit UI";

/**
 * How the shadcn CLI addresses one interaction.
 *
 * `@microkit` resolves for everybody: the registry is in shadcn's open source
 * index, so the CLI looks the namespace up and writes it into the reader's
 * `components.json` on first use. No configuration, and nothing to paste but
 * the name of the component they want.
 *
 * The full URL below still works and needs no index at all. It is the fallback
 * worth knowing about — for a pinned CLI older than the listing, or for anyone
 * who would rather not have a namespace added to their config.
 */
export const registryItemAddress = (id: string) => `@microkit/${id}`;
export const registryItemUrl = (id: string) => `${SITE_URL}/r/${id}.json`;

/**
 * Where the namespace is listed, for anyone who wants to check.
 *
 * The `#:~:text=` is a text fragment: the browser finds "@microkit" on the page
 * and scrolls it into view, which matters because the directory runs to 35 pages
 * of ten and the entry sits mid-page. It is also why the deep link is text and
 * not an `#id` — the cards carry no ids to anchor to.
 *
 * Two things to know. The list is client-rendered, so the scroll lands a beat
 * after paint rather than instantly. And a browser without text-fragment support
 * ignores the fragment and opens page 16 at the top, which is the old behaviour
 * and still correct — the link degrades rather than breaking.
 */
export const REGISTRY_DIRECTORY_URL =
  "https://ui.shadcn.com/docs/directory?page=16#:~:text=%40microkit";
export const REGISTRY_INDEX_URL = "https://ui.shadcn.com/r/registries.json";

/**
 * The four ways to run a one-off npm binary, in the order a reader scans for
 * their own. The CLI is never installed as a dependency — it copies files and
 * exits — so every one of these is a `dlx`-style invocation.
 */
export const PACKAGE_MANAGERS = ["npm", "pnpm", "yarn", "bun"] as const;
export type PackageManager = (typeof PACKAGE_MANAGERS)[number];

const RUNNER: Record<PackageManager, string> = {
  npm: "npx",
  pnpm: "pnpm dlx",
  yarn: "yarn dlx",
  bun: "bunx --bun",
};

/** The runner alone, for surfaces that render the command in parts. */
export const registryRunner = (manager: PackageManager) => RUNNER[manager];

export function registryInstallCommand(id: string, manager: PackageManager) {
  return `${RUNNER[manager]} shadcn@latest add ${registryItemAddress(id)}`;
}

/**
 * Two strings the home page renders and the JSON-LD repeats.
 *
 * They live here rather than inline in the JSX because the rule for structured
 * data is that every field has to be something the page also says in words. The
 * only way that stays true as the copy is edited is for both to read the same
 * constant.
 */
export const HERO_DESCRIPTION =
  "A component library for developers who care about every interaction.";
export const GALLERY_HEADING = "Explore micro interactions";

/**
 * A component page's title, in the words somebody types.
 *
 * "Sliding Send Button" is what the interaction is called in this repository
 * and is not a phrase anybody searches for. `framework` and `type` are already
 * on the page — the eyebrow above the title reads "{category} • {framework}"
 * and the card meta carries the type — so appending them adds the query
 * ("css hover animation", "react click animation") without adding a claim.
 *
 * Derived rather than authored per component: forty-two hand-written titles is
 * forty-two things to forget when the forty-third lands.
 */
export function componentTitle(item: {
  name: string;
  framework: string;
  type: string;
}) {
  return `${item.name} — ${item.framework} ${item.type.toLowerCase()} animation`;
}

export function componentDescription(item: { description: string }) {
  return `${item.description} Free copy-paste code in TypeScript, JavaScript, CSS and Tailwind.`;
}

/**
 * The two framework routes.
 *
 * Framework and not category: the catalog splits 33 CSS / 9 React, while the
 * categories split 35 / 6 / 1 — one category holds nearly everything and
 * another holds a single interaction, which makes for one page that duplicates
 * the index and two that are too thin to deserve a URL. "css hover effects" is
 * also a phrase people search; "click feedback components" is not.
 */
export const FRAMEWORK_ROUTES = ["react", "css"] as const;
export type FrameworkRoute = (typeof FRAMEWORK_ROUTES)[number];

export const frameworkLabel = (route: FrameworkRoute) =>
  route === "react" ? "React" : "CSS";

export function frameworkHeading(route: FrameworkRoute) {
  return `${frameworkLabel(route)} microinteractions`;
}

export function frameworkTitle(route: FrameworkRoute, count: number) {
  return route === "react"
    ? `${count} React animated button components`
    : `${count} CSS hover effects & button animations`;
}

export function frameworkDescription(route: FrameworkRoute, count: number) {
  return route === "react"
    ? `${count} copy-paste React microinteractions: animated buttons, tabs and hover effects, each with a live preview and TypeScript, JavaScript and Tailwind code.`
    : `${count} copy-paste CSS microinteractions: button hover effects, animated links and focus states, each with a live preview and plain CSS or Tailwind code.`;
}

/*
 * The `/components` index.
 *
 * Same rule as above: the heading and the paragraph below it are constants
 * because the CollectionPage schema names them, and because the page's whole
 * job is to be the one place where every component is reachable by a link whose
 * text is the component's own name. If the copy and the schema can drift, the
 * page stops being a reliable description of itself.
 *
 * The title is written in the words somebody types, and stays short enough that
 * appending "| MicroKit UI" still fits in a result.
 */
export const COMPONENTS_INDEX_HEADING = "All components";
export const COMPONENTS_INDEX_TITLE = `All ${interactions.length} components — buttons, tabs and inputs`;
export const COMPONENTS_INDEX_DESCRIPTION = `Every MicroKit UI microinteraction in one list: ${interactions.length} animated buttons, hover effects, tabs and inputs, each with a live preview and copy-paste React, CSS and Tailwind code.`;

/*
 * Two registers, deliberately.
 *
 * `SITE_TITLE` and `SITE_DESCRIPTION` are the only text a search engine or an
 * assistant sees before deciding whether this page answers the question, so
 * they are written in the words somebody types — "copy-paste microinteractions",
 * "css hover effects" — and they name what is actually in the catalog. The
 * count is read from the catalog so the sentence cannot drift from the grid.
 *
 * `SOCIAL_*` keeps the brand voice, because by the time somebody sees a card
 * they arrived through a person rather than a query. These two strings are also
 * what the generated OG image renders, so they are the ones that must not move
 * without someone looking at the picture.
 */
export const SITE_TITLE =
  "MicroKit UI - Copy-paste React & CSS microinteractions";
export const SITE_DESCRIPTION = `${interactions.length} free copy-paste microinteractions for React, CSS and Tailwind — animated buttons, hover effects, tabs and inputs. No package to install, MIT licensed.`;

export const SOCIAL_TITLE = "MicroKit UI - Microinteractions for developers";
export const SOCIAL_DESCRIPTION =
  "Copy-paste microinteractions for modern product interfaces.";
export const SOCIAL_IMAGE_ALT =
  "MicroKit UI - Copy-paste microinteractions for modern product interfaces";

export const OPEN_GRAPH_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: SOCIAL_IMAGE_ALT,
};

export const TWITTER_IMAGE = {
  url: "/twitter-image",
  alt: SOCIAL_IMAGE_ALT,
};
