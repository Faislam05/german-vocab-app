"use client";

import { ReactNode, useLayoutEffect, useRef } from "react";

// One line of text at its normal size. Only if the text is too wide for
// its line (a rare, very long word like "Krankenversicherungskarte"),
// it shrinks itself just enough to fit. Every other word keeps the
// normal size, so all cards look the same.
export default function FitText({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  // The line keeps the normal size (so it never gets shorter or moves);
  // only the text inside it shrinks.
  const lineRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const line = lineRef.current;
    const text = textRef.current;
    if (!line || !text) return;

    function fit() {
      if (!line || !text) return;

      // Measure at the normal size first
      text.style.fontSize = "";
      if (line.scrollWidth <= line.clientWidth) return;

      // Shrink by how much too wide it is (rounded down, so it fits)
      const normalSize = parseFloat(getComputedStyle(line).fontSize);
      const size = (normalSize * line.clientWidth) / line.scrollWidth;
      text.style.fontSize = `${Math.floor(size * 10) / 10}px`;
    }

    fit();

    // Fit again when the line changes width (e.g. the phone is turned)
    // and once the web font has loaded (it has a different width).
    const observer = new ResizeObserver(fit);
    observer.observe(line);
    document.fonts?.ready.then(fit);

    return () => observer.disconnect();
  }, [children]);

  return (
    <span ref={lineRef} className={`block whitespace-nowrap ${className}`}>
      <span ref={textRef}>{children}</span>
    </span>
  );
}
