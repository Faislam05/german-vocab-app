import type { MetadataRoute } from "next";

// The app's "ID card" for phones (Progressive Web App): its name, icon
// and colours, used when it is added to the home screen. Next.js serves
// it at /manifest.webmanifest.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WortWerkstatt",
    short_name: "WortWerkstatt",
    description: "German vocabulary flashcards, lesson by lesson.",
    start_url: "/",
    // Opens full screen, like an app (no browser address bar)
    display: "standalone",
    // Studied with the phone upright
    orientation: "portrait",
    // The page colour (paper), shown while the app opens
    background_color: "#fbfbf8",
    theme_color: "#fbfbf8",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      // Android crops icons into shapes (circle, squircle, …); this one
      // has more space around the fox so nothing gets cut off
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
