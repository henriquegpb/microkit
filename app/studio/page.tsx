"use client";

import dynamic from "next/dynamic";

/* The Studio reads its recipe from the URL hash and compiles in the browser, so it never renders on the server. */
const Studio = dynamic(() => import("./studio"), { ssr: false, loading: () => <div className="st-studio-loading" /> });

export default function StudioPage() {
  return <Studio />;
}
