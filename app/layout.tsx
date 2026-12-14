import type { Metadata, Viewport } from "next";
import { SiteAnalytics } from "../components/site-analytics";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import {
  OPEN_GRAPH_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  SOCIAL_DESCRIPTION,
  SOCIAL_TITLE,
  TWITTER_IMAGE,
} from "./site-metadata";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  /*
   * Written the way somebody with the problem searches, not the way the product
   * describes itself. Nobody types "microinteraction library for product
   * interfaces"; they type "css button hover animation" or ask an assistant for
   * a copy-paste animated button.
   *
   * Every phrase here is something the catalog actually contains — buttons,
   * hover and click effects, tabs, an input. No toggles, modals or carousels:
   * bringing in traffic for an interaction that is not on the site costs the
   * visitor a click and the site a bounce.
   */
  keywords: [
    "copy paste microinteractions",
    "css hover effects",
    "tailwind micro animations",
    "react button hover animation",
    "css button animation",
    "animated button component react",
    "microinteractions library",
    "copy paste react components",
    "tailwind hover effects",
    "animated tabs react",
    "css sliding underline tabs",
    "animated input focus css",
    "free ui interactions",
  ],
  applicationName: SITE_NAME,
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "technology",
  alternates: {
    canonical: "/",
    /*
     * The feed is announced in the head rather than only linked in the footer,
     * because that is where a reader looks for it: pasting the site's own URL
     * into an RSS client is the way most people subscribe, and it only works if
     * the page says where the feed is.
     */
    types: {
      "application/rss+xml": [{ url: "/feed.xml", title: `${SITE_NAME} — new interactions` }],
    },
  },
  openGraph: {
    type: "website",
    url: "/",
    title: SOCIAL_TITLE,
    description: SOCIAL_DESCRIPTION,
    siteName: SITE_NAME,
    locale: "en_US",
    images: [OPEN_GRAPH_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SOCIAL_TITLE,
    description: SOCIAL_DESCRIPTION,
    images: [TWITTER_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      {
        url: "/favicon-32x32.png?v=2",
        type: "image/png",
        sizes: "32x32",
      },
      {
        url: "/favicon-16x16.png?v=2",
        type: "image/png",
        sizes: "16x16",
      },
      {
        url: "/favicon.ico?v=2",
        type: "image/x-icon",
        sizes: "any",
      },
    ],
    shortcut: "/favicon.ico?v=2",
    apple: {
      url: "/apple-touch-icon.png?v=2",
      type: "image/png",
      sizes: "180x180",
    },
  },
};

export const viewport: Viewport = {
  /*
   * Os dois temas são declarados aqui para que os controles nativos — barras de
   * rolagem, campos de formulário, o fundo por baixo do overscroll — sigam o
   * tema junto com o CSS. `themeColor` fica com a cor do tema escuro, que é o
   * padrão do site; o navegador troca sozinho quando o outro é escolhido.
   */
  colorScheme: "dark light",
  themeColor: "#0b0c0e",
};

/*
 * Roda antes da primeira pintura, para que o tema já esteja certo no primeiro
 * frame. Sem isto o site pinta escuro e corrige depois da hidratação, que é
 * exatamente o flash que quem prefere claro enxerga toda vez que abre a página.
 *
 * Fica inline por isso mesmo: um arquivo externo chegaria tarde demais. É
 * deliberadamente pequeno e falha em silêncio — em janela privada, com o
 * armazenamento bloqueado, cai na preferência do sistema, e se nem isso
 * existir o site fica no escuro, que é o valor do `:root`.
 */
const NO_FLASH = `(function(){try{var t=localStorage.getItem("microkit-theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}document.documentElement.dataset.theme=t}catch(e){}})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      // O script abaixo escreve este atributo antes da hidratação, de propósito.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: NO_FLASH }} />
      </head>
      <body className="min-h-full flex flex-col">{children}<SiteAnalytics /></body>
    </html>
  );
}
