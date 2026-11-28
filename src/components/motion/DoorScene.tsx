"use client";

import { useEffect, useRef } from "react";

/**
 * The entrance: an arched door that swings inward as the page scrolls.
 *
 * Four layers (see globals.css `.door*`): the room photo, the arched leaf with
 * its handle, the fixed jamb, and live HTML text. The leaf rotates on a
 * physical left hinge (rotateY, positive = away from the viewer = inward),
 * also in this RTL document. Everything is a reversible function of local
 * progress p = clamp((scrollY − sectionStart) / travel, 0, 1), using native
 * scroll only (no hijacking):
 *
 *   0.00–0.10  closed, warm line of light at the sill
 *   0.10–0.45  leaf 0° → 50°: the laid table appears through the gap
 *   0.45–0.85  leaf 50° → 85°: the guest's portrait emerges inside; text changes to the evening
 *   0.85–1.00  composition settles into a digital invitation
 *
 * Reduced motion shows the open composition immediately. Without JS a
 * <noscript> style does the same. Direct links to events never replay this.
 */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function DoorScene({ children, className = "", id }: { children: React.ReactNode; className?: string; id: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = true;
    let start = 0;
    let travel = 1;
    let phase = "";

    const measure = () => {
      start = el.getBoundingClientRect().top + window.scrollY;
      travel = Math.max(1, el.offsetHeight - window.innerHeight);
    };

    const apply = (p: number) => {
      const s = el.style;
      // Leaf angle: 0 → 50° (p .10–.45), then 50° → 85° (p .45–.85).
      const angle = p < 0.45 ? 50 * easeOut(range(p, 0.1, 0.45)) : 50 + 35 * easeInOut(range(p, 0.45, 0.85));
      const open = range(p, 0.1, 0.85);
      s.setProperty("--angle", `${angle.toFixed(2)}deg`);
      s.setProperty("--shade", (0.12 + 0.5 * open).toFixed(3));
      s.setProperty("--spill", easeOut(open).toFixed(3));
      s.setProperty("--sill", (0.55 + 0.45 * range(p, 0, 0.3)).toFixed(3));
      s.setProperty("--room", (1.05 - 0.05 * easeOut(open)).toFixed(4));
      s.setProperty("--portrait", easeInOut(range(p, 0.45, 0.85)).toFixed(3));
      s.setProperty("--a", (1 - range(p, 0.3, 0.45)).toFixed(3));
      s.setProperty("--b", easeOut(range(p, 0.5, 0.72)).toFixed(3));
      const next = p < 0.48 ? "closed" : "open";
      if (next !== phase) el.dataset.phase = phase = next;
    };

    const update = () => {
      frame = 0;
      apply(reduced.matches ? 1 : clamp((window.scrollY - start) / travel));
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
    remeasure();
    el.dataset.ready = "true";
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", remeasure);
    reduced.addEventListener("change", remeasure);
    document.fonts?.ready.then(remeasure).catch(() => {});

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", remeasure);
      reduced.removeEventListener("change", remeasure);
    };
  }, []);

  return (
    <section ref={ref} id={id} data-home-hero data-phase="closed" className={`door-scene ${className}`}>
      {children}
    </section>
  );
}
