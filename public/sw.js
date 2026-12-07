// The service worker: a small helper the browser runs in the background
// once the app has been opened. It keeps copies of the app's pages, word
// lists and pictures on the phone, so the app also works offline.
//
// How each kind of file is handled:
// - Pages: from the internet first (always the newest version); the
//   saved copy is only used when offline.
// - Word lists and fox pictures: the saved copy straight away (fast),
//   refreshed in the background for next time.
// - App code (/_next/static/…): these files never change (each new
//   version of the app gets new file names), so the saved copy is used.

const CACHE = "wortwerkstatt-v1";

// The pages to keep for offline use (plus a page for each lesson, see
// saveEverything)
const PAGES = [
  "/", "/lessons", "/practice", "/profile", "/welcome", "/study", "/review",
  "/lesson/all",
];

const MASCOT = [
  "celebrating", "encouraging", "head", "peeking",
  "presenting", "reading", "sleeping", "waving",
].map((pose) => `/mascot/fox-${pose}.webp`);

// Download and save everything the app needs: the pages, the code files
// they use, the word lists and the pictures. Also removes old code
// files from earlier versions of the app.
async function saveEverything() {
  const cache = await caches.open(CACHE);
  const codeFiles = new Set();

  // The list of lessons (lessons.json), for the lesson pages and files
  const indexResponse = await fetch("/data/lessons.json", { cache: "no-cache" });
  const index = await indexResponse.clone().json();
  await cache.put("/data/lessons.json", indexResponse);
  const lessonPages = index.lessons.map((lesson) => `/lesson/${lesson.lesson}`);

  for (const page of [...PAGES, ...lessonPages]) {
    const response = await fetch(page, { cache: "no-cache" });
    if (!response.ok) continue;
    const html = await response.clone().text();
    await cache.put(page, response);
    for (const match of html.matchAll(/\/_next\/static\/[^"'\s)\\]+/g)) {
      codeFiles.add(match[0]);
    }
  }

  // Fonts are named inside the style files, not in the pages
  for (const file of [...codeFiles]) {
    if (!file.endsWith(".css")) continue;
    const css = await (await fetch(file)).text();
    for (const match of css.matchAll(/\/_next\/static\/media\/[^"'\s)]+/g)) {
      codeFiles.add(match[0]);
    }
  }

  for (const file of codeFiles) {
    if (!(await cache.match(file))) await cache.add(file).catch(() => {});
  }

  // Word lists and pictures: only the missing ones (saved ones refresh
  // themselves when they are used, see below)
  const files = [
    ...index.lessons.map((lesson) => `/data/${lesson.file}`),
    ...MASCOT,
  ];
  for (const file of files) {
    if (!(await cache.match(file))) await cache.add(file);
  }

  // Remove code files from older versions of the app
  for (const request of await cache.keys()) {
    const path = new URL(request.url).pathname;
    if (path.startsWith("/_next/static/") && !codeFiles.has(path)) {
      await cache.delete(request);
    }
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    saveEverything().then(() =>
      caches.open(CACHE).then((cache) =>
        cache.put("/last-update", new Response(String(Date.now())))
      )
    )
  );
  self.skipWaiting(); // start working straight away
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// The app sends "update" each time it opens, so the saved copies follow
// new versions of the app. To save mobile data, this runs at most once
// every 12 hours (the time of the last update is saved in the cache too).
const UPDATE_EVERY = 12 * 60 * 60 * 1000;

async function updateIfDue() {
  const cache = await caches.open(CACHE);
  const last = await cache.match("/last-update");
  if (last && Date.now() - Number(await last.text()) < UPDATE_EVERY) return;
  await saveEverything();
  await cache.put("/last-update", new Response(String(Date.now())));
}

self.addEventListener("message", (event) => {
  if (event.data === "update") event.waitUntil(updateIfDue().catch(() => {}));
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Only this app's own files (not other websites), and only reading
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // Pages: internet first, saved copy when offline
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE);
        return (
          (await cache.match(url.pathname)) ??
          (await cache.match("/")) ??
          Response.error()
        );
      })
    );
    return;
  }

  // App code: saved copy (never changes), otherwise download and save
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const saved = await cache.match(request);
        if (saved) return saved;
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      })
    );
    return;
  }

  // Word lists and pictures: saved copy straight away, refreshed in the
  // background
  if (
    url.pathname.startsWith("/data/") ||
    url.pathname.startsWith("/mascot/") ||
    url.pathname.startsWith("/icons/")
  ) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const saved = await cache.match(url.pathname);
        const fresh = fetch(request)
          .then((response) => {
            if (response.ok) cache.put(url.pathname, response.clone());
            return response;
          })
          .catch(() => saved);
        return saved ?? fresh;
      })
    );
  }
});
