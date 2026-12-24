"use client";

import { useEffect, useState } from "react";

/** Types out a string character by character, then loops with a short pause. */
export function TypingText({
  text,
  speed = 90,
  pause = 2200,
}: {
  text: string;
  speed?: number;
  pause?: number;
}) {
  const [count, setCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(text.length);
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    if (!deleting && count < text.length) {
      timer = setTimeout(() => setCount((c) => c + 1), speed);
    } else if (!deleting && count === text.length) {
      timer = setTimeout(() => setDeleting(true), pause);
    } else if (deleting && count > 0) {
      timer = setTimeout(() => setCount((c) => c - 1), speed * 0.55);
    } else {
      timer = setTimeout(() => setDeleting(false), 320);
    }
    return () => clearTimeout(timer);
  }, [count, deleting, text, speed, pause]);

  return (
    <span>
      {text.slice(0, count)}
      <span className="ml-0.5 inline-block h-3 w-[2px] animate-blink bg-[#0E7C86] align-middle" />
    </span>
  );
}
