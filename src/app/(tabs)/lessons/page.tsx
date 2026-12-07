"use client";

import Link from "next/link";
import { useState } from "react";
import Hint from "@/components/Hint";
import { pressable } from "@/components/WordCard";
import { useHints } from "@/lib/hints";
import { useBook } from "@/lib/useLessons";
import {
  StudyStatus,
  VocabularyCard,
  countMastered,
  loadStudyStatus,
  selectLesson,
} from "@/lib/vocabulary";

// The Lessons tab: every chapter of the book with its progress, and "All
// lessons" to study everything together. Tap one to open its lesson page.
export default function Lessons() {
  const book = useBook();
  const [studyStatus] = useState<StudyStatus>(loadStudyStatus);

  // First-time tip on this screen (see src/lib/hints.ts)
  const hints = useHints([{ id: "home-lessons", ready: true }]);

  if (!book) {
    return (
      <main className="min-h-dvh flex items-center justify-center">
        <p>Loading vocabulary...</p>
      </main>
    );
  }

  // Percentage of a word list that is Mastered (0 for an empty list)
  function percentMastered(words: VocabularyCard[]) {
    if (words.length === 0) return 0;
    return Math.round((countMastered(words, studyStatus) / words.length) * 100);
  }

  const allWords = selectLesson(book.lessons, "all").vocabulary;

  return (
    <main className="flex justify-center px-4 pt-6 pb-8 sm:px-10 sm:pt-10">
      <div className="w-full max-w-md sm:max-w-lg">
        <h1 className="font-serif text-4xl font-semibold leading-tight mb-4">
          Lessons
        </h1>

        <div className="grid gap-2">
          {book.chapters.map((chapter) => {
            const lesson = book.lessons.find(
              (item) => item.lesson === chapter.lesson
            );

            // A chapter whose words are not added yet: dashed, not clickable
            if (!lesson) {
              return (
                <div
                  key={chapter.lesson}
                  className="flex items-center gap-3 p-3 rounded-2xl border border-dashed border-graphite/20 text-graphite/40"
                >
                  <span className="shrink-0 grid place-items-center w-11 h-11 rounded-xl border border-dashed border-graphite/20 font-serif text-xl font-semibold">
                    {chapter.lesson}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-serif font-semibold leading-snug">
                      {chapter.chapter}
                    </span>
                    <span className="block text-xs">Not added yet</span>
                  </span>
                </div>
              );
            }

            const percent = percentMastered(lesson.vocabulary);

            return (
              <Hint
                key={chapter.lesson}
                id="home-lessons"
                show={
                  hints.current === "home-lessons" &&
                  chapter.lesson === book.lessons[0]?.lesson
                }
                align="left"
                onDismiss={() => hints.dismiss("home-lessons")}
                onSkipAll={hints.skipAll}
              >
                <Link
                  href={`/lesson/${chapter.lesson}`}
                  className={`flex items-center gap-3 p-3 rounded-2xl bg-white border border-graphite/10 shadow-sm hover:border-graphite/30 ${pressable}`}
                >
                  {/* The lesson number, like the lesson page cover */}
                  <span className="shrink-0 grid place-items-center w-11 h-11 rounded-xl bg-graphite text-paper font-serif text-xl font-semibold">
                    {chapter.lesson}
                  </span>

                  <span className="flex-1 min-w-0">
                    <span className="block font-serif font-semibold leading-snug">
                      {chapter.chapter}
                    </span>
                    <span className="block text-xs text-pencil truncate">
                      {chapter.chapter_en}
                    </span>

                    <span className="flex items-center gap-2 mt-1.5">
                      <span className="flex-1 h-1.5 bg-grid rounded-full overflow-hidden">
                        <span
                          className="block h-full bg-marker-strong"
                          style={{ width: `${percent}%` }}
                        />
                      </span>
                      <span className="shrink-0 text-xs text-pencil">
                        {lesson.vocabulary.length} words · {percent}%
                      </span>
                    </span>
                  </span>
                </Link>
              </Hint>
            );
          })}

          {/* All lessons together */}
          <Link
            href="/lesson/all"
            className={`flex items-center gap-3 p-3 rounded-2xl bg-white border border-graphite/10 shadow-sm hover:border-graphite/30 ${pressable}`}
          >
            <span className="shrink-0 grid place-items-center w-11 h-11 rounded-xl bg-marker text-graphite font-serif text-xl font-semibold">
              ∑
            </span>
            <span className="min-w-0">
              <span className="block font-serif font-semibold">All lessons</span>
              <span className="block text-xs text-pencil">
                Every lesson together ({allWords.length} words)
              </span>
            </span>
          </Link>
        </div>
      </div>
    </main>
  );
}
