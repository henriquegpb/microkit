import type { Metadata } from "next";
import Link from "next/link";
import { REPO_URL, SITE_NAME, SITE_URL } from "../site-metadata";

const title = "Privacy";
const description =
  "What MicroKit UI's website, agent skill and Claude Code plugin collect: no accounts, no cookies, no personal data.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { type: "website", url: "/privacy", title: `${title} | ${SITE_NAME}`, description, siteName: SITE_NAME, locale: "en_US" },
};

/*
 * The privacy policy the Claude plugin directory links to. It describes what
 * the skill and the site do today; change it in the same commit as anything
 * that changes what either one collects.
 */
export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <Link className="legal-back" href="/">← {SITE_NAME}</Link>
      <h1>Privacy</h1>
      <p className="legal-updated">Last updated December 14, 2026</p>

      <h2>The agent skill and Claude Code plugin</h2>
      <p>
        The MicroKit skill is a set of instructions and a component catalog that run inside your own coding agent.
        It has no server of its own, collects no personal data and sends nothing about you or your project to MicroKit.
      </p>
      <p>
        When your agent installs a component, the shadcn CLI downloads that component&apos;s file from{" "}
        <code>{SITE_URL.replace("https://", "")}/r/</code>. The request names the component and nothing else: no
        project code, no credentials, no personal data. The site is hosted on Vercel, which keeps standard request
        logs, such as IP address and user agent, under{" "}
        <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noreferrer">its own privacy policy</a>.
      </p>
      <p>
        If you install the skill with <code>npx skills</code>, that CLI reports an anonymous install count to
        skills.sh, which Vercel runs. MicroKit does not receive that data.
      </p>

      <h2>The website</h2>
      <p>
        {SITE_URL.replace("https://", "")} counts page views and a few events, such as copying an install command, with
        Vercel Web Analytics, which uses no cookies and does not identify you.
      </p>
      <p>
        What you build in the Studio lives in the page address, after the <code>#</code>, which browsers never send to a
        server, and it is removed from every analytics event. Studio events record only which blocks, triggers and
        presets are used, never text you type.
      </p>
      <p>
        Your favorites, theme and sidebar choice are saved in your browser&apos;s local storage and never leave your
        device. There are no accounts and no ads, and no data is sold or shared.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this page go to the <a href={`${REPO_URL}/issues`} target="_blank" rel="noreferrer">issue tracker</a>.
      </p>
    </main>
  );
}
