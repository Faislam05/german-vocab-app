"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Fox from "@/components/Fox";

// The app's main navigation, like most phone apps:
// - phones: a bar fixed to the bottom of the screen
// - wider screens: a sidebar on the left
// It is shown on Today, Lessons, Practice, Profile and the lesson pages
// (see src/app/(tabs)/layout.tsx), but not while studying.

const TABS = [
  { href: "/", label: "Today", icon: TodayIcon },
  { href: "/lessons", label: "Lessons", icon: LessonsIcon },
  { href: "/practice", label: "Practice", icon: PracticeIcon },
  { href: "/profile", label: "Profile", icon: null }, // the fox face
] as const;

// Which tab is open. A lesson page (/lesson/3) belongs to Lessons.
function isOpen(href: string, pathname: string) {
  if (href === "/") return pathname === "/";
  if (href === "/lessons") {
    return pathname === "/lessons" || pathname.startsWith("/lesson/");
  }
  return pathname === href;
}

export default function TabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 bg-paper border-t border-graphite/10 pb-[env(safe-area-inset-bottom)] sm:sticky sm:top-0 sm:h-dvh sm:w-56 sm:shrink-0 sm:border-t-0 sm:border-r sm:pb-0 sm:px-4 sm:pt-10"
    >
      {/* App name, only in the sidebar */}
      <p className="hidden sm:block font-serif text-xl font-semibold px-3 mb-6">
        WortWerkstatt
      </p>

      <ul className="grid grid-cols-4 h-16 sm:flex sm:flex-col sm:h-auto sm:gap-1">
        {TABS.map((tab) => {
          const open = isOpen(tab.href, pathname);
          const Icon = tab.icon;

          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={open ? "page" : undefined}
                className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors duration-150 sm:flex-row sm:justify-start sm:gap-3 sm:h-11 sm:px-3 sm:rounded-xl sm:text-sm ${
                  open
                    ? "text-graphite sm:bg-marker"
                    : "text-pencil hover:text-graphite sm:hover:bg-graphite/5"
                }`}
              >
                {/* The icon sits in a pill that turns yellow when open
                    (on phones; the sidebar highlights the whole row) */}
                <span
                  className={`grid place-items-center w-14 h-8 rounded-full transition-colors duration-150 sm:w-7 sm:h-7 ${
                    open ? "bg-marker sm:bg-transparent" : ""
                  }`}
                >
                  {Icon ? (
                    <Icon filled={open} />
                  ) : (
                    <span
                      className={`grid place-items-center w-7 h-7 rounded-full ${
                        open ? "bg-marker-strong" : "bg-graphite/10"
                      }`}
                    >
                      <Fox pose="head" height={22} />
                    </span>
                  )}
                </span>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// ---------- Line icons (filled when their tab is open) ----------

type IconProps = { filled: boolean };

const iconProps = {
  viewBox: "0 0 24 24",
  className: "w-6 h-6",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

// A calendar page with a check mark
function TodayIcon({ filled }: IconProps) {
  return (
    <svg {...iconProps} fill="none">
      <rect
        x="3.5"
        y="5"
        width="17"
        height="15.5"
        rx="3"
        fill={filled ? "currentColor" : "none"}
      />
      <path d="M8 3v4M16 3v4" />
      <path
        d="M8.5 13.5l2.5 2.5 4.5-5"
        stroke={filled ? "white" : "currentColor"}
      />
    </svg>
  );
}

// An open book
function LessonsIcon({ filled }: IconProps) {
  return (
    <svg {...iconProps} fill={filled ? "currentColor" : "none"}>
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5V6.5z" />
      <path d="M12 6.5c2-1.5 5-2 8.5-1.5v13.5c-3.5-.5-6.5 0-8.5 1.5V6.5z" />
    </svg>
  );
}

// A target
function PracticeIcon({ filled }: IconProps) {
  return (
    <svg {...iconProps} fill="none">
      <circle cx="12" cy="12" r="8.5" fill={filled ? "currentColor" : "none"} />
      <circle cx="12" cy="12" r="4.5" stroke={filled ? "white" : "currentColor"} />
      <circle
        cx="12"
        cy="12"
        r="1"
        fill={filled ? "white" : "currentColor"}
        stroke="none"
      />
    </svg>
  );
}
