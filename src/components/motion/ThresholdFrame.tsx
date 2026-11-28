"use client";

import { useEffect, useRef } from "react";

/**
 * "דרך הקשת, אל השולחן": the signature scroll transition.
 *
 * A decorative frame that starts as a tall arch (a doorway) and opens into a
 * wide crop as the page scrolls. Everything is a reversible function of local
 * progress p ∈ [0, 1], measured with native scroll:
 *   p = clamp((scrollY − sectionStart) / travel, 0, 1)
 *
 *   p 0.00–0.25  the halo at the threshold gains intensity
 *   p 0.15–0.75  the arch widens (desktop 42% → 90%, mobile 62% → 100%),
 *                portrait shifts ≤16px and zooms ≤4% (desktop only)
 *   p 0.70–1.00  the portrait settles, the gold edge eases into the divider
 *
 * The frame is decoration: content and CTAs live in normal document flow
 * outside it. Without JS the frame stays a static arch. With reduced motion it
 * renders the composed end state immediately.
 */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function ThresholdFrame({
  children,
  sectionId,
  className = "",
}: {
  children: React.ReactNode;
  /** id of the element whose top marks sectionStart */
  sectionId: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const section = document.getElementById(sectionId);
    if (!el || !section) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 1024px)");
    let frame = 0;
    let visible = true;
    let start = 0;
    let travel = 1;
    let width = el.clientWidth;

    const measure = () => {
      const vh = window.innerHeight;
      if (desktop.matches) {
        // Desktop: progress starts when the sticky scene reaches the top; travel ≈ 65% of the viewport.
        start = section.getBoundingClientRect().top + window.scrollY;
        travel = vh * 0.65;
      } else {
        // Mobile: a shorter reveal tied to the frame itself, opening as it rises into view.
        start = Math.max(0, el.getBoundingClientRect().top + window.scrollY - vh * 0.85);
        travel = vh * 0.5;
      }
      width = el.clientWidth;
    };

    const apply = (p: number) => {
      const isDesk = desktop.matches;
      const open = ease(range(p, 0.15, 0.75));
      const from = isDesk ? 0.42 : 0.62;
      const to = isDesk ? 0.9 : 1;
      const frac = lerp(from, to, open);
      const side = ((1 - frac) * width) / 2;
      // Start: a true semicircle on top (radius = half the arch width). End: a soft wide crop.
      const r = lerp((from * width) / 2, isDesk ? 28 : 20, open);
      const settle = range(p, 0.7, 1);
      const s = el.style;
      s.setProperty("--side", `${side.toFixed(2)}px`);
      s.setProperty("--r", `${r.toFixed(2)}px`);
      s.setProperty("--halo", (0.45 + 0.55 * range(p, 0, 0.25)).toFixed(3));
      s.setProperty("--shift", isDesk ? `${(-16 * open).toFixed(2)}px` : "0px");
      s.setProperty("--zoom", isDesk ? (1 + 0.04 * open).toFixed(4) : "1");
      s.setProperty("--rule", settle.toFixed(3));
    };

    const update = () => {
      frame = 0;
      if (reduced.matches) return apply(1);
      apply(clamp((window.scrollY - start) / travel));
    };
    const onScroll = () => {
      if (visible && !frame) frame = requestAnimationFrame(update);
    };
    const remeasure = () => {
      measure();
      update();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) onScroll();
    });
    io.observe(el);
    const ro = new ResizeObserver(remeasure);
    ro.observe(el);
    remeasure();
    el.dataset.ready = "true";

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", remeasure);
    reduced.addEventListener("change", remeasure);
    desktop.addEventListener("change", remeasure);
    document.fonts?.ready.then(remeasure).catch(() => {});

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", remeasure);
      reduced.removeEventListener("change", remeasure);
      desktop.removeEventListener("change", remeasure);
    };
  }, [sectionId]);

  return (
    <div ref={ref} className={`threshold ${className}`}>
      <div className="threshold-halo" aria-hidden="true" />
      <div className="threshold-edge" aria-hidden="true" />
      <div className="threshold-mask">
        <div className="threshold-media">{children}</div>
      </div>
      <div className="threshold-rule" aria-hidden="true" />
    </div>
  );
}
