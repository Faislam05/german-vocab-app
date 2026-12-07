"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Fox from "@/components/Fox";
import Hint from "@/components/Hint";
import ProgressBar, { getProgress } from "@/components/ProgressBar";
import { pressable } from "@/components/WordCard";
import { LevelId, loadLevel } from "@/lib/level";
import { useHints } from "@/lib/hints";
import { useBook } from "@/lib/useLessons";
import {
  ReviewCards,
  dueWords,
  getTodayPlan,
  loadReviewCards,
  loadStudyLog,
  todayString,
} from "@/lib/review";
import {
  StudyStatus,
  filterByWordType,
  filterVocabulary,
  loadLastStudy,
  loadStudyStatus,
  parseLessonChoice,
  selectLesson,
  wordTypeName,
} from "@/lib/vocabulary";


// Names used in the Continue card
const filterNames: Record<string, string> = {
  all: "All words",
  learning: "Learning words",
  mastered: "Mastered words",
};

// The Today tab (the app opens here): overall progress, today's Daily
// review, and "Continue" where you left off. The lessons are on the
// Lessons tab, other activities on Practice.
export default function Today() {
  const book = useBook();
  const router = useRouter();

  // Your German level. None chosen yet (first visit): go to the Welcome
  // screen to choose one, and show nothing here meanwhile.
  const [level] = useState<LevelId | null>(loadLevel);
  useEffect(() => {
    if (!level) router.replace("/welcome");
  }, [level, router]);

  const [studyStatus] = useState<StudyStatus>(loadStudyStatus);

  // Daily review progress (which words are learned, and when they are due)
  const [reviewCards] = useState<ReviewCards>(loadReviewCards);

  // The last study session, e.g. "lesson=2&filter=learning&direction=de-en"
  // (null if you haven't studied yet)
  const [lastStudy] = useState<string | null>(loadLastStudy);

  // First-time tips on this screen, one at a time (see src/lib/hints.ts)
  const hints = useHints([
    { id: "home-today", ready: true },
  ]);

  if (!book || !level) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p>Loading vocabulary...</p>
      </main>
    );
  }

  const allWords = selectLesson(book.lessons, "all").vocabulary;

  // Overall progress: words learned (in Daily review) and Mastered
  const progress = getProgress(allWords, reviewCards, studyStatus);

  const continueCard = getContinueCard();

  // Today's Daily review: new words left to learn and reviews due.
  // (Only a preview here; the plan is saved when the review starts.)
  const todayPlan = getTodayPlan(allWords, reviewCards, false);
  const newLeft = todayPlan.newWords.filter((word) => !reviewCards[word]).length;
  const reviewsDue = dueWords(allWords, reviewCards).length;
  const todayLog = loadStudyLog()[todayString()];
  const doneToday = (todayLog?.learned ?? 0) + (todayLog?.reviewed ?? 0);
  const todayDone = newLeft + reviewsDue === 0;

  // e.g. "10 new words, 6 to review"
  const todayParts = [
    newLeft > 0 ? `${newLeft} new word${newLeft === 1 ? "" : "s"}` : "",
    reviewsDue > 0 ? `${reviewsDue} to review` : "",
  ].filter(Boolean);

  // What the Continue card shows and where it goes
  function getContinueCard() {
    if (!book) return null;

    // Never studied with the Study screen yet: nothing to continue
    if (!lastStudy) return null;

    // Studied before: go straight back to the same study session
    const settings = new URLSearchParams(lastStudy);
    const lessonChoice = parseLessonChoice(settings.get("lesson"), book.lessons);
    const filter = settings.get("filter") ?? "all";
    const wordType = settings.get("type") ?? "all";
    const direction =
      settings.get("direction") === "en-de"
        ? "English → German"
        : "German → English";

    const chapter = book.chapters.find((item) => item.lesson === lessonChoice);
    const words = filterVocabulary(
      filterByWordType(
        selectLesson(book.lessons, lessonChoice).vocabulary,
        wordType
      ),
      studyStatus,
      filter === "learning" || filter === "mastered" ? filter : "all"
    );

    const typePart = wordType === "all" ? "" : `${wordTypeName(wordType)}, `;

    return {
      href: `/study?${lastStudy}`,
      label: "Continue",
      title: chapter ? `${chapter.title}: ${chapter.chapter}` : "All lessons",
      detail: `${typePart}${filterNames[filter] ?? "All words"} (${words.length}), ${direction}`,
    };
  }

  return (
    // Same column as the other tab screens. Calm on purpose: what to do
    // today, and where you left off.
    <main className="flex justify-center px-4 pt-6 pb-8 sm:px-10 sm:pt-10">
      <div className="w-full max-w-md sm:max-w-lg">
        {/* ---------- Header with overall progress ---------- */}

        <header className="mb-5">
          <h1 className="font-serif text-4xl font-semibold leading-tight">
            German {level}
          </h1>

          <p className="text-sm text-pencil mt-1 mb-1.5">
            Learned{" "}
            <strong className="text-graphite">{progress.learned}</strong>
            <span className="mx-2 text-graphite/30">|</span>
            Mastered{" "}
            <strong className="text-graphite">{progress.mastered}</strong> of{" "}
            {progress.total} words
          </p>

          <ProgressBar progress={progress} />
        </header>

        {/* ---------- Today: Daily review (new words + reviews) ----------
            The main thing to do every day. Dark, unless everything is
            done. */}

        <Hint
          id="home-today"
          show={hints.current === "home-today"}
          onDismiss={() => hints.dismiss("home-today")}
          onSkipAll={hints.skipAll}
        >
          <Link
            href="/review"
            className={`flex items-center justify-between gap-4 p-4 rounded-2xl ${
              todayDone
                ? "bg-white border border-graphite/10 shadow-sm hover:border-graphite/30"
                : "bg-graphite text-paper border border-graphite hover:bg-black hover:border-black"
            } ${pressable}`}
          >
            <span className="min-w-0">
              <span
                className={`block text-xs mb-0.5 ${
                  todayDone ? "text-pencil" : "text-paper/70"
                }`}
              >
                Today
              </span>
              <span className="block font-semibold truncate">
                {todayDone ? "All done for today ✓" : todayParts.join(", ")}
              </span>
              <span
                className={`block text-sm truncate ${
                  todayDone ? "text-pencil" : "text-paper/80"
                }`}
              >
                {todayDone
                  ? "See you tomorrow, or learn more"
                  : doneToday > 0
                    ? `${todayLog?.learned ?? 0} learned, ${todayLog?.reviewed ?? 0} reviewed so far`
                    : "Learn new words, repeat old ones"}
              </span>
            </span>

            {/* The fox next to the arrow: reading while there are words
                to learn or review, sleeping when all is done */}
            <span className="shrink-0 flex items-center gap-3">
              {todayDone ? (
                <Fox pose="sleeping" height={44} />
              ) : (
                <Fox pose="reading" height={56} />
              )}
              <span className="text-2xl" aria-hidden="true">
                →
              </span>
            </span>
          </Link>
        </Hint>

        {/* ---------- Continue: one tap back to the last Study session ----------
            A slim line, so Today stays the main thing. Hidden until the
            Study screen has been used once. */}

        {continueCard && (
          <Link
            href={continueCard.href}
            className={`mt-2 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white border border-graphite/10 shadow-sm hover:border-graphite/30 ${pressable}`}
          >
            <span className="shrink-0 text-lg text-pencil" aria-hidden="true">
              ↻
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-sm font-semibold truncate">
                Continue: {continueCard.title}
              </span>
              <span className="block text-xs text-pencil truncate">
                {continueCard.detail}
              </span>
            </span>
            <span className="shrink-0 text-lg" aria-hidden="true">
              →
            </span>
          </Link>
        )}
      </div>
    </main>
  );
}
