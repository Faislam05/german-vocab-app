# German Vocab App — Project Context

## Purpose

This project is a German A1 vocabulary learning app based on textbook vocabulary.

The app should help the user learn vocabulary efficiently using:

- vocabulary cards
- German pronunciation
- example sentences
- progress tracking
- lesson-based study
- later spaced repetition

The project is currently a web app built with Next.js.

---

## Current Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- JSON vocabulary files
- Browser Speech Synthesis API
- localStorage
- Git
- GitHub
- Vercel (hosting)
- PWA (manifest + service worker)
- VS Code

The app runs locally using:

```bash
npm run dev
```

---

## Online (Vercel) and app on the phone (PWA)

- **Online:** https://wortwerkstatt.vercel.app (Vercel, free Hobby plan, project "wortwerk"). Every push to `main` on GitHub goes online by itself within about a minute. The first address, wortwerk-five.vercel.app, still works, but always use **wortwerkstatt**: progress is saved per address. (wortwerk.vercel.app belongs to someone else.) The name was chosen so it still fits when grammar and levels A2–C2 come later.
- **App name:** WortWerkstatt (browser tab, home-screen icon).
- **PWA** (installable app, works offline):
  - `src/app/manifest.ts`: name, colours, full screen, portrait, icons.
  - Icons: the fox head on highlighter yellow (#ffe066). `public/icons/` (192, 512, and a "maskable" 512 with more space around the fox, for Android's round icons), `src/app/apple-icon.png` (iPhone), `src/app/icon.png` (browser tab).
  - `public/sw.js`: the service worker. It saves the pages, the app code, the word lists and the fox pictures (about 2 MB), so the app works offline. Pages come from the internet first (always the newest version); word lists and pictures from the saved copy, refreshed in the background. It refreshes its copies at most every 12 hours. It reads `lessons.json`, so new lessons are saved automatically.
  - `src/components/ServiceWorker.tsx` starts it (only in the built app, not in `npm run dev`).
  - `next.config.ts`: `sw.js` is never cached by the browser, so phones always get its newest version.
- **Install:** iPhone: open the address in Safari, Share → "Add to Home Screen". Android: Chrome menu → "Install app" (or "Add to Home screen").
- Progress stays in the browser (localStorage), separately for each address and, on iPhone, separately for the installed app and Safari.

---

## Important Development Preference

The user is still learning web development.

When making changes:

1. Prefer small, understandable changes.
2. Explain briefly what is being changed and why.
3. Avoid unnecessary architectural complexity.
4. Do not rewrite the entire application unless necessary.
5. Prefer editing the existing code directly.
6. Preserve working functionality while adding features.
7. Do not remove existing features unless explicitly requested.
8. Keep code readable and beginner-friendly.

---

# Data Structure

Vocabulary content is stored separately from the user interface.

Lesson data lives in JSON files inside:

```text
public/data/
```

`public/data/lessons.json` lists every chapter of the book (all 10) with `lesson`, `title` ("Lektion 2"), `chapter` (German chapter title), `chapter_en` (its English meaning) and `file`. `file` is the lesson's data file, or `null` when its words are not added yet (shown as a placeholder on the Lessons screen). The app loads that list first, then every lesson file in it (`useBook()` / `useLessons()` in `src/lib/useLessons.ts`).

Current lessons:

| Lesson | App file | Words | Textbook pages |
|---|---|---|---|
| Lektion 1 | `lektion_01_enriched_with_emojis.json` | 107 | 5–6 |
| Lektion 2 | `lektion_02_enriched_with_emojis.json` | 76 | 19–20 |
| Lektion 3 | `lektion_03_enriched_with_emojis.json` | 138 | 33–34 (assumed, not visible in the photos) |
| Lektion 4 | `lektion_04_enriched_with_emojis.json` | 135 | 41–42 |
| Lektion 5 | `lektion_05_enriched_with_emojis.json` | 120 | 54–55 |
| Lektion 6 | `lektion_06_enriched_with_emojis.json` | 110 | 66–67 |
| Lektion 7 | `lektion_07_enriched_with_emojis.json` | 97 | 77–78 |
| Lektion 8 | `lektion_08_enriched_with_emojis.json` | 90 | 87–88 |
| Lektion 9 | `lektion_09_enriched_with_emojis.json` | 83 | 101–102 |
| Lektion 10 | `lektion_10_enriched_with_emojis.json` | 63 | 112–113 |

All 10 chapters of the book are in: 1,019 words.

**Same spelling, different word:** `word` is only an internal id (progress is saved under it; the card shows `display`). If a new lesson has a word with the same spelling but a different meaning, give it its own id, e.g. `"word": "Bank (bench)"` with `"display": "die Bank"` (Lektion 7), so it doesn't share progress with *die Bank* (bank) from Lektion 4. A word that really is the same (same meaning) is left out of the new lesson instead.

Each lesson also has a `lektion_XX_source.json` with exactly what is printed in the book (words, page references, article codes, expressions and grammar tables). The app does not read the source files; they are kept so the enriched files can be rebuilt or checked. (`lektion_01_enriched.json` is an older Lektion 1 version that is not used.)

## Adding a new lesson

1. Share photos/PDF of the lesson's vocabulary page(s) from the textbook.
2. Create `lektion_XX_source.json` (as printed) and `lektion_XX_enriched_with_emojis.json` (for the app), following the Lektion 1 and 2 format and the "Part of Speech Labels" table.
3. In `public/data/lessons.json`, change that chapter's `"file": null` to the new file name.
4. Run `npm run check-data` and fix anything it reports. Uncertain words get a `review_note` so they show up in its "Words to check" list.

No code change is needed.

Each enriched lesson file contains:

- vocabulary cards
- German words
- English meanings
- part of speech
- lesson information
- page references
- German pronunciation text
- emoji visuals
- example sentences
- noun article/gender/plural where applicable

---

# App Screens

The app has a **tab bar** with four tabs: **Today** (`/`, where the app opens), **Lessons**, **Practice** and **Profile**. Lessons → Lesson → Study goes deeper. There is also a one-time Welcome screen.

## Tab bar

Like most phone apps (`src/components/TabBar.tsx`):

- **Phones:** fixed to the bottom of the screen. Line icons (calendar, book, target) and the fox face for Profile; the open tab's icon is filled and sits on a yellow pill.
- **Wider screens:** a sidebar on the left with "WortWerkstatt" on top; the open tab's row is yellow.
- Shown on the screens in `src/app/(tabs)/` (Today, Lessons, Practice, Profile and the lesson pages), via `src/app/(tabs)/layout.tsx`. `(tabs)` is a "route group": it groups screens under one layout and is not part of the web address.
- **Hidden while studying:** Study, Daily review and Welcome are outside `(tabs)`, so there is room for the study buttons and nothing distracts.
- A lesson page (`/lesson/3`) highlights the Lessons tab.
- Added 2026-12-08, after the app became a PWA (in Safari's browser view the browser's own bottom bar would sit right under it).

## Welcome screen (`/welcome`)

Shown only the first time the app is opened (`src/app/welcome/page.tsx`): "Hallo! Let's learn German" with the waving fox (see "Fox Mascot"), then a choice of level. A1 is a big dark card; A2–C2 are dashed "Coming soon" placeholders. The level list is `LEVELS` in `src/lib/level.ts` (set `ready: true` when a level gets words).

- The choice is saved in localStorage (`level`), and from then on the app opens straight on Home.
- Home sends you here when no level is saved yet (and shows nothing meanwhile).
- People who used the app before this screen existed (they have `studyStatus`, `reviewCards` or `lastStudy` saved) skip it and get A1 automatically.
- "Change" (Level) on the Profile screen opens this screen again to change level. (No "← Home" button for now: tapping A1 goes back to Home anyway. Add one when a second level exists, to leave without switching.)
- Once you have started (something learned or Mastered), the A1 card shows the same two-tone progress bar and key as Home (`src/components/ProgressBar.tsx`, shared by both screens; `getProgress()` there computes the numbers). New users see no bar and the line "Not sure? Start with A1"; that line is hidden when changing level.
- Later idea: more books per level, and other languages above levels (Language → Level → Book → Lesson). Progress is saved by the German word, so the same word in two books would share progress; other languages would need their own progress keys.

## Today screen (`/`)

Where the app opens (`src/app/(tabs)/page.tsx`). Calm on purpose: what to do today, and where you left off.

- "German A1" (your level), overall progress "Learned X | Mastered Y of Z words" and the **two-tone bar** (`ProgressBar`, also on Welcome and Profile): dark yellow = Mastered, light yellow = learned in Daily review but not Mastered yet, with a key "16% learned · 4% mastered".
- **Today** card (dark, the main button, with a small reading fox): opens Daily review (see "Daily Review"), e.g. "10 new words, 6 to review", or "All done for today ✓" (light, with a small sleeping fox: "See you tomorrow, or learn more") when nothing is left.
- **Continue**: a slim line under Today ("↻ Continue: Lektion 2: …", and below it e.g. "Learning words (14), German → English"): one tap back to the last Study session (same lesson, filter, direction and word type). Hidden until the Study screen has been used once. Saved in localStorage (`lastStudy`) by the Study screen.
- Sends you to Welcome when no level is saved yet.

## Lessons screen (`/lessons`)

Every chapter of the book (`src/app/(tabs)/lessons/page.tsx`, from `lessons.json`), full width: the lesson number in a dark square (like the lesson page cover), the German chapter title (up to two lines), its English meaning, a Mastered bar and "107 words · 1%". Chapters not added yet are dashed and cannot be tapped. "All lessons" (∑ on yellow) studies every lesson together.

## Practice screen (`/practice`)

Other ways to practise (`src/app/(tabs)/practice/page.tsx`): for now dashed "Coming soon" cards with a short description: der / die / das (the first one planned), Expressions, Grammar.

## Profile screen (`/profile`)

The fox tab (`src/app/(tabs)/profile/page.tsx`). Same layout as the Lesson screen (dark cover, white card):

- **Cover**: the fox face on dark yellow, "German A1", "Beginner, X learned, Y mastered", and the progress bar.
- **Settings card**: **Level** ("Change" opens Welcome) and **Tips** ("Show again" turns the first-time tips back on and goes to Today).
- A dashed "Streak and stats, coming soon" placeholder. Planned here later: streak, words per day, daily goal, reset progress, export / import progress.

## Lesson screen (`/lesson/2` or `/lesson/all`)

The choices for studying one lesson (`src/app/lesson/[id]/`). `[id]` in the folder name means "any value": Next.js passes it in as `params.id` (read with `await` in this Next.js version). It shows:

- "← Lessons" button (white pill)
- a dark **cover** (graphite, like the Today card): the lesson number in a white square, "Lektion 2", the German chapter title (always room for two lines, so every cover has the same height), its English meaning and the word count (one line), and the **two-tone bar** from Today (learned / mastered) with "18% learned · 4% mastered". The **peeking fox** holds on to the bar with its paws where the progress ends, so it moves along as you learn (kept inside the bar at 0% and 100%)
- a white **settings card** ("how you'll study") with two small labelled groups:
  - **Word type** chips (see "Word Type Filter"): "All 76" on its own full-width row, then `Nouns 43` `Verbs 16` … which stretch (`grow`) so every row ends flush at the right edge, in a fixed order; on short screens (under 700px tall) they are one row you can swipe sideways. (Re-ordering chips to pack rows was considered and rejected: the order would change per lesson and screen.)
  - **Direction**: two rounded buttons, German → English and English → German (see "Study Direction")
- three study game buttons (Learning filled, the other two white), each with its word count (the lesson, direction and word type are added to each link, e.g. `/study?lesson=2&filter=learning&direction=en-de&type=verb`):
  - Study Learning words → `filter=learning`
  - Study all words → `filter=all`
  - Review Mastered words → `filter=mastered`
- a keyboard shortcut hint (only on computers, hidden on phones)

Layout: one centred column on all screens, the same width as the Study card (`max-w-lg`), so going from Lesson to Study does not shift sideways. It starts at the same top position as the other tab screens (no vertical centring).

A chapter that is not added yet (e.g. `/lesson/5`) shows "The words of this lesson are not added yet"; an unknown number shows "Lesson not found". Both have a "Back to Lessons" button.

## Study screen (`/study`)

The flashcard screen. The lesson, filter, direction and word type are read from the URL (`?lesson=2&filter=all&direction=de-en&type=verb`); a missing `type` means all word types. `lesson=all` (or a missing/unknown lesson) studies all lessons combined.

Top bar:

- ← Back button (to the lesson page the session came from)
- current filter name + card number (e.g. `Learning: 3 of 14`)
- Shuffle button (highlighted yellow when on)
- "Flashcard on/off" switch (highlighted yellow when on)
- progress bar

Each vocabulary card (see "Flashcard design") shows:

- a dark word card: the article and Listen button, the German word, the meaning, the word type and plural, the "A1" badge and a big emoji (❓ until the answer is revealed)
- Show meaning button (in Flashcard mode, until revealed; shows a `Space` key hint on computers)

After revealing (or always, when Flashcard mode is Off):

- the English meaning and the plural ("N/A" when a word has none) on the dark card
- approximately three German example sentences with English translations (italic) and a listen button each, in a frosted panel

Then:

- ← (Previous, round), a round star and Next. The star marks the word as Mastered (outlined ☆ = Learning, filled ★ in the card's colour = Mastered; tap again to go back to Learning). It used to be a "Mark as Mastered" button between the card and the examples; it is always shown, so the buttons don't move when the answer is revealed.

The card starts at the top of the screen (not vertically centred), so it stays in the same place when the next word has more or fewer example sentences. The Study screen is sized so a revealed card fits on one screen without scrolling on desktop (1440×800), normal phones (390×844) and small phones (375×667, iPhone SE), tested for all 183 words in both directions. All German words use the same font size, so every card looks the same; in English → German the English question is one size smaller than the German word. On very small phones one English → German card can need a tiny scroll if a meaning is long, so keep English meanings short (e.g. "program; TV channel"). Previous/Next stick to the bottom of the screen so they are always reachable. Only upright (portrait) phones are a target; sideways phones may scroll. Keep this in mind when adding content to the card.

---

# Part of Speech Labels

Every word has a `part_of_speech` value in the JSON. It is shown on the card under the German word (e.g. `question_word` → "Question Word").

Use only these labels in lesson files:

| Label | Use for | Examples (Lektion 1) |
|---|---|---|
| `noun` | nouns, including names of countries | der Beruf, die Frau, Deutschland |
| `verb` | verbs | arbeiten, heißen |
| `adjective` | adjectives | alt, gut |
| `adverb` | adverbs and similar small words | hier, bitte |
| `question_word` | W-question words | was, wer, wie, wie viel, wo, woher, wohin |
| `preposition` | prepositions | aus, in, mit, von |
| `conjunction` | words that join sentences | und, aber |
| `possessive` | possessive words | mein, dein |
| `pronoun` | pronouns | man, das (that/this) |
| `particle` | answer words and conversational particles | ja, denn |

The old catch-all label `function_word` is no longer used. Lektion 1 was relabelled so that question words, prepositions, etc. can be told apart (useful for future category filters, e.g. "study only question words").

New labels can be added if a new lesson needs one; add them to this table.

If you add a label, also add it to `ALLOWED_LABELS` in `scripts/check-data.mjs`.

## Data check

`npm run check-data` checks every lesson in `lessons.json` and reports:

- unknown `part_of_speech` labels (including the old `function_word`)
- nouns with a missing gender, or an article that doesn't match the gender
- missing required fields (`word`, `display`, `part_of_speech`, `english`, `tts_text`, `examples`)
- duplicate words within a lesson, wrong lesson numbers
- lesson files in `public/data/` that are not listed in `lessons.json` (warning)

It also prints a **"Words to check against the textbook"** list: every word that has a `review_note` field in its lesson file. When creating a lesson, add a `review_note` to any word that was unclear on the photo or uncertain (meaning, plural, label). After checking it against the book, fix the word if needed and delete its `review_note`.

Run it after creating or editing any lesson file.

---

# Vocabulary Visuals

The project originally tested Wikimedia Commons image search.

This was abandoned because automatically selected images were often irrelevant.

The current design uses emojis stored in the vocabulary JSON.

Example:

```text
arbeiten → 💼
Telefon → 📞
Straße → 🛣️
Geburtstag → 🎂
Student → 🎓
Deutschland → 🇩🇪
```

Emoji visuals are currently preferred because they are:

- consistent
- free
- fast
- simple
- offline-friendly

A different visual system can be introduced later.

---

# Study Status Logic

The project originally considered three states:

```text
New
Learning
Known
```

This was simplified.

The current states are only:

```text
Learning
Mastered
```

The Mastered state was previously called "Known" and saved as `"known"`. It is now `"mastered"` everywhere: interface, code, URLs (`filter=mastered`) and saved data. Older saved progress is converted automatically: `migrateStudyStatus()` in `src/lib/vocabulary.ts` changes any `"known"` values to `"mastered"` when progress is loaded and saves the result.

Every vocabulary word should behave as:

```text
Learning
```

by default.

The user does not need to manually mark a new word as Learning.

A word becomes Mastered only when the user explicitly marks it as Mastered.

Study status is saved using browser `localStorage`.

Current localStorage key:

```text
studyStatus
```

The value maps vocabulary words to their status.

Example:

```json
{
  "arbeiten": "mastered",
  "der Beruf": "learning"
}
```

Untouched words should be treated as Learning.

---

# Study Filters

The app currently provides:

```text
All
Learning
Mastered
```

The filter is chosen on the Lesson screen and passed to the Study screen in the URL, e.g. `/study?filter=learning`.

The filter logic lives in `filterVocabulary()` in `src/lib/vocabulary.ts`.

### All

Shows every vocabulary word.

### Learning

Shows words that are not marked Mastered.

This includes words without an explicit saved status.

### Mastered

Shows only words explicitly marked Mastered.

---

# Progress Counters

The app currently displays:

```text
Learning: X
Mastered: Y
```

Mastered count is calculated from words explicitly marked:

```text
mastered
```

Learning count is:

```text
total vocabulary - mastered vocabulary
```

This means untouched words count as Learning.

---

# Favorites Decision

A Favorites system was previously implemented.

It included:

- star button
- favorite count
- Favorites-only mode
- localStorage persistence

This feature was intentionally removed.

Reason:

Favorites and Learning had too much overlap for the current learning workflow.

For now, the app should use:

```text
Learning
Mastered
```

instead.

Do not reintroduce Favorites unless specifically requested.

A possible future feature could instead be:

```text
Difficult
```

for words the user wants to focus on.

---

# Keyboard Navigation

Keyboard navigation has been added on the Study screen.

Current behavior:

```text
Spacebar → Show meaning (reveal answer)
Right Arrow → Next word
Left Arrow → Previous word
```

The keyboard listener must safely handle the period before lesson data has loaded.

Do not reference `visibleVocabulary` before it has been initialized.

Current safe approach:

```tsx
const visibleVocabulary = filterVocabulary(
  lessonData?.vocabulary ?? [],
  studyStatus,
  studyFilter
);
```

This is an empty list while data is loading, so its length is safe to use.

---

# Important React Hook Rule

Do not move React hooks below conditional returns.

For example, avoid creating:

```tsx
if (!lessonData) {
  return ...
}

useEffect(...)
```

because React hooks must always execute in the same order.

Any `useEffect` required for keyboard navigation or other behavior should remain before conditional returns.

---

# Current Persistence

For now, user progress is stored in browser `localStorage`.

This is suitable for the current prototype.

A backend/database is not required yet.

Possible future database:

- Supabase
- another simple hosted database

A database should only be introduced when features such as these are needed:

- user accounts
- multiple devices
- progress synchronization
- cloud backup

---

# Current Design Philosophy

The content and interface should remain separate.

In simple terms:

```text
JSON = vocabulary/content
React/Next.js = interface
localStorage = user progress
```

Changing the visual design should not require rebuilding the vocabulary data.

The app may later be redesigned completely.

Possible future styles include:

- Duolingo-style
- Anki-style
- collectible-card style
- Pokémon-inspired card layout
- dark mode
- textbook/notebook style
- native mobile-app style

Do not tightly couple the vocabulary data to the current visual design.

---

# Design: Karopapier

The look is based on German school squared paper (Karopapier), chosen with the help of Anthropic's `frontend-design` skill.

- **Background:** faint 20px grid on paper white (in `src/app/globals.css`).
- **Flashcards** have their own frosted-glass look (see "Flashcard design" below). Home and the Lesson screen sit directly on the paper.
- **Highlighter:** marker yellow shows what is selected on Home and the Lesson screen, and the light/dark yellow of the progress bar on Home.
- **Colours** are defined once in `globals.css` and used as Tailwind classes:

| Name | Hex | Tailwind classes | Used for |
|---|---|---|---|
| graphite | `#2E3238` | `text-graphite`, `bg-graphite` | main text, main buttons |
| pencil | `#5F6670` | `text-pencil` | secondary text |
| paper | `#FBFBF8` | `bg-paper` | page, light buttons |
| grid | `#E3E7EC` | `bg-grid`, `border-grid` | grid lines, switch backgrounds |
| marker | `#FFE066` | `bg-marker` | highlighter, selected things |
| marker-strong | `#E8B400` | `bg-marker-strong` | progress bars, margin line |

For the der / die / das colours see "Article Colours".

- **Fonts** (loaded in `src/app/layout.tsx` with `next/font/google`):
  - Fraunces (`font-serif`): screen titles, lesson names and the German word on the cards
  - Figtree (default): everything else
  - (A rounded font, Nunito, was tried on the cards and removed again.)
- **Icons:** drawn as small SVGs (speaker, shuffle) so they look the same on every device. Emojis are used only as vocabulary content on the cards.
- **Buttons** outside the cards shrink slightly when pressed (`active:scale-[0.97]`); buttons on the cards are "game buttons" (see below). A clear outline shows keyboard focus.
- **Animations** (in `globals.css`), kept short because they happen hundreds of times per session:
  - changing cards: the new card slides in 80px from the right (Next) or left (Previous) while fading in, 280ms (`card-in-next` / `card-in-previous`, played by giving the card content `key={word.word}`)
  - revealing the answer: fades in while rising 12px into place, 300ms (`reveal-fade`)
  - one shared curve, `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (overrides Tailwind's default, so all `ease-out` classes use it)
  - with "Reduce motion" turned on in the device settings, cards and answers only fade (no movement)
  - no page-turn or flip: too slow for something done this often (decided with Emil Kowalski's `animate` skill)
- **Text style:** normal case (no ALL CAPS labels), plain wording ("Learning: 3 of 14").
- Key hints (`Space`, arrows) are shown only on computers (`pointer-fine:`).

## Flashcard design

The cards (Study and Daily review) follow a "dark word card" mockup made by the user. Shared code: `src/components/WordCard.tsx` (card content, `cardStyle`, `cardFrame()`) and the "Flashcard colours" and "Card buttons" parts of `globals.css`. (Earlier looks: a trading card with a coloured body, and glass cards, which are kept in a git stash.)

- **Outer card:** frosted glass (`.card-frost`): see-through white with soft glows in the word's colour; the squared paper behind it is blurred. The same for every word. The examples panel is frosted white too. The bottom bar (← / Next) has no background of its own, so it doesn't show as a box.
- **Colour themes** (`.theme-masculine`, `.theme-feminine`, `.theme-neuter`, `.theme-plural`, `.theme-other`): each sets `--card-accent` (dark colour) and `--card-bg` (light colour, for the glow). The accent fills the bar, article pill, speaker and A1 badge on the dark card, and colours the buttons, so everything on a card changes colour with the word.

| Word | Accent | Light |
|---|---|---|
| der (masculine) | navy `#1E3A8A` | blue `#E8EFFC` |
| die (feminine) | maroon `#7F1D1D` | pink `#FBE8E8` |
| das (neuter) | dark green `#166534` | green `#E4F5E9` |
| plural-only nouns | purple `#6B21A8` | lilac `#F3E8FF` |
| all other words (verbs, adjectives, …) | dark mustard `#A16207` | yellow `#FBF3D2` |

- **Dark word card** (graphite), **always the same height** (210px on phones, all 321 words, both directions, before and after revealing). Every line has a fixed place, and hidden parts keep their space:
  - a thin bar in the accent colour on the left
  - line 1: the article in a filled pill + round speaker (empty when there is no article, or while the German is hidden)
  - line 2: the word without its article, in Fraunces, **the same size for every word** (24px on phones, 30px on computers). Only a rare word too long for its line shrinks itself just enough to fit (`src/components/FitText.tsx`); the plural row does the same. Decided 2026-12-07 after all 1,019 words were in: on a small phone (375px) 5 words shrink (*Krankenversicherungskarte* to ~15px; *zusammengehören*, *Krankenschwester*, *selbstverständlich*, *Sehenswürdigkeit* only to ~21–23px), on a normal phone 3, on a computer only *Krankenversicherungskarte*. (It was 21px for all words from Lektion 4 until then.) The word type and plural rows are 13px on phones.
  - line 3: the meaning in italics, room for two lines. Only the **first meaning** is shown (`shortMeaning()`: "to hear; to listen" → "to hear"); a note in brackets or after a dash is smaller and grey ("your (informal singular)"). All meanings stay in the JSON.
  - rows: WORD TYPE and PLURAL (shown once revealed)
  - right: the level badge (`cefr`) and the emoji, big, in a picture area that fills the rest of the right side. (Later idea: own pictures from a ChatGPT sheet, since emojis fill their box differently.)
  - English → German uses the same lines: the meaning is the question, the word's line shows a dashed blank until revealed.
- **Buttons** (`.btn-primary` / `.btn-secondary`): fully rounded "game buttons" with a thicker bottom edge (hard shadow) that sink 4px when pressed. Primary = filled in the card's accent (Show meaning, Next, Got it); secondary = white with an accent border (←, Again, the star when not Mastered). "← Back" (Study) and "← Today" (Daily review) are white `btn-secondary` pills. Top-bar switches (shuffle, Flashcard) are white pills, filled with the accent when on. Off the cards the accent is graphite (`:root`), so the Lesson screen uses graphite game buttons. On dark backgrounds (the done screen) there are `.btn-light` (white button) and `.btn-outline-light` (white outline).
- **Examples panel:** frosted white panel with a small "EXAMPLE SENTENCES" heading, round listen button per sentence, German bold, English italic, thin dividers in the accent colour.
- Pages without a word (e.g. "No words here") use the frosted card with a grey glow.

---

# Fox Mascot

A friendly fox, used for **moments** (hello, well done, nothing to do), not on every card: the flashcards already have the word's emoji as their picture.

- Component: `src/components/Fox.tsx`: `<Fox pose="waving" height={120} says="Super!" pop />`. `says` adds a white speech bubble (real text, so it can change); `pop` makes the fox pop in with a small springy bounce (`.fox-pop` in globals.css; just a fade with "reduce motion").
- Images: `public/mascot/fox-<pose>.webp`. Made from the ChatGPT PNGs (`~/Desktop/Vocab App/fox-*.png`) with `python3 scripts/prepare-mascot.py "<folder>" <pose> ...`: removes haze and soft shadows, makes the fox fully solid, trims it and saves a small WebP (about 20 KB). Add each new pose's size to `POSES` in `Fox.tsx`.

| Pose | Where |
|---|---|
| waving | Welcome screen, next to "Hallo!" |
| celebrating | Daily review "All done for today", with "Super!" |
| sleeping | Daily review "Nothing due right now" |
| sleeping (small) | Today screen, on the Today card when all is done for today ("See you tomorrow, or learn more") |
| reading | Today screen, on the dark Today card while there are words to learn or review ("Learn new words, repeat old ones") |
| encouraging | Daily review, after **Again**: pops up over the picture on the dark card saying "Kein Problem!" for about 1.5s, then fades away (`.fox-moment`, passed as `overPicture`); the card doesn't change size, and taps go through it |
| head | Profile tab and the Profile cover (on dark yellow); also the app icon (on highlighter yellow) |
| peeking | Lesson screen, holding on to the progress bar where your progress ends (30px) |
| presenting | Every first-time tip, on the bubble's side away from the highlighted thing: sitting on top of the bubble, or standing under it (56px); hidden if there is no room on screen |

Ready but not used yet (PNGs on the Desktop): thinking (der/die/das quiz), neutral.

---

# Daily Review

"Learn 10 new words a day, and review old words just before you forget them." Opened with the **Today** card on the Today screen (`/review`). Logic in `src/lib/review.ts`, screen in `src/app/review/`.

**Leitner boxes** (the classic Karteikasten method): every learned word is in box 1–5. Words come back after 1, 2, 4, 8 or 16 days (`BOX_INTERVALS`).

- **Got it** → one box up (max 5). **Again** → back to box 1 (back tomorrow), and it is asked once more at the end of today's session.
- A word's box only changes on its first answer of the day; the extra "Once more" asks are practice.

**A day's session:**

1. **Reviews** first: learned words that are due today (or were missed earlier), oldest first. Answer hidden → Show meaning → Again / Got it.
2. **New words** in groups of 5: **meet** the 5 words (answer shown: read, listen, Next), then **check** those 5 (answer hidden → Again / Got it). Got it = learned → box 1, back tomorrow.
3. **Done** screen (dark, like the Today card) with today's totals, "Learn 10 more words" (white button) and Back to Today (white outline).

**Rules:**

- New words come in **book order** (Lektion 1 first), 10 per day (`DAILY_NEW_WORDS`, a setting can come later).
- Heavy review days give fewer new words: 20+ reviews due → 5 new words, 40+ → none.
- Today's new words are picked once per day and saved (`reviewToday`), so they stay the same after closing the app.
- Uses the saved study direction (German → English by default). Keyboard: Space = show answer / next, 1 = Again, 2 = Got it.
- **Connected to Learning / Mastered:** a word that reaches box 5 (4 correct reviews in a row, about 2 weeks) becomes Mastered automatically; answering "Again" on a Mastered word sets it back to Learning. Marking words by hand on the Study screen still works. Existing progress was not imported into the boxes (every word starts as new in Daily review).
- Home shows **"Learned X | Mastered Y of Z words"**: Learned = words in Daily review (any box), so it grows from day one; Mastered = box 5 or marked by hand.

**Saved in localStorage:**

- `reviewCards`: `{ "arbeiten": { "box": 2, "due": "2026-11-13" } }` (words not in here are not learned yet)
- `reviewToday`: `{ "date": "2026-11-11", "newWords": ["arbeiten", …] }`
- `studyLog`: `{ "2026-11-11": { "reviewed": 6, "learned": 10 } }`, one entry per day, kept for the planned streak and stats (see Future Features → Progress)

Dates are local days ("2026-11-11"), not UTC.

---

# First-Time Tips

Small tips that explain a feature the first time you see it (`src/lib/hints.ts` for the texts and saving, `src/components/Hint.tsx` for the bubble).

| Screen | Points at | Tip |
|---|---|---|
| Today | Today card | Start here: 10 new words a day, and repeat older words before you would forget them |
| Lessons | first lesson card | Open a lesson to study it your way |
| Lesson | word type chips | Study just one kind of word, e.g. only verbs |
| Lesson | the three study buttons | what Learning words / All words / Mastered words each mean |
| Study | top bar (Flashcard switch) | Flashcard on hides the answer; Show meaning or Space to check |
| Study | the star (bottom bar) | (only once the answer is shown) tap the star to mark it Mastered, tap again to undo |
| Daily review | Again / Got it | (only once the answer is shown) Again = back tomorrow |

- **One tip at a time** per screen, in the order above. A tip waits until the thing it points at is on screen (`ready`).
- **Spotlight:** the page is blurred and dimmed, the thing stays sharp in a rounded window with a mustard outline, and a mustard speech bubble (black "Tip" label, dark "Got it" button) floats next to it. The blur and bubble are drawn in a portal at the top of the page; the bubble flips above/below to stay on screen and follows the thing every frame while open (so scrolling or animations don't misplace it). The presenting fox sits on the bubble's far side; a side with room for bubble and fox is preferred, otherwise the bubble shows without the fox.
- Closing: **Got it**, **Esc**, or tapping the blurred area. **Skip all tips** turns them all off. **"Show again"** (Tips, on the Profile screen) brings them back.
- Saved in localStorage: `seenHints` (list of ids) and `hintsSkipped`. Like all progress, per device/browser.
- To add a tip: add it to `HINTS` in `src/lib/hints.ts`, wrap the thing in `<Hint id=…>` and add it to that screen's `useHints([...])` list.

---

# Flashcard Reveal Mode

Implemented on the Study screen.

The card first shows only the German word (with part of speech and the Listen button) and a button:

```text
Show Meaning
```

The emoji shows ❓ until revealed, because the emoji often gives away the meaning.

After revealing the answer, the card shows:

- English meaning
- plural
- Learning / Mastered controls
- examples

Keyboard shortcut:

```text
Spacebar → Reveal answer
```

How it works:

- `revealMode` (true/false) — whether Flashcard mode is on. Default (both directions): Off for "Study all words" (read through everything), On for "Study Learning words" and "Review Mastered words" (test yourself). It is not saved; it resets to that default when the Study screen opens. The top-bar toggle can change it.
- `revealedWord` — the word that has been revealed. Because it stores the word itself, moving to a different word hides the answer again automatically, with no manual reset.

---

# Shuffle Mode

Implemented on the Study screen with the shuffle button (crossing arrows).

- Off by default: words appear in textbook order.
- When turned on, the lesson words are shuffled once (`shuffleArray()` in `src/lib/vocabulary.ts`, a Fisher–Yates shuffle) and stored in `shuffledVocabulary`.
- The order stays the same while studying, including going back with Previous and marking words Mastered.
- Turning it off returns to textbook order; turning it on again gives a new random order.
- It starts again from the first card whenever it is toggled.
- Not saved; it resets to Off when the Study screen opens.

The filter is applied after shuffling, so shuffle works with All, Learning and Mastered.

---

# Study Direction

Chosen on the Lesson screen and passed to the Study screen in the URL (`&direction=de-en` or `&direction=en-de`). Missing or unknown values mean German → English.

The last choice is remembered in localStorage:

```text
studyDirection
```

### German → English (`de-en`, default)

- Question: German word + 🔊 Listen. Emoji shows ❓ until revealed.
- Button: Show Meaning
- Answer: English meaning, plural, Learning/Mastered, examples

### English → German (`en-de`)

- Question: English meaning + part of speech. Emoji is shown as a hint.
- Button: Show German
- Answer: German word with article, 🔊 Listen, plural, Learning/Mastered, examples
- Listen, plural and examples stay hidden until revealed, because they give away the German word.

The answer is self-checked (reveal and compare); nothing is typed. A possible later step is a typed-answer mode that checks spelling and article.

Learning/Mastered status is shared between both directions.

---

# Article Colours

The German word's article is shown in a pill filled with its gender colour (`WordCard.tsx`), in both study directions:

| Article | Colour | Based on `gender` |
|---|---|---|
| der | navy | masculine |
| die | maroon | feminine |
| das | dark green | neuter |
| die (plural-only nouns, e.g. die Eltern, die Leute) | purple | plural |

These are the card themes' accent colours (see "Flashcard design").

The colour comes from the `gender` field in the JSON, not from the article text, so plural-only "die" is not shown as feminine. Words without an article are shown unchanged.

---

# Word Type Filter

Word type chips on the Lesson screen (`All 76`, `Nouns 43`, `Verbs 16`, …) limit studying to one part of speech, e.g. only Verbs. The chosen chip is filled. (It used to be a dropdown.)

- Shows only the types that exist in the lesson, with counts, e.g. `Verbs 16`. Order and names come from `wordTypesIn()` in `src/lib/vocabulary.ts`.
- One type at a time; "All" is the default.
- Not saved: it resets to "All" every visit, so a forgotten filter never hides words. (The Continue line on Today does bring back the word type of the last study session.)
- The counts on the three study buttons follow the chosen type. The cover bar and the lesson percentages on the Lessons screen stay per whole lesson.
- Passed to Study as `&type=verb`; the Study screen does not show it (the card badge already shows the type).

Order of filtering: lesson → word type → Learning/All/Mastered.

---

# Future Features

Potential future development includes:

### Study

Ideas discussed and agreed as good next steps (in suggested order):

1. **der / die / das quiz** — nouns only; show the noun without article, tap der / die / das, immediate feedback in article colours.
2. **Study expressions** — flashcards for the `expressions` already stored in each lesson file (*Guten Tag!*, *alle sein*, …).
3. ~~**Spaced repetition**~~ — done: see "Daily Review".
4. **Grammar cards** — from the stored `grammar` tables (der/die/das → die, ein/kein, mein/dein/Ihr…).

Other ideas:

- difficult-word status
- review scheduling
- quiz mode
- typed answers for English → German (check spelling and article)
- separate Learning/Mastered status per direction

### Progress

**Streaks and stats (discussed, planned):**

- **Streak chip** at the top right of Home, next to "German A1" (in the fixed top, always visible): e.g. "5 days" with a small flame drawn as SVG (no emoji icons).
- **Daily log from day one:** save one entry per day in localStorage, e.g. `"studyLog": { "2026-11-11": { "cards": 18, "mastered": 1 } }`. The streak is calculated from it. History can't be added afterwards, so the log must exist before a stats page is built.
- **Stats page later** (`/stats`, opened by tapping the streak chip): this week as dots (studied / missed / today), current and best streak, total study days; later maybe a month grid (squares on the squared paper), cards per week, words mastered per week.
- Not on Home below Practice: easy to miss on phones. Optionally a small week row on desktop later.
- Still to decide: what counts as a study day (suggestion: at least 5 cards revealed or marked), strict reset vs one "freeze" day per week.
- Progress lives in each browser, so phone and laptop have separate streaks until accounts/sync exist.

Other ideas:

- lesson completion percentage
- progress dashboard
- daily review counts

### Lessons

- when there are many lessons: a scrolling lesson list instead of buttons

### Vocabulary Import

Potential later workflow:

- upload textbook PDF
- upload textbook page photos
- OCR vocabulary
- normalize vocabulary into JSON
- enrich with examples
- add pronunciation metadata
- add visual metadata

### UI

- improved mobile layout
- responsive navigation
- dark mode
- animations
- bottom navigation
- progress screen
- settings screen

### Platform

The current priority is the web app.

Possible later options:

- Progressive Web App
- native iOS app
- SwiftUI version

Do not migrate to native iOS unless explicitly requested.

---

# File Structure

Important files currently include approximately:

```text
german-vocab-app/
├── src/
│   ├── app/
│   │   ├── (tabs)/               ← screens with the tab bar (not part
│   │   │   │                        of the web address)
│   │   │   ├── layout.tsx        ← adds the tab bar
│   │   │   ├── page.tsx          ← Today screen (Daily review, Continue)
│   │   │   ├── lessons/page.tsx  ← Lessons screen (all chapters)
│   │   │   ├── practice/page.tsx ← Practice screen (coming soon)
│   │   │   ├── profile/page.tsx  ← Profile screen
│   │   │   └── lesson/[id]/
│   │   │       ├── page.tsx      ← /lesson/2 route (reads the number)
│   │   │       └── LessonOverview.tsx ← lesson screen (word type,
│   │   │                            direction, study buttons)
│   │   ├── review/
│   │   │   ├── page.tsx          ← /review route
│   │   │   └── ReviewSession.tsx ← Daily review screen (steps, answers)
│   │   └── study/
│   │       ├── page.tsx          ← /study route (Suspense wrapper)
│   │       └── StudySession.tsx  ← flashcard study screen (state + logic)
│   │
│   ├── components/               ← reusable pieces of the interface
│   │   ├── ListenButton.tsx      ← 🔊 button (pill or icon-only)
│   │   ├── ExampleSentences.tsx  ← example sentence list
│   │   ├── Hint.tsx              ← first-time tip (spotlight + bubble)
│   │   ├── TabBar.tsx            ← tab bar (phones) / sidebar (desktop)
│   │   ├── StudyTopBar.tsx       ← Study top bar + progress bar
│   │   └── WordCard.tsx          ← one flashcard's content (used by
│   │                                Study and Daily review)
│   │
│   └── lib/
│       ├── hints.ts              ← first-time tips: texts, which are seen
│       ├── review.ts             ← Daily review: Leitner boxes, today's
│       │                            plan, study log
│       ├── vocabulary.ts         ← shared types, lesson selection,
│       │                            localStorage helpers, filter,
│       │                            shuffle and formatting helpers
│       └── useLessons.ts         ← hooks that load lessons.json and the
│                                    lesson files (useBook, useLessons)
│
├── public/
│   └── data/
│       ├── lessons.json          ← all chapters of the book (+ file or null)
│       ├── lektion_XX_enriched_with_emojis.json  ← lesson data (app)
│       └── lektion_XX_source.json                ← as printed in the book
│
├── scripts/
│   └── check-data.mjs            ← `npm run check-data`: finds mistakes
│                                    in lesson files
│
├── GERMAN_VOCAB_APP_TECHNICAL_GUIDE.md
├── PROJECT_CONTEXT.md
├── package.json
└── README.md
```

The exact project structure should always be inspected before editing.

### Component guideline

- Screens (`src/app/.../page.tsx`, `StudySession.tsx`) hold the state and decide what happens.
- Components (`src/components/`) only display things and report clicks, receiving everything through props.
- Split a piece out into a component when it is reused or when a screen file becomes hard to read — not for every button.
- All localStorage reads/writes go through helpers in `src/lib/vocabulary.ts`, which use try/catch so broken or blocked storage cannot crash the app.

---

# Git Workflow

The repository is connected to GitHub.

Repository:

```text
Faislam05/german-vocab-app
```

Prefer commits at meaningful working milestones.

Examples:

```text
Add Learning and Known study tracking
Add study filters and progress counters
Add keyboard navigation
Add flashcard reveal mode
```

Do not create unnecessary commits for every tiny formatting change.

---

# Source of Truth

Before modifying the project:

1. Read this file.
2. Inspect the current code.
3. Inspect the relevant JSON structure.
4. Preserve existing working functionality.
5. Make the smallest sensible change.
6. Explain the change briefly.

If this file conflicts with the actual current code, inspect the Git history and current implementation before making assumptions.

The actual codebase is the final technical source of truth.

---

# Current Product Principle

Keep the app:

- simple
- fast
- beginner-friendly
- focused on vocabulary learning
- easy to maintain
- easy to redesign later

Do not add complexity simply because it is technically possible.