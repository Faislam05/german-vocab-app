import TabBar from "@/components/TabBar";

// The screens with the tab bar: Today (/), Lessons, Practice, Profile and
// the lesson pages. The folder name "(tabs)" is only for grouping: it is
// not part of the web address. Study, Daily review and Welcome are outside
// this folder, so the tab bar hides while studying.
export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return (
    // Phones: the screen, then the bar fixed at the bottom (the padding
    // keeps the end of each screen above the bar).
    // Wider screens: the sidebar on the left, the screen next to it.
    <div className="flex-1 flex flex-col sm:flex-row">
      <TabBar />
      <div className="flex-1 min-w-0 pb-[calc(4rem+env(safe-area-inset-bottom))] sm:pb-0">
        {children}
      </div>
    </div>
  );
}
