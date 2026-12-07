"use client";

import { useEffect } from "react";

// Starts the service worker (public/sw.js), which keeps copies of the app
// on the phone so it also works offline. Only on the real (built) app:
// while developing, saved copies would hide the changes being made.
export default function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then(() => navigator.serviceWorker.ready)
      // Ask it to refresh its copies (it does so at most every 12 hours)
      .then((registration) => registration.active?.postMessage("update"))
      .catch(() => {
        // No offline copies this time; the app still works online
      });
  }, []);

  return null;
}
