import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";

const dmSans = localFont({
  src: [
    {
      path: "../fonts/DMSans_400Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/DMSans_700Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-dm-sans",
  display: "swap",
});

const fraunces = localFont({
  src: [
    {
      path: "../fonts/Fraunces_700Bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../fonts/Fraunces_700Bold_Italic.ttf",
      weight: "700",
      style: "italic",
    },
  ],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Origemus Decision Lab — Open Systems. Finite Resources. Better Decisions.",
    template: "%s · Origemus Decision Lab",
  },
  description:
    "Origemus Decision Lab: Open Systems. Finite Resources. Better Decisions. Independent research initiative in game theory, artificial intelligence, optimization, and complex decision systems.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-origemus="light"
      data-scroll-behavior="smooth"
      className={`${dmSans.variable} ${fraunces.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var d=document.documentElement,t=localStorage.getItem("origemus_theme"),l=localStorage.getItem("origemus_lang"),s=localStorage.getItem("origemus_splash_disabled");if(t==="dark"||t==="light"){d.setAttribute("data-theme",t);d.setAttribute("data-origemus",t)}if(l==="tr"||l==="en"){d.setAttribute("lang",l)}if(s==="1"){d.setAttribute("data-splash","off")}}catch(e){}})()`,
          }}
        />
      </head>
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
