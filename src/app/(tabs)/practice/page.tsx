// The Practice tab: other ways to practise, besides flashcards. Shown as
// "Coming soon" placeholders until they are built (see "Future Features"
// in PROJECT_CONTEXT.md). The first one planned is der / die / das.
const PRACTICE_IDEAS = [
  {
    title: "der / die / das",
    text: "Guess the article of a noun. The hardest part of German nouns!",
  },
  {
    title: "Expressions",
    text: "Phrases like “alle sein” (to be all gone) from each lesson.",
  },
  {
    title: "Grammar",
    text: "The grammar tables from each lesson, to look up and practise.",
  },
];

export default function Practice() {
  return (
    <main className="flex justify-center px-4 pt-6 pb-8 sm:px-10 sm:pt-10">
      <div className="w-full max-w-md sm:max-w-lg">
        <h1 className="font-serif text-4xl font-semibold leading-tight">
          Practice
        </h1>
        <p className="text-pencil mt-1 mb-4">
          More ways to practise are on their way.
        </p>

        <div className="grid gap-2">
          {PRACTICE_IDEAS.map((idea) => (
            <div
              key={idea.title}
              className="p-3 rounded-2xl border border-dashed border-graphite/20 text-graphite/45"
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-serif text-lg font-semibold">{idea.title}</p>
                <p className="shrink-0 text-xs font-semibold">Coming soon</p>
              </div>
              <p className="text-sm">{idea.text}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
