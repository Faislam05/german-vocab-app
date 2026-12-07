import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces } from "next/font/google";
import ServiceWorker from "@/components/ServiceWorker";
import "./globals.css";

// Two fonts (see "Design" in PROJECT_CONTEXT.md):
// - Figtree: everything in the interface (buttons, labels, sentences)
// - Fraunces: screen titles and the German word on the cards
//   (class "font-serif")
const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WortWerkstatt",
  description: "German vocabulary flashcards, lesson by lesson.",
  // On iPhone, "Add to Home Screen" opens it full screen like an app
  // (the icon is src/app/apple-icon.png, the rest is in manifest.ts)
  appleWebApp: {
    capable: true,
    title: "WortWerkstatt",
    statusBarStyle: "default",
  },
};

// The colour of the phone's status bar (time, battery): the page colour
export const viewport: Viewport = {
  themeColor: "#fbfbf8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${figtree.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
