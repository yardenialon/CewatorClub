"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/analytics";

/**
 * Mobile-only booking bar. Hides itself while the registration form is on
 * screen so it never covers fields.
 */
export function StickyBookBar({ price, label, cta, slug }: { price: string; label: string; cta: string; slug: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    track("view_story", { slug });
    const target = document.getElementById("register");
    const hero = document.getElementById("story-hero");
    if (!target || !hero) return;
    let formInView = false;
    let heroInView = true;
    const update = () => setVisible(!formInView && !heroInView);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === target) formInView = e.isIntersecting;
        if (e.target === hero) heroInView = e.isIntersecting;
      }
      update();
    });
    io.observe(target);
    io.observe(hero);
    return () => io.disconnect();
  }, [slug]);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg-deep/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-[opacity,transform] duration-500 md:hidden ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"
      }`}
      aria-hidden={!visible}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="leading-tight">
          <p className="ltr tnum text-lg font-semibold">{price}</p>
          <p className="text-[0.8rem] text-gold-bright">{label}</p>
        </div>
        <a href="#register" className="btn btn-solid min-h-11 px-6 text-[0.95rem]" tabIndex={visible ? 0 : -1}>
          {cta}
        </a>
      </div>
    </div>
  );
}
