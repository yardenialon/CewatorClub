"use client";

import { useEffect, useRef } from "react";

/**
 * Softly reveals its photo once, when the element enters the viewport.
 * Content is visible by default: the pending state is only set after JS runs
 * and only if the element is still off screen, so slow or blocked JS never
 * hides anything. Reduced motion: no reveal at all.
 */
export function RevealOnView({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) return; // already visible: leave it
    el.dataset.reveal = "pending";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.reveal = "done";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`edge-photo ${className}`}>
      {children}
    </div>
  );
}
