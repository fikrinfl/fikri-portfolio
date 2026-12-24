import { useEffect, useState } from "react";
import type { SiteContent } from "../data/site-content";

export function asset(path: string) {
  return path.startsWith("assets/") ? import.meta.env.BASE_URL + path : path;
}

export function Header({
  header,
  archive = false,
}: {
  header: SiteContent["header"];
  archive?: boolean;
}) {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("copy-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );
    for (const heading of document.querySelectorAll(".intro p,.history h2")) {
      observer.observe(heading);
    }

    // Ease discrete mouse-wheel steps. Touchpads and touch retain native inertia.
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let target = 0;
    let previous = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const advance = (now: number) => {
      const remaining = target - window.scrollY;
      const elapsed = Math.min(64, now - previous);
      previous = now;
      const next =
        Math.abs(remaining) < 4
          ? target
          : window.scrollY + remaining * (1 - Math.exp(-elapsed / 55));
      window.scrollTo({ top: next, behavior: "instant" });
      if (Math.abs(target - window.scrollY) < 1 || motion.matches) {
        stop();
      } else {
        frame = requestAnimationFrame(advance);
      }
    };
    const wheel = (event: WheelEvent) => {
      const discrete =
        event.deltaMode === 1 ||
        (event.deltaMode === 0 && Math.abs(event.deltaY) === 100);
      if (
        !discrete ||
        motion.matches ||
        event.ctrlKey ||
        event.shiftKey ||
        event.deltaX ||
        !event.cancelable ||
        document.querySelector("dialog[open]")
      ) {
        stop();
        return;
      }
      event.preventDefault();
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
      target = Math.max(
        0,
        Math.min(
          document.documentElement.scrollHeight - innerHeight,
          (frame ? target : scrollY) + delta
        )
      );
      if (!frame) {
        previous = performance.now();
        frame = requestAnimationFrame(advance);
      }
    };
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("pointerdown", stop);
    window.addEventListener("keydown", stop);
    const scroll = () => setCompact(window.scrollY > 68);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("pointerdown", stop);
      window.removeEventListener("keydown", stop);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  const home = archive ? import.meta.env.BASE_URL : "";
  return (
    <nav aria-label="Main" className={compact ? "nav compact" : "nav"}>
      <a aria-label={header.brand} className="brand" href={`${home}#home`}>
        <img alt="" height="46" src={asset("assets/mark.svg")} width="51" />
        {header.brand}
      </a>
      <a href={archive ? "#work" : `${import.meta.env.BASE_URL}myworks/`}>
        {header.nav.work}
      </a>
      <a className="hire" href={`${home}#contact`}>
        {header.nav.contact}
      </a>
    </nav>
  );
}
