import type { Metadata } from "next";
import { OPEN_GRAPH_IMAGE, SITE_NAME, TWITTER_IMAGE } from "../site-metadata";

const title = "Studio";
const description =
  "Build a microinteraction from blocks, watch it run step by step, and copy the React component it makes.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/studio" },
  openGraph: {
    type: "website",
    url: "/studio",
    title: `${title} | ${SITE_NAME}`,
    description,
    siteName: SITE_NAME,
    locale: "en_US",
    images: [OPEN_GRAPH_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | ${SITE_NAME}`,
    description,
    images: [TWITTER_IMAGE],
  },
};

export default function StudioLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
